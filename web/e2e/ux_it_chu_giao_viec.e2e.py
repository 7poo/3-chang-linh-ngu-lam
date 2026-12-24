"""
Đợt 2 · Giao việc + Chi tiết việc (docs/reports/ux-it-chu-dac-ta.md, mục B.3 và F3): ngân sách chữ, chiều cao, một nút chính, ảnh chụp.
Chạy từ web/ sau `npm run build`:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/ux_it_chu_giao_viec.e2e.py
Tự mở `next start` cổng 3495 với CSDL tạm. Ảnh lưu ở docs/reports/ux-it-chu-sau/ (chỉ dữ liệu giả).
Cách đếm chữ (F3): tách khoảng trắng văn bản HIỂN THỊ của toàn trang (gồm thanh điều hướng), bỏ phần ẩn, sr-only và aria-label.
Chi tiết việc không có ngưỡng F3 riêng: dùng 60 từ làm ngưỡng nội bộ.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date
from playwright.sync_api import sync_playwright
from _wordcount import count_words  # bộ đếm chữ chuẩn dùng chung (docs/23, bảng kiểm)

PORT = 3495
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
SHOTS = os.environ.get("LAC_E2E_SHOTS") or os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "docs", "reports", "ux-it-chu-sau"))
results = []
# ngưỡng F3 (từ, chiều cao px) cho từng màn; Giao máy tính theo màn chọn
# Vòng docs/27: màn đầu có ô gõ + 9 ô loại việc, thẻ việc chỉ mở sau gợi ý/chạm ô: ≤60 từ (không tính chữ của ô loại việc), ≤1000px.
BUDGET = {"giao-viec": (60, 1000), "chi-tiet": (60, 1266)}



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


def make_family(ctx, names, prefix="ua"):
    login = prefix + secrets.token_hex(4)
    assert api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà Mít"})[0] == 201
    kids = {}
    for n in names:
        _, d = api(ctx, "POST", "/api/family/children", {"nickname": n, "age": 9})
        kids[n] = d["child"]["id"]
        for p in ("guidance", "photo", "learning_profile"):
            assert api(ctx, "PATCH", f"/api/consent/{kids[n]}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
    return login, kids


def mk_task(ctx, kid, title, kind="hoc", steps=None):
    body = {"child_id": kid, "title": title, "kind": kind, "due_date": date.today().isoformat(), "assign": True}
    if steps: body["steps"] = steps
    st, t = api(ctx, "POST", "/api/tasks", body, {"idempotency-key": secrets.token_hex(8)})
    assert st == 201, (st, t)
    return t


def child_do(cctx, task_id, *actions):
    for a in actions:
        _, t = api(cctx, "GET", f"/api/tasks/{task_id}")
        st, out = api(cctx, "POST", f"/api/tasks/{task_id}/actions", {"action": a, "expected_version": t["version"], "client_action_id": secrets.token_hex(8)})
        assert st == 200, (a, st, out)


def parent_do(ctx, task_id, action):
    _, t = api(ctx, "GET", f"/api/tasks/{task_id}")
    st, out = api(ctx, "POST", f"/api/tasks/{task_id}/actions", {"action": action, "expected_version": t["version"], "client_action_id": secrets.token_hex(8)})
    assert st == 200, (action, st, out)


def enter(page, login):
    page.goto(BASE + "/phu-huynh"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(800)
    if page.get_by_role("link", name="Nhập mã PIN").count():
        page.get_by_role("link", name="Nhập mã PIN").click(); page.wait_for_timeout(800)
    if page.locator("input[type=password]").count():
        page.locator("input").first.fill(login); page.locator("input[type=password]").first.fill("123456")
        page.get_by_role("button", name="Đăng nhập").last.click()
    page.get_by_role("button", name="Menu").wait_for(timeout=15000)
    page.wait_for_load_state("networkidle"); page.wait_for_timeout(1500)


def go(page, path, wait=1000):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def words(page):
    return count_words(page)["ui_words"]


def page_height(page):
    return page.evaluate("() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)")


def shot(page, name):
    os.makedirs(SHOTS, exist_ok=True)
    w = page.viewport_size["width"]; h = page.viewport_size["height"]
    page.screenshot(path=os.path.join(SHOTS, f"{name}-{w}x{h}.png"), full_page=True)


def pick_bag(page):
    page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").click(); page.wait_for_timeout(500)


def measure(page, key, label, path):
    go(page, path)
    n = words(page); h = page_height(page); vh = page.viewport_size["height"]; w = page.viewport_size["width"]
    mx, mh = BUDGET[key]
    if key == "giao-viec":
        n -= sum(len(t.split()) for t in page.get_by_role("group", name="Chọn loại việc").get_by_role("button").all_inner_texts())
    # Chiều cao: tối đa theo F3 (px) và không quá 1,5 viewport (cổng nghiệm thu cuối), tính ở cỡ điện thoại.
    check(f"{label} @{w}: ≤{mx} từ", n <= mx, f"{n} từ")
    if w < 900:
        check(f"{label} @{w}: cao ≤{mh}px và ≤1,5 viewport", h <= mh and h <= vh * 1.5, f"{h}px")
    print(f"MEASURE {label} @{w}x{vh}: {n} từ, cao {h}px", flush=True)
    if os.environ.get("DEBUG_WORDS"): print("  TEXT:", count_words(page)["text"], flush=True)
    return n, h


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            cp = b.new_context(viewport={"width": 390, "height": 844}); cc = b.new_context(viewport={"width": 390, "height": 844})
            login, kids = make_family(cp, ["Mít"], "gv")
            kid = kids["Mít"]
            mk_task(cp, kid, "Ôn bảng nhân 5", "hoc")
            tB = mk_task(cp, kid, "Làm bài tập Toán", "hoc")
            tC = mk_task(cp, kid, "Đọc sách 15 phút", "hoc", steps=["Chọn sách", "Đọc", "Kể lại"])
            st, sec = api(cp, "POST", f"/api/family/children/{kid}/account", {"sessionMinutes": 60})
            assert st in (200, 201), st
            assert api(cc, "POST", "/api/auth/child-login", {"login": sec["login"], "pin": sec["pin"]})[0] == 201
            child_do(cc, tB["id"], "start", "child_report_done")
            child_do(cc, tC["id"], "start", "request_help")

            page = cp.new_page()
            enter(page, login)
            for (w, h) in [(390, 844), (360, 780), (1280, 800)]:
                page.set_viewport_size({"width": w, "height": h})
                n, ht = measure(page, "giao-viec", "PH – Giao việc", "/phu-huynh/giao-viec")
                check(f"PH – Giao việc @{w}: đủ 9 ô loại việc", page.get_by_role("group", name="Chọn loại việc").get_by_role("button").count() == 9)
                check(f"PH – Giao việc @{w}: màn đầu đúng một nút chính (Lạc gợi ý)", page.locator("main .btn.primary:visible").count() == 1 and page.get_by_role("button", name="Lạc gợi ý").count() == 1)
                shot(page, "ph-giao-viec")
                pick_bag(page)
                ctas = page.locator("main .btn.primary:visible").count()
                check(f"PH – Giao việc @{w}: thẻ việc có đúng một nút chính", ctas == 1, f"{ctas}")
                if w < 900:
                    btn = page.get_by_role("button", name="Giao việc", exact=True).bounding_box()
                    nav = page.locator(".parent-nav").bounding_box()
                    check(f"PH – Giao việc @{w}: nút giao nằm trước thanh điều hướng", btn and nav and btn["y"] + btn["height"] <= nav["y"] + 1, f"{btn and btn['y'] + btn['height']} vs {nav and nav['y']}")
                    check(f"PH – Giao việc @{w}: nút giao cao ≥52px, không chữ dài (≤3 từ)", btn["height"] >= 52 and len("Giao việc".split()) <= 3)
                if w < 900:
                    # Vòng 19: tiêu đề "Giao việc" một dòng; tên bé chỉ ở đầu trang và nhãn ngày 'Khi nào <tên> thực hiện?' (PH11, ≤2 lần; chip người nhận chỉ còn hình); xem trước gấp, mở bằng 1 chạm.
                    h1 = page.get_by_role("heading", name="Giao việc", exact=True)
                    hb = h1.bounding_box()
                    check(f"PH – Giao việc @{w}: tiêu đề 'Giao việc' đúng một dòng", h1.count() == 1 and hb and hb["height"] < 40, str(hb))
                    seen = page.evaluate("(n) => document.body.innerText.split(n).length - 1", "Mít")
                    check(f"PH – Giao việc @{w}: tên bé hiện ≤2 lần trên cả màn (đầu trang + nhãn ngày)", seen <= 2, f"{seen} lần")
                    prev = page.get_by_role("button", name="Xem trước")
                    check(f"PH – Giao việc @{w}: xem trước gấp mặc định", prev.get_attribute("aria-expanded") == "false" and page.locator("#xem-truoc").count() == 0)
                    prev.click(); page.wait_for_timeout(200)
                    img = page.locator("#xem-truoc img").first.bounding_box(); av = page.locator("#xem-truoc img").nth(1).bounding_box()
                    check(f"PH – Giao việc @{w}: mở xem trước bằng 1 chạm; hình đúng tỷ lệ (không méo)", page.locator("#xem-truoc").count() == 1 and img and av and abs(img["width"] - img["height"]) < 1.5 and abs(av["width"] - av["height"]) < 1.5, f"{img} {av}")
                    rc = page.locator("[class*=rchip]")
                    if rc.count():
                        ok_rc = all(rc.nth(i).bounding_box()["x"] + rc.nth(i).bounding_box()["width"] <= w + 0.5 and rc.nth(i).bounding_box()["x"] >= -0.5 for i in range(rc.count()))
                        check(f"PH – Giao việc @{w}: hàng mẫu gần đây không bị cắt", ok_rc)
                    prev.click(); page.wait_for_timeout(100)
                check(f"PH – Giao việc @{w}: không có đoạn văn hướng dẫn dài", page.locator("main p").evaluate_all("els => els.filter(e => e.innerText.trim().split(/\\s+/).length > 12).length") == 0)
                shot(page, "ph-giao-viec-the")
            page.set_viewport_size({"width": 390, "height": 844})
            go(page, "/phu-huynh/giao-viec")
            check("Giao việc: giao mẫu quen thuộc trong tối đa 2 lần chạm (chọn mẫu rồi Giao)", page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").count() == 1)
            pick_bag(page)
            check("Giao việc: chạm ô cặp là có sẵn nút Giao việc", page.get_by_role("button", name="Giao việc", exact=True).count() == 1)
            page.get_by_role("button", name="Ngày khác", exact=True).click(); page.wait_for_timeout(300)
            check("Giao việc: ô ngày chỉ hiện khi chọn 'Ngày khác'", page.get_by_label("Ngày dự kiến").count() == 1)
            page.locator("ol[aria-labelledby=cac-buoc] button[aria-expanded]").first.click(); page.wait_for_timeout(300)
            shot(page, "ph-giao-viec-sua-buoc")
            page.get_by_role("button", name="Thêm bước").click(); page.wait_for_timeout(200)
            page.get_by_role("button", name="Giao việc", exact=True).click(); page.wait_for_timeout(600)
            check("Giao việc: bước trống bị chặn, nội dung form được giữ", page.locator("main [role=alert]").count() == 1 and page.get_by_label("Tên việc").input_value() == "Chuẩn bị cặp cho ngày mai")
            shot(page, "ph-giao-viec-loi")
            go(page, "/phu-huynh/giao-viec")
            pick_bag(page)
            page.get_by_role("button", name="Giao việc", exact=True).dblclick()
            page.wait_for_selector("text=Đã giao cho Mít", timeout=8000)
            check("Giao việc: màn 'Đã giao' có đúng một nút chính", page.locator("main .btn.primary").count() == 1)
            shot(page, "ph-giao-viec-da-giao")

            # ---- chi tiết việc ----
            for key, label, task in [("chi-tiet", "PH – Chi tiết (con báo xong)", tB), ("chi-tiet", "PH – Chi tiết (cần giúp)", tC)]:
                for (w, h) in [(390, 844), (360, 780), (1280, 800)]:
                    page.set_viewport_size({"width": w, "height": h})
                    measure(page, key, label, "/phu-huynh/viec/" + task["id"])
                    ctas = page.locator("main .btn.primary:visible").count()
                    check(f"{label} @{w}: tối đa một nút chính", ctas <= 1, f"{ctas}")
                    check(f"{label} @{w}: không tràn ngang", page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"))
                    shot(page, "ph-chi-tiet-" + ("bao-xong" if task is tB else "can-giup"))
            page.set_viewport_size({"width": 390, "height": 844})
            go(page, "/phu-huynh/viec/" + tB["id"])
            check("Chi tiết: con tự báo thì chip 'Chờ xác nhận' (PH16) và dòng 'tự báo', chưa phải xác nhận", "Chờ xác nhận" in page.inner_text("section[aria-label='Trạng thái']") and "tự báo" in page.inner_text("section[aria-label='Trạng thái']") and "Đã xác nhận" not in page.inner_text("main"))
            check("Chi tiết: Xác nhận là nút chính duy nhất; 'Xem lại' là nút phụ", page.get_by_role("button", name="Xác nhận đã xong").count() == 1 and page.locator("main .btn.primary:visible").count() == 1)
            page.get_by_role("button", name=re.compile("^Nhờ .+ làm lại$")).click(); page.wait_for_timeout(300)
            check("Chi tiết: 'Xem lại' mở chọn bước bằng chip, không tự gửi", page.get_by_label("Lời nhờ con xem lại (không bắt buộc)").count() == 1 and page.get_by_role("button", name=re.compile("^Gửi cho ")).count() == 1 and api(cp, "GET", f"/api/tasks/{tB['id']}")[1]["status"] == "child_reported_done")
            shot(page, "ph-chi-tiet-xem-lai")
            page.get_by_role("button", name="Giỏi lắm!").click()
            page.get_by_role("button", name="Gửi lời nhắn").click(); page.wait_for_timeout(1200)
            _, srv_t = api(cp, "GET", f"/api/tasks/{tB['id']}")
            check("Chi tiết: gửi lời nhắn mẫu không tự xác nhận việc (máy chủ vẫn 'con báo xong')", srv_t["status"] == "child_reported_done" and any(f["text"] == "Giỏi lắm!" for f in srv_t["feedback"]), srv_t["status"])
            cp.close(); cc.close(); b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {SHOTS}")
    for f in fails: print("FAIL:", f[0], f[2])
    sys.exit(1 if fails else 0)


main()
