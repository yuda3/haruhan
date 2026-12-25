# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["mlx-audio==0.6.13", "numpy"]
# ///
"""会話の声の候補を作り、聞き比べるページを開く。Apple シリコンの Mac で動かす。

    uv run scripts/voice/sample.py          A〜E を作る（途中でやめても続きから）
    uv run scripts/voice/sample.py --mine   ハングルの録音の声をまねた F も作る。録音した本人が使うときだけ

候補は samples/ に入り、アプリの音声は変わらない。
"""
import argparse
import gc
import json
import platform
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

from make import HERE, MODEL, RATE, SPEAKER, TAKES, VOICE, tidy

OUT = HERE / "samples"
BASE = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"
DESIGN = "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16"

TEXTS = [
    "안녕하세요", "이거 얼마예요?", "따뜻한 커피 주세요", "저는 여름을 좋아해요", "보고 싶었어요",
    "시간 있으면 뭐 해요?", "추우니까 창문을 닫아 주세요", "미안한데 조금만 더 기다려 줄래요?",
]
NAMES = {
    "A": "지금 목소리", "B": "지금 목소리 · 담백한 아나운서", "C": "지금 목소리 · 밝고 씩씩하게",
    "D": "새 여자 목소리", "E": "새 남자 목소리", "F": "한글을 녹음한 목소리",
}
STYLES = {
    "B": "Read in a plain, neutral, matter-of-fact tone like a news announcer, at a normal pace. "
         "Crisp and professional, not breathy, not soft, not intimate.",
    "C": "Speak brightly and energetically like a cheerful language textbook recording, at a normal pace, "
         "with a firm, clear voice. Not breathy, not intimate.",
}
DESIGNS = {
    "D": "A Korean woman in her thirties, a professional language textbook narrator with a standard Seoul accent. "
         "Clear, firm, medium-pitched voice, friendly but businesslike, even pace. Not breathy, not husky, not sultry.",
    "E": "A Korean man in his thirties, a professional language textbook narrator with a standard Seoul accent. "
         "Clear, warm, medium-pitched voice, friendly but businesslike, even pace. Not breathy, not deep or husky.",
}
# 新しい声は、この文で1度だけ作り、あとの文はその声をまねて読ませる。文ごとに別の人の声になるのを防ぐ
SCRIPT = "안녕하세요. 오늘은 시장에서 쓰는 말을 배워 보겠습니다. 천천히 듣고 따라 읽어 보세요."


def write(path: Path, x: np.ndarray) -> None:
    tmp = path.with_suffix(".tmp")
    with wave.open(str(tmp), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes((x * 32767).astype("<i2").tobytes())
    tmp.replace(path)


def read(m4a: Path) -> np.ndarray:
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "a.wav"
        subprocess.run(["afconvert", "-f", "WAVE", "-d", f"LEI16@{RATE}", "-c", "1", str(m4a), str(wav)], check=True)
        with wave.open(str(wav)) as f:
            return np.frombuffer(f.readframes(f.getnframes()), "<i2").astype(np.float32) / 32768


def speak(path: Path, seed: int, method, **options) -> None:
    import mlx.core as mx

    if path.exists():
        return
    print(f"  {path.stem}", flush=True)
    mx.random.seed(seed)
    parts = list(method(**options))
    if any(p.sample_rate != RATE for p in parts):
        raise ValueError("サンプリング周波数が想定と違います")
    write(path, tidy(np.concatenate([np.array(p.audio) for p in parts])))


def file(voice: str, n: int) -> Path:
    return OUT / f"{voice}{n}.wav"


def load(model: str):
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model

    # 前のモデルを片づけてから読みこむ
    gc.collect()
    mx.clear_cache()
    return load_model(model)


def spoken(text: str) -> str:
    return text if text[-1] in ".?!" else f"{text}."


def missing(voices: list[str]) -> bool:
    return any(not file(v, n).exists() for v in voices for n in range(len(TEXTS)))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--mine", action="store_true")
    mine = parser.parse_args().mine
    if platform.system() != "Darwin" or platform.machine() != "arm64":
        sys.exit("Apple 실리콘(M1 이후) 맥에서만 실행할 수 있습니다.")
    OUT.mkdir(exist_ok=True)
    ids = {t: k for k, t in json.loads((HERE / "texts.json").read_text()).items()}
    takes = json.loads(TAKES.read_text())

    for n, text in enumerate(TEXTS):
        write(file("A", n), read(VOICE / f"{ids[text]}.m4a"))

    if missing(list(STYLES)):
        print("지금 목소리의 말투를 바꾸는 중", flush=True)
        model = load(MODEL)
        for voice, style in STYLES.items():
            for n, text in enumerate(TEXTS):
                speak(file(voice, n), 7 + n, model.generate_custom_voice, text=spoken(text), speaker=SPEAKER,
                      language="Korean", instruct=style, max_tokens=250)
        del model

    refs = {voice: OUT / f"{voice}-ref.wav" for voice in DESIGNS}
    if not all(ref.exists() for ref in refs.values()):
        print("새 목소리를 만드는 중 (처음에는 모델을 내려받습니다)", flush=True)
        model = load(DESIGN)
        for voice, ref in refs.items():
            speak(ref, 7, model.generate_voice_design, text=SCRIPT, language="Korean", instruct=DESIGNS[voice], max_tokens=400)
        del model

    voices = [*DESIGNS, *(["F"] if mine else [])]
    if missing(voices):
        print("새 목소리로 문장을 읽는 중 (처음에는 모델을 내려받습니다)", flush=True)
        model = load(BASE)
        for voice in voices:
            if voice == "F":
                # 単語だけの録音なので、読み方はまねさせず、声の特徴だけを使う
                words = [k for t, k in ids.items() if takes[k].get("recorded") and len(t) > 1]
                gap = np.zeros(int(RATE * 0.15), dtype=np.float32)
                ref = OUT / "F-ref.wav"
                write(ref, np.concatenate([x for k in words for x in (read(VOICE / f"{k}.m4a"), gap)]))
                source = {"ref_audio": str(ref)}
            else:
                source = {"ref_audio": str(refs[voice]), "ref_text": SCRIPT}
            for n, text in enumerate(TEXTS):
                speak(file(voice, n), 7 + n, model.generate, text=spoken(text), lang_code="Korean", max_tokens=250, **source)
        del model

    shown = [v for v in NAMES if not missing([v])]
    page = OUT / "index.html"
    data = json.dumps({"voices": [[v, NAMES[v]] for v in shown], "texts": TEXTS}, ensure_ascii=False)
    page.write_text((HERE / "sample.html").read_text(encoding="utf-8").replace("/*DATA*/null", data), encoding="utf-8")
    print(f"비교 페이지: {page}")
    subprocess.run(["open", str(page)], check=False)


if __name__ == "__main__":
    main()
