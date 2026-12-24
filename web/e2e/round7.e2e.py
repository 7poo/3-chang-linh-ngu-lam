"""
Kiểm trình duyệt vòng 7 R7-05 (docs/reports/danh-gia-codex-nguoi-a-vong7.md): tab mới/mất storage mở thẳng /phu-huynh/... không tự nhận cookie ba mẹ; nhập PIN một lần mỗi tab;
đổi giữa hai trẻ cùng gia đình nhất quán giữa resync (focus) và F5.
Chạy từ web/ sau `npm run build`:  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/round7.e2e.py
Tự mở `next start` cổng 3459 với CSDL tạm rồi tắt đúng tiến trình đó. LAC_E2E_BASE để dùng máy chủ có sẵn. Dữ liệu giả.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

PORT = 3467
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


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 390, "height": 800})
            login, kids = make_family(ctx, ["Ann", "Bo"], "r7")
            # cookie ba mẹ nằm trong context (đăng ký qua API). Mỗi tab mới KHÔNG được tự nhận nó.

            # 1. tab mới mở thẳng các đường dẫn ba mẹ
            for path in ["/phu-huynh", "/phu-huynh/giao-viec", "/phu-huynh/ho-so", "/phu-huynh/giao-may"]:
                t = ctx.new_page()
                t.goto(BASE + path); t.wait_for_load_state("networkidle"); t.wait_for_timeout(1500)
                check(f"tab mới mở thẳng {path}: bị chặn, đòi PIN, không lộ khu ba mẹ", pin_gate(t) and "Giao việc" not in t.inner_text("body"), t.inner_text("body")[:90].replace("\n", " "))
                t.close()

            # 2. nhập PIN một lần trong tab: vào được, F5 và đi trang khác vẫn ở khu ba mẹ
            tab = ctx.new_page()
            tab.goto(BASE + "/phu-huynh/giao-viec"); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1200)
            tab.get_by_role("link", name="Nhập mã PIN").click(); tab.wait_for_timeout(800)
            pin_login(tab, login)
            check("nhập PIN trong tab: vào khu ba mẹ", tab.get_by_text("Giao việc").count() > 0, tab.inner_text("body")[:80].replace("\n", " "))
            tab.reload(); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("F5 sau khi đã nhập PIN: vẫn ở khu ba mẹ (không hỏi lại)", tab.get_by_text("Giao việc").count() > 0, tab.inner_text("body")[:80].replace("\n", " "))
            tab.goto(BASE + "/phu-huynh/ho-so"); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("mở thẳng trang ba mẹ khác trong CÙNG tab đã nhập PIN: vào được", tab.get_by_text("Giao việc").count() > 0, tab.inner_text("body")[:80].replace("\n", " "))

            # 3. mất storage của tab
            tab.evaluate("sessionStorage.clear()")
            tab.reload(); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1500)
            check("mất sessionStorage của tab: bị chặn lại, đòi PIN", pin_gate(tab), tab.inner_text("body")[:90].replace("\n", " "))
            tab.get_by_role("link", name="Nhập mã PIN").click(); tab.wait_for_timeout(800)
            pin_login(tab, login)
            check("mất storage rồi nhập PIN: vào lại được", tab.get_by_text("Giao việc").count() > 0)

            # 4. đổi giữa hai trẻ cùng gia đình: resync (focus) và F5 nhất quán, không khóa
            hand_over(ctx, login, kids["Ann"])
            k1 = ctx.new_page(); k2 = ctx.new_page()
            for k in (k1, k2):
                k.goto(BASE + "/viec-hom-nay"); k.wait_for_load_state("networkidle"); k.wait_for_timeout(1500)
            check("tab mới ở khu của con + cookie trẻ Ann: nhận", "Phiên đã thay đổi" not in k1.inner_text("body") and "Phiên đã thay đổi" not in k2.inner_text("body"), k1.inner_text("body")[:80].replace("\n", " "))
            hand_over(ctx, login, kids["Bo"])  # ba mẹ giao máy cho trẻ khác (cookie đổi sang Bo)
            k1.evaluate("window.dispatchEvent(new Event('focus'))"); k1.wait_for_timeout(2500)
            check("đổi sang trẻ khác cùng gia đình: resync (focus) nạp thẳng, không khóa", "Phiên đã thay đổi" not in k1.inner_text("body"), k1.inner_text("body")[:80].replace("\n", " "))
            k2.reload(); k2.wait_for_load_state("networkidle"); k2.wait_for_timeout(1800)
            check("đổi sang trẻ khác cùng gia đình: F5 cũng nạp thẳng, nhất quán với resync", "Phiên đã thay đổi" not in k2.inner_text("body"), k2.inner_text("body")[:80].replace("\n", " "))
            # 5. trẻ không tự thành ba mẹ dù tab có cờ PIN
            k1.goto(BASE + "/phu-huynh/giao-viec"); k1.wait_for_load_state("networkidle"); k1.wait_for_timeout(1500)
            check("tab trẻ mở thẳng /phu-huynh/giao-viec: không vào khu ba mẹ", k1.get_by_text("Giao việc").count() == 0, k1.inner_text("body")[:90].replace("\n", " "))
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
