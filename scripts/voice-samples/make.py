# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["mlx-audio==0.6.13", "numpy"]
# ///
"""音声の聞き比べ用サンプルを作り、ブラウザで開く。Apple シリコンの Mac で動かす。

    uv run scripts/voice-samples/make.py

A は Mac に入っている韓国語の音声（今のアプリに近いもの）、B と C は Qwen3-TTS。
アプリには何も組み込まない。できたファイルは out/ に入り、Git には含めない。
"""
import html
import platform
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-bf16"
SPEAKER = "Sohee"
OUT = Path(__file__).resolve().parent / "out"
RATE = 24000

# アプリの問題から、読み間違いや不自然さが出やすい文を選んだ
SENTENCES = [
    ("이거 뭐예요?", "짧은 질문의 끝이 자연스럽게 올라가는지"),
    ("저는 매운 음식을 못 먹어요.", "「못 먹어요」가 [몬 머거요]로 들리는지"),
    ("지금 세 시 반이에요.", "「세 시 반」을 뭉개지 않고 읽는지"),
    ("들으면 들을수록 좋은 노래예요.", "「들을수록」이 [드를쑤록]으로 들리는지"),
    ("제가 내일 다시 연락드리겠습니다.", "정중한 말투가 어색하지 않은지"),
]

STYLES = [
    ("B", "Qwen3-TTS · 그대로", None),
    ("C", "Qwen3-TTS · 학습용으로 또박또박",
     "Speak calmly and clearly like a friendly Korean teacher, at a slightly slow and natural pace."),
]


def tidy(samples: np.ndarray) -> np.ndarray:
    """前後の無音を切り、音量をそろえる。大きい音のほうが良く聞こえてしまうのを防ぐ。"""
    x = np.asarray(samples, dtype=np.float32).reshape(-1)
    loud = np.flatnonzero(np.abs(x) > 0.01)
    if loud.size == 0:
        raise ValueError("音が入っていません")
    pad = int(RATE * 0.12)
    x = x[max(0, loud[0] - pad): loud[-1] + pad]
    x = x * (0.08 / np.sqrt(np.mean(x**2)))
    return x / max(1.0, np.abs(x).max() / 0.95)


def save(path: Path, samples: np.ndarray) -> None:
    with wave.open(str(path), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes((tidy(samples) * 32767).astype("<i2").tobytes())


def mac_voice() -> str | None:
    listing = subprocess.run(["say", "-v", "?"], capture_output=True, text=True, check=True).stdout
    names = [m.group(1) for m in re.finditer(r"^(.+?)\s+ko_KR\s", listing, re.M)]
    return next((n for n in names if n.startswith("Yuna")), names[0] if names else None)


def make_current(voice: str) -> None:
    for i, (text, _) in enumerate(SENTENCES, 1):
        raw = OUT / "raw.wav"
        # 標準の速さ（約175語/分）に、アプリと同じ 0.85 をかける
        subprocess.run(["say", "-v", voice, "-r", "149", "-o", str(raw),
                        f"--data-format=LEI16@{RATE}", text], check=True)
        with wave.open(str(raw)) as f:
            data = np.frombuffer(f.readframes(f.getnframes()), dtype="<i2")
        raw.unlink()
        save(OUT / f"A-{i}.wav", data / 32768)


def make_qwen() -> None:
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model

    print("모델을 준비합니다. 처음에는 몇 GB를 내려받아 시간이 걸립니다.")
    model = load_model(MODEL)
    for key, label, instruct in STYLES:
        for i, (text, _) in enumerate(SENTENCES, 1):
            print(f"{label}: {text}")
            mx.random.seed(7)
            parts = list(model.generate_custom_voice(
                text=text, speaker=SPEAKER, language="Korean", instruct=instruct, max_tokens=250))
            if any(p.sample_rate != RATE for p in parts):
                raise ValueError("サンプリング周波数が想定と違います")
            save(OUT / f"{key}-{i}.wav", np.concatenate([np.array(p.audio) for p in parts]))


def make_page(voice: str | None) -> Path:
    columns = [(k, label) for k, label, _ in STYLES]
    if voice:
        columns.insert(0, ("A", f"지금 앱과 비슷한 음성 · {voice}"))
    cards = "".join(
        f"<section><h2>{i}. {html.escape(text)}</h2><p>{html.escape(point)}</p>"
        + "".join(
            f'<div class="row"><b>{k}</b><span>{html.escape(label)}</span>'
            f'<button data-src="{k}-{i}.wav" data-rate="1">▶ 보통</button>'
            f'<button data-src="{k}-{i}.wav" data-rate="0.75">▶ 천천히</button></div>'
            for k, label in columns)
        + "</section>"
        for i, (text, point) in enumerate(SENTENCES, 1))
    page = OUT / "index.html"
    page.write_text(f"""<!doctype html><html lang="ko"><meta charset="utf-8">
<meta name="viewport" content="width=device-width"><title>HARUHAN 음성 비교</title><style>
body{{font:16px/1.6 -apple-system,sans-serif;background:#FFFAF3;color:#3B302C;max-width:680px;margin:32px auto;padding:0 20px}}
section{{background:#fff;border:1px solid #EFE6DC;border-radius:20px;padding:16px 20px;margin:16px 0}}
h1{{font-size:24px}}h2{{font-size:20px;margin:0}}p{{margin:2px 0 10px;color:#6B5C55}}
.row{{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #F3ECE4}}.row span{{flex:1}}
button{{font:inherit;min-height:44px;padding:0 16px;border:0;border-radius:22px;background:#FDEDE3;color:#8A3A22;font-weight:700;cursor:pointer}}
button.on{{background:#F98066;color:#3B1A10}}</style>
<h1>HARUHAN 음성 비교</h1>
<p>「천천히」는 같은 파일을 0.75배로 재생한 것입니다. 앱의 「ゆっくり」를 이렇게 만들 수 있는지 봐 주세요.</p>
{cards}<script>
const audio = new Audio(); let on;
const clear = () => on && on.classList.remove('on');
audio.onended = clear;
document.querySelectorAll('button').forEach(b => b.onclick = () => {{
  clear(); on = b; b.classList.add('on');
  audio.src = b.dataset.src; audio.preservesPitch = true;
  audio.defaultPlaybackRate = audio.playbackRate = Number(b.dataset.rate); audio.play();
}});
</script></html>""", encoding="utf-8")
    return page


def main() -> None:
    if platform.system() != "Darwin" or platform.machine() != "arm64":
        sys.exit("Apple 실리콘(M1 이후) 맥에서만 실행할 수 있습니다.")
    OUT.mkdir(exist_ok=True)
    voice = mac_voice()
    if voice:
        make_current(voice)
    else:
        print("맥에 한국어 음성이 없어서 A는 건너뜁니다.")
    make_qwen()
    page = make_page(voice)
    print(f"완료: {page}")
    subprocess.run(["open", str(page)], check=False)


if __name__ == "__main__":
    main()
