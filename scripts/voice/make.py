# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["mlx-audio==0.6.13", "numpy"]
# ///
"""アプリが読み上げる韓国語の音声ファイルを作り、聞いて確かめるページを開く。Apple シリコンの Mac で動かす。

    uv run scripts/voice/make.py                  まだない音声と、前の話し方の音声だけを作る（途中でやめても続きから）
    uv run scripts/voice/make.py --redo ID ID …   気になった音声だけを作り直す

ハングルの1文字の音は、人の声で録音する（record.py）。文の一覧は texts.json（node scripts/voice/list.js で作る）。音声は assets/voice/ に入る。
"""
import argparse
import html
import json
import platform
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-bf16"
SPEAKER = "Sohee"
# 2026-12-25 の聞き比べで選んだ話し方。変えるときは STYLE_ID も変えると、全部作り直す
STYLE_ID = "announcer"
STYLE = ("Read in a plain, neutral, matter-of-fact tone like a news announcer, at a normal pace. "
         "Crisp and professional, not breathy, not soft, not intimate.")
RATE = 24000

HERE = Path(__file__).resolve().parent
VOICE = HERE.parents[1] / "assets" / "voice"
TAKES = HERE / "takes.json"
PAGE = HERE / "check.html"


def tidy(samples: np.ndarray) -> np.ndarray:
    """前後の無音を切り、音量をそろえる。"""
    x = np.asarray(samples, dtype=np.float32).reshape(-1)
    loud = np.flatnonzero(np.abs(x) > 0.01)
    if loud.size == 0:
        raise ValueError("音が入っていません")
    pad = int(RATE * 0.12)
    x = x[max(0, loud[0] - pad): loud[-1] + pad]
    x = x * (0.08 / np.sqrt(np.mean(x**2)))
    return x / max(1.0, np.abs(x).max() / 0.95)


def save(target: Path, x: np.ndarray) -> float:
    """m4a にして保存し、長さ（秒）を返す。書きかけのファイルが残らないよう、最後に置きかえる。"""
    with tempfile.TemporaryDirectory() as tmp:
        wav, m4a = Path(tmp) / "a.wav", target.with_suffix(".tmp")
        with wave.open(str(wav), "wb") as f:
            f.setnchannels(1)
            f.setsampwidth(2)
            f.setframerate(RATE)
            f.writeframes((x * 32767).astype("<i2").tobytes())
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "48000", str(wav), str(m4a)], check=True)
        m4a.replace(target)
    return round(len(x) / RATE, 2)


def generate(todo: list[str], texts: dict[str, str], takes: dict[str, dict]) -> None:
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model

    model = load_model(MODEL)
    for n, key in enumerate(todo, 1):
        text = texts[key]
        print(f"{n}/{len(todo)} {text}", flush=True)
        take = takes.get(key, {}).get("take", 0) + 1
        mx.random.seed(6 + take)
        parts = list(model.generate_custom_voice(
            text=text if text[-1] in ".?!" else f"{text}.",
            speaker=SPEAKER, language="Korean", instruct=STYLE, max_tokens=250))
        if any(p.sample_rate != RATE for p in parts):
            raise ValueError("サンプリング周波数が想定と違います")
        seconds = save(VOICE / f"{key}.m4a", tidy(np.concatenate([np.array(p.audio) for p in parts])))
        takes[key] = {"take": take, "seconds": seconds, "style": STYLE_ID}
        TAKES.write_text(json.dumps(takes, indent=2) + "\n")


def odd_lengths(texts: dict[str, str], takes: dict[str, dict]) -> set[str]:
    """文の長さのわりに短すぎる・長すぎる音声。読み飛ばしや余計な声が入ったおそれがある。"""
    pace = {k: takes[k]["seconds"] / (len(re.findall(r"[가-힣]", t)) + 2) for k, t in texts.items()
            if k in takes and not takes[k].get("recorded")}
    middle = float(np.median(list(pace.values()))) if pace else 0
    return {k for k, p in pace.items() if not 0.65 * middle < p < 1.55 * middle}


