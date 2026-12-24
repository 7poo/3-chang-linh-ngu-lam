"""
Kiểm trình duyệt vòng 3 (docs/reports/danh-gia-codex-nguoi-a-vong3.md) R3-01: hai tab dùng chung cookie lac_session, tab này đổi vai trò/tài khoản
thì tab trẻ không được hiện việc của anh chị em hay của tài khoản vừa đăng nhập.
Chạy từ web/ sau `npm run build`:  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/round3.e2e.py
Tự mở `next start` cổng 3459 với CSDL tạm rồi tắt đúng tiến trình đó. LAC_E2E_BASE để dùng máy chủ có sẵn. Dữ liệu giả.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

PORT = 3461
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


def make_family(ctx, names, prefix="r3"):
    login = prefix + secrets.token_hex(4)
    st, _ = api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà R3"})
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
            leaked = []
            def watch(resp):
                if "/api/tasks" in resp.url:
                    try: leaked.append(resp.text())
                    except Exception: pass
            tabA.on("response", watch)
            tabA.goto(BASE + "/viec-hom-nay"); tabA.wait_for_load_state("networkidle")
            check("tab trẻ Ann thấy việc của Ann", tabA.get_by_text("Việc của Ann").count() > 0)
            check("tab trẻ Ann không thấy việc của Bo", tabA.get_by_text("Việc của Bo").count() == 0)

            # ---------- tab B đăng nhập phụ huynh (đổi cookie dùng chung) ----------
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
            leaked.clear()
            tabA.evaluate("window.dispatchEvent(new Event('focus'))")
            tabA.wait_for_timeout(2500)
            check("sau khi tab khác đăng nhập phụ huynh: tab trẻ không hiện việc của Bo", tabA.get_by_text("Việc của Bo").count() == 0)
            check("tab trẻ không hiện việc của Ann nữa (không còn là Ann)", tabA.get_by_text("Việc của Ann").count() == 0)
            check("không có phản hồi /api/tasks nào chứa việc của anh chị em", not any("Việc của Bo" in x for x in leaked), str(len(leaked)))
            check("tab trẻ bị khóa ở màn Phiên đã thay đổi (R4-01: không tự thành ba mẹ)", tabA.get_by_text("Phiên đã thay đổi").count() > 0, tabA.inner_text("body")[:80])

            # ---------- tab B giao máy cho Bo: tab A (từng là Ann) không được giữ việc của Ann ----------
            hand_over(ctx, login, kids["Bo"])
            tabA.evaluate("window.dispatchEvent(new Event('focus'))")
            tabA.wait_for_timeout(2500)
            check("sau khi đổi sang trẻ Bo: tab không còn việc của Ann", tabA.get_by_text("Việc của Ann").count() == 0)
            check("tab vẫn khóa (R4-01), không tự nhận danh tính mới", tabA.get_by_text("Phiên đã thay đổi").count() > 0)

            # ---------- tab A đang là Bo, tab B đăng xuất: tab A về màn đăng nhập ----------
            api(ctx, "POST", "/api/auth/logout")
            tabA.evaluate("window.dispatchEvent(new Event('focus'))")
            tabA.wait_for_timeout(2500)
            check("đăng xuất ở tab khác: tab trẻ không còn hiện việc", tabA.get_by_text("Việc của Bo").count() == 0)
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
