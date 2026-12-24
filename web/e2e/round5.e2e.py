"""
Kiểm trình duyệt vòng 5 R5-03 (docs/reports/danh-gia-codex-nguoi-a-vong5.md): trạng thái "Phiên đã thay đổi" phải sống sót qua F5 / mở URL trực tiếp.
Hai gia đình, nhiều tab dùng chung cookie; danh tính của TAB lưu ở sessionStorage. Nhập lại PIN là đường thoát; tab mới chưa từng có danh tính thì nhận cookie.
Chạy từ web/ sau `npm run build`:  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/round5.e2e.py
Tự mở `next start` cổng 3459 với CSDL tạm rồi tắt đúng tiến trình đó. LAC_E2E_BASE để dùng máy chủ có sẵn. Dữ liệu giả.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

PORT = 3465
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
            ctx = b.new_context(viewport={"width": 390, "height": 800})  # một context = một bộ cookie dùng chung như nhiều tab của một trình duyệt
            loginA, kidsA = make_family(ctx, ["Ann"], "r5a")
            loginB, kidsB = make_family(ctx, ["Bo"], "r5b")
            due = date.today().isoformat()
            api(ctx, "POST", "/api/auth/login", {"login": loginA, "pin": "123456"})
            st, _ = api(ctx, "POST", "/api/tasks", {"child_id": kidsA["Ann"], "title": "Việc của Ann", "kind": "hoc", "due_date": due, "assign": True}, {"idempotency-key": secrets.token_hex(8)})
            assert st in (200, 201), st

            # ---------- tab 1: trẻ Ann (gia đình A) ----------
            hand_over(ctx, loginA, kidsA["Ann"])
            tab1 = ctx.new_page()
            tab1.goto(BASE + "/viec-hom-nay"); tab1.wait_for_load_state("networkidle")
            check("tab trẻ Ann thấy việc của Ann", tab1.get_by_text("Việc của Ann").count() > 0)

            # ---------- tab khác đăng nhập phụ huynh gia đình A (cookie dùng chung đổi) ----------
            api(ctx, "POST", "/api/auth/login", {"login": loginA, "pin": "123456"})
            tab1.evaluate("window.dispatchEvent(new Event('focus'))"); tab1.wait_for_timeout(2500)
            check("tab trẻ khóa ngay khi cookie đổi", locked(tab1), tab1.inner_text("body")[:80])

            tab1.reload(); tab1.wait_for_load_state("networkidle"); tab1.wait_for_timeout(1500)
            check("F5 trong tab trẻ đã khóa: vẫn 'Phiên đã thay đổi', không tự thành ba mẹ", locked(tab1), tab1.inner_text("body")[:100])
            tab1.reload(); tab1.wait_for_load_state("networkidle"); tab1.wait_for_timeout(1500)
            check("F5 lần hai vẫn khóa", locked(tab1))

            tab1.goto(BASE + "/phu-huynh"); tab1.wait_for_load_state("networkidle"); tab1.wait_for_timeout(1500)
            check("mở thẳng URL /phu-huynh trong tab trẻ: khóa, không vào khu ba mẹ", locked(tab1), tab1.inner_text("body")[:100])
            check("khóa ở /phu-huynh có nút 'Nhập mã PIN' và 'Về trang chủ'", tab1.get_by_role("link", name="Nhập mã PIN").count() == 1 and tab1.get_by_role("link", name="Về trang chủ").count() == 1)
            tab1.goto(BASE + "/phu-huynh/giao-may"); tab1.wait_for_load_state("networkidle"); tab1.wait_for_timeout(1000)
            check("mở thẳng trang con của khu ba mẹ cũng khóa", locked(tab1) or "dang-nhap" in tab1.url, tab1.url)

            # ---------- gia đình B đăng nhập ở tab khác: tab trẻ A vẫn khóa ----------
            api(ctx, "POST", "/api/auth/login", {"login": loginB, "pin": "123456"})
            tab1.goto(BASE + "/viec-hom-nay"); tab1.wait_for_load_state("networkidle"); tab1.wait_for_timeout(1500)
            check("cookie gia đình B: tab trẻ A mở lại vẫn khóa, không thấy dữ liệu gia đình B", locked(tab1) and tab1.get_by_text("Việc của Bo").count() == 0)

            # ---------- đường thoát: Về trang chủ rồi nhập PIN ----------
            tab1.goto(BASE + "/phu-huynh"); tab1.wait_for_timeout(1200)
            tab1.get_by_role("link", name="Về trang chủ").click(); tab1.wait_for_timeout(1500)
            check("'Về trang chủ' dẫn về trang chủ, không khóa vĩnh viễn (vẫn có nút PIN)", tab1.url.rstrip("/") == BASE.rstrip("/") and tab1.get_by_role("link", name="Ba mẹ nhập mã PIN").count() == 1, tab1.url)
            tab1.get_by_role("link", name="Ba mẹ nhập mã PIN").click(); tab1.wait_for_timeout(1000)
            check("trang PIN hiện thông báo phiên thay đổi", tab1.locator("input[type=password]").count() > 0 and "vừa thay đổi" in tab1.inner_text("body"), tab1.inner_text("body")[:100])
            pin_login(tab1, loginB)
            check("nhập PIN: vào khu ba mẹ (gia đình B)", tab1.get_by_text("Khu ba mẹ").count() > 0 and "Phiên đã thay đổi" not in tab1.inner_text("body"), tab1.inner_text("body")[:80])
            tab1.reload(); tab1.wait_for_load_state("networkidle"); tab1.wait_for_timeout(1500)
            check("sau PIN, F5 giữ danh tính mới (không khóa nhầm)", tab1.get_by_text("Khu ba mẹ").count() > 0 and "Phiên đã thay đổi" not in tab1.inner_text("body"), tab1.inner_text("body")[:80])

            # ---------- tab mới chưa từng có danh tính: nhận cookie ----------
            tab2 = ctx.new_page()
            tab2.goto(BASE + "/phu-huynh"); tab2.wait_for_load_state("networkidle"); tab2.wait_for_timeout(1500)
            check("tab mới (chưa có danh tính) mở /phu-huynh nhận cookie ba mẹ hiện có", tab2.get_by_text("Khu ba mẹ").count() > 0 and "Phiên đã thay đổi" not in tab2.inner_text("body"), tab2.inner_text("body")[:80])

            # ---------- cùng gia đình đăng nhập lại: không khóa nhầm; gia đình khác: khóa ----------
            api(ctx, "POST", "/api/auth/login", {"login": loginB, "pin": "123456"})
            tab1.reload(); tab1.wait_for_load_state("networkidle"); tab1.wait_for_timeout(1500)
            check("ba mẹ cùng gia đình đăng nhập lại ở nơi khác: F5 không khóa nhầm", tab1.get_by_text("Khu ba mẹ").count() > 0 and "Phiên đã thay đổi" not in tab1.inner_text("body"), tab1.inner_text("body")[:80])
            api(ctx, "POST", "/api/auth/login", {"login": loginA, "pin": "123456"})
            tab1.reload(); tab1.wait_for_load_state("networkidle"); tab1.wait_for_timeout(1500)
            check("cookie sang gia đình A: tab ba mẹ gia đình B F5 thì khóa", locked(tab1), tab1.inner_text("body")[:100])
            tab1.get_by_role("link", name="Nhập mã PIN").click(); tab1.wait_for_timeout(1000)
            pin_login(tab1, loginA)
            check("nhập lại PIN gia đình A vào được", tab1.get_by_text("Khu ba mẹ").count() > 0)
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
