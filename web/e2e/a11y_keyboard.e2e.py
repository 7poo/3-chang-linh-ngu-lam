"""
L-02: kiểm bàn phím (Tab, Enter/Space, Esc) và focus cho DeletionPanel, Hỏi bài, Giao máy bằng Playwright. KHÔNG thay cho trình đọc màn hình thật.
Chạy từ web/ sau `npm run build`: PYTHONIOENCODING=utf-8 LAC_E2E_CHROME=... python e2e/a11y_keyboard.e2e.py  (cổng 3460, CSDL tạm).
"""
import json, os, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

PORT = 3460
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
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


def api(ctx, method, path, body=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None, headers={"content-type": "application/json"})
    if r.status < 300 and path in ("/api/auth/register", "/api/auth/login"):
        sync_pin_flag(ctx)
    try: return r.status, r.json()
    except Exception: return r.status, None


def sync_pin_flag(ctx):
    """R9-04: cờ PIN của tab gắn với gia đình + hạn phiên của cookie ba mẹ ({familyId, epoch}); bài này không kiểm PIN nên đặt cờ đúng định dạng
    mỗi khi cookie ba mẹ đổi (đăng ký/đăng nhập bằng API). Init-script đặt SAU ghi đè cái trước, nên luôn khớp cookie hiện tại."""
    r = ctx.request.fetch(BASE + "/api/auth/me", method="GET")
    if r.status != 200:
        return
    me = r.json()
    if me.get("role") != "parent":
        return
    flag = json.dumps({"familyId": me["familyId"], "epoch": me["expiresAt"]})
    ctx.add_init_script("try { sessionStorage.setItem('lac-tab-pin', %s) } catch (e) {}" % json.dumps(flag))


def focused(page):
    return page.evaluate("(() => { const e = document.activeElement; return e ? ((e.getAttribute('aria-label') || e.innerText || e.id || e.tagName).trim().slice(0, 60)) : ''; })()")


