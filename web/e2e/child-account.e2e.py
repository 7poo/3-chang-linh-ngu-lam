"""
Kiểm trình duyệt: phụ huynh và bé là HAI tài khoản trên HAI thiết bị (hai browser context riêng, hai kho cookie).
Ba mẹ tạo tài khoản bé ở /phu-huynh/giao-may; bé đăng nhập ở máy khác; hai bên hoạt động đồng thời; đăng xuất/đặt lại PIN/tạm khóa cắt máy bé;
phiên ba mẹ không bị ảnh hưởng. Chạy từ web/ sau `npm run build`:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/child-account.e2e.py
Tự mở `next start` cổng 3471 với CSDL tạm rồi tắt đúng tiến trình đó. LAC_E2E_BASE để dùng máy chủ có sẵn. Dữ liệu giả.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

PORT = 3471
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-e2e-")
WIDTHS = [(360, 780), (768, 1024), (1280, 800)]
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


def make_family(ctx, nick="Ann"):
    login = "ca" + secrets.token_hex(4)
    assert api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà CA"})[0] == 201
    _, d = api(ctx, "POST", "/api/family/children", {"nickname": nick, "age": 9})
    cid = d["child"]["id"]
    for p in ("guidance", "photo", "learning_profile"):
        assert api(ctx, "PATCH", f"/api/consent/{cid}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
    return login, cid


def pin_login(page, login):
    page.locator("input").first.fill(login); page.locator("input[type=password]").first.fill("123456")
    page.get_by_role("button", name="Đăng nhập").last.click(); page.wait_for_timeout(2000)


def parent_login_tab(tab, login):
    tab.goto(BASE + "/phu-huynh/dang-nhap"); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1000)
    pin_login(tab, login)


def child_login_form(page, name, pin):
    page.locator("input").first.fill(name)
    page.locator("input[type=password]").first.fill(pin)
    page.get_by_role("button", name="Vào Lạc").click(); page.wait_for_timeout(2200)


def child_in(page):
    t = page.inner_text("body")
    return page.locator("input[type=password]").count() == 0 and "Chào mừng đến với Lạc" not in t and "Nhà" in t and "Hỏi bài" in t


def on_login(page):
    return page.locator("input[type=password]").count() > 0 and page.get_by_role("button", name="Vào Lạc").count() > 0


def parent_ok(page):
    return page.get_by_text("Giao việc").count() > 0 and page.locator("input[type=password]").count() == 0


def kick_sync(t):
    t.evaluate("window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange'))")
    t.wait_for_timeout(2500)


def reload(t):
    t.reload(); t.wait_for_load_state("networkidle"); t.wait_for_timeout(1800)


def secrets_on(page):
    vals = page.locator(".secret-box .secret")
    return (vals.nth(0).inner_text().strip(), vals.nth(1).inner_text().strip()) if vals.count() >= 2 else (None, None)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            # HAI thiết bị = hai context riêng (hai kho cookie/sessionStorage)
            cp = b.new_context(viewport={"width": 390, "height": 800})
            cc = b.new_context(viewport={"width": 390, "height": 800})
            cc.add_init_script("localStorage.setItem('lac-da-xem-gioi-thieu', '1')")  # máy của bé đã qua trang chào (PH13); trang chào có ca riêng ở phu_huynh_moi
            login, cid = make_family(cp)
            P = cp.new_page(); C = cc.new_page()

            parent_login_tab(P, login)
            P.goto(BASE + "/phu-huynh/giao-may"); P.wait_for_load_state("networkidle"); P.wait_for_timeout(1500)
            check("máy ba mẹ: hai lựa chọn Dùng chung / Máy riêng (radio) hiện ngay", P.get_by_role("radio", name=re.compile("Dùng chung")).count() == 1 and P.get_by_role("radio", name=re.compile("Máy riêng")).count() == 1)
            P.get_by_role("radio", name=re.compile("Máy riêng")).check(); P.get_by_role("button", name="Tài khoản", exact=True).click(); P.wait_for_timeout(1500)
            check("máy ba mẹ: màn Tài khoản con có nút tạo", P.get_by_role("button", name="Tạo tài khoản cho Ann").count() == 1)
            P.goto(BASE + "/phu-huynh/giao-may?cach=chung"); P.wait_for_load_state("networkidle"); P.wait_for_timeout(1200)
            check("máy ba mẹ: vẫn còn mục dùng chung một máy (nút Giao máy cho Ann)", P.get_by_role("button", name="Giao máy cho Ann").count() == 1)
            P.goto(BASE + "/phu-huynh/giao-may?cach=rieng"); P.wait_for_load_state("networkidle"); P.wait_for_timeout(1200)
            P.locator("#tk-login").fill("")
            P.get_by_role("button", name="Tạo tài khoản cho Ann").click(); P.wait_for_timeout(1800)
            name, pin = secrets_on(P)
            check("ba mẹ thấy tên đăng nhập + PIN một lần", bool(name) and bool(pin) and name.startswith("be-") and len(pin) == 6, f"{name} {pin}")
            P.screenshot(path=os.path.join(OUT, "ca-parent-secret.png"))

            # máy của bé
            C.goto(BASE + "/"); C.wait_for_load_state("networkidle"); C.wait_for_timeout(1500)
            check("máy bé: thấy form đăng nhập của bé (không phải của ba mẹ)", on_login(C))
            child_login_form(C, name, "000000" if pin != "000000" else "999999")
            check("máy bé: PIN sai báo lỗi chung, vẫn ở màn đăng nhập", on_login(C) and C.get_by_role("alert").count() > 0, C.inner_text("body")[:80].replace("\n", " "))
            child_login_form(C, name, pin)
            check("máy bé: đăng nhập đúng vào màn của bé", child_in(C), C.inner_text("body")[:60].replace("\n", " "))
            C.screenshot(path=os.path.join(OUT, "ca-child-home.png"))

            # hai bên đồng thời
            reload(P)
            check("máy ba mẹ: vẫn là ba mẹ sau khi bé đăng nhập (không bị đè phiên)", parent_ok(P))
            check("máy ba mẹ: thấy 'Đang vào' của máy bé", "Đang vào" in P.inner_text("body"))
            reload(C)
            check("máy bé: tải lại vẫn là bé", child_in(C))
            st, d = api(cp, "GET", "/api/auth/me")
            check("cookie máy ba mẹ vẫn role=parent", st == 200 and d["role"] == "parent")
            st, d = api(cc, "GET", "/api/auth/me")
            check("cookie máy bé role=child, đúng trẻ", st == 200 and d["role"] == "child" and d["childId"] == cid)
            check("máy bé không vào được API quản lý tài khoản", api(cc, "POST", f"/api/family/children/{cid}/account", {})[0] == 403)

            # ba mẹ giao việc, bé thấy
            st, _ = api(cp, "POST", "/api/tasks", {"child_id": cid, "title": "Việc thử CA", "kind": "hoc", "due_date": time.strftime("%Y-%m-%d"), "assign": True}, {"idempotency-key": secrets.token_hex(8)})
            kick_sync(C); reload(C)
            C.goto(BASE + "/viec-hom-nay"); C.wait_for_load_state("networkidle"); C.wait_for_timeout(1500)
            check("hai bên hoạt động đồng thời: bé thấy việc ba mẹ vừa giao", "Việc thử CA" in C.inner_text("body") and st == 201, f"post={st}")

            # đăng xuất máy của con
            P.goto(BASE + "/phu-huynh/giao-may?cach=rieng"); P.wait_for_load_state("networkidle"); P.wait_for_timeout(1500)
            P.get_by_role("button", name="Đăng xuất máy của Ann").click(); P.wait_for_timeout(500)
            P.get_by_role("button", name="Đăng xuất máy").click(); P.wait_for_timeout(1800)
            check("ba mẹ đăng xuất máy bé: thông báo", "Đã đăng xuất máy" in P.inner_text("body"))
            kick_sync(C)
            check("máy bé bị cắt, quay về màn đăng nhập kèm thông báo", on_login(C) and C.get_by_role("alert").count() > 0, C.inner_text("body")[:100].replace("\n", " "))
            check("máy ba mẹ vẫn đăng nhập", parent_ok(P) or api(cp, "GET", "/api/auth/me")[1]["role"] == "parent")

            # đăng nhập lại, rồi đặt lại PIN cắt phiên
            child_login_form(C, name, pin)
            check("bé đăng nhập lại được", child_in(C), C.inner_text("body")[:200].replace("\n", " "))
            P.reload(); P.wait_for_load_state("networkidle"); P.wait_for_timeout(1500)
            P.get_by_role("button", name="Đặt lại PIN").click(); P.wait_for_timeout(400)
            P.get_by_role("button", name="Đặt lại PIN").last.click(); P.wait_for_timeout(1800)
            _, pin2 = secrets_on(P)
            check("đặt lại PIN: hiện PIN mới một lần", bool(pin2) and pin2 != pin)
            kick_sync(C)
            check("đặt lại PIN cắt máy bé", on_login(C))
            child_login_form(C, name, pin)
            check("PIN cũ không dùng được nữa", on_login(C))
            child_login_form(C, name, pin2)
            check("PIN mới vào được", child_in(C))

            # tạm khóa
            P.reload(); P.wait_for_load_state("networkidle"); P.wait_for_timeout(1500)
            P.get_by_role("button", name="Khóa", exact=True).click(); P.wait_for_timeout(1800)
            kick_sync(C)
            check("tạm khóa cắt máy bé", on_login(C))
            child_login_form(C, name, pin2)
            check("tài khoản tạm khóa: bé không vào được", on_login(C))
            P.get_by_role("button", name="Mở khóa", exact=True).click(); P.wait_for_timeout(1500)
            child_login_form(C, name, pin2)
            check("bật lại: bé vào được", child_in(C))

            # trang /vao
            C2 = cc.new_page(); C2.goto(BASE + "/vao"); C2.wait_for_load_state("networkidle"); C2.wait_for_timeout(1500)
            check("/vao khi bé đã đăng nhập chuyển về màn của bé", child_in(C2))
            c3 = b.new_context(viewport={"width": 360, "height": 780}); C3 = c3.new_page()
            C3.goto(BASE + "/vao"); C3.wait_for_load_state("networkidle"); C3.wait_for_timeout(1500)
            check("/vao trên máy mới: có form đăng nhập bé, không có vào khu ba mẹ", on_login(C3))
            C3.screenshot(path=os.path.join(OUT, "ca-vao-360.png"))
            check("máy bé mới không vào khu ba mẹ", api(c3, "GET", f"/api/family/children/{cid}/account")[0] == 401)
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
