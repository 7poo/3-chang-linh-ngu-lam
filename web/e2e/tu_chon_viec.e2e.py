"""
docs/30: con tự chọn việc, "Làm cùng người lớn", bốn lối ở Nhà. Trình duyệt thật, dữ liệu GIẢ, CSDL tạm, máy chủ thật.
Chạy từ web/ sau `npm run build`:  python e2e/tu_chon_viec.e2e.py   (tự mở `next start` cổng 3465; LAC_DIST_DIR đi theo biến môi trường).
Kích thước chỉ mô phỏng bằng viewport. Không kiểm với trẻ thật.
"""
import json, os, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, datetime
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from _wordcount import count_words, HEIGHT_JS

PORT = 3465
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-e2e-")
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
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def api(ctx, method, path, body=None, headers=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None,
                          headers={"content-type": "application/json", **(headers or {})})
    try: data = r.json()
    except Exception: data = None
    return r.status, data


def key():
    return {"idempotency-key": secrets.token_hex(8)}


def get_task(ctx, tid):
    return api(ctx, "GET", f"/api/tasks/{tid}")[1]


def act(ctx, tid, action):
    t = get_task(ctx, tid)
    return api(ctx, "POST", f"/api/tasks/{tid}/actions", {"action": action, "expected_version": t["version"], "client_action_id": secrets.token_hex(8)})


def child_tasks(ctx):
    return api(ctx, "GET", f"/api/tasks?date={date.today().isoformat()}")[1]["tasks"]


def open_own(ctx):
    return [t for t in child_tasks(ctx) if t["origin"] == "child" and t["status"] in ("assigned", "in_progress")]


def go(page, path, wait=1000):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def overflow(page):
    return page.evaluate("document.documentElement.scrollWidth - window.innerWidth")


def rotations(page):
    return page.locator("[data-card]").evaluate_all("els => els.map(e => getComputedStyle(e.parentElement).transform)")


def budget(page, name, max_words, max_h):
    n, h = count_words(page)["ui_words"], page.evaluate(HEIGHT_JS)
    check(f"Ngân sách {name}: {n} từ (<= {max_words}), cao {h}px (<= {max_h})", n <= max_words and h <= max_h, f"{n} từ, {h}px")


