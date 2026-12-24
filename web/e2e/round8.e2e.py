"""
Kiểm trình duyệt vòng 8 R8-05 (docs/reports/danh-gia-codex-nguoi-a-vong8.md): cờ PIN của tab gắn với danh tính (gia đình + hạn phiên), bị xóa khi giao máy/đăng xuất,
không khớp cookie hiện tại thì khóa; storage bị chặn thì đăng nhập vẫn vào được và F5 báo rõ lý do.
Chạy từ web/ sau `npm run build`:  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/round8.e2e.py
Tự mở `next start` cổng 3468 với CSDL tạm rồi tắt đúng tiến trình đó. LAC_E2E_BASE để dùng máy chủ có sẵn. Dữ liệu giả.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

PORT = 3468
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


def make_family(ctx, names, prefix="r4"):
    login = prefix + secrets.token_hex(4)
    st, _ = api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà R4"})
    assert st == 201, st
    kids = {}
    for n in names:
        _, d = api(ctx, "POST", "/api/family/children", {"nickname": n, "age": 9})
        kids[n] = d["child"]["id"]
        for p in ("guidance", "photo", "learning_profile"):
            assert api(ctx, "PATCH", f"/api/consent/{kids[n]}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
    return login, kids


def hand_over(ctx, login, child_id):
    api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
    st, _ = api(ctx, "POST", f"/api/family/children/{child_id}/session", {"ttlMinutes": 30, "purposes": ["guidance", "photo", "learning_profile"]})
    assert st == 201, st


def locked(page):
    t = page.inner_text("body")
    return "Phiên đã thay đổi" in t and page.get_by_text("Đăng xuất").count() == 0 and page.get_by_text("Giao việc").count() == 0


def pin_login(page, login):
    page.locator("input").first.fill(login); page.locator("input[type=password]").first.fill("123456")
    page.get_by_role("button", name="Đăng nhập").last.click(); page.wait_for_timeout(2000)


def pin_gate(t):
    b = t.inner_text("body")
    return t.get_by_text("Giao việc").count() == 0 and ("PIN" in b)



PIN_KEY = "lac-tab-pin"


def pin_flag(page):
    return page.evaluate(f"sessionStorage.getItem('{PIN_KEY}')")


def parent_in(t):
    return t.get_by_text("Giao việc").count() > 0


def login_in_tab(tab, login, first_path="/phu-huynh"):
    tab.goto(BASE + first_path); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1200)
    if tab.get_by_role("link", name="Nhập mã PIN").count():
        tab.get_by_role("link", name="Nhập mã PIN").click(); tab.wait_for_timeout(800)
    if tab.locator("input[type=password]").count() == 0:
        tab.goto(BASE + "/phu-huynh/dang-nhap"); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1000)
    pin_login(tab, login)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 390, "height": 800})
            loginA, kidsA = make_family(ctx, ["An", "Bo"], "r8a")
            tab = ctx.new_page()
            login_in_tab(tab, loginA)
            check("gia đình A: nhập PIN trong tab, vào khu ba mẹ", parent_in(tab), tab.inner_text("body")[:80].replace("\n", " "))
            flag = pin_flag(tab)
            check("cờ PIN là JSON gắn gia đình + hạn phiên (không còn '1' trần)", bool(flag) and flag != "1" and '"familyId"' in flag and '"epoch"' in flag, str(flag))
            tab.reload(); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("F5 khi còn nguyên storage: vẫn ở khu ba mẹ", parent_in(tab))

            # 1. mất danh tính tab, cờ PIN còn, cookie đổi sang GIA ĐÌNH B (đăng ký qua API trong cùng context)
            loginB, _ = make_family(ctx, ["Ca"], "r8b")
            tab.evaluate("sessionStorage.removeItem('lac-tab-identity')")
            tab.reload(); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("hai gia đình: mất danh tính tab + cờ cũ của A + cookie của B => khóa, không vào khu ba mẹ B", pin_gate(tab) and not parent_in(tab), tab.inner_text("body")[:90].replace("\n", " "))
            check("khi khóa cờ cũ bị xóa", pin_flag(tab) is None, str(pin_flag(tab)))

            # 2. cùng gia đình nhưng cookie khác (đăng nhập lại qua API => hạn phiên khác)
            login_in_tab(tab, loginA)
            check("nhập lại PIN gia đình A: vào được", parent_in(tab))
            time.sleep(1.1)
            api(ctx, "POST", "/api/auth/login", {"login": loginA, "pin": "123456"})  # cookie mới, hạn phiên khác
            tab.evaluate("sessionStorage.removeItem('lac-tab-identity')")
            tab.reload(); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("cùng gia đình, cookie đổi (hạn phiên khác), mất danh tính tab => khóa", pin_gate(tab) and not parent_in(tab), tab.inner_text("body")[:90].replace("\n", " "))

            # 3. cờ bị sửa thành "1"
            login_in_tab(tab, loginA)
            tab.evaluate(f"sessionStorage.setItem('{PIN_KEY}', '1'); sessionStorage.removeItem('lac-tab-identity')")
            tab.reload(); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("cờ bị sửa thành '1' + mất danh tính tab => khóa", pin_gate(tab) and not parent_in(tab), tab.inner_text("body")[:90].replace("\n", " "))

            # 4. mất toàn bộ storage rồi nhập lại PIN
            login_in_tab(tab, loginA)
            tab.evaluate("sessionStorage.clear()")
            tab.reload(); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("mất toàn bộ sessionStorage => khóa, đòi PIN", pin_gate(tab) and not parent_in(tab))
            login_in_tab(tab, loginA)
            check("nhập lại PIN sau khi mất storage: vào được và F5 không hỏi lại", parent_in(tab))
            tab.reload(); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("F5 sau khi nhập lại PIN", parent_in(tab))

            # 5. giao máy cho trẻ xóa cờ PIN
            tab.goto(BASE + "/phu-huynh/giao-may?cach=chung"); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("trước khi giao máy tab đang có cờ PIN", pin_flag(tab) is not None)
            tab.get_by_role("button", name=re.compile("Giao máy cho")).last.click(); tab.wait_for_timeout(2500)
            check("giao máy cho trẻ: cờ PIN bị xóa", pin_flag(tab) is None, str(pin_flag(tab)))
            tab.goto(BASE + "/phu-huynh/giao-viec"); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("tab đã giao máy mở thẳng khu ba mẹ: không vào được", not parent_in(tab), tab.inner_text("body")[:90].replace("\n", " "))

            # 6. đăng xuất xóa cờ
            login_in_tab(tab, loginA)
            check("đăng nhập lại để thử đăng xuất", parent_in(tab))
            tab.get_by_role("button", name="Menu").click(); tab.get_by_role("button", name="Đăng xuất").click(); tab.wait_for_timeout(2000)
            check("đăng xuất: cờ PIN bị xóa", pin_flag(tab) is None, str(pin_flag(tab)))
            ctx.close()

            # 7. sessionStorage bị chặn: đăng nhập thành công không bị khóa lại; F5 báo rõ lý do
            ctx2 = b.new_context(viewport={"width": 390, "height": 800})
            ctx2.add_init_script("Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('blocked', 'SecurityError'); }, configurable: true });")
            loginC, _ = make_family(ctx2, ["Di"], "r8c")
            t2 = ctx2.new_page()
            login_in_tab(t2, loginC)
            check("storage bị chặn: đăng nhập thành công và KHÔNG bị khóa lại ngay", parent_in(t2) and "Phiên đã thay đổi" not in t2.inner_text("body"), t2.inner_text("body")[:90].replace("\n", " "))
            t2.reload(); t2.wait_for_load_state("networkidle"); t2.wait_for_timeout(1500)
            check("storage bị chặn rồi F5: khóa (an toàn), không vào khu ba mẹ", pin_gate(t2) and not parent_in(t2))
            t2.goto(BASE + "/phu-huynh/dang-nhap"); t2.wait_for_load_state("networkidle"); t2.wait_for_timeout(1200)
            body = t2.inner_text("body")
            check("trang đăng nhập nói rõ vì trình duyệt chặn lưu tạm", "chặn lưu" in body, body[:200].replace("\n", " "))
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
