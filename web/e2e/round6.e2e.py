"""
Kiểm trình duyệt vòng 6 R6-06 (docs/reports/danh-gia-codex-nguoi-a-vong6.md): khóa tab không khóa nhầm cùng chủ thể và không tự nhận cookie ba mẹ ở khu của con.
Hai gia đình, nhiều tab dùng chung cookie; danh tính của TAB lưu ở sessionStorage. Nhập lại PIN là đường thoát; tab mới chưa từng có danh tính thì nhận cookie.
Chạy từ web/ sau `npm run build`:  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/round6.e2e.py
Tự mở `next start` cổng 3459 với CSDL tạm rồi tắt đúng tiến trình đó. LAC_E2E_BASE để dùng máy chủ có sẵn. Dữ liệu giả.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

PORT = 3466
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


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 390, "height": 800})
            loginA, kidsA = make_family(ctx, ["Ann"], "r6a")
            in_parent = lambda t: t.get_by_text("Giao việc").count() > 0 and "Phiên đã thay đổi" not in t.inner_text("body")  # R7-05: dấu hiệu thật của khu ba mẹ (thanh điều hướng), không phải chữ trên màn khóa

            # ---------- 1. ba mẹ cùng gia đình đăng nhập lại ở nơi khác, tab đang mở: KHÔNG khóa nhầm, F5 vẫn vào ----------
            tab = ctx.new_page()
            tab.goto(BASE + "/phu-huynh/dang-nhap"); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1000)
            pin_login(tab, loginA)  # R7-05: tab phải tự nhập PIN một lần
            check("ba mẹ mở khu ba mẹ trong tab: vào được", in_parent(tab), tab.inner_text("body")[:80])
            api(ctx, "POST", "/api/auth/login", {"login": loginA, "pin": "123456"})  # cùng ba mẹ đăng nhập lại: hạn phiên đổi
            tab.evaluate("window.dispatchEvent(new Event('focus'))"); tab.wait_for_timeout(2500)
            check("cùng gia đình đăng nhập lại: tab đang mở không khóa nhầm", in_parent(tab) and not locked(tab), tab.inner_text("body")[:100])
            tab.reload(); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("F5 sau khi đăng nhập lại cùng gia đình vẫn ở khu ba mẹ", in_parent(tab), tab.inner_text("body")[:100])

            # ---------- 2. tab mới ở khu của con với cookie ba mẹ: không tự nhận, cần PIN ----------
            kid = ctx.new_page()
            kid.goto(BASE + "/viec-hom-nay"); kid.wait_for_load_state("networkidle"); kid.wait_for_timeout(1500)
            check("tab mới ở khu của con + cookie ba mẹ: khóa, không tự thành ba mẹ", locked(kid), kid.inner_text("body")[:100])
            check("khóa này có đường nhập PIN", kid.get_by_role("link", name="Ba mẹ nhập mã PIN").count() == 1)
            kid.goto(BASE + "/"); kid.wait_for_load_state("networkidle"); kid.wait_for_timeout(1500)
            check("trang chủ của con cũng khóa với cookie ba mẹ", locked(kid), kid.inner_text("body")[:100])

            # ---------- 3. danh tính lưu bị mất trong tab ba mẹ đang ở khu của con ----------
            tab.goto(BASE + "/viec-hom-nay"); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1000)
            tab.evaluate("sessionStorage.removeItem('lac-tab-identity')")
            tab.reload(); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("danh tính tab mất + cookie ba mẹ ở khu của con: khóa", locked(tab), tab.inner_text("body")[:100])

            # ---------- 4. R7-05: tab mới ở cổng ba mẹ KHÔNG tự nhận cookie ba mẹ nữa; nhập PIN từ tab khóa vào được ----------
            fresh = ctx.new_page()
            fresh.goto(BASE + "/phu-huynh"); fresh.wait_for_load_state("networkidle"); fresh.wait_for_timeout(1500)
            check("tab mới ở cổng ba mẹ không tự nhận cookie ba mẹ (R7-05)", not in_parent(fresh) and "mã PIN" in fresh.inner_text("body"), fresh.inner_text("body")[:80])
            kid.get_by_role("link", name="Ba mẹ nhập mã PIN").click(); kid.wait_for_timeout(1000)
            pin_login(kid, loginA)
            check("tab khóa nhập PIN: vào khu ba mẹ", in_parent(kid), kid.inner_text("body")[:80])

            # ---------- 5. cookie trẻ: tab mới ở khu của con nhận trẻ ----------
            hand_over(ctx, loginA, kidsA["Ann"])
            kid2 = ctx.new_page()
            kid2.goto(BASE + "/viec-hom-nay"); kid2.wait_for_load_state("networkidle"); kid2.wait_for_timeout(1500)
            check("tab mới ở khu của con + cookie trẻ: nhận trẻ, không khóa", not locked(kid2) and "Phiên đã thay đổi" not in kid2.inner_text("body"), kid2.inner_text("body")[:100])
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
