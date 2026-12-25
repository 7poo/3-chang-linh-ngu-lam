"""
P0.2 (vong 23): yêu cầu 'cần giúp' phải thật sự tới ba mẹ. Hai ngữ cảnh trình duyệt ĐỘC LẬP (phiên bé, phiên ba mẹ, cookie riêng):
  bé bấm 'Cần giúp' (đọc là 'Cần giúp, báo ba mẹ') ở một việc được giao -> ba mẹ thấy ở Hôm nay và ở nhật ký việc;
  bé bấm 'Hết cần giúp' -> ba mẹ thấy 'Con không còn cần giúp' (không suy diễn là ba mẹ đã hỗ trợ).
Và: màn Hỏi bài (không có kênh gửi sang ba mẹ) không được hứa 'ba mẹ sẽ thấy'.
Dữ liệu giả, CSDL tạm. Tự mở `next start` cổng 3494.
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/help_sync.e2e.py
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date
from playwright.sync_api import sync_playwright

PORT = 3494
BASE = f"http://localhost:{PORT}"
results = []
LOGIN = ""


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def stop_server(p):
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def start_server():
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-help-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production")
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=2); return p
        except Exception:
            time.sleep(1)
    stop_server(p); raise SystemExit("Máy chủ không lên")


def api(ctx, method, path, body=None, headers=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None, headers={"content-type": "application/json", **(headers or {})})
    try: data = r.json()
    except Exception: data = None
    return r.status, data


def parent_login(page):
    """Cổng PIN giao diện của khu ba mẹ (phiên riêng của ngữ cảnh ba mẹ)."""
    page.goto(BASE + "/phu-huynh"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1200)
    if page.get_by_role("link", name="Nhập mã PIN").count():
        page.get_by_role("link", name="Nhập mã PIN").click(); page.wait_for_timeout(800)
    if page.locator("input[type=password]").count():
        page.locator("input").first.fill(LOGIN); page.locator("input[type=password]").first.fill("123456")
        page.get_by_role("button", name="Đăng nhập").last.click(); page.wait_for_timeout(2500)


def go(page, path, wait=1200):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            # Phiên ba mẹ (ngữ cảnh 1): đăng ký, thêm bé, cấp quyền, tài khoản bé, giao việc.
            PC = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN")
            global LOGIN
            login = LOGIN = "gh" + secrets.token_hex(4)
            assert api(PC, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà thử"})[0] == 201
            _, d = api(PC, "POST", "/api/family/children", {"nickname": "Bin", "age": 9}); cid = d["child"]["id"]
            for p in ("guidance", "learning_profile"):
                assert api(PC, "PATCH", f"/api/consent/{cid}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
            st, acc = api(PC, "POST", f"/api/family/children/{cid}/account", {}); assert st in (200, 201), st
            st, t = api(PC, "POST", "/api/tasks", {"child_id": cid, "title": "Làm ba phép cộng", "kind": "hoc", "due_date": date.today().isoformat(), "assign": True}, {"idempotency-key": secrets.token_hex(8)})
            assert st == 201, st
            tid = t["id"]
            parent = PC.new_page(); parent_login(parent)
            # Phiên bé (ngữ cảnh 2, cookie riêng, không dùng chung với ba mẹ).
            KC = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN")
            kid = KC.new_page()
            go(kid, "/vao", 800)
            kid.locator("input").first.fill(acc["login"]); kid.locator("input[type=password]").first.fill(acc["pin"])
            kid.get_by_role("button", name="Vào Lạc").click(); kid.wait_for_timeout(2500)
            check("Hai phiên độc lập: bé không có cookie ba mẹ", all(c["name"] != "" for c in KC.cookies()) and PC.cookies() != KC.cookies())

            go(kid, f"/viec-hom-nay/{tid}")
            kid.get_by_role("button", name="Bắt đầu", exact=True).click(); kid.wait_for_timeout(1200)
            kid.get_by_role("button", name="Tớ bí rồi").click(); kid.get_by_role("button", name="Nhờ ba mẹ, báo cho ba mẹ", exact=True).click(); kid.wait_for_timeout(1800)
            check("Bé báo giúp: bé thấy 'Đang cần giúp' sau khi máy chủ lưu", "Đang cần giúp" in kid.inner_text("body"))

            # Ba mẹ (phiên riêng) thấy ở Hôm nay.
            go(parent, "/phu-huynh", 1800)
            tx = parent.inner_text("body")
            check("Ba mẹ thấy ở Hôm nay: việc đang cần giúp", "Làm ba phép cộng" in tx and re.search(r"cần (người lớn|giúp)", tx) is not None, re.sub(r"\s+", " ", tx)[:200])
            # Nhật ký việc.
            go(parent, f"/phu-huynh/viec/{tid}", 1800)
            more = parent.get_by_role("button", name=re.compile("^Xem thêm"))
            if more.count(): more.first.click(); parent.wait_for_timeout(500)
            tx = parent.inner_text("body")
            check("Ba mẹ thấy ở nhật ký việc: 'Cần người lớn' do bé", "Cần người lớn" in tx and "Bin" in tx, re.sub(r"\s+", " ", tx)[:240])

            # Bé hết cần giúp.
            kid.get_by_role("button", name="Hết cần giúp").click(); kid.wait_for_timeout(1500)
            kid.get_by_role("button", name="Tớ bí rồi").click(); kid.wait_for_timeout(300)
            check("Bé hết cần giúp: trong 'Tớ bí rồi' lại có lối 'Nhờ ba mẹ' (nói rõ là báo ba mẹ)", kid.get_by_role("button", name="Nhờ ba mẹ, báo cho ba mẹ", exact=True).count() == 1)
            go(parent, f"/phu-huynh/viec/{tid}", 1800)
            more = parent.get_by_role("button", name=re.compile("^Xem thêm"))
            if more.count(): more.first.click(); parent.wait_for_timeout(500)
            tx = parent.inner_text("body")
            check("Ba mẹ thấy 'Con không còn cần giúp' (không nói là ba mẹ đã giúp)", "Con không còn cần giúp" in tx, re.sub(r"\s+", " ", tx)[:240])
            _, srv_t = api(PC, "GET", f"/api/tasks/{tid}")
            check("Máy chủ: cờ cần giúp đã gỡ, việc vẫn đang làm (không tự báo xong)", not srv_t["needs_help"] and srv_t["status"] == "in_progress")

            # Hỏi bài: không hứa ba mẹ sẽ thấy.
            go(kid, "/hoi-bai/luyen")
            kid.get_by_role("button", name="Tìm người lớn", exact=True).click(); kid.wait_for_timeout(600)
            body = kid.inner_text("body")
            check("Hỏi bài: màn gọi người lớn bảo bé nói với người lớn ở gần", "người lớn ở gần" in body)
            check("Hỏi bài: không hứa 'ba mẹ thấy ... khi mở app'", "ba mẹ thấy con cần giúp" not in kid.content())
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt.")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
