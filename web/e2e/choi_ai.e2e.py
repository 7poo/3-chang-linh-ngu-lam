"""
docs/33 mục 5: vai AI trên trình duyệt thật với nhà cung cấp GIẢ chạy tại chỗ. KHÔNG gọi mô hình thật, dữ liệu giả.
Dùng `next dev` vì bản production không nhận địa chỉ thay thế. Chạy từ web/ (không cần build):
  LAC_DIST_DIR=.next-ai python e2e/choi_ai.e2e.py        (cổng 3731)
"""
import importlib.util, json, os, secrets, subprocess, sys, tempfile, threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("man", os.path.join(HERE, "choi_man.e2e.py"))
man = importlib.util.module_from_spec(spec); spec.loader.exec_module(man)
kh = man.kh
kh.PORT = 3731
kh.BASE = f"http://localhost:{kh.PORT}"
check, go = kh.check, kh.go
FAKE = {"mode": "ok", "calls": []}


def story():
    two = lambda i, to: {"id": i, "say": "Con đi lối nào?", "scene": "rung", "choices": [{"id": "x", "label": "Đi trái", "to": to}, {"id": "y", "label": "Đi phải", "to": to}]}
    return {"title": "Đèn trong rừng", "invite": "Mình đi tìm đèn nhé?", "cover": "den-long", "start": "a", "nodes": [
        {"id": "a", "say": "Truyện riêng của con bắt đầu. Bạn đi cùng tên gì?", "ask": {"slot": "ban", "placeholder": "Tên bạn", "ideas": ["Mực", "Bông", "Na"], "to": "b"}},
        two("b", "c"), two("c", "d"), two("d", "e"), two("e", "f"),
        {"id": "f", "say": "Con và {ban} tìm được đèn.", "end": {"title": "Đèn sáng rồi"}}]}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        req = json.loads(self.rfile.read(int(self.headers["content-length"])))
        props = req["output_config"]["format"]["schema"].get("properties", {})
        kind = "review" if "ok" in props else "story" if "nodes" in props else "text"
        FAKE["calls"].append((kind, json.dumps(req, ensure_ascii=False)))
        if FAKE["mode"] == "slow" and kind == "story": time.sleep(25)
        out = {"ok": True} if kind == "review" else story() if kind == "story" else {"text": "Lời này do máy giả viết."}
        if FAKE["mode"] == "junk" and kind != "review": out = {"nodes": "rác"}
        body = json.dumps({"stop_reason": "end_turn", "content": [{"type": "text", "text": json.dumps(out, ensure_ascii=False)}]}).encode()
        try:
            self.send_response(200); self.send_header("content-type", "application/json"); self.send_header("content-length", str(len(body))); self.end_headers(); self.wfile.write(body)
        except OSError: pass


def dev_server(port):
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-db-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32),
               LAC_AI_MODE="live", LAC_AI_PROVIDER="anthropic", LAC_AI_KEY="khoa-gia", LAC_AI_BASE_URL=f"http://127.0.0.1:{port}")
    env.pop("NODE_ENV", None)
    p = subprocess.Popen(f"npx next dev -p {kh.PORT}", shell=True, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(90):
        try: urllib.request.urlopen(kh.BASE + "/api/health", timeout=5); return p
        except Exception: time.sleep(1)
    kh.stop_server(p); raise SystemExit("Máy chủ không lên")


def three(p, hero="Chú ốc sên đưa thư"):
    """Đi tới lúc bé đưa món thứ ba. hero là lời bé tự gõ."""
    go(p, "/choi/phieu-luu/truyen-ba-mon", 1500)
    if p.get_by_role("button", name="Chơi từ đầu").count(): p.get_by_role("button", name="Chơi từ đầu").click()
    p.locator("[data-choice='xua']").click(); p.wait_for_selector("[data-node='nv']")
    p.locator("[data-player] form input").fill(hero); p.locator("[data-player] form button").click()
    if p.locator("[data-safety]").count(): return
    p.wait_for_selector("[data-node='nc']"); p.get_by_role("button", name="Nóc tủ lạnh").click()
    p.wait_for_selector("[data-node='rr']"); p.get_by_role("button", name="Trời mưa toàn thìa").click()


def main():
    fake = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=fake.serve_forever, daemon=True).start()
    srv = dev_server(fake.server_port)
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            size = {"width": 390, "height": 844}
            _, kc = man.family(b, size, ("companion", "companion_ai"))
            K = kc.new_page(); K.set_default_timeout(60000); K.set_default_navigation_timeout(90000)
            errors = []; K.on("pageerror", lambda e: errors.append(str(e)))

            three(K)
            K.wait_for_selector("[data-player^='ai-']")
            check("AI viết được thì bé đọc truyện riêng", "Truyện riêng của con" in K.locator("main").inner_text())
            sent = " ".join(c[1] for c in FAKE["calls"] if c[0] == "story")
            check("Ba món của bé tới được vai viết truyện", "ốc sên" in sent and "Nóc tủ lạnh" in sent)
            check("Không gửi biệt danh của bé", "Mít" not in " ".join(c[1] for c in FAKE["calls"]))
            check("Mỗi truyện chỉ xin một lần và có vai soát", [c[0] for c in FAKE["calls"]].count("story") == 1 and any(c[0] == "review" for c in FAKE["calls"]))
            man.view_shot(K, "ai-1-truyen-rieng")
            n = 0
            while man.advance(K) and n < 20: n += 1
            check("Truyện AI đi được tới kết", "Đèn sáng rồi" in K.locator("main").inner_text())
            man.view_shot(K, "ai-2-ket")

            FAKE["mode"] = "junk"
            three(K); K.wait_for_selector("[data-node='mo']")
            check("AI trả rác: kể bản soạn sẵn, có đủ ba món", all(w in K.locator("main").inner_text() for w in ("ốc sên", "Nóc tủ lạnh", "Trời mưa toàn thìa")))

            FAKE["mode"] = "slow"
            three(K); K.wait_for_selector("[data-cooking]")
            man.view_shot(K, "ai-3-dang-viet")
            check("Đang viết: không tràn ngang, vẫn có lối dừng", kh.overflow(K) <= 1 and K.get_by_role("button", name="Dừng").count() == 1)
            t = time.time(); K.get_by_role("button", name="Kể bản có sẵn").click(); K.wait_for_selector("[data-node='mo']")
            check("Bé không phải chờ AI", time.time() - t < 6)

            FAKE["mode"] = "ok"; FAKE["calls"].clear()
            three(K, man.DANGER)
            check("Câu nguy hiểm: dừng, không gọi AI", K.locator("[data-safety]").count() == 1 and not FAKE["calls"])

            _, kc2 = man.family(b, size, ("companion",))
            N = kc2.new_page(); N.set_default_timeout(60000)
            three(N); N.wait_for_selector("[data-node='mo']")
            check("Ba mẹ chưa bật AI: chơi bản soạn sẵn, không gọi AI", not FAKE["calls"] and not N.locator("[data-cooking]").count())
            check("Không có lỗi JavaScript", not errors, str(errors[:3]))
            b.close()
    finally:
        kh.stop_server(srv); fake.shutdown()
    bad = [r for r in kh.results if not r[1]]
    print(f"\n{len(kh.results) - len(bad)}/{len(kh.results)} đạt. Ảnh: {kh.OUT}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