def shot(page, name):
    page.screenshot(path=os.path.join(OUT, name + ".png"), full_page=True)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            cp = b.new_context()
            login = "tc" + secrets.token_hex(4)
            assert api(cp, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà chọn"})[0] == 201
            kids = {}
            for nick, purposes in (("Ann", ["guidance", "learning_profile", "growth_journal"]), ("Bo", ["guidance"])):
                cid = api(cp, "POST", "/api/family/children", {"nickname": nick, "age": 9})[1]["child"]["id"]
                for p in purposes:
                    assert api(cp, "PATCH", f"/api/consent/{cid}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
                acc = api(cp, "POST", f"/api/family/children/{cid}/account", {"sessionMinutes": 60})[1]
                cc = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN")
                assert api(cc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})[0] in (200, 201)
                kids[nick] = (cid, cc)
            (ann, ac), (bo, bc) = kids["Ann"], kids["Bo"]
            C = ac.new_page()
            # Nhà đổi theo buổi (docs/31): ghim 10 giờ sáng giờ Việt Nam để phần này không phụ thuộc lúc chạy.
            morning = datetime.fromisoformat(date.today().isoformat() + "T10:00:00+07:00")
            C.clock.set_fixed_time(morning)

            def mk_parent(kid, title):
                st, t = api(cp, "POST", "/api/tasks", {"child_id": kid, "title": title, "kind": "hoc", "due_date": date.today().isoformat(), "assign": True}, key())
                assert st == 201, (st, t)
                return t

            # ---------- Nhà ----------
            go(C, "/")
            ways = C.locator("main section[aria-label='Lối đi'] a")
            check("Nhà (đã bật sổ, chưa có việc): Hỏi bài nổi bật, hai ô Kể chuyện, Soạn cặp (docs/33)",
                  "Hỏi bài" in C.get_by_test_id("home-focus").inner_text() and [w.strip() for w in ways.all_inner_texts()] == ["Kể chuyện", "Soạn cặp"], str(ways.all_inner_texts()))
            check("Nhà: chưa có thư thì không có phong bì", C.get_by_test_id("home-mail").count() == 0)
            budget(C, "Nhà 390", 40, 844)
            st, _ = api(cp, "POST", f"/api/journal/{ann}", {"aspect": "ki_nang", "topic": "tu_lap", "text": "Con tự gấp chăn.", "visibility": "shared"}, key())
            assert st == 201, st
            go(C, "/")
            mail = C.get_by_test_id("home-mail")
            check("Nhà: có thư mới thì Lạc chìa phong bì 'Có thư mới' (không số) tới /tien-bo/thu",
                  mail.count() == 1 and mail.inner_text().strip() == "Có thư mới" and mail.get_attribute("href") == "/tien-bo/thu")
            budget(C, "Nhà 390 có thư", 40, 844)
            shot(C, "nha-co-thu")

            B = bc.new_page()
            B.clock.set_fixed_time(morning)
            go(B, "/")
            bways = B.locator("main section[aria-label='Lối đi'] a")
            boxes = [bways.nth(i).bounding_box() for i in range(bways.count())]
            check("Nhà (chưa bật sổ): ba lối (Hỏi bài nổi bật), không Kể chuyện, không thư", "Hỏi bài" in B.get_by_test_id("home-focus").inner_text() and [w.strip() for w in bways.all_inner_texts()] == ["Soạn cặp", "Tự chọn việc"] and B.get_by_test_id("home-mail").count() == 0, str(bways.all_inner_texts()))
            check("Nhà (chưa bật sổ): hai lối nhỏ đủ một hàng (không hở ô), thấp hơn khối nổi bật",
                  len(boxes) == 2 and abs(boxes[0]["y"] - boxes[1]["y"]) <= 2 and boxes[0]["height"] < B.get_by_test_id("home-focus").bounding_box()["height"], str(boxes))
            budget(B, "Nhà 390 chưa bật sổ", 40, 844)

            # ---------- trang chọn: ngân sách mọi loại, mọi lượt đổi ----------
            go(C, "/")
            go(C, "/viec-hom-nay")  # docs/34: trống việc thì bốn thẻ bày ngay tại trang Việc, không còn lối đi nơi khác
            check("Trang Việc trống: bày luôn bốn thẻ tự chọn", C.locator("main [data-card]").count() == 4 and "Mình làm gì cùng nhau?" in C.inner_text("main"))
            go(C, "/viec-hom-nay/tu-chon")
            budget(C, "Tự chọn 390", 45, 1000)
            check("Thẻ xòe: bốn lá nghiêng khác nhau", len(set(rotations(C))) == 4 and "none" not in rotations(C))
            shot(C, "tu-chon")
            check("Không còn hàng lọc; chỉ có 'Đổi thẻ khác'", C.locator("[role=group][aria-label='Lọc theo loại việc']").count() == 0 and C.get_by_role("button", name="Đổi thẻ khác").count() == 1)
            worst, worst_h = 0, 0
            for loai in ("", "hoc", "doc", "cap", "viec_nha", "ca_nhan", "van_dong", "sang_tao", "gia_dinh"):
                go(C, "/viec-hom-nay/tu-chon" + (f"?loai={loai}" if loai else ""), 400)
                for _ in range(3):
                    worst, worst_h = max(worst, count_words(C)["ui_words"]), max(worst_h, C.evaluate(HEIGHT_JS))
                    sh = C.get_by_role("button", name="Đổi thẻ khác")
                    if sh.count(): sh.click(); C.wait_for_timeout(100)
            check(f"Mọi loại và lượt đổi: <= 45 từ, <= 1000px (tên việc đếm riêng theo quy tắc nội dung)", worst <= 45 and worst_h <= 1000, f"{worst} từ, {worst_h}px")
            C.get_by_role("button", name="Xem tất cả").click(); C.wait_for_timeout(200)
            check("Đang lọc: 'Xem tất cả' bỏ lọc, đủ bốn thẻ nhiều loại", C.locator("[data-card]").count() == 4 and C.get_by_role("button", name="Xem tất cả").count() == 0)
            before = C.locator("[data-card]").evaluate_all("els => els.map(e => e.dataset.card)")
            C.get_by_role("button", name="Đổi thẻ khác").click(); C.wait_for_timeout(200)
            check("'Đổi thẻ khác' đưa ra bộ thẻ khác", C.locator("[data-card]").evaluate_all("els => els.map(e => e.dataset.card)") != before)

            # ---------- chỉ bàn phím: chọn -> xem bước -> Thẻ khác -> chọn ----------
            go(C, "/viec-hom-nay/tu-chon")
            first = C.locator("[data-card]").first
            cid = first.get_attribute("data-card")
            for _ in range(40):
                C.keyboard.press("Tab")
                if C.evaluate("document.activeElement.dataset.card || ''") == cid: break
            C.wait_for_timeout(300)
            check("Bàn phím: Tab tới được thẻ, thẻ đang có tiêu điểm đứng thẳng", C.evaluate("document.activeElement.dataset.card") == cid and rotations(C)[0] in ("matrix(1, 0, 0, 1, 0, -4)",), rotations(C)[0])
            C.keyboard.press("Enter"); C.wait_for_timeout(300)
            check("Bàn phím: Enter mở thẻ, tiêu điểm về tên việc, ghi số bước, không đọc trước, không chọn giờ", C.evaluate("document.activeElement.tagName") == "H2" and "bước nhỏ" in C.inner_text("main") and C.locator("main ol li").count() == 0 and C.locator("button[data-plan]").count() == 0)
            shot(C, "tu-chon-mo-the")
            C.get_by_role("button", name="Thẻ khác", exact=True).focus(); C.keyboard.press("Enter"); C.wait_for_timeout(300)
            check("'Thẻ khác' trả tiêu điểm về đúng lá vừa mở", C.evaluate("document.activeElement.dataset.card") == cid)
            C.keyboard.press("Enter"); C.wait_for_timeout(300)
            C.keyboard.press("Tab")
            check("Bàn phím: sau tên việc, Tab tới ngay nút 'Tớ làm việc này'", "Tớ làm việc này" in C.evaluate("document.activeElement.innerText"))

            # ---------- lỗi mạng rồi thử lại: cùng khóa gửi lại; chạm đúp chỉ tạo một ----------
            keys = []
            C.on("request", lambda r: keys.append(r.headers.get("idempotency-key")) if r.url.endswith("/api/tasks/self") else None)
            C.route("**/api/tasks/self", lambda r: r.abort())
            C.keyboard.press("Enter")
            C.get_by_role("alert").filter(has_text="Chưa chọn được").wait_for(timeout=8000)  # máy tự thử lại 3 lần rồi mới báo
            check("Mất mạng: báo 'Chưa chọn được', có Thử lại, không sang trang", "Chưa chọn được" in C.inner_text("main") and C.get_by_role("button", name="Thử lại").count() == 1 and "/tu-chon" in C.url)
            check("Mất mạng: chưa tạo việc nào", len(open_own(ac)) == 0)
            C.unroute("**/api/tasks/self")
            failed = len(keys)
            C.get_by_role("button", name="Tớ làm việc này").dblclick()
            C.wait_for_url(lambda u: "/viec-hom-nay/tsk_" in u, timeout=10000); C.wait_for_load_state("networkidle"); C.wait_for_timeout(900)
            check("Thử lại dùng cùng khóa gửi lại; chạm đúp chỉ gửi một lần", len(keys) == failed + 1 and len(set(keys)) == 1, f"{failed} lỗi, {len(keys)} tổng, {len(set(keys))} khóa")
            own = open_own(ac)
            tid = C.url.rsplit("/", 1)[-1]
            check("Chọn xong: đúng một việc tự chọn, mở trang việc, có 'Tớ tự chọn'", len(own) == 1 and own[0]["id"] == tid and "Tớ tự chọn" in C.inner_text("main"))
            check("Việc tự chọn không có dấu người lớn", C.locator("[data-adult-sign]").count() == 0)

            # ---------- làm -> báo -> ba mẹ xác nhận ----------
            C.get_by_role("button", name="Bắt đầu", exact=True).click(); C.wait_for_timeout(900)
            for _ in range(len(own[0]["steps"])):
                C.get_by_role("button", name="Xong", exact=True).click(); C.wait_for_timeout(700)
            check("Hết bước không tự thành xong", get_task(ac, tid)["status"] == "in_progress")
            C.get_by_role("button", name="Báo ba mẹ").click(); C.wait_for_timeout(1200)
            check("Làm đủ bước rồi báo xong (chờ ba mẹ)", get_task(ac, tid)["status"] == "child_reported_done" and C.get_by_text("Ba mẹ sẽ xem nhé").count() >= 1)
            check("Đã báo thì không còn nút bỏ việc", C.get_by_role("button", name="Thôi, không làm nữa").count() == 0)

            pc = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN"); P = pc.new_page()
            go(P, "/phu-huynh/dang-nhap")
            P.locator("input").first.fill(login); P.locator("input[type=password]").first.fill("123456")
            P.get_by_role("button", name="Đăng nhập").last.click(); P.wait_for_timeout(2500)
            go(P, f"/phu-huynh?con={ann}")
            if P.get_by_role("button", name="Chờ xác nhận").count() == 0: go(P, "/phu-huynh")
            tx = P.inner_text("main")
            check("Ba mẹ · Hôm nay: việc ghi 'Con tự chọn', không 'Đã giao'", "Con tự chọn" in tx and "Đã giao" not in tx, tx[:200].replace("\n", " "))
            go(P, f"/phu-huynh/viec/{tid}", 1500)
            tx = P.inner_text("main")
            check("Ba mẹ · chi tiết: 'Con tự chọn', không 'Đã giao' / 'Ba mẹ giao'", "Con tự chọn" in tx and "Đã giao" not in tx and "Ba mẹ giao" not in tx, tx[:240].replace("\n", " "))
            shot(P, "ph-chi-tiet-tu-chon")
            assert act(cp, tid, "parent_confirm")[0] == 200
            go(C, f"/viec-hom-nay/{tid}")
            check("Ba mẹ xác nhận thì con thấy 'Ba mẹ đã xác nhận'", C.get_by_text("Ba mẹ đã xác nhận").count() >= 1)

            # ---------- bỏ việc của mình; việc ba mẹ giao thì không ----------
            st, t = api(ac, "POST", "/api/tasks/self", {"template_id": "lego"}, key()); assert st == 201, t
            go(C, "/viec-hom-nay")
            check("Trang Việc: việc tự chọn có nhãn 'Tớ tự chọn' và lối 'Tự chọn việc'", "Tớ tự chọn" in C.inner_text("main") and C.locator("main a[href='/viec-hom-nay/tu-chon']").count() == 1)
            budget(C, "Việc 390", 50, 1050)
            go(C, f"/viec-hom-nay/{t['id']}")
            C.get_by_role("button", name="Thôi, không làm nữa").click(); C.wait_for_timeout(300)
            C.get_by_role("button", name="Giữ lại").click(); C.wait_for_timeout(300)
            check("'Giữ lại' thì việc còn nguyên", get_task(ac, t["id"])["status"] == "assigned")
            C.get_by_role("button", name="Thôi, không làm nữa").click(); C.get_by_role("button", name="Bỏ việc", exact=True).click()
            C.wait_for_url(BASE + "/viec-hom-nay", timeout=10000); C.wait_for_timeout(600)
            check("Bỏ việc tự chọn: đã hủy, quay về trang Việc", get_task(cp, t["id"])["status"] == "cancelled")
            given = mk_parent(ann, "Đọc truyện cho em")
            go(C, f"/viec-hom-nay/{given['id']}")
            check("Việc ba mẹ giao: không có nút bỏ, không nhãn tự chọn", C.get_by_role("button", name="Thôi, không làm nữa").count() == 0 and "Tớ tự chọn" not in C.inner_text("main"))
            check("Việc ba mẹ giao: máy chủ cũng từ chối con hủy", act(ac, given["id"], "cancel")[0] == 403)

            # ---------- làm cùng người lớn ----------
            risky = mk_parent(bo, "Luộc trứng cho cả nhà")
            check("Máy chủ đánh dấu việc bếp cần người lớn", risky["needs_adult"] is True)
            go(B, "/")
            check("Nhà: thẻ việc có hình hai bàn tay kèm tên đọc được", B.locator("[data-testid=home-task] img[alt='Làm cùng người lớn nhé']").count() == 1)
            go(B, f"/viec-hom-nay/{risky['id']}")
            full, icon = B.locator("[data-adult-sign=full]"), B.locator("[data-adult-sign=icon]")
            start = B.get_by_role("button", name="Bắt đầu", exact=True).bounding_box()
            ib = icon.bounding_box()
            check("Trang việc: dấu đầy đủ ở đầu và hình ngay cạnh nút Bắt đầu",
                  full.count() == 1 and "Làm cùng người lớn nhé" in full.inner_text() and full.bounding_box()["y"] < start["y"] and ib["x"] + ib["width"] <= start["x"] and ib["y"] < start["y"] + start["height"] and ib["y"] + ib["height"] > start["y"])
            shot(B, "can-nguoi-lon")
            go(B, "/viec-hom-nay")
            check("Trang Việc: thẻ/hàng việc có hình hai bàn tay", B.locator("main img[alt='Làm cùng người lớn nhé']").count() >= 1)

            # ---------- trần 3 ----------
            for tpl in ("lego", "ve-tranh"):
                assert api(ac, "POST", "/api/tasks/self", {"template_id": tpl}, key())[0] == 201
            go(C, "/viec-hom-nay/tu-chon")
            C.locator("[data-card]").first.click(); C.wait_for_timeout(300)
            assert api(ac, "POST", "/api/tasks/self", {"template_id": "tap-hat"}, key())[0] == 201  # máy khác vừa chọn việc thứ ba
            C.get_by_role("button", name="Tớ làm việc này").click(); C.wait_for_timeout(1500)
            tx = C.inner_text("main")
            check("Việc thứ tư bị từ chối: lời bình tĩnh và lối về việc hôm nay", "Con đủ 3 việc rồi" in tx and C.locator("main").get_by_role("link", name="Việc hôm nay").count() == 1 and len(open_own(ac)) == 3, tx[:160].replace("\n", " "))
            st, d = api(ac, "POST", "/api/tasks/self", {"template_id": "doc-sach"}, key())
            check("Máy chủ: việc thứ tư trả 409 self_pick_limit", st == 409 and d["error"]["code"] == "self_pick_limit", f"{st}")
            go(C, "/viec-hom-nay/tu-chon")
            check("Đang đủ 3: mở trang là thấy ngay, không còn thẻ", C.locator("[data-card]").count() == 0 and "Con đủ 3 việc rồi" in C.inner_text("main"))
            shot(C, "tu-chon-du-ba")

            # ---------- 360px, chữ 200%, giảm chuyển động (bé Bo chưa đủ 3) ----------
            B.set_viewport_size({"width": 360, "height": 780})
            for path in ("/", "/viec-hom-nay", "/viec-hom-nay/tu-chon", f"/viec-hom-nay/{risky['id']}", "/gioi-thieu"):
                go(B, path, 700)
                check(f"360px {path}: không tràn ngang", overflow(B) <= 1, f"{overflow(B)}")
                B.evaluate("document.documentElement.style.fontSize = '200%'"); B.wait_for_timeout(500)
                check(f"360px chữ 200% {path}: không tràn ngang", overflow(B) <= 1, f"{overflow(B)}")
                if path.endswith("tu-chon"):
                    r = rotations(B)
                    xs = {round(B.locator("[data-card]").nth(i).bounding_box()["x"]) for i in range(4)}
                    check("Chữ 200%: thẻ không xoay, xếp một cột", set(r) == {"none"} and len(xs) == 1, f"{r[:2]} {xs}")
                    shot(B, "tu-chon-200")
            B.emulate_media(reduced_motion="reduce")
            go(B, "/viec-hom-nay/tu-chon", 700)
            check("Giảm chuyển động: thẻ không xoay", set(rotations(B)) == {"none"}, str(rotations(B)[:2]))
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh ở {OUT}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
