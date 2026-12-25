"""
docs/36 mục 6: AI giảng bài và đọc ảnh trên trình duyệt thật, với máy chủ Claude GIẢ chạy tại chỗ. KHÔNG gọi mô hình thật, dữ liệu giả.
Dùng `next dev` vì bản production không nhận địa chỉ thay thế. Chạy từ web/ (không cần build):
  LAC_DIST_DIR=.next-ai python e2e/lac_ai.e2e.py        (cổng 3841)
"""
import base64, importlib.util, json, os, secrets, subprocess, sys, tempfile, threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("man", os.path.join(HERE, "choi_man.e2e.py"))
man = importlib.util.module_from_spec(spec); spec.loader.exec_module(man)
kh = man.kh
kh.PORT = 3841
kh.BASE = f"http://localhost:{kh.PORT}"
check, go = kh.check, kh.go
CALLS = []
SNAIL = "Một con ốc sên bò lên cột cao 10 m, ban ngày bò lên 3 m, ban đêm tụt xuống 2 m. Hỏi sau mấy ngày thì ốc sên lên tới đỉnh?"
AI_LINE = "Mình là máy, có thể sai"
# Ảnh PNG 1x1 giả: máy chủ giả không đọc ảnh, chỉ trả đề soạn sẵn.
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==")


def num(i, **o):
    return {"id": i, "quote": "", "value": "", "calc": "", "unit": "", "as": "decimal", **o}


def step(i, title, say, prompt, answer):
    base = {k: "" for k in ("write", "board", "after_say", "after_write", "draw_say", "draw_board")}
    base.update({k: [] for k in ("reveal", "focus", "targets", "correct", "options", "traps", "after_reveal", "split", "example", "draw_reveal")})
    return {**base, "id": i, "title": title, "say": say, "ask": "number", "prompt": prompt, "answer": answer,
            "hint1": "Con xem lại đề nhé.", "hint2": "Để riêng ngày cuối ra.", "again": "Ngày bò lên, đêm tụt xuống."}


LESSON = {"status": "ok", "reason": "", "subject": "toan", "title": "Ốc sên leo cột", "given": ["Cột cao {a.u}"], "wants": "Tìm số ngày.",
          "nums": [num("a", quote="10 m", value="10", unit="m"), num("b", quote="3 m", value="3", unit="m"), num("c", quote="2 m", value="2", unit="m"),
                   num("up", calc="b - c", unit="m"), num("days", calc="(a - b) / up + 1")],
          "final": ["days"], "boards": [],
          "steps": [step("s1", "Một ngày đêm", "Ngày bò lên, đêm tụt xuống. Một ngày đêm nó lên được mấy mét?", "Một ngày đêm lên mấy mét?", "up"),
                    step("s2", "Số ngày", "Ngày cuối lên tới đỉnh thì không tụt nữa. Con tính số ngày.", "Mất mấy ngày?", "days")],
          "recap": "Để riêng ngày cuối rồi chia đoạn còn lại.", "twin": ""}
PHOTO = {"reason": "", "has_figure": False, "questions": [{"text": "Có 3 hộp, mỗi hộp có ___ cái kẹo. Có tất cả bao nhiêu cái kẹo?",
                                                            "numbers": [{"value": "3", "sure": True}, {"value": "", "sure": False}]}]}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        req = json.loads(self.rfile.read(int(self.headers["content-length"])))
        props = req["output_config"]["format"]["schema"].get("properties", {})
        kind = "lesson" if "status" in props else "solve" if "solvable" in props else "photo" if "questions" in props else "aside" if "on_topic" in props else "review"
        CALLS.append((kind, json.dumps(req, ensure_ascii=False)))
        out = {"lesson": LESSON, "solve": {"solvable": True, "finals": ["(10-3)/(3-2)+1"]}, "photo": PHOTO,
               "aside": {"on_topic": True, "lines": ["Con nhớ ngày cuối nó không tụt nữa."]}, "review": {"ok": True, "doubt": False}}[kind]
        body = json.dumps({"stop_reason": "end_turn", "content": [{"type": "text", "text": json.dumps(out, ensure_ascii=False)}]}).encode()
        try:
            self.send_response(200); self.send_header("content-type", "application/json"); self.send_header("content-length", str(len(body))); self.end_headers(); self.wfile.write(body)
        except OSError: pass


