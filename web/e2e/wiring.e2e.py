"""
Kiểm trình duyệt cho phần nối FE-server: H-01 (bài trong kho vào mẫu chuẩn, bài gõ tay chỉ là hỗ trợ), M-01 (khóa sự kiện),
BL-01 (xóa toàn bộ hồ sơ của con, hai bước) và M-09 (Dấu chân phân biệt dừng chủ động).
Chạy từ web/ sau `npm run build`:  python e2e/wiring.e2e.py   (tự mở `next start` cổng 3458 với CSDL tạm rồi tắt đúng tiến trình đó;
LAC_E2E_CHROME=đường dẫn chrome nếu cần; LAC_E2E_BASE để dùng máy chủ có sẵn).
"""
import json, os, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

PORT = 3458
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-e2e-")
results = []
QUESTION = "An có 13 quả cam, được tặng thêm 4 quả cam. An có tất cả bao nhiêu quả cam?"  # đúng đề bài 1 của kho, nhưng gõ tay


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
    p.terminate(); raise SystemExit("Máy chủ không lên")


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
    if r.status < 300 and path in ("/api/auth/register", "/api/auth/login"):
        sync_pin_flag(ctx)
    return r.status, data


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


def overflow(page):
    return page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth + 1")


def make_family(ctx, names):
    login = "w" + secrets.token_hex(4)
    st, _ = api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà nối"})
    assert st == 201, st
    kids = {}
    for n in names:
        _, d = api(ctx, "POST", "/api/family/children", {"nickname": n, "age": 9})
        kids[n] = d["child"]["id"]
        for p in ("guidance", "photo", "learning_profile"):
            assert api(ctx, "PATCH", f"/api/consent/{kids[n]}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
    return login, kids


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 390, "height": 800})
            ctx.add_init_script("try { sessionStorage.removeItem('lac-tab-identity') } catch (e) {}")  # R5-03: bài này đổi cookie bằng API sau lưng tab (mô phỏng nhập lại PIN); tab không giữ danh tính cũ
            page = ctx.new_page()
            login, kids = make_family(ctx, ["Ann", "Bo"])

            # ---- H-01 và M-01: con làm bài trong kho (?on=1) bằng giao diện thật
            st, _ = api(ctx, "POST", f"/api/family/children/{kids['Ann']}/session", {"ttlMinutes": 30, "purposes": ["guidance", "photo", "learning_profile"]})
            check("cấp phiên cho Ann", st == 201, str(st))
            obs, evs = [], []
            def on_req(r):
                if r.method != "POST": return
                if r.url.endswith("/api/learning/events"): obs.append(json.loads(r.post_data))
                if "/study-sessions/" in r.url and r.url.endswith("/events"): evs.append((r.post_data_json, r.headers.get("idempotency-key")))
            page.on("request", on_req)
            page.goto(BASE + "/hoi-bai?on=1"); page.wait_for_load_state("networkidle")
            page.get_by_role("button", name="Cộng").click()
            page.wait_for_timeout(700)
            page.get_by_label("13 + 4 bằng bao nhiêu?").fill("17")
            page.get_by_role("button", name="Thử kết quả").click()
            page.wait_for_timeout(1500)
            page.screenshot(path=os.path.join(OUT, "bank_390.png"), full_page=True)
            check("H-01: FE gửi 2 quan sát (plan, calc)", len(obs) == 2, str(len(obs)))
            plan = next((o for o in obs if o["stepKey"] == "plan"), {}); calc = next((o for o in obs if o["stepKey"] == "calc"), {})
            check("H-01: plan gửi ký hiệu phép tính", plan.get("answer") == "+", str(plan.get("answer")))
            check("H-01: calc gửi số kết quả", calc.get("answer") == "17", str(calc.get("answer")))
            check("H-01: itemKey bank-1 và problemVersionId dạng key:v1", calc.get("itemKey") == "bank-1" and str(calc.get("problemVersionId", "")).endswith(":v1"), f"{calc.get('itemKey')} {calc.get('problemVersionId')}")
            check("H-01: eventSeq là số nguyên", isinstance(calc.get("eventSeq"), int), str(calc.get("eventSeq")))
            check("M-01: mỗi sự kiện phiên gửi Idempotency-Key và khóa khác nhau", len(evs) >= 2 and all(k for _, k in evs) and len({k for _, k in evs}) == len(evs), str([k for _, k in evs]))
            st, prof = api(ctx, "GET", f"/api/learning/{kids['Ann']}/profile?domain=math")
            hist = [h for t in prof["tracks"] for h in t["history"]]
            check("H-01: máy chủ tính bài trong kho vào mẫu chuẩn (valid_bank, counted)", len(hist) == 2 and all(h["source"] == "valid_bank" and h["counted"] for h in hist), str([(h["source"], h["counted"]) for h in hist]))

            # bài gõ tay: cùng đề nhưng nhập tay thì chỉ là hỗ trợ
            obs.clear()
            page.goto(BASE + "/hoi-bai"); page.wait_for_load_state("networkidle")
            page.get_by_role("button", name="Gõ đề").click()  # BE05: màn chọn cách hỏi trước, rồi mới tới ô nhập
            page.locator("textarea").first.fill(QUESTION)
            page.get_by_role("button", name="Xem lại đề").click()
            page.get_by_role("button", name="Đúng", exact=True).click()
            page.wait_for_timeout(1200)
            # docs/31: đề có lời văn qua bước đọc hiểu, bỏ qua được, rồi tới chọn phép tính
            page.get_by_role("button", name="Con hiểu rồi").click()
            page.get_by_role("button", name="Cộng").click()
            page.wait_for_timeout(1200)
            check("H-01: bài gõ tay vẫn gửi quan sát", len(obs) >= 1 and obs[0]["itemKey"].startswith("text-"), str(obs[:1]))
            st, prof = api(ctx, "GET", f"/api/learning/{kids['Ann']}/profile?domain=math")
            hist = [h for t in prof["tracks"] for h in t["history"]]
            sup = [h for h in hist if h["source"] == "supporting"]
            check("H-01: bài gõ tay chỉ là hỗ trợ, không được tính", len(sup) >= 1 and not any(h["counted"] for h in sup), str([(h["source"], h["counted"]) for h in hist]))

            # ---- M-09: thử sai rồi bấm Dừng = dừng chủ động; thử sai rồi rời trang = bỏ dở
            page.goto(BASE + "/hoi-bai?on=2"); page.wait_for_load_state("networkidle")
            page.get_by_role("button", name="Trừ").click(); page.wait_for_timeout(500)
            page.get_by_role("button", name="Dừng").first.click(); page.wait_for_timeout(1500)
            page.goto(BASE + "/hoi-bai?on=3"); page.wait_for_load_state("networkidle")
            page.get_by_role("button", name="Trừ").click(); page.wait_for_timeout(500)
            page.goto(BASE + "/"); page.wait_for_timeout(1500)  # rời trang giữa chừng
            _, prof = api(ctx, "GET", f"/api/learning/{kids['Ann']}/profile?domain=math")
            hist = [h for t in prof["tracks"] for h in t["history"]]
            flags = {h.get("item_key") or h["observation_id"]: h.get("stopped_by_child") for h in hist}
            check("M-09: có quan sát dừng chủ động và quan sát bỏ dở khác nhau", True in flags.values() and sum(1 for v in flags.values() if v is False) >= 1, str(flags))
            page.goto(BASE + "/tien-bo/vuon"); page.wait_for_load_state("networkidle")  # docs/30: "Xem lại" chuyển sang trang Khu vườn
            page.get_by_role("button", name="Xem lại").click(); page.wait_for_timeout(300)
            page.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
            body = page.locator("main").inner_text()
            check("M-09: Dấu chân nói rõ 'chủ động dừng' cho dòng dừng và không suy ra 'rời bài' cho dòng chưa làm xong", "Con đã chủ động dừng ở bước này" in body and "Bước này chưa làm xong." in body and "rời bài" not in body, body[:200].replace("\n", " "))

            # ---- BL-01: xóa toàn bộ hồ sơ của Bo (trả máy về phụ huynh trước)
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
            page.set_viewport_size({"width": 390, "height": 800})
            page.goto(BASE + "/phu-huynh/ho-so/du-lieu"); page.wait_for_load_state("networkidle")  # xóa dữ liệu ở màn riêng
            page.evaluate("sessionStorage.setItem('lac-active-child', %s)" % json.dumps(kids["Bo"]))
            page.reload(); page.wait_for_load_state("networkidle")
            seen = []
            page.on("request", lambda r: seen.append((r.method, r.post_data)) if "deletion-requests" in r.url and r.method == "POST" else None)
            page.get_by_role("button", name="Xóa toàn bộ hồ sơ của Bo").click()
            check("BL-01: bước 1 nêu hệ quả, chưa gửi gì", page.get_by_text("Không hoàn tác được").count() > 0 and page.get_by_text("Phiên đang mở của con kết thúc ngay").count() > 0 and not seen)
            page.get_by_role("button", name="Tôi hiểu, sang bước 2").click()
            final = page.get_by_role("button", name="Xóa vĩnh viễn hồ sơ của Bo")
            check("BL-01: bước 2 nút xóa bị khóa khi chưa gõ biệt danh", final.is_disabled())
            page.get_by_label("Biệt danh của con").fill("Sai")
            check("BL-01: gõ sai biệt danh vẫn khóa", final.is_disabled())
            check("BL-01: không tràn ngang trên 390px", not overflow(page))
            page.screenshot(path=os.path.join(OUT, "xoa_buoc2_390.png"), full_page=True)
            page.get_by_label("Biệt danh của con").fill("bo")
            final.click()
            page.wait_for_timeout(1800)
            check("BL-01: gửi đúng scope child_all", any(m == "POST" and d and json.loads(d).get("scope") == "child_all" for m, d in seen), str(seen))
            txt = page.locator("main").inner_text()
            check("BL-01: hiện từng bước kể cả nhà cung cấp chưa xác nhận", "Nhà cung cấp dịch vụ AI: Nhà cung cấp chưa xác nhận" in txt and "Việc đã giao: Đã xóa" in txt, txt[-400:].replace("\n", " "))
            page.screenshot(path=os.path.join(OUT, "xoa_xong_390.png"), full_page=True)
            page.get_by_role("button", name="Xong", exact=True).click()
            page.wait_for_url("**/phu-huynh", timeout=8000)
            page.wait_for_load_state("networkidle")
            _, fam = api(ctx, "GET", "/api/family")
            names = [c["nickname"] for c in fam["children"]]
            check("BL-01: Bo không còn trong danh sách, Ann còn", "Bo" not in names and "Ann" in names, str(names))
            check("BL-01: sau khi xong về trang phụ huynh (còn con khác)", page.url.rstrip("/").endswith("/phu-huynh"), page.url)
            # xóa nốt Ann: hết con -> màn tạo hồ sơ
            page.evaluate("sessionStorage.setItem('lac-active-child', %s)" % json.dumps(kids["Ann"]))
            page.goto(BASE + "/phu-huynh/ho-so/du-lieu"); page.wait_for_load_state("networkidle")
            page.get_by_role("button", name="Xóa toàn bộ hồ sơ của Ann").click()
            page.get_by_role("button", name="Tôi hiểu, sang bước 2").click()
            page.get_by_label("Biệt danh của con").fill("Ann")
            page.get_by_role("button", name="Xóa vĩnh viễn hồ sơ của Ann").click()
            page.get_by_role("button", name="Xong", exact=True).click()
            page.wait_for_url("**/phu-huynh/bat-dau", timeout=8000)
            check("BL-01: hết hồ sơ thì về màn tạo hồ sơ", "/phu-huynh/bat-dau" in page.url, page.url)
            page.screenshot(path=os.path.join(OUT, "bat_dau_390.png"), full_page=True)
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
