"""
Đợt 2 · Dev A (docs/reports/ux-it-chu-dac-ta.md, mục B và F3): ngân sách chữ, chiều cao, một CTA chính, ảnh chụp các màn ba mẹ.
Màn: PH – Hôm nay, PH – Gia đình, PH – Giao máy (chọn và hai nhánh), PH – Dữ liệu, Đăng nhập.
Chạy từ web/ sau `npm run build`:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/ux_it_chu_a.e2e.py
Tự mở `next start` cổng 3492 với CSDL tạm. Ảnh lưu ở docs/reports/ux-it-chu-sau/ (chỉ dữ liệu giả).
Cách đếm chữ (F3): tách khoảng trắng văn bản HIỂN THỊ của toàn trang (gồm thanh điều hướng), bỏ phần ẩn (display:none, sr-only, hidden)
và aria-label; số trong ô đếm là một từ.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date
from playwright.sync_api import sync_playwright
from _wordcount import count_words  # bộ đếm chữ chuẩn dùng chung (docs/23, bảng kiểm)

PORT = 3492
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
SHOTS = os.environ.get("LAC_E2E_SHOTS") or os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "docs", "reports", "ux-it-chu-sau"))
results = []
# ngưỡng F3 (từ, chiều cao px) cho từng màn; Giao máy tính theo màn chọn
BUDGET = {"hom-nay": (65, 1000), "gia-dinh": (45, 900), "giao-may": (32, 844)}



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


def measure(page, key, label, path):
    go(page, path)
    n = words(page); h = page_height(page); vh = page.viewport_size["height"]; w = page.viewport_size["width"]
    mx, mh = BUDGET[key]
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
            login, kids = make_family(cp, ["Mít"], "ua")
            kid = kids["Mít"]
            tA = mk_task(cp, kid, "Chuẩn bị cặp", "cap")
            tB = mk_task(cp, kid, "Ôn bảng nhân 2 và 5", "hoc", steps=["Bảng 2", "Bảng 5", "Làm bài"])
            tC = mk_task(cp, kid, "Học tiếng Anh", "hoc")
            tE = mk_task(cp, kid, "Đọc sách", "hoc")
            mk_task(cp, kid, "Viết nhật ký", "hoc")
            st, sec = api(cp, "POST", f"/api/family/children/{kid}/account", {"sessionMinutes": 60})
            assert st in (200, 201), st
            assert api(cc, "POST", "/api/auth/child-login", {"login": sec["login"], "pin": sec["pin"]})[0] == 201
            child_do(cc, tB["id"], "start", "request_help")
            child_do(cc, tC["id"], "start", "child_report_done")
            child_do(cc, tE["id"], "start", "child_report_done")
            parent_do(cp, tE["id"], "parent_confirm")

            page = cp.new_page()
            enter(page, login)
            for (w, h) in [(390, 844), (360, 780), (1280, 800)]:
                page.set_viewport_size({"width": w, "height": h})
                n, ht = measure(page, "hom-nay", "PH – Hôm nay", "/phu-huynh")
                one_cta = page.locator("main .btn.primary:visible").count()
                check(f"PH – Hôm nay @{w}: đúng một nút chính", one_cta == 1, f"{one_cta}")
                if w == 390:
                    t = page.inner_text("body")
                    tiles = [page.get_by_role("button", name=re.compile("^" + x + ": ")).get_attribute("aria-label") for x in ["Cần ba mẹ", "Chờ xác nhận", "Đã xác nhận"]]
                    check("Hôm nay: ba ô số và nút ưu tiên nằm trong 480px đầu", all(page.get_by_role("button", name=re.compile("^" + x + ": ")).bounding_box()["y"] + 96 <= 480 for x in ["Cần ba mẹ", "Chờ xác nhận", "Đã xác nhận"]) and page.get_by_role("link", name="Giúp con").bounding_box()["y"] + 52 <= 700, str(tiles))
                    # hero + header ≤ 152 px
                    check("Hôm nay: thẻ ưu tiên cao ≤152px", page.get_by_role("region", name="Cần ba mẹ").bounding_box()["height"] <= 152, str(page.get_by_role("region", name="Cần ba mẹ").bounding_box()))
                    # chạm bộ lọc thấy đúng số việc
                    for lab, expect in [("Cần ba mẹ", 1), ("Chờ xác nhận", 1), ("Đã xác nhận", 1)]:
                        page.get_by_role("button", name=re.compile("^" + lab + ": ")).click(); page.wait_for_timeout(500)
                        got = page.locator("main ul > li > button").count()
                        check(f"Hôm nay: chạm '{lab}' lọc đúng {expect} việc", got == expect, f"{got}")
                        page.get_by_role("button", name="Bỏ lọc").click(); page.wait_for_timeout(300)
                    # Vòng 19: việc ưu tiên không lặp, "Xem thêm N" là liên kết chữ, hoạt động cụ thể, chấm đủ lớn, phần tử cuối không bị thanh dưới che.
                    ht = page.get_by_label("Cần ba mẹ", exact=True).locator("h2").inner_text()
                    rws = page.locator("main ul > li > button")
                    check("Hôm nay: việc ưu tiên không xuất hiện lại trong danh sách", all(ht not in rws.nth(i).inner_text() for i in range(rws.count())), ht)
                    more = page.get_by_role("button", name=re.compile(r"^Xem thêm \d+"))
                    check("Hôm nay: 'Xem thêm N' là nút liên kết (không viền đứt, cao ≥44px)", more.count() == 1 and more.evaluate("e => getComputedStyle(e).borderStyle") != "dashed" and more.bounding_box()["height"] >= 44)
                    act = page.get_by_role("button", name=re.compile(r"^.+ (báo xong|cần giúp|xong một bước|xem gợi ý|bắt đầu) \d{1,2}:\d{2}|^Đã xác nhận \d{1,2}:\d{2}"))
                    check("Hôm nay: dòng hoạt động nêu cụ thể hoạt động và giờ", act.count() == 1, act.inner_text() if act.count() else "")
                    dl = page.locator("main ul > li [role=img] > span")  # PH16: việc chưa xong bước nào hiện "0/N bước" thay chấm trống; có bước xong thì vẫn có chấm
                    dots = dl.first.bounding_box() if dl.count() else None
                    check("Hôm nay: chấm bước trong danh sách (nếu có) ≥16px và có nhãn 'n/m bước'", (dots is None or (dots["width"] >= 16 and dots["height"] >= 16)) and page.get_by_text(re.compile(r"^\d+/\d+ bước$")).count() >= 1, str(dots))
                    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)"); page.wait_for_timeout(300)
                    last = page.locator("main").last.evaluate("m => { let b = m.getBoundingClientRect(); return b.bottom }")
                    navt = page.locator(".parent-nav").bounding_box()["y"]
                    check("Hôm nay: có đúng một phần tử hoạt động cuối (data-testid ổn định, không phụ thuộc tên class CSS Module)", page.get_by_test_id("ph-activity").count() == 1)
                    lastEl = page.get_by_test_id("ph-activity").bounding_box()
                    check("Hôm nay: phần tử hoạt động cuối cuộn ra hoàn toàn, không bị thanh dưới che", lastEl and lastEl["y"] + lastEl["height"] <= navt + 0.5, f"{lastEl} nav@{navt}")
                    page.evaluate("window.scrollTo(0, 0)")
                    shot(page, "ph-hom-nay")
                if w == 1280:
                    shot(page, "ph-hom-nay")
            for (w, h) in [(390, 844), (1280, 800)]:
                page.set_viewport_size({"width": w, "height": h})
                measure(page, "gia-dinh", "PH – Gia đình", "/phu-huynh/ho-so"); shot(page, "ph-gia-dinh")
                if w < 900:
                    sw = page.get_by_role("switch"); bx = [sw.nth(i).bounding_box() for i in range(3)]
                    check("Gia đình: hàng quyền cao 60–64px, liền khối có đường ngăn", all(60 <= x["height"] <= 64 for x in bx), str([x["height"] for x in bx]))
                    infos = page.get_by_role("button", name=re.compile("^Chi tiết: ")); ib = [infos.nth(i).bounding_box() for i in range(infos.count())]
                    check("Gia đình: năm nút ⓘ (thêm Sổ lớn lên, Nhớ khi chơi) có vùng chạm ≥44px", len(ib) == 5 and all(x["width"] >= 44 and x["height"] >= 44 for x in ib), str(ib))
                    nm = page.locator("main strong").first.bounding_box()
                    check("Gia đình: tên bé một dòng, tuổi nằm dưới tên", nm and nm["height"] < 32)
                    add = page.get_by_role("link", name="Thêm bé"); check("Gia đình: 'Thêm bé' là liên kết phụ (không nền đặc, không viền)", add.count() == 1 and add.evaluate("e => getComputedStyle(e).borderTopWidth") == "0px" and add.evaluate("e => getComputedStyle(e).backgroundColor") == "rgba(0, 0, 0, 0)")
                measure(page, "giao-may", "PH – Giao máy", "/phu-huynh/giao-may"); shot(page, "ph-giao-may")
                check("Giao máy: không có 'Thêm bé' ở màn chọn thiết bị", page.get_by_role("link", name="Thêm bé").count() == 0)
                if w < 900:
                    cta = page.locator("main").get_by_role("button", name="Tiếp tục")
                    col = cta.evaluate("e => { const c = getComputedStyle(e); return [c.color, c.backgroundColor, c.opacity] }")
                    def lum(rgb):
                        v = [int(x) / 255 for x in re.findall(r"\d+", rgb)[:3]]; v = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in v]
                        return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]
                    l1, l2 = sorted([lum(col[0]), lum(col[1])], reverse=True); ratio = (l1 + .05) / (l2 + .05)
                    check("Giao máy: nút 'Tiếp tục' bị khóa vẫn đủ tương phản (≥4,5:1)", cta.is_disabled() and col[2] == "1" and ratio >= 4.5, f"{ratio:.2f} {col}")
                page.get_by_role("radio", name=re.compile("Dùng chung")).check(); page.wait_for_timeout(300)
                shot(page, "ph-giao-may-da-chon")
                go(page, "/phu-huynh/giao-may?cach=chung"); shot(page, "ph-giao-may-dung-chung")
                go(page, "/phu-huynh/giao-may?cach=rieng"); shot(page, "ph-giao-may-may-rieng")
                go(page, "/phu-huynh/ho-so/du-lieu"); shot(page, "ph-du-lieu")
                page.get_by_role("button", name="Xóa toàn bộ hồ sơ của Mít").click(); page.wait_for_timeout(300); shot(page, "ph-du-lieu-xac-nhan")
            # chữ 200%: cho phép cao hơn nhưng không tràn ngang
            page.set_viewport_size({"width": 390, "height": 844})
            for path in ["/phu-huynh", "/phu-huynh/ho-so", "/phu-huynh/giao-may"]:
                go(page, path); page.add_style_tag(content="html{font-size:200% !important}"); page.wait_for_timeout(300)
                o = page.evaluate("() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })")
                check(f"Chữ 200% ở {path}: không tràn ngang", o["sw"] <= o["cw"] + 1, str(o))
            # đăng nhập
            ctx2 = b.new_context(viewport={"width": 390, "height": 844}); p2 = ctx2.new_page()
            p2.goto(BASE + "/phu-huynh/dang-nhap"); p2.wait_for_load_state("networkidle"); p2.wait_for_timeout(800)
            check("Đăng nhập: ≤30 từ, một nút chính", count_words(p2)["ui_words"] <= 30 and p2.locator("main .btn.primary").count() == 1, str(count_words(p2)["ui_words"]))
            shot(p2, "ph-dang-nhap")
            p2.goto(BASE + "/vao"); p2.wait_for_load_state("networkidle"); p2.wait_for_timeout(800)
            check("Vào Lạc (máy bé): ≤30 từ", count_words(p2)["ui_words"] <= 30, str(count_words(p2)["ui_words"]))
            shot(p2, "vao")
            ctx2.close(); cp.close(); cc.close(); b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {SHOTS}")
    for f in fails: print("FAIL:", f[0], f[2])
    sys.exit(1 if fails else 0)


main()
