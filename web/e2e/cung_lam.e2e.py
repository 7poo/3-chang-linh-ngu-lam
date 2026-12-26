"""
docs/40, phía bé: Hôm nay → Cùng làm (soạn cặp lần đầu, lần sau, con tự làm, tưới cây, gấp áo) → ảnh → Nhật ký.
Đếm số lần chạm (không kể các màn ảnh). Mô hình AI là GIẢ chạy tại máy.

Chạy: python e2e/cung_lam.e2e.py   (tự mở máy chủ dev riêng; ảnh việc nhà chỉ có ở next dev)
      LAC_E2E_BASE=http://localhost:3422 LAC_E2E_DB=<tệp sqlite của máy chủ đó> để dùng máy chủ đang mở sẵn (có AI giả).
"""
import json, os, secrets, sqlite3, struct, subprocess, sys, tempfile, threading, time, urllib.request, zlib
from datetime import date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(__file__))
import _kh as kh
from _kh import api, check, overflow

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHONE, WIDE, SMALL = {"width": 390, "height": 844}, {"width": 1440, "height": 900}, {"width": 360, "height": 640}
errors = []
DB = os.environ.get("LAC_E2E_DB") or os.path.join(tempfile.mkdtemp(prefix="lac-cl-"), "db.sqlite")


def demo_family(family, on):
    """Ảnh việc nhà chỉ mở cho nhà giả (docs/40): đánh dấu đúng nhà vừa dựng, trong database của bài kiểm."""
    with sqlite3.connect(DB, timeout=30) as db:
        db.execute("UPDATE families SET is_demo = ? WHERE id = (SELECT family_id FROM children WHERE id = ?)", (1 if on else 0, family))


class FakeModel(BaseHTTPRequestHandler):
    def do_POST(self):
        self.rfile.read(int(self.headers.get("content-length", 0)))
        events = [{"choices": [{"delta": {"content": "noi\nCon thử tìm trong ngăn bàn học trước nhé."}}]}, {"choices": [{"delta": {}, "finish_reason": "stop"}]}]
        body = "".join(f"data: {json.dumps(e, ensure_ascii=False)}\n\n" for e in events) + "data: [DONE]\n\n"
        self.send_response(200); self.send_header("content-type", "text/event-stream"); self.end_headers()
        self.wfile.write(body.encode("utf-8"))
    def log_message(self, *a): pass


