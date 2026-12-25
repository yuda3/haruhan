# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""ハングルを読むコースの音を、人の声で録音するページを開く。Mac で動かす。

    uv run scripts/voice/record.py            まだの音を録音する（途中でやめても続きから）
    uv run scripts/voice/record.py 감 강 …     選んだ音だけを録音し直す

画面の文字を読むと、自動で切り取って保存し、次の文字へ進む。
録音した音声は、作った音声（make.py）と同じ名前で assets/voice/ に置きかわる。
"""
import json
import secrets
import shutil
import subprocess
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

import numpy as np

from make import HERE, RATE, TAKES, VOICE, save

PAGE = (HERE / "record.html").read_text(encoding="utf-8")
TOKEN = secrets.token_urlsafe(16)


def level(samples: np.ndarray) -> np.ndarray:
    """音量をそろえ、切り口の雑音が出ないように両端をなめらかにする。"""
    x = samples - samples.mean()
    if np.abs(samples).max() >= 0.99:
        raise ValueError("소리가 너무 커서 깨졌습니다. 마이크에서 조금 떨어져 주세요")
    # 無音の長さで音量が変わらないよう、声のところだけで測る
    voiced = x[np.abs(x) > np.abs(x).max() * 0.1]
    x = x * (0.13 / np.sqrt(np.mean(voiced**2)))
    x = x / max(1.0, np.abs(x).max() / 0.95)
    edge = int(RATE * 0.02)
    ramp = np.linspace(0, 1, edge, dtype=np.float32)
    x[:edge] *= ramp
    x[-edge:] *= ramp[::-1]
    return x


def main() -> None:
    if not shutil.which("afconvert"):
        sys.exit("맥에서만 실행할 수 있습니다.")
    listed = subprocess.run(["node", str(HERE / "list.js"), "--record"], check=True, capture_output=True, text=True)
    texts: dict[str, str] = json.loads(listed.stdout)
    redo = set(sys.argv[1:])
    if unknown := redo - set(texts.values()):
        sys.exit(f"녹음 목록에 없는 글자입니다: {' '.join(sorted(unknown))}")
    if redo:
        texts = {k: t for k, t in texts.items() if t in redo}
    saved: set[str] = set()
    takes: dict[str, dict] = json.loads(TAKES.read_text()) if TAKES.exists() else {}

    def done(key: str) -> bool:
        return key in saved if redo else bool(takes.get(key, {}).get("recorded"))

    class Handler(BaseHTTPRequestHandler):
        def reply(self, status: int, body: bytes, kind: str = "text/plain; charset=utf-8") -> None:
            self.send_response(status)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def key(self) -> str | None:
            """ほかのサイトから書きこまれないよう、このページだけが知る合言葉を確かめる。"""
            query = parse_qs(urlparse(self.path).query)
            key = query.get("id", [""])[0]
            return key if query.get("token") == [TOKEN] and key in texts else None

        def do_GET(self) -> None:
            path = urlparse(self.path).path
            if path == "/" and parse_qs(urlparse(self.path).query).get("token") == [TOKEN]:
                items = [{"id": k, "text": t, "done": done(k)} for k, t in texts.items()]
                data = json.dumps({"token": TOKEN, "rate": RATE, "items": items}, ensure_ascii=False)
                self.reply(200, PAGE.replace("/*DATA*/null", data).encode(), "text/html; charset=utf-8")
            elif path == "/voice" and (key := self.key()) and (VOICE / f"{key}.m4a").exists():
                self.reply(200, (VOICE / f"{key}.m4a").read_bytes(), "audio/mp4")
            else:
                self.reply(404, b"")

        def do_POST(self) -> None:
            key = self.key()
            size = int(self.headers.get("Content-Length", 0))
            if not key or not 0 < size < RATE * 4 * 10:
                return self.reply(400, "잘못된 요청입니다".encode())
            samples = np.frombuffer(self.rfile.read(size), dtype="<f4")
            try:
                seconds = save(VOICE / f"{key}.m4a", level(samples))
            except (ValueError, subprocess.CalledProcessError) as error:
                return self.reply(422, str(error).encode())
            takes[key] = {"take": takes.get(key, {}).get("take", 0) + 1, "seconds": seconds, "recorded": True}
            TAKES.write_text(json.dumps(takes, indent=2) + "\n")
            saved.add(key)
            self.reply(200, b"ok")

        def log_message(self, *_: object) -> None:
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    url = f"http://localhost:{server.server_port}/?token={TOKEN}"
    print(f"녹음 페이지: {url}\n끝나면 여기서 Control+C를 누르세요.", flush=True)
    subprocess.run(["open", url], check=False)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print(f"\n녹음 {sum(map(done, texts))}/{len(texts)}개")


if __name__ == "__main__":
    main()