def dev_server(port):
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-db-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32),
               LAC_MEDIA_DIR=tempfile.mkdtemp(prefix="lac-media-"), NEXT_PUBLIC_LAC_READER="1",
               LAC_AI_MODE="live", LAC_AI_PROVIDER="anthropic", LAC_AI_KEY="khoa-gia", LAC_AI_BASE_URL=f"http://127.0.0.1:{port}")
    env.pop("NODE_ENV", None)
    env.setdefault("LAC_DIST_DIR", ".next-ai")
    p = subprocess.Popen(f"npx next dev -p {kh.PORT}", shell=True, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(90):
        try: urllib.request.urlopen(kh.BASE + "/api/health", timeout=5); return p
        except Exception: time.sleep(1)
    kh.stop_server(p); raise SystemExit("Máy chủ không lên")


def ask(p, text):
    go(p, "/hoi-bai", 2000)
    box = p.get_by_label("Câu hỏi của con")
    box.fill(text)
    p.get_by_role("button", name="Gửi", exact=True).click()


def main():
    fake = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=fake.serve_forever, daemon=True).start()
    srv = dev_server(fake.server_port)
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            size = {"width": 390, "height": 844}
            pc, kc = man.family(b, size, ("guidance", "photo", "tutor_ai"))
            K = kc.new_page(); K.set_default_timeout(90000); K.set_default_navigation_timeout(120000)
            errors = []; K.on("pageerror", lambda e: errors.append(str(e)))

            ready = man.api(kc, "GET", "/api/tutor/ready")
            check("Máy chủ báo AI và đọc ảnh dùng được", ready[1] == {"ai": True, "photo": True}, str(ready))

            ask(K, SNAIL)
            K.get_by_text(AI_LINE).wait_for()
            main_text = K.locator("main").inner_text()
            check("Câu không bộ giải nào làm được nhận bài AI, có dòng báo máy có thể sai", "Ốc sên leo cột" in main_text or "Một ngày đêm" in main_text, main_text[:200])
            check("Đã gọi vai viết và lượt giải độc lập", {"lesson", "solve"} <= {c[0] for c in CALLS})
            check("Không gửi biệt danh của bé", "Mít" not in " ".join(c[1] for c in CALLS))
            man.view_shot(K, "ai-bai-1")

            go(K, "/hoi-bai/luyen?anh=chup", 2500)
            K.locator("input[type=file]").set_input_files({"name": "de.png", "mimeType": "image/png", "buffer": PNG})
            K.get_by_role("button", name="Dùng ảnh này").click()
            field = K.get_by_label("Đề bài")
            field.wait_for()
            check("Ảnh được đọc thành đề, số không chắc để trống", "___" in field.input_value() and "còn thiếu" in K.locator("main").inner_text(), field.input_value())
            check("Ảnh được gửi một lần cho vai đọc ảnh", [c[0] for c in CALLS].count("photo") == 1)
            man.view_shot(K, "ai-anh-1")

            n = len(CALLS)
            _, kc2 = man.family(b, size, ("guidance", "photo"))
            N = kc2.new_page(); N.set_default_timeout(90000)
            ask(N, SNAIL)
            N.get_by_test_id("workpad").wait_for()
            check("Ba mẹ chưa bật AI: nói thật, không gọi AI", len(CALLS) == n)
            check("Không có lỗi JavaScript", not errors, str(errors[:3]))
            b.close()
    finally:
        kh.stop_server(srv); fake.shutdown()
    bad = [r for r in kh.results if not r[1]]
    print(f"\n{len(kh.results) - len(bad)}/{len(kh.results)} đạt. Ảnh: {kh.OUT}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
