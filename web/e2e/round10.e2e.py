"""
Kiểm trình duyệt vòng 10 R10-03 (docs/reports/danh-gia-codex-nguoi-a-vong10.md): tab ĐANG MỞ (không reload) mất cờ PIN rồi cookie đổi ở nơi khác;
sự kiện focus/visibility kích hoạt đồng bộ (resync) phải khóa như khi tải lại trang; còn cờ PIN của gia đình thì không khóa nhầm.
Chạy từ web/ sau `npm run build`:  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/round10.e2e.py
Tự mở `next start` cổng 3469 với CSDL tạm rồi tắt đúng tiến trình đó. LAC_E2E_BASE để dùng máy chủ có sẵn. Dữ liệu giả.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

PORT = 3470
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


def reload(t):
    t.reload(); t.wait_for_load_state("networkidle"); t.wait_for_timeout(1500)


def kick_sync(t):
    """Giả lập quay lại tab: focus + visibilitychange (cùng sự kiện store.tsx lắng nghe), KHÔNG tải lại trang."""
    t.evaluate("window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange'))")
    t.wait_for_timeout(2500)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 390, "height": 800})
            login, _ = make_family(ctx, ["An"], "r10a")
            t1 = ctx.new_page()
            login_in_tab(t1, login)
            check("tab 1: nhập PIN, vào khu ba mẹ", parent_in(t1))

            # còn cờ PIN của gia đình: cookie đổi ở nơi khác, tab giữ nguyên trang => KHÔNG khóa nhầm
            time.sleep(1.1)
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
            kick_sync(t1)
            check("R10-03: còn cờ PIN của gia đình + cookie đổi + focus (không reload) => vẫn ở khu ba mẹ", parent_in(t1))

            # mất cờ PIN rồi cookie đổi; không reload, chỉ focus/visibility
            t1.evaluate(f"sessionStorage.removeItem('{PIN_KEY}')")
            time.sleep(1.1)
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
            check("tab 1 còn danh tính ba mẹ, không có cờ PIN", t1.evaluate("sessionStorage.getItem('lac-tab-identity')") is not None and pin_flag(t1) is None)
            kick_sync(t1)
            check("R10-03: mất cờ PIN + cookie đổi + focus (không reload) => khóa, không tự nhận phiên mới", pin_gate(t1) and not parent_in(t1), t1.inner_text("body")[:90].replace("\n", " "))

            # nhập lại PIN trong tab: vào lại; đồng bộ định kỳ cũng theo cùng quy tắc
            login_in_tab(t1, login)
            check("nhập lại PIN trong tab 1: vào lại", parent_in(t1))
            t1.evaluate(f"sessionStorage.removeItem('{PIN_KEY}')")
            time.sleep(1.1)
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
            t1.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); t1.wait_for_timeout(2500)
            check("R10-03: visibilitychange (đường định kỳ/hiển thị) cũng khóa khi mất cờ PIN", pin_gate(t1) and not parent_in(t1))
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
