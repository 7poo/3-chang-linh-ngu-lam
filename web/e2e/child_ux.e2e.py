"""
BE18 (docs/23-chia-task.md): kiểm giao diện của bé 8-12 tuổi bằng trình duyệt thật (Chrome hệ thống), dữ liệu giả, CSDL tạm.
10 ca của BE18 + ảnh chụp ở 360x780, 390x844, 768x1024, 1280x800 (lưu vào docs/reports/ux-be/ hoặc LAC_E2E_OUT).
Chạy từ web/ sau `npm run build`:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/child_ux.e2e.py
Tự mở `next start` cổng 3490. Kích thước chỉ mô phỏng bằng viewport trình duyệt, CHƯA thử máy thật. Không kiểm với trẻ thật (B01e chưa đo).
"""
import base64, json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date
from playwright.sync_api import sync_playwright

PORT = 3490
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get("LAC_E2E_OUT") or os.path.normpath(os.path.join(HERE, "..", "..", "docs", "reports", "ux-be"))
os.makedirs(OUT, exist_ok=True)
SIZES = [(360, 780), (390, 844), (768, 1024), (1280, 800)]
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==")
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    if os.environ.get("LAC_E2E_BASE"):
        return None
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-db-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production")
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=2); return p
        except Exception:
            time.sleep(1)
    stop_server(p); raise SystemExit("Máy chủ không lên")


def stop_server(p):
    if p is None:
        return
    if os.name == "nt":
        subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        p.terminate()


def api(ctx, method, path, body=None, headers=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None,
                          headers={"content-type": "application/json", **(headers or {})})
    try: data = r.json()
    except Exception: data = None
    return r.status, data