def start_server():
    if os.environ.get("LAC_E2E_BASE"): return None
    model = ThreadingHTTPServer(("127.0.0.1", 0), FakeModel)
    threading.Thread(target=model.serve_forever, daemon=True).start()
    env = dict(os.environ, LAC_DB=DB, LAC_SESSION_SECRET=secrets.token_hex(32),
               LAC_MEDIA_DIR=tempfile.mkdtemp(prefix="lac-media-"), LAC_AI_MODE="live", LAC_AI_PROVIDER="deepseek", LAC_AI_KEY="khoa-gia",
               LAC_AI_BASE_URL=f"http://127.0.0.1:{model.server_port}", LAC_AI_MODEL="gia")
    env.pop("NODE_ENV", None)
    env.setdefault("LAC_DIST_DIR", ".next-cunglam")
    p = subprocess.Popen(f"npx next dev -p {kh.PORT}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(90):
        try: urllib.request.urlopen(kh.BASE + "/api/health", timeout=5); return p
        except Exception: time.sleep(1)
    kh.stop_server(p); raise SystemExit("Máy chủ không lên")


def png():
    def chunk(k, d): return struct.pack(">I", len(d)) + k + d + struct.pack(">I", zlib.crc32(k + d))
    raw = b"".join(b"\0" + b"".join(bytes((200, 60 + y, 40 + x)) for x in range(160)) for y in range(120))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 160, 120, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")


class Taps:
    """Đếm lần chạm của con."""
    n = 0
    def __call__(self, loc):
        loc.click(); self.n += 1
tap = Taps()


def watch(page):
    page.set_default_timeout(60000); page.set_default_navigation_timeout(180000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(f"{page.url}: {m.text[:200]}") if m.type == "error" and "status of 40" not in m.text else None)


def shot(page, name, full=False):
    page.wait_for_timeout(700)
    page.screenshot(path=os.path.join(kh.OUT, name + ".png"), full_page=full)


def tiny(page, scope):
    return page.locator(scope).evaluate("""(root) => [...root.querySelectorAll('button, a, input:not([type=file])')]
      .map((e) => [e.getBoundingClientRect(), e.getAttribute('aria-label') || e.textContent])
      .filter(([r]) => r.width && r.height && (r.width < 43.5 || r.height < 43.5)).map(([r, t]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`)""")


def today(K):
    K.goto(kh.BASE + "/hom-nay"); K.get_by_test_id("chores").wait_for(timeout=180000); K.wait_for_timeout(1200)


def screen(K, name):
    K.locator(f"[data-testid=together][data-screen='{name}']").wait_for()


def low(K, name):
    """Màn thấp 360×640: phần giữa không phải cuộn, mọi nút nằm trong màn."""
    K.set_viewport_size(SMALL); K.wait_for_timeout(500)
    bad = K.get_by_test_id("together").evaluate("""(root) => {
      const out = [...root.querySelectorAll('button')].map((b) => [b.textContent, b.getBoundingClientRect()])
        .filter(([, r]) => r.height && (r.bottom > innerHeight + 1 || r.top < -1)).map(([t]) => t);
      const mid = root.querySelector('header').nextElementSibling;
      if (mid.scrollHeight > mid.clientHeight + 1) out.push('cuộn ' + (mid.scrollHeight - mid.clientHeight));
      return out;
    }""")
    check(f"360×640 {name}: không phải cuộn mới thấy nút", not bad and overflow(K) <= 0, str(bad))
    shot(K, f"thap-{name}")
    K.set_viewport_size(PHONE); K.wait_for_timeout(300)


def art_height(K):
    return K.get_by_test_id("together").evaluate("(r) => Math.max(0, ...[...r.querySelectorAll('figure svg, [class*=solo] svg, [class*=bag] svg, img[class*=cheer]')].map((e) => e.getBoundingClientRect().height))")


def give(pc, kid, title, kind="hoc", steps=None):
    st, d = api(pc, "POST", "/api/tasks", {"child_id": kid, "title": title, "kind": kind, "due_date": date.today().isoformat(), "assign": True, **({"steps": steps} if steps else {})}, kh.key())
    check(f"Mẹ giao: {title}", st in (200, 201), str((st, d)))
    return d["id"]


def status(pc, kid, tid):
    d = api(pc, "GET", f"/api/tasks?child_id={kid}&date={date.today().isoformat()}")[1]
    return next(t["status"] for t in d["tasks"] if t["id"] == tid)


def pack(K, pc, kid, tid):
    """Soạn cặp lần đầu rồi lần sau."""
    today(K); shot(K, "be-1-hom-nay-390")
    check("Hôm nay: một việc hình to, hai nút", K.get_by_role("button", name="Cùng làm với Lạc:").count() == 1 and K.get_by_role("button", name="Con tự làm:").count() == 1)
    check("Hôm nay: chạm đủ 44 px", not tiny(K, "[data-testid=today]"), str(tiny(K, "[data-testid=today]")))
    tap.n = 0
    tap(K.get_by_role("button", name="Cùng làm với Lạc:"))
    screen(K, "mon"); shot(K, "be-2-hoi-mon-390")
    names = K.get_by_role("group", name="Chọn môn").get_by_role("button").all_inner_texts()
    check("Ba môn hay gặp đứng đầu, Sử Địa rút nhãn", names[:3] == ["Toán", "Tiếng Việt", "Tiếng Anh"] and "Sử, Địa" in names, str(names))
    low(K, "hoi-mon")
    for s in ("Toán", "Tiếng Việt", "Tiếng Anh"):
        tap(K.get_by_role("group", name="Chọn môn").get_by_role("button", name=s))
    check("Hỏi môn: chạm đủ 44 px", not tiny(K, "[data-testid=together]"), str(tiny(K, "[data-testid=together]")))
    tap(K.get_by_role("button", name="Xong, soạn thôi"))
    screen(K, "sach-1"); shot(K, "be-3-tung-mon-390")
    low(K, "tung-mon")
    check("Màn môn Toán có sách, vở, thước", all(K.get_by_test_id("together").get_by_text(w, exact=True).count() for w in ("Sách Toán", "Vở Toán", "Thước")))

    # Thoát giữa chừng rồi quay lại đúng bước (lần chạm thử này không tính vào số chạm).
    K.get_by_role("button", name="Để sau").click()
    K.get_by_role("button", name="Cùng làm với Lạc:").click()
    screen(K, "sach-1"); check("Quay lại đúng bước", True)

    K.get_by_role("button", name="Con gặp khó").click()
    check("Gặp khó: 2–3 cách gỡ", 2 <= K.get_by_test_id("together").get_by_role("listitem").count() <= 3)
    box = K.get_by_role("textbox", name="Hỏi Lạc")
    if box.count():
        seen = []
        K.on("request", lambda r: seen.append(r.post_data or "") if "/api/lac/chat" in r.url else None)
        box.fill("Con không thấy vở Toán"); K.get_by_role("button", name="Hỏi", exact=True).click()
        K.get_by_test_id("together").get_by_text("ngăn bàn học").first.wait_for()
        check("Hỏi Lạc: gửi kèm việc và bước", bool(seen) and json.loads(seen[0]).get("chore", {}).get("title") == "Soạn cặp cho ngày mai", str(seen)[:200])
        shot(K, "be-4-gap-kho-390")
        before = len(seen)
        box.fill("Có người lạ đòi đưa con đi"); K.get_by_role("button", name="Hỏi", exact=True).click()
        help_ = K.get_by_role("dialog", name="Tìm người lớn"); help_.wait_for()
        check("Câu nguy hiểm: mở Tìm người lớn, không gửi đi", len(seen) == before)
        help_.get_by_role("button", name="Quay lại").click()
    else:
        check("AI bật thì có Hỏi Lạc", False)
    K.get_by_role("button", name="Làm tiếp bước này").click()
    screen(K, "sach-1")

    for sid in ("sach-1", "sach-2", "sach-3", "do-dung"):
        screen(K, sid)
        if sid == "do-dung": shot(K, "be-5-hop-but-390")
        tap(K.get_by_role("button", name="Vào cặp rồi"))
        if sid == "sach-1":
            fly = K.get_by_test_id("together").locator("[data-fly] figure")
            check("Chạm Vào cặp rồi: ba món đang bay vào cặp", fly.count() == 3 and all("fly" in fly.nth(i).evaluate("e => getComputedStyle(e).animationName") for i in range(3)))
            K.wait_for_timeout(420); K.screenshot(path=os.path.join(kh.OUT, "be-5b-dang-bay-390.png"))
    screen(K, "photo"); shot(K, "be-6-anh-mau-390"); low(K, "anh-mau")
    check("Ảnh: có Bỏ qua và nhắc đừng chụp người", K.get_by_role("button", name="Bỏ qua").count() == 1 and "đừng chụp người" in K.get_by_test_id("together").inner_text())
    K.get_by_role("button", name="Mình hiểu rồi").click()
    check("Màn chụp có Bỏ qua", K.get_by_role("button", name="Bỏ qua").count() == 1)
    K.get_by_label("Ảnh việc con làm").set_input_files({"name": "cap.png", "mimeType": "image/png", "buffer": png()})
    check("Xem lại có Bỏ qua", K.get_by_role("button", name="Bỏ qua").count() == 1)
    shot(K, "be-7-xem-anh-390"); low(K, "xem-anh")
    check("Chưa bấm gửi thì việc chưa báo", status(pc, kid, tid) != "child_reported_done")
    K.get_by_role("button", name="Dùng ảnh này").click()
    check("Màn gửi có Bỏ qua", K.get_by_role("button", name="Bỏ qua").count() == 1)
    K.get_by_role("button", name="Gửi ba mẹ").click()
    K.get_by_text("Mình báo ba mẹ rồi").wait_for(); K.wait_for_timeout(600); shot(K, "be-8-da-bao-390")
    check("Đã báo: Lạc to", art_height(K) >= 240, str(art_height(K)))
    low(K, "da-bao")
    tap(K.get_by_role("button", name="Đóng", exact=True).last)
    check(f"Soạn cặp lần đầu ≤ 12 chạm (không kể ảnh): {tap.n}", tap.n <= 12, str(tap.n))
    check("Con báo, ba mẹ chưa xác nhận", status(pc, kid, tid) == "child_reported_done", status(pc, kid, tid))
    r = pc.request.get(kh.BASE + f"/api/tasks/{tid}/photo")
    check("Ba mẹ xem được ảnh con gửi", r.status == 200, str(r.status))

    tid2 = give(pc, kid, "Soạn cặp đi học", "cap")
    today(K); tap.n = 0
    tap(K.get_by_role("button", name="Cùng làm với Lạc:"))
    screen(K, "nho"); shot(K, "be-9-van-vay-390")
    check("Lần sau hỏi Vẫn vậy chứ", "Vẫn vậy chứ" in K.get_by_test_id("together").inner_text())
    low(K, "van-vay")
    K.emulate_media(reduced_motion="reduce")
    tap(K.get_by_role("button", name="Đúng", exact=True))
    screen(K, "sach-1"); K.get_by_role("button", name="Vào cặp rồi").click(); tap.n += 1
    screen(K, "sach-2"); check("Giảm chuyển động: sang màn ngay, không bay", K.get_by_test_id("together").locator("[data-fly]").count() == 0)
    K.emulate_media(reduced_motion="no-preference")
    for sid in ("sach-2", "sach-3", "do-dung"):
        screen(K, sid); tap(K.get_by_role("button", name="Vào cặp rồi"))
    screen(K, "photo")
    tap(K.get_by_role("button", name="Bỏ qua"))
    K.get_by_text("Mình báo ba mẹ rồi").wait_for()
    tap(K.get_by_role("button", name="Đóng", exact=True).last)
    check(f"Soạn cặp lần sau ≤ 8 chạm: {tap.n}", tap.n <= 8, str(tap.n))
    check("Bỏ qua ảnh vẫn báo xong", status(pc, kid, tid2) == "child_reported_done")


def chores(K, pc, kid):
    noted = give(pc, kid, "Soạn cặp sáng thứ Hai", "cap", ["Lấy sách vở", "Đặt vào cặp", "Mang áo mưa"])
    today(K)
    K.get_by_role("button", name="Cùng làm với Lạc:").click()
    screen(K, "nho"); K.get_by_role("button", name="Đúng", exact=True).click()
    for sid in ("sach-1", "sach-2", "sach-3", "do-dung"):
        screen(K, sid); K.get_by_role("button", name="Vào cặp rồi").click()
    screen(K, "dan")
    words = K.get_by_test_id("together").inner_text()
    check("Ba mẹ dặn thêm: một màn trước ảnh, chỉ dòng khác bước mẫu", "Mẹ dặn thêm" in words and "Mang áo mưa" in words and "Lấy sách vở" not in words)
    shot(K, "be-18-me-dan-them-390"); low(K, "me-dan")
    K.get_by_role("button", name="Xong rồi", exact=True).click()
    screen(K, "photo"); K.get_by_role("button", name="Bỏ qua").click()
    K.get_by_role("button", name="Đóng", exact=True).last.click()
    check("Soạn cặp có lời dặn vẫn báo xong", status(pc, kid, noted) == "child_reported_done")

    water = give(pc, kid, "Tưới cây")
    today(K); tap.n = 0
    tap(K.get_by_role("button", name="Cùng làm với Lạc:"))
    screen(K, "dat"); shot(K, "be-10-tuoi-hoi-390"); low(K, "tuoi-hoi")
    tap(K.get_by_role("button", name="Đất khô"))
    for sid in ("lay", "tuoi", "xem"):
        screen(K, sid)
        if sid == "tuoi":
            shot(K, "be-11-tuoi-390"); low(K, "tuoi")
            check("Hình chính cao 240–300 px", 240 <= art_height(K) <= 301, str(art_height(K)))
        tap(K.locator("[data-testid=together] footer button").first)
    screen(K, "photo"); tap(K.get_by_role("button", name="Bỏ qua"))
    tap(K.get_by_role("button", name="Đóng", exact=True).last)
    check(f"Tưới cây làm trọn bằng ngón tay: {tap.n} chạm", status(pc, kid, water) == "child_reported_done", status(pc, kid, water))

    fold = give(pc, kid, "Gấp quần áo")
    today(K)
    K.get_by_role("button", name="Cùng làm với Lạc:").click()
    screen(K, "loai"); shot(K, "be-12-gap-chon-390")
    K.get_by_role("button", name="Nhờ người lớn").click()
    check("Nhờ người lớn: nhắc gọi, việc chờ con", K.get_by_text("Con gọi ba mẹ").count() == 1)
    K.get_by_role("button", name="Làm tiếp", exact=True).click()
    K.get_by_role("button", name="Áo", exact=True).click()
    for sid in ("gap", "chong", "cat"):
        screen(K, sid)
        if sid == "gap": shot(K, "be-13-gap-390"); low(K, "gap")
        K.locator("[data-testid=together] footer button").first.click()
    screen(K, "photo"); K.get_by_role("button", name="Bỏ qua").click()
    K.get_by_role("button", name="Đóng", exact=True).last.click()
    check("Gấp áo làm trọn", status(pc, kid, fold) == "child_reported_done", status(pc, kid, fold))

    real = give(pc, kid, "Rửa bát")
    demo_family(kid, False)
    today(K); K.get_by_role("button", name="Con tự làm:").click()
    K.get_by_text("Mình báo ba mẹ rồi").wait_for()
    words = K.get_by_test_id("together").inner_text()
    check("Không gửi được ảnh: bỏ hẳn các màn ảnh, báo xong luôn", "Bỏ qua" not in words and "Chụp" not in words and status(pc, kid, real) == "child_reported_done", words[:200])
    shot(K, "be-19-khong-anh-390")
    K.get_by_role("button", name="Đóng", exact=True).last.click()
    demo_family(kid, True)

    mine = give(pc, kid, "Cho cá ăn")
    today(K); tap.n = 0
    tap(K.get_by_role("button", name="Con tự làm:"))
    screen(K, "photo"); tap(K.get_by_role("button", name="Bỏ qua"))
    tap(K.get_by_role("button", name="Đóng", exact=True).last)
    check(f"Con tự làm ≤ 4 chạm: {tap.n}", tap.n <= 4 and status(pc, kid, mine) == "child_reported_done", str(tap.n))
    give(pc, kid, "Xếp sách lên kệ"); give(pc, kid, "Quét nhà")
    today(K); K.get_by_role("button", name="Vui", exact=True).click()
    shot(K, "be-14-hom-nay-day-390", True)
    more = K.get_by_role("button", name="Xem thêm")
    check("Nhiều việc: hiện tối đa 4 thẻ, còn lại Xem thêm", more.count() == 1 and K.locator("[data-testid=chores] li").count() == 4, str(K.locator("[data-testid=chores] li").count()))
    K.set_viewport_size(WIDE); shot(K, "be-14-hom-nay-day-1440")
    K.set_viewport_size(SMALL); check("Hôm nay 360 px không tràn ngang", overflow(K) <= 0, str(overflow(K)))
    K.evaluate("document.querySelector('main').scrollTo(0, 0)"); K.wait_for_timeout(300)
    low_y = K.get_by_role("button", name="Cùng làm với Lạc:").bounding_box()
    check("Hôm nay 360×640: nút Cùng làm thấy ngay", low_y["y"] + low_y["height"] <= 640 - 70, str(low_y))
    shot(K, "thap-hom-nay")
    K.get_by_role("button", name="Cùng làm với Lạc:").click(); K.wait_for_timeout(800)
    check("Cùng làm 360×640: nút lớn thấy ngay", K.locator("[data-testid=together] footer button").first.is_visible() and overflow(K) <= 0)
    shot(K, "be-15-cung-lam-360")
    K.set_viewport_size(WIDE); shot(K, "be-15-cung-lam-1440")
    K.get_by_role("button", name="Đóng", exact=True).first.click()
    K.set_viewport_size(PHONE)


def diary(K, pin):
    today(K); K.get_by_role("link", name="Nhật ký của con").click()
    D = K.get_by_test_id("diary"); D.get_by_role("button", name="Cất riêng").wait_for()
    text = D.inner_text()
    check("Nhật ký nói rõ ai không đọc, ai cầm máy thì thấy", "Ba mẹ và Lạc không đọc trang này" in text and "Ai cầm máy" in text and "Riêng con" not in text)
    check("Nhật ký: Cần người lớn luôn thấy", D.get_by_role("button", name="Cần người lớn").is_visible())
    D.get_by_role("button", name="Vui nhất").click()
    D.get_by_role("button", name="Vẽ", exact=True).click()
    pad = D.get_by_test_id("pad")

    def stroke(points, colour):
        D.get_by_role("button", name=f"Màu {colour}").click()
        pad.scroll_into_view_if_needed(); b = pad.bounding_box()
        K.mouse.move(b["x"] + b["width"] * points[0][0], b["y"] + b["height"] * points[0][1]); K.mouse.down()
        for x, y in points[1:]:
            K.mouse.move(b["x"] + b["width"] * x, b["y"] + b["height"] * y, steps=6)
        K.mouse.up()
    stroke([(.08, .85), (.35, .65), (.65, .85), (.92, .7)], "xanh lá")
    stroke([(.75, .2), (.85, .15), (.88, .3), (.77, .34), (.75, .2)], "vàng")
    stroke([(.35, .65), (.4, .35), (.45, .65)], "xanh dương")
    stroke([(.1, .1), (.3, .12)], "đỏ")
    D.get_by_role("button", name="Hoàn tác").click()
    check("Vẽ và hoàn tác", pad.locator("polyline").count() == 3, str(pad.locator("polyline").count()))
    check("Trang chỉ có tranh: mời con đưa máy cho ba mẹ xem, không gửi được", "đưa máy cho ba mẹ xem" in D.inner_text() and D.get_by_role("button", name="Cho ba mẹ đọc").is_disabled())
    D.get_by_role("textbox").fill("Hôm nay con vui khi đi thả diều với em.")
    check("Nhật ký: chạm đủ 44 px", not tiny(K, "[data-testid=diary]"), str(tiny(K, "[data-testid=diary]")))
    shot(K, "be-16-nhat-ky-ve-390", True)
    D.get_by_role("button", name="Cho ba mẹ đọc").click()
    check("Hỏi lại, hiện đúng trang sẽ gửi và ai đọc", "Ba mẹ của con sẽ đọc" in D.inner_text() and "thả diều" in D.locator("blockquote").inner_text())
    check("Có tranh thì nói rõ chỉ gửi phần chữ", "Chỉ gửi phần chữ" in D.inner_text())
    D.get_by_role("button", name="Giữ lại").click()
    D.get_by_role("button", name="Cất riêng").click()
    D.get_by_text("Đã cất riêng.").wait_for()
    check("Trang cũ chưa mở khi chưa nhập mã", D.get_by_role("list").count() == 0)
    D.get_by_role("button", name="Xem trang cũ").click()
    D.get_by_label("Nhập mã của con").fill("0000" if pin != "0000" else "1111"); D.get_by_role("button", name="Mở", exact=True).click()
    D.get_by_role("alert").wait_for()
    D.get_by_label("Nhập mã của con").fill(pin); D.get_by_role("button", name="Mở", exact=True).click()
    old = D.get_by_role("region", name="Trang cũ").get_by_role("listitem").first
    old.wait_for(); old.get_by_role("button").click()
    art = D.get_by_role("article")
    check("Trang cũ có hình và chữ", art.locator("polyline").count() == 3 and "thả diều" in art.inner_text())
    shot(K, "be-17-trang-cu-390", True)
    K.set_viewport_size(WIDE); shot(K, "be-17-nhat-ky-1440")
    K.set_viewport_size(SMALL); check("Nhật ký 360 px không tràn ngang", overflow(K) <= 0, str(overflow(K)))
    K.reload(); D.get_by_role("button", name="Cất riêng").wait_for(); K.wait_for_timeout(600)
    y = D.get_by_role("button", name="Cất riêng").bounding_box()
    check("Nhật ký 360×640: nút Cất riêng thấy ngay", y["y"] + y["height"] <= 640 - 70, str(y))
    shot(K, "thap-nhat-ky")
    K.set_viewport_size(PHONE)

    K.clock.install()
    K.reload(); D.get_by_role("button", name="Cất riêng").wait_for()
    D.get_by_role("textbox").fill("chữ này phải biến mất")
    K.clock.fast_forward("02:05")
    D.get_by_text("Sổ đã đóng lại.").wait_for()
    check("Yên 2 phút thì sổ đóng, chữ không còn", "chữ này phải biến mất" not in K.content())


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            pc = b.new_context(viewport=PHONE, locale="vi-VN"); kc = b.new_context(viewport=PHONE, locale="vi-VN")
            check("Dựng nhà giả", api(pc, "POST", "/api/auth/register", {"login": "cl" + secrets.token_hex(4), "pin": "123456", "familyName": "Nhà Mít"})[0] == 201)
            kid = api(pc, "POST", "/api/family/children", {"nickname": "Mít", "age": 9})[1]["child"]["id"]
            for purpose in ("guidance", "companion", "companion_ai", "growth_journal", "photo"):
                st = api(pc, "PATCH", f"/api/consent/{kid}", {"purpose": purpose, "status": "granted", "policy_version": "p0.1"})[0]
                check(f"Ba mẹ bật quyền {purpose}", st == 200, str(st))
            demo_family(kid, True)
            bag = give(pc, kid, "Soạn cặp cho ngày mai", "cap")
            acc = api(pc, "POST", f"/api/family/children/{kid}/account", {"sessionMinutes": 60})[1]
            api(kc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})
            K = kc.new_page(); watch(K)
            for part in (lambda: pack(K, pc, kid, bag), lambda: chores(K, pc, kid), lambda: diary(K, acc["pin"])):
                try: part()
                except Exception as e:
                    check("Chạy hết phần", False, str(e)[:400]); shot(K, "loi")
            try:
                # Con cầm máy ba mẹ đưa (chưa có tài khoản riêng) thì không có mã để mở trang cũ.
                kid2 = api(pc, "POST", "/api/family/children", {"nickname": "Na", "age": 8})[1]["child"]["id"]
                api(pc, "PATCH", f"/api/consent/{kid2}", {"purpose": "growth_journal", "status": "granted", "policy_version": "p0.1"})
                st = api(pc, "POST", f"/api/family/children/{kid2}/session", {"ttlMinutes": 30, "purposes": ["growth_journal"]})[0]
                check("Ba mẹ đưa máy cho con chưa có tài khoản", st < 300, str(st))
                N = pc.new_page(); watch(N)
                N.goto(kh.BASE + "/nhat-ky"); D = N.get_by_test_id("diary")
                D.get_by_role("button", name="Xem trang cũ").click()
                D.get_by_label("Nhập mã của con").fill("1234"); D.get_by_role("button", name="Mở", exact=True).click()
                D.get_by_role("alert").wait_for()
                words = D.get_by_role("alert").inner_text()
                check("Chưa có mã riêng: nói dễ hiểu", "chưa có mã riêng" in words and "Gia đình" in words and "409" not in words, words)
                D.get_by_role("alert").scroll_into_view_if_needed(); shot(N, "be-20-chua-co-ma-390")
            except Exception as e:
                check("Chạy hết phần chưa có mã", False, str(e)[:400])
            check("Không có lỗi trang hay lỗi console", not errors, str(errors[:5]))
            b.close()
    finally:
        kh.stop_server(srv)
    bad = [r for r in kh.results if not r[1]]
    print(f"\n{len(kh.results) - len(bad)}/{len(kh.results)} đạt. Ảnh: {kh.OUT}")
    sys.exit(1 if bad else 0)


main()