def make_page(texts: dict[str, str], takes: dict[str, dict]) -> None:
    odd = odd_lengths(texts, takes)
    # 気をつけて聞く文を先頭に集める。録音した音は record.py のページで聞ける
    keys = sorted((k for k in texts if k in takes and not takes[k].get("recorded")), key=lambda k: k not in odd)
    rows = "".join(
        f'<li data-id="{k}" data-take="{takes[k]["take"]}"><button class="play">▶</button>'
        f'<span>{html.escape(texts[k])}{"<em>길이 확인</em>" if k in odd else ""}</span>'
        '<button class="bad">이상함</button></li>'
        for k in keys)
    PAGE.write_text(f"""<!doctype html><html lang="ko"><meta charset="utf-8">
<meta name="viewport" content="width=device-width"><title>HARUHAN 음성 확인</title><style>
body{{font:16px/1.6 -apple-system,sans-serif;background:#FFFAF3;color:#3B302C;max-width:760px;margin:0 auto;padding:0 20px 80px}}
header{{position:sticky;top:0;background:#FFFAF3;padding:20px 0 12px;border-bottom:1px solid #EFE6DC}}
h1{{font-size:22px;margin:0}}p{{margin:4px 0 10px;color:#6B5C55}}ul{{list-style:none;padding:0}}
li{{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:14px;scroll-margin:220px}}
li span{{flex:1;font-size:18px}}li.now{{background:#FDEDE3}}li.done .play{{background:#DDF1EA;color:#1F5A49}}
em{{margin-left:8px;font-size:13px;font-style:normal;color:#B2452B}}
button{{font:inherit;min-height:44px;padding:0 16px;border:0;border-radius:22px;background:#F3ECE4;color:#3B302C;font-weight:700;cursor:pointer}}
.main,li.marked .bad{{background:#F98066;color:#3B1A10}}
textarea{{box-sizing:border-box;width:100%;font:13px/1.5 ui-monospace,monospace;margin-top:10px;padding:10px;border:1px solid #EFE6DC;border-radius:12px}}
</style><header><h1>HARUHAN 음성 확인 · <span id="count"></span></h1>
<p>「이어 듣기」를 누르고 들으면서, 이상한 문장에서 X 키를 누르세요. 스페이스 키로 멈추고 다시 듣습니다.</p>
<button class="main" id="run">이어 듣기</button>
<textarea id="cmd" rows="2" readonly hidden></textarea></header><ul>{rows}</ul><script>
const rows = [...document.querySelectorAll('li')], audio = new Audio();
const KEY = 'haruhan-voice', $ = id => document.getElementById(id);
let now = -1, chain = false, state = {{}};
try {{ state = JSON.parse(localStorage.getItem(KEY)) || {{}}; }} catch {{}}
// 作り直した音声は、聞いた印と「이상함」の印を消してもう一度確かめる
const tag = r => r.dataset.id + '-' + r.dataset.take;
const paint = () => {{
  rows.forEach((r, i) => {{
    r.classList.toggle('now', i === now);
    r.classList.toggle('done', !!state[tag(r)]);
    r.classList.toggle('marked', state[tag(r)] === 'bad');
  }});
  const bad = rows.filter(r => state[tag(r)] === 'bad').map(r => r.dataset.id);
  $('count').textContent = `${{rows.filter(r => state[tag(r)]).length}}/${{rows.length}}, 이상함 ${{bad.length}}`;
  $('cmd').hidden = !bad.length;
  $('cmd').value = 'uv run scripts/voice/make.py --redo ' + bad.join(' ');
  $('run').textContent = chain && !audio.paused ? '멈추기' : '이어 듣기';
  try {{ localStorage.setItem(KEY, JSON.stringify(state)); }} catch {{}}
}};
const play = i => {{
  now = i;
  audio.src = `../../assets/voice/${{rows[i].dataset.id}}.m4a?${{rows[i].dataset.take}}`;
  audio.play().catch(() => {{}});
  rows[i].scrollIntoView({{ block: 'center' }});
  paint();
}};
const mark = i => {{
  const t = tag(rows[i]);
  state[t] = state[t] === 'bad' ? 'ok' : 'bad';
  paint();
}};
audio.onended = () => {{
  state[tag(rows[now])] ||= 'ok';
  if (chain && now + 1 < rows.length) setTimeout(() => chain && play(now + 1), 500);
  else chain = false;
  paint();
}};
const toggle = () => {{
  if (chain) {{ chain = false; audio.pause(); return paint(); }}
  chain = true;
  const next = rows.findIndex(r => !state[tag(r)]);
  play(next < 0 ? 0 : next);
}};
$('run').onclick = toggle;
$('cmd').onclick = e => e.target.select();
rows.forEach((r, i) => {{
  r.querySelector('.play').onclick = () => {{ chain = false; play(i); }};
  r.querySelector('.bad').onclick = () => mark(i);
}});
document.onkeydown = e => {{
  if (e.code === 'Space') {{ e.preventDefault(); toggle(); }}
  if (e.code === 'KeyX' && !e.metaKey && !e.ctrlKey && now >= 0) mark(now);
}};
paint();
</script></html>""", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--redo", nargs="+", default=[], metavar="ID")
    redo = parser.parse_args().redo
    if platform.system() != "Darwin" or platform.machine() != "arm64":
        sys.exit("Apple 실리콘(M1 이후) 맥에서만 실행할 수 있습니다.")

    texts = json.loads((HERE / "texts.json").read_text())
    takes = json.loads(TAKES.read_text()) if TAKES.exists() else {}
    if unknown := [k for k in redo if k not in texts]:
        sys.exit(f"없는 번호입니다: {' '.join(unknown)}")
    if recorded := [texts[k] for k in redo if takes.get(k, {}).get("recorded")]:
        sys.exit(f"직접 녹음한 소리입니다. record.py에서 다시 녹음하세요: {' '.join(recorded)}")
    VOICE.mkdir(parents=True, exist_ok=True)
    todo = redo or [
        k for k in texts
        if k not in takes or not (VOICE / f"{k}.m4a").exists()
        or not (takes[k].get("recorded") or takes[k].get("style") == STYLE_ID)
    ]
    if todo:
        generate(todo, texts, takes)
    # できた音声をアプリの対応表に入れる
    subprocess.run(["node", str(HERE / "list.js")], check=True)
    make_page(texts, takes)
    size = sum(f.stat().st_size for f in VOICE.glob("*.m4a")) / 1e6
    print(f"음성 {len(list(VOICE.glob('*.m4a')))}/{len(texts)}개, {size:.1f}MB")
    subprocess.run(["open", str(PAGE)], check=False)


if __name__ == "__main__":
    main()