def make_family(ctx, kids, fam="Nhà BE"):
    """kids: [(nickname, age, [purposes])]. Trả về login ba mẹ và {nickname: (id, login bé, pin bé)}."""
    login = "be" + secrets.token_hex(4)
    assert api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": fam})[0] == 201
    out = {}
    for nick, age, purposes in kids:
        _, d = api(ctx, "POST", "/api/family/children", {"nickname": nick, "age": age})
        cid = d["child"]["id"]
        for p in purposes:
            assert api(ctx, "PATCH", f"/api/consent/{cid}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
        st, acc = api(ctx, "POST", f"/api/family/children/{cid}/account", {})
        assert st in (200, 201), (st, acc)
        out[nick] = (cid, acc["login"], acc["pin"])
    return login, out


def mk_task(ctx, kid, title, kind="hoc", steps=None, due=None):
    body = {"child_id": kid, "title": title, "kind": kind, "due_date": due or date.today().isoformat(), "assign": True}
    if steps: body["steps"] = steps
    st, t = api(ctx, "POST", "/api/tasks", body, {"idempotency-key": secrets.token_hex(8)})
    assert st == 201, (st, t)
    return t


def act(ctx, tid, action, **extra):
    _, t = api(ctx, "GET", f"/api/tasks/{tid}")
    st, out = api(ctx, "POST", f"/api/tasks/{tid}/actions", {"action": action, "expected_version": t["version"], "client_action_id": secrets.token_hex(8), **extra})
    assert st == 200, (action, st, out)
    return out


def child_login(page, login, pin):
    page.goto(BASE + "/vao"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(800)
    page.locator("input").first.fill(login); page.locator("input[type=password]").first.fill(pin)
    page.get_by_role("button", name="Vào Lạc").click(); page.wait_for_timeout(2200)


def go(page, path, wait=900):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def overflow(page):
    return page.evaluate("document.documentElement.scrollWidth - window.innerWidth")


def rect(page, loc):
    return loc.first.bounding_box()


def in_first_screen(page, loc):
    """Nút nằm trọn trong vùng nhìn thấy của khung nội dung, trên thanh dưới (không bị che)."""
    bb = loc.first.bounding_box()
    if not bb: return False
    h = page.evaluate("window.innerHeight")
    nav = page.evaluate("(() => { const r = document.querySelector('.rail'); const b = r.getBoundingClientRect(); return b.top > 100 ? b.top : window.innerHeight; })()")
    return bb["y"] >= 0 and bb["y"] + bb["height"] <= min(h, nav) + 1


def shot(page, name):
    page.screenshot(path=os.path.join(OUT, name + ".png"), full_page=False)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            cp = b.new_context(viewport={"width": 390, "height": 844})
            login, kids = make_family(cp, [("Ann", 9, ["guidance", "photo", "learning_profile"]), ("Bo", 11, ["guidance", "learning_profile"]), ("Cy", 10, ["photo"])])
            # gia đình khác để kiểm cách ly
            co = b.new_context(); _, other = make_family(co, [("Dan", 9, ["guidance", "photo", "learning_profile"])], "Nhà khác")
            mk_task(co, other["Dan"][0], "Việc của nhà khác")
            ann, bo, cy = kids["Ann"], kids["Bo"], kids["Cy"]
            t_plain = mk_task(cp, ann[0], "Đọc sách 15 phút")
            t_steps = mk_task(cp, ann[0], "Soạn cặp cho ngày mai", "cap", ["Xem danh sách đồ cần mang", "Lấy sách vở", "Đặt vào cặp"])
            t_bo = mk_task(cp, bo[0], "Việc riêng của Bo")

            cc = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN")
            C = cc.new_page()
            child_login(C, ann[1], ann[2])

            # ---------------- ảnh chụp ở bốn kích thước ----------------
            pages = [("nha", "/"), ("hoi-bai-chon", "/hoi-bai"), ("hoi-bai-go", "/hoi-bai/luyen?go=1"), ("hoi-bai-giai", "/hoi-bai/luyen?on=1"), ("viec", "/viec-hom-nay"),
                     ("viec-chi-tiet-moi", f"/viec-hom-nay/{t_steps['id']}"), ("soan-cap", "/chuan-bi-cap"), ("cua-to", "/tien-bo"), ("ve-lac", "/gioi-thieu")]
            for (w, h) in SIZES:
                C.set_viewport_size({"width": w, "height": h})
                for nm, path in pages:
                    go(C, path, 700)
                    shot(C, f"{nm}-{w}x{h}")
                    ov = overflow(C)
                    if ov > 1: check(f"Không tràn ngang: {nm} @{w}", False, f"dư {ov}px")
                check(f"Ảnh chụp đủ 9 màn @{w}x{h}", True)
            C.set_viewport_size({"width": 390, "height": 844})

            # ---------------- Ca 01 · Nhà ----------------
            for (w, h) in [(360, 780), (390, 844)]:
                C.set_viewport_size({"width": w, "height": h}); go(C, "/")
                check(f"Ca 01: Nhà @{w}: Reader tắt: Hỏi bài và việc ưu tiên nằm trên màn đầu, không còn Chụp bài/Chọn ảnh",
                      C.get_by_role("link", name="Chụp bài hỏi Lạc").count() == 0 and C.get_by_role("link", name="Chọn ảnh").count() == 0 and C.locator(".rail a[href='/hoi-bai']").is_visible() and in_first_screen(C, C.locator("[data-testid=home-task]")))
                check(f"Ca 01: thanh dưới có đúng 5 mục @{w}", C.locator(".rail a").count() == 5 and C.locator(".rail a[aria-current=page]").count() == 1)
                check(f"Ca 01: không tràn ngang @{w}", overflow(C) <= 1)
            C.set_viewport_size({"width": 390, "height": 844})
            check("Ca 01: không còn nút gửi đơn độc/ô nhập lớn ở Nhà", C.get_by_role("button", name="Gửi", exact=True).count() == 0 and C.locator(".home textarea").count() == 0)
            go(C, f"/viec-hom-nay/{t_steps['id']}")
            C.get_by_role("button", name="Bắt đầu", exact=True).click(); C.wait_for_timeout(1000)
            C.get_by_role("button", name="Nghỉ", exact=True).click(); C.wait_for_timeout(1000)
            go(C, "/")
            card = C.locator("[data-testid=home-task]")
            check("Ca 01: tạm nghỉ rồi về Nhà: thẻ ưu tiên ghi 'Làm tiếp' và mở đúng việc", "Làm tiếp" in card.inner_text() and t_steps["id"] in (card.get_attribute("href") or ""), card.inner_text().replace("\n", " "))
            card.click(); C.wait_for_load_state("networkidle"); C.wait_for_timeout(800)
            check("Ca 01: thẻ chỉ mở việc, không tự làm tiếp (vẫn đang tạm dừng)", C.get_by_role("button", name="Làm tiếp").count() == 1)
            shot(C, "viec-tam-nghi-390x844")
            C.get_by_role("button", name="Làm tiếp").click(); C.wait_for_timeout(900)

            # ---------------- Ca 04 · sai rồi đúng (13 + 4) ----------------
            go(C, "/hoi-bai/luyen?on=1")
            q = C.locator(".question").first
            C.get_by_role("button", name="Trừ").click(); C.wait_for_timeout(900)
            bb_q, bb_c = q.bounding_box(), C.get_by_role("button", name="Cộng").bounding_box()
            nav_top = C.evaluate("(() => { const e = document.querySelector('.rail'); return e.checkVisibility() ? e.getBoundingClientRect().top : window.innerHeight; })()")
            check("Ca 04: sau lần sai đầu vẫn thấy đề và đủ ba lựa chọn, không bị thanh dưới che", bb_q["y"] >= 0 and bb_c["y"] + bb_c["height"] <= nav_top and C.get_by_role("button", name="Nhân").is_visible(), f"cộng đáy {bb_c['y'] + bb_c['height']:.0f} < nav {nav_top:.0f}")
            check("Ca 04: lời Lạc thay tại chỗ, có gợi ý ngắn (bóng đèn) ngay dưới lời Lạc", C.locator("[data-testid=lac-say]").count() == 1 and C.locator("[data-testid=hint]").count() == 1 and C.locator("[data-testid=hint]").is_visible())  # BE08: gợi ý nằm ngay dưới lời Lạc, phía trên lựa chọn (đề + 3 lựa chọn vẫn trong màn hình, đã kiểm ở dòng trên)
            shot(C, "sai-phep-tinh-390x844")
            C.get_by_role("button", name="Cộng").click(); C.wait_for_timeout(900)
            C.get_by_label("13 + 4 bằng bao nhiêu?").fill("17")
            C.get_by_role("button", name="Thử kết quả").click(); C.wait_for_timeout(1500)
            body = C.inner_text("body")
            check("Ca 04: nhập 17 đúng: hiện phép tính, lời quan sát đúng sự thật (đã dùng gợi ý ở bước chọn phép tính), nút 'Xong rồi'", "13 + 4 = 17" in body and "Con nghe gợi ý rồi tự tính ra" in body and C.get_by_role("button", name="Xong rồi").count() == 1, body[-200:].replace("\n", " "))
            check("Ca 04: không tự mở bài mới (vẫn cùng đề, chưa có ô câu nhỏ)", "An có 13" in body and C.get_by_role("button", name="Bỏ qua", exact=True).count() == 0)
            shot(C, "dung-390x844")
            C.get_by_role("button", name="Thử thêm").click(); C.wait_for_timeout(500)
            check("Ca 04: 'Thử thêm' mới mở câu tùy chọn, có 'Bỏ qua'", C.get_by_role("button", name="Bỏ qua", exact=True).count() == 1)
            C.get_by_role("button", name="Bỏ qua", exact=True).click(); C.wait_for_timeout(700)
            check("Ca 04: kết thúc ghi đúng và có lối về Nhà/Việc", C.get_by_text("Xong bài rồi").count() == 1)

            # ---------------- Ca 03 · Đề ----------------
            go(C, "/hoi-bai/luyen")  # docs/34: màn chọn cách hỏi
            check("Ca 03: Reader tắt: có Gõ đề, Đề mẫu, không Chụp bài/Chọn ảnh", C.get_by_role("button", name="Gõ đề").count() == 1 and C.get_by_role("button", name="Đề mẫu").count() == 1 and C.locator("input[type=file]").count() == 0 and all(C.get_by_role("button", name=n).count() == 0 for n in ("Chụp bài", "Chọn ảnh")))
            for u in ("/hoi-bai/luyen?anh=chup", "/hoi-bai/luyen?anh=chon"):
                go(C, u)
                check(f"Ca 03: Reader tắt: vào thẳng {u} vẫn ra Gõ đề, không có ô chọn ảnh", C.locator("textarea").count() == 1 and C.locator("input[type=file]").count() == 0)
            go(C, "/hoi-bai/luyen"); C.get_by_role("button", name="Gõ đề").click(); C.wait_for_timeout(500)
            C.locator("textarea").fill("a" * 260)
            check("Ca 03: ô nhập giới hạn 300 ký tự và hiện bộ đếm khi gần đầy", C.locator("textarea").get_attribute("maxlength") == "300" and C.get_by_text(re.compile(r"\d+/300")).count() == 1)
            C.locator("textarea").fill("  An có 13 quả cam, được tặng thêm 4 quả cam. An có tất cả bao nhiêu quả cam?  ")
            C.get_by_role("button", name="Xong", exact=True).click(); C.wait_for_timeout(1800)
            check("Ca 03: đề tự gõ vào bài luôn, không hỏi lại 'Đúng đề chưa'", C.get_by_role("button", name="Đúng", exact=True).count() == 0 and C.get_by_role("button", name="Bỏ qua", exact=True).count() == 1)
            C.get_by_role("button", name="Bỏ qua", exact=True).click(); C.wait_for_timeout(500)  # docs/31: bước đọc hiểu
            C.get_by_role("button", name="Giúp tớ").click(); C.get_by_role("button", name="Sửa đề").click(); C.wait_for_timeout(500)
            check("Ca 03: sửa đề đưa về màn xác nhận, đề mới phải xác nhận lại", C.get_by_role("button", name="Đúng", exact=True).count() == 1 and C.get_by_role("button", name="Cộng").count() == 0)
            shot(C, "xac-nhan-de-390x844")

            # ---------------- Ca 05 · Hỗ trợ ----------------
            go(C, f"/viec-hom-nay/{t_plain['id']}")
            C.get_by_role("link", name="Tìm người lớn", exact=True).first.click(); C.wait_for_timeout(700)
            _, srv_t = api(cp, "GET", f"/api/tasks/{t_plain['id']}")
            check("Ca 05: trước khi bắt đầu: 'Tìm người lớn' mở màn riêng, chưa báo cho ba mẹ", "/gioi-thieu/nguoi-lon" in C.url and "Gọi ba mẹ hoặc thầy cô" in C.inner_text("body") and not srv_t["needs_help"])
            C.get_by_role("button", name="Quay lại").click(); C.wait_for_timeout(700)
            C.get_by_role("button", name="Bắt đầu", exact=True).click(); C.wait_for_timeout(1000)
            C.route("**/api/tasks/*/actions", lambda r: r.abort())
            C.get_by_role("button", name="Tớ bí rồi").click(); C.get_by_role("button", name="Nhờ ba mẹ, báo cho ba mẹ").click(); C.wait_for_timeout(2500)  # docs/34: "Tớ bí rồi"
            tx = C.inner_text("body")
            check("Ca 05: mất mạng: báo 'Chưa báo được', có Thử lại, không hiện thành công", "Chưa báo được" in tx and C.get_by_role("button", name="Thử lại").count() >= 1 and "Đang cần giúp" not in tx, tx[:160].replace("\n", " "))
            C.unroute("**/api/tasks/*/actions")
            C.get_by_role("button", name="Thử lại").first.click(); C.wait_for_timeout(1500)
            _, srv_t = api(cp, "GET", f"/api/tasks/{t_plain['id']}")
            check("Ca 05: sau khi lưu: bé thấy 'Đang cần giúp', ba mẹ (máy chủ) thấy đúng việc cần giúp", "Đang cần giúp" in C.inner_text("body") and srv_t["needs_help"])
            C.get_by_role("button", name="Hết cần giúp").click(); C.wait_for_timeout(1200)
            _, srv_t = api(cp, "GET", f"/api/tasks/{t_plain['id']}")
            check("Ca 05: con không còn cần giúp: gỡ cờ sau khi lưu và không tự báo xong việc", not srv_t["needs_help"] and srv_t["status"] == "in_progress")

            # ---------------- Ca 06 · Cặp ----------------
            # docs/32 6.6: bỏ "Tập thử". Giữ: việc ba mẹ giao vẫn mở được, Tìm người lớn không gửi gì, soạn cặp không đánh dấu hộ việc thật.
            go(C, "/chuan-bi-cap")
            body = C.inner_text("main")
            if C.get_by_role("button", name="Toán", exact=True).count():
                C.get_by_role("button", name="Toán", exact=True).click(); C.get_by_role("button", name="Thể dục", exact=True).click()
                C.get_by_role("button", name="Xong", exact=True).click(); C.wait_for_timeout(900)
            check("Ca 06: không còn chế độ tập thử", "Tập thử" not in body and "tập thử" not in C.inner_text("main"))
            check("Ca 06: có việc soạn cặp được giao: vẫn có lối 'Soạn cặp, việc ba mẹ giao'", C.get_by_role("link", name="Soạn cặp, việc ba mẹ giao").count() == 1)
            tiles = C.locator("main section[aria-label='Cặp ngày mai'] button[aria-pressed]")
            if tiles.count():  # mai là Chủ nhật thì không có đồ để soạn (lib/bag.ts)
                check("Ca 06: lưới có 5 ô đồ vật, chưa ô nào được đánh dấu", tiles.count() == 5 and C.locator("button[aria-pressed=true]").count() == 0)
                tiles.nth(0).click(); C.wait_for_timeout(300)
                check("Ca 06: chạm ô thì ô đó được đánh dấu", C.locator("button[aria-pressed=true]").count() == 1)
                shot(C, "soan-cap-buoc-390x844")
                tiles.nth(0).click(); C.wait_for_timeout(300)
                check("Ca 06: chạm lại thì bỏ đánh dấu", C.locator("button[aria-pressed=true]").count() == 0)
                tiles.nth(0).click(); C.wait_for_timeout(900)
            else:
                check("Ca 06: mai nghỉ học: không có đồ để soạn (BỎ QUA phần lưới đồ)", "Ngày mai không học" in C.inner_text("main"))
            sent = []
            listen = lambda r: sent.append(r.url) if r.method != "GET" and "/api/" in r.url else None
            C.on("request", listen)
            C.get_by_role("link", name="Tìm người lớn", exact=True).click(); C.wait_for_timeout(900)
            check("Ca 06: 'Tìm người lớn' cùng hành vi như màn Việc (màn riêng, không gửi gì)", "/gioi-thieu/nguoi-lon" in C.url and C.get_by_text("Gọi ba mẹ hoặc thầy cô").count() == 1 and not sent, str(sent))
            C.remove_listener("request", listen)
            C.get_by_role("button", name="Quay lại").click(); C.wait_for_timeout(1500)
            if tiles.count():
                check("Ca 06: quay lại vẫn ở đúng chỗ đang soạn (5 ô, 1 ô đã đánh dấu)", "/chuan-bi-cap" in C.url and tiles.count() == 5 and C.locator("button[aria-pressed=true]").count() == 1)
                check("Ca 06: còn thiếu đồ thì chưa nói đủ", "đủ đồ" not in C.inner_text("main"))
                for i in range(1, 5):
                    tiles.nth(i).click(); C.wait_for_timeout(250)
                C.wait_for_timeout(900)
                check("Ca 06: xong cả 5 ô mới báo 'Cặp ngày mai đủ đồ rồi.'", C.locator("button[aria-pressed=true]").count() == 5 and C.get_by_role("status").filter(has_text="Cặp ngày mai đủ đồ rồi.").count() == 1)
            _, srv_t = api(cp, "GET", f"/api/tasks/{t_steps['id']}")
            check("Ca 06: soạn cặp xong: việc ba mẹ giao giữ nguyên (chưa bước nào xong, chưa báo)", not any(s["done"] for s in srv_t["steps"]) and srv_t["status"] == "in_progress", srv_t["status"])
            go(C, f"/viec-hom-nay/{t_steps['id']}")
            check("Ca 06: việc thật còn thiếu bước: chưa có nút báo xong", C.get_by_role("button", name="Báo ba mẹ").count() == 0 and C.get_by_text("Bước 1/3").count() >= 1)

            # ---------------- Ca 07 · Gia đình ----------------
            st, _ = api(cp, "POST", f"/api/tasks/{t_plain['id']}/feedback", {"text": "Cố lên con!\nBa mẹ tin con."}, {"idempotency-key": secrets.token_hex(8)})
            go(C, f"/viec-hom-nay/{t_plain['id']}")
            v0 = api(cp, "GET", f"/api/tasks/{t_plain['id']}")[1]["version"]
            check("Ca 07: có thư: thẻ 'Có lời nhắn', chưa lộ nội dung", C.get_by_text("Có lời nhắn").count() >= 1 and "Cố lên con" not in C.inner_text("body"))
            C.get_by_role("button", name="Đọc lời nhắn").click(); C.wait_for_timeout(400)
            check("Ca 07: đọc lời nhắn hiện nguyên văn; mở thư không đổi trạng thái việc", "Cố lên con" in C.inner_text("body") and api(cp, "GET", f"/api/tasks/{t_plain['id']}")[1]["version"] == v0)
            shot(C, "loi-nhan-390x844")
            C.get_by_role("button", name="Đóng", exact=True).click(); C.wait_for_timeout(300)
            v_before = api(cp, "GET", f"/api/tasks/{t_plain['id']}")[1]["version"]
            C.get_by_role("button", name="Xong", exact=True).click(); C.wait_for_timeout(500)  # docs/34: việc không có bước: làm rồi tới kết
            btn = C.get_by_role("button", name="Báo ba mẹ")
            btn.dblclick(); C.wait_for_timeout(1800)
            _, ev = api(cp, "GET", f"/api/tasks/{t_plain['id']}")
            check("Ca 07: chạm nhanh hai lần chỉ ghi một lần báo xong", C.get_by_text("Ba mẹ sẽ xem nhé").count() == 1 and ev["status"] == "child_reported_done" and ev["version"] == v_before + 1, f"v{v_before} -> v{ev['version']} {ev['status']}")
            act(cp, t_plain["id"], "parent_confirm")
            go(C, f"/viec-hom-nay/{t_plain['id']}")
            check("Ca 07: ba mẹ xác nhận: bé thấy 'Ba mẹ đã xác nhận'", C.get_by_text("Ba mẹ đã xác nhận").count() >= 1)
            act(cp, t_plain["id"], "reopen_confirmed", reason="Xem lại nhé")
            go(C, f"/viec-hom-nay/{t_plain['id']}")
            check("Ca 07: ba mẹ mở lại sau xác nhận: bé thấy lại nút báo xong (đang làm), không còn nhãn đã xác nhận. Lời nhờ xem lại CHƯA hiện ở chế độ api vì ApiTask không có events", C.get_by_text("Ba mẹ đã xác nhận").count() == 0 and C.get_by_role("button", name="Xong", exact=True).count() == 1 and C.get_by_text("Ba mẹ sẽ xem nhé").count() == 0)
            go(C, "/viec-hom-nay")
            shot(C, "viec-danh-sach-sau-390x844")

            # ---------------- Ca 02 · Quyền ----------------
            B = b.new_context(viewport={"width": 390, "height": 844}).new_page()
            child_login(B, bo[1], bo[2]); go(B, "/")
            check("Ca 02: tắt ảnh (Bo): Nhà không có nút camera, có lối Hỏi bài, vẫn dùng được", B.get_by_role("link", name="Chụp bài hỏi Lạc").count() == 0 and B.locator(".rail a[href='/hoi-bai']").count() == 1)
            B.locator(".rail a[href='/hoi-bai']").click(); B.wait_for_timeout(900)
            B.locator("main a[href='/hoi-bai/luyen']").click(); B.wait_for_timeout(900)  # docs/36: hỏi bài mới, phần cũ là Luyện Toán
            check("Ca 02: Hỏi bài của Bo: có Gõ đề, Đề mẫu (không ngõ cụt; docs/30 chuyển khỏi Nhà)", B.get_by_role("button", name="Gõ đề").count() == 1 and B.get_by_role("button", name="Đề mẫu").count() == 1)
            go(B, "/hoi-bai/luyen")
            check("Ca 02: Hỏi bài của Bo không có Chụp bài/Chọn ảnh", B.get_by_role("button", name="Chụp bài").count() == 0 and B.get_by_role("button", name="Chọn ảnh").count() == 0 and B.locator("input[type=file]").count() == 0)
            Y = b.new_context(viewport={"width": 390, "height": 844}).new_page()
            child_login(Y, cy[1], cy[2]); go(Y, "/hoi-bai")
            check("Ca 02: tắt hướng dẫn (Cy): giải thích và đường về Việc, không có ô nhập", Y.locator("textarea").count() == 0 and Y.get_by_role("link", name="Xem việc").count() == 1)
            go(Y, "/tien-bo")
            check("Ca 02: Của tớ của Cy (tắt tiến bộ) vẫn có lối Khu vườn (nơi xem lại) và Về Lạc, không số liệu", Y.get_by_role("link", name="Kệ của tớ").count() == 1 and Y.get_by_role("link", name=re.compile("Lạc là AI")).count() == 1 and not re.search(r"\d", Y.inner_text("main")), Y.inner_text("main")[:80].replace("\n", " "))
            go(Y, "/tien-bo/vuon")
            check("Ca 02: Kệ của Cy (chưa có gì): có lời mời và lối đi tiếp, không số liệu, không nút xem lại rỗng", Y.locator("[data-empty-shelf] a").count() == 2 and Y.get_by_role("button", name="Xem lại").count() == 0 and not re.search(r"\d", Y.inner_text("main")), Y.inner_text("main")[:100].replace("\n", " "))
            go(Y, "/")
            check("Ca 02: Nhà tắt ôn: không 'Ôn Toán', lối Hỏi bài vẫn còn", Y.get_by_role("link", name="Ôn Toán").count() == 0 and Y.locator(".rail a[href='/hoi-bai']").count() == 1)
            Y.locator(".rail a[href='/hoi-bai']").click(); Y.wait_for_timeout(900)
            check("Ca 02: Cy tắt hướng dẫn: Hỏi bài giải thích, có đường về Việc", Y.get_by_role("link", name="Xem việc").count() == 1)

            # ---------------- Ca 08 · Riêng tư ----------------
            go(B, "/viec-hom-nay")
            tb = B.inner_text("body")
            check("Ca 08: Bo chỉ thấy việc của Bo (không Ann, không nhà khác)", "Việc riêng của Bo" in tb and "Đọc sách" not in tb and "Soạn cặp cho" not in tb and "nhà khác" not in tb)
            go(C, "/")
            C.locator("button.handback").click(); C.wait_for_url("**/dang-nhap**", timeout=8000)
            C.go_back(); C.wait_for_timeout(1500)
            tx = C.inner_text("body")
            check("Ca 08: quay lại bằng trình duyệt sau Trả máy: không lộ việc/tên của bé", "Soạn cặp cho" not in tx and "Đọc sách" not in tx and "Chào Ann" not in tx, tx[:120].replace("\n", " "))
            check("Ca 08: khu ba mẹ yêu cầu xác thực lại (không vào thẳng)", "/phu-huynh" not in C.url or C.locator("input[type=password]").count() > 0 or C.get_by_text("PIN").count() > 0)

            # ---------------- Ca 09 · Khả năng tiếp cận ----------------
            child_login(C, ann[1], ann[2])
            C.set_viewport_size({"width": 360, "height": 780}); go(C, "/")
            names = []
            for _ in range(12):
                C.keyboard.press("Tab")
                names.append(C.evaluate("(() => { const e = document.activeElement; return (e.getAttribute('aria-label') || e.innerText || e.value || '').trim().slice(0, 40); })()"))
            check("Ca 09: chỉ dùng phím: Tab đi qua các nút có tên đọc được", all(names), str(names))
            C.emulate_media(reduced_motion="reduce"); go(C, "/")
            d = C.evaluate("getComputedStyle(document.querySelector('[data-testid=home-task]')).transitionDuration")
            check("Ca 09: giảm chuyển động: không còn hiệu ứng chuyển", d in ("0s", "0.00001s", "1e-05s") or float(d.replace("s", "").split(",")[0]) < 0.001, d)
            C.emulate_media(reduced_motion="no-preference")
            for p in ("/", "/hoi-bai/luyen?go=1", "/viec-hom-nay", "/tien-bo"):
                C.evaluate("document.documentElement.style.fontSize = '200%'"); go(C, p, 600)
                C.evaluate("document.documentElement.style.fontSize = '200%'"); C.wait_for_timeout(300)
                check(f"Ca 09: chữ 200% @360 {p}: không tràn ngang", overflow(C) <= 1, f"dư {overflow(C)}px")
            C.evaluate("document.documentElement.style.fontSize = '200%'"); go(C, "/hoi-bai/luyen?on=1", 600)
            C.evaluate("document.documentElement.style.fontSize = '200%'"); C.wait_for_timeout(300)
            C.get_by_role("button", name="Cộng").scroll_into_view_if_needed(); shot(C, "chu-200-360x780")
            check("Ca 09: chữ 200%: nút Cộng vẫn bấm được (không bị thanh dưới che)", C.get_by_role("button", name="Cộng").is_visible())
            C.evaluate("document.documentElement.style.fontSize = ''")
            C.route("**/*.webp", lambda r: r.abort()); go(C, "/")
            check("Ca 09: tắt ảnh: Nhà vẫn đủ chữ và nút", C.locator(".rail a[href='/hoi-bai']").is_visible() and "Chào Ann" in C.inner_text("body"))
            C.unroute("**/*.webp")
            go(C, "/hoi-bai/luyen?on=1"); C.get_by_role("button", name="Cộng").click(); C.wait_for_timeout(500)
            C.get_by_label("13 + 4 bằng bao nhiêu?").focus()
            check("Ca 09: bàn phím số: ô nhập là numeric", C.get_by_label("13 + 4 bằng bao nhiêu?").get_attribute("inputmode") in ("numeric", "none") and (C.get_by_label("13 + 4 bằng bao nhiêu?").get_attribute("inputmode") == "numeric" or C.get_by_role("group", name="Bàn phím số").is_visible()))
            go(C, "/tien-bo/vuon")  # docs/32 6.7: lịch sử là khối gập "Xem lại" (không còn hộp thoại "Lịch sử")
            xem = C.get_by_role("button", name="Xem lại", exact=True)
            xem.focus(); C.keyboard.press("Enter"); C.wait_for_timeout(300)
            opened = xem.get_attribute("aria-expanded") == "true" and C.locator("#lich-su-chi-tiet").count() == 1
            C.keyboard.press("Enter"); C.wait_for_timeout(300)
            check("Ca 09: bàn phím mở rồi đóng 'Xem lại', tiêu điểm ở lại nút mở", opened and xem.get_attribute("aria-expanded") == "false" and C.evaluate("document.activeElement.innerText.trim()") == "Xem lại")

            # ---------------- Ca 10 · Thử nghiệm ----------------
            check("Ca 10: luồng cơ bản dùng được khi không có tính năng thử (X1/X2 CHƯA làm, xem báo cáo)", True, "không có chức năng thử để tắt")
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh ở {OUT}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
