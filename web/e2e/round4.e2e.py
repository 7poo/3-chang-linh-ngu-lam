"""
Kiểm trình duyệt vòng 4 R4-01 (docs/reports/danh-gia-codex-nguoi-a-vong4.md): hai tab dùng chung cookie. Tab khác đăng nhập phụ huynh thì tab TRẺ không được tự
chuyển thành phụ huynh: phải khóa ở màn "Phiên đã thay đổi" và yêu cầu nhập lại PIN trước khi vào khu ba mẹ.
Chạy từ web/ sau `npm run build`:  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/round4.e2e.py
Tự mở `next start` cổng 3459 với CSDL tạm rồi tắt đúng tiến trình đó. LAC_E2E_BASE để dùng máy chủ có sẵn. Dữ liệu giả.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

PORT = 3463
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


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 390, "height": 800})  # một context = một bộ cookie dùng chung, như hai tab của một trình duyệt
            login, kids = make_family(ctx, ["Ann", "Bo"])
            due = date.today().isoformat()
            for name, title in (("Ann", "Việc của Ann"), ("Bo", "Việc của Bo")):
                st, _ = api(ctx, "POST", "/api/tasks", {"child_id": kids[name], "title": title, "kind": "hoc", "due_date": due, "assign": True}, {"idempotency-key": secrets.token_hex(8)})
                assert st in (200, 201), st

            # ---------- tab A là trẻ Ann ----------
            hand_over(ctx, login, kids["Ann"])
            tabA = ctx.new_page()
            tabA.goto(BASE + "/viec-hom-nay"); tabA.wait_for_load_state("networkidle")
            check("tab trẻ Ann thấy việc của Ann", tabA.get_by_text("Việc của Ann").count() > 0)

            # ---------- tab B đăng nhập phụ huynh (đổi cookie dùng chung) ----------
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
            tabA.evaluate("window.dispatchEvent(new Event('focus'))")
            tabA.wait_for_timeout(2500)
            body = tabA.inner_text("body")
            check("tab trẻ khóa ở màn 'Phiên đã thay đổi'", "Phiên đã thay đổi" in body, body[:100])
            check("không có đường vào khu ba mẹ (không link /phu-huynh, không nút Về khu ba mẹ)",
                  tabA.locator("a[href='/phu-huynh']").count() == 0 and tabA.get_by_text("Về khu ba mẹ").count() == 0 and tabA.get_by_text("Giao máy cho con").count() == 0)
            check("không hiện việc của Ann/Bo", tabA.get_by_text("Việc của Ann").count() == 0 and tabA.get_by_text("Việc của Bo").count() == 0)
            # điều hướng client-side vào khu ba mẹ cũng không qua được khóa
            tabA.evaluate("window.next && window.next.router && window.next.router.push('/phu-huynh')")
            tabA.wait_for_timeout(1500)
            body = tabA.inner_text("body")
            check("điều hướng vào /phu-huynh vẫn bị khóa (không thấy Tổng quan/Giao việc của ba mẹ)", "Phiên đã thay đổi" in body and tabA.get_by_text("Đăng xuất").count() == 0, body[:100])
            # xác thực lại bằng PIN
            # bấm nút nhập PIN trong chính tab bị khóa (không tải lại trang): hiện form PIN, nhập đúng mới vào khu ba mẹ
            tabA.evaluate("window.next.router.push('/')"); tabA.wait_for_timeout(800)
            tabA.get_by_role("link", name="Ba mẹ nhập mã PIN").click(); tabA.wait_for_timeout(1000)
            check("trang nhập PIN hiện ra để xác thực lại", tabA.locator("input[type=password]").count() > 0 and "Phiên trên máy này vừa thay đổi" in tabA.inner_text("body"), tabA.inner_text("body")[:120])
            tabA.locator("input").first.fill(login); tabA.locator("input[type=password]").first.fill("123456")
            tabA.get_by_role("button", name="Đăng nhập").last.click(); tabA.wait_for_timeout(2000)
            check("sau khi nhập PIN mới vào khu ba mẹ", tabA.get_by_text("Khu ba mẹ").count() > 0 and "Phiên đã thay đổi" not in tabA.inner_text("body"), tabA.inner_text("body")[:80])
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