def tab_to(page, text, limit=40, back=False):
    for i in range(limit):
        page.keyboard.press("Shift+Tab" if back else "Tab")
        if text in focused(page):
            return i + 1
    return 0


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 390, "height": 800})
            page = ctx.new_page()
            login = "kb" + secrets.token_hex(4)
            api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà KB"})
            _, d = api(ctx, "POST", "/api/family/children", {"nickname": "Ann", "age": 9}); cid = d["child"]["id"]
            for p in ("guidance", "photo", "learning_profile"):
                api(ctx, "PATCH", f"/api/consent/{cid}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})

            # ---- DeletionPanel
            page.goto(BASE + "/phu-huynh/ho-so/du-lieu"); page.wait_for_load_state("networkidle")  # xóa dữ liệu ở màn riêng
            n = tab_to(page, "Xóa toàn bộ hồ sơ của Ann")
            check("Xóa hồ sơ: Tab tới được nút 'Xóa toàn bộ hồ sơ'", n > 0, f"{n} lần Tab")
            page.keyboard.press("Enter"); page.wait_for_timeout(200)
            check("Xóa hồ sơ: Enter mở bước 1, focus vào 'Không, giữ nguyên' (lựa chọn an toàn)", "Không, giữ nguyên" in focused(page), focused(page))
            page.keyboard.press("Escape"); page.wait_for_timeout(200)
            check("Xóa hồ sơ: Esc đóng bước 1, focus về nút mở", page.get_by_text("Bước 1 trên 2").count() == 0 and "Xóa toàn bộ hồ sơ của Ann" in focused(page), focused(page))
            page.keyboard.press("Space"); page.wait_for_timeout(200)
            check("Xóa hồ sơ: Space mở lại bước 1", page.get_by_text("Bước 1 trên 2").count() == 1)
            page.keyboard.press("Shift+Tab"); page.keyboard.press("Enter") if "Tôi hiểu" in focused(page) else None
            if page.get_by_text("Bước 2 trên 2").count() == 0:
                page.get_by_role("button", name="Tôi hiểu, sang bước 2").focus(); page.keyboard.press("Enter")
            page.wait_for_timeout(200)
            check("Xóa hồ sơ: sang bước 2 bằng bàn phím, focus vào ô biệt danh", page.get_by_text("Bước 2 trên 2").count() == 1 and "Biệt danh" in page.evaluate("document.activeElement.closest('label')?.innerText || ''"), focused(page))
            dis = page.get_by_role("button", name="Xóa vĩnh viễn hồ sơ của Ann").is_disabled()
            check("Xóa hồ sơ: nút xóa khóa khi chưa gõ biệt danh", dis)
            page.keyboard.press("Enter"); page.wait_for_timeout(300)
            check("Xóa hồ sơ: Enter trong ô trống không xóa", page.get_by_text("Bước 2 trên 2").count() == 1)
            page.keyboard.press("Escape"); page.wait_for_timeout(200)
            check("Xóa hồ sơ: Esc ở bước 2 hủy và focus về nút mở", page.get_by_text("Bước 2 trên 2").count() == 0 and "Xóa toàn bộ hồ sơ của Ann" in focused(page), focused(page))
            page.get_by_role("button", name="Xóa hồ sơ tiến bộ").focus(); page.keyboard.press("Enter"); page.wait_for_timeout(200)
            check("ConfirmButton: Enter mở, focus 'Không, giữ nguyên'", "Không, giữ nguyên" in focused(page), focused(page))
            page.keyboard.press("Escape"); page.wait_for_timeout(200)
            check("ConfirmButton: Esc đóng và trả focus về nút mở", "Xóa hồ sơ tiến bộ" in focused(page), focused(page))

            # ---- Giao máy
            page.goto(BASE + "/phu-huynh/giao-may?cach=chung"); page.wait_for_load_state("networkidle")
            n = tab_to(page, "Giao máy cho Ann")
            check("Giao máy: Tab tới được nút Giao máy", n > 0, f"{n} lần Tab")
            opt = page.get_by_role("button", name="1 giờ")
            opt.focus(); page.keyboard.press("Space"); page.wait_for_timeout(150)
            check("Giao máy: chọn thời gian bằng bàn phím (nút bấm, aria-pressed)", opt.get_attribute("aria-pressed") == "true" and page.get_by_role("button", name="30 phút").get_attribute("aria-pressed") == "false")
            page.get_by_role("button", name="Giao máy cho Ann").focus(); page.keyboard.press("Enter")
            page.wait_for_url(BASE + "/", timeout=10000)
            check("Giao máy: Enter giao máy được, sang màn của con", True)

            # ---- Hỏi bài
            page.goto(BASE + "/hoi-bai?on=1"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(800)
            check("Hỏi bài: sau khi mở bài ôn, focus nằm trong vùng nội dung (không mất vị trí)", page.evaluate("document.activeElement !== document.body"), focused(page))
            page.get_by_role("button", name="Cộng").focus(); page.keyboard.press("Enter"); page.wait_for_timeout(900)
            check("Hỏi bài: chọn phép tính bằng Enter, focus không rơi về <body>", page.evaluate("document.activeElement !== document.body"), focused(page))
            inp = page.get_by_label("13 + 4 bằng bao nhiêu?")
            inp.focus(); page.keyboard.type("17"); page.keyboard.press("Enter"); page.wait_for_timeout(1000)
            check("Hỏi bài: nhập số rồi Enter gửi được (sang bước tiếp)", page.get_by_text("Con tính đúng rồi").count() > 0 or page.get_by_text("Thử một câu nhỏ").count() > 0)
            check("Hỏi bài: focus sau khi đổi bước không rơi về <body>", page.evaluate("document.activeElement !== document.body"), focused(page))
            order = []
            for _ in range(8):
                page.keyboard.press("Tab"); order.append(focused(page))
            check("Hỏi bài: Tab đi qua các nút có tên đọc được (không có mục rỗng)", all(order), str(order))
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt.")
    sys.exit(1 if fails else 0)


main()
