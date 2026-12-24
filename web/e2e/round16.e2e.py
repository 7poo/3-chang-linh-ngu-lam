"""
Kiểm trình duyệt vòng 16 (docs/reports/danh-gia-codex-giao-dien-vong16.md): P1-b giao nhầm trẻ, P1-c child-login không đè phiên ba mẹ,
P1-d trình duyệt không chứa/không tự chấm đáp án (kiểm bước, gợi ý, cách làm, câu nhỏ do máy chủ trả), P2 PH3 bước xem lại + BE16 lý do mở lại + đọc màn hình.
Chạy từ web/ sau `npm run build`:  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="..." python e2e/round16.e2e.py   (tự mở `next start` cổng 3472 với CSDL tạm).
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date
from playwright.sync_api import sync_playwright

PORT = 3472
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
    login = "r16" + secrets.token_hex(4)
    st, _ = api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà vòng 16"})
    assert st == 201, st
    kids = {}
    for n in names:
        _, d = api(ctx, "POST", "/api/family/children", {"nickname": n, "age": 9})
        kids[n] = d["child"]["id"]
        for p in ("guidance", "photo", "learning_profile"):
            assert api(ctx, "PATCH", f"/api/consent/{kids[n]}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
    return login, kids


def body(p):
    return p.inner_text("body")


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            init = "try { sessionStorage.removeItem('lac-tab-identity') } catch (e) {}"
            pctx = b.new_context(viewport={"width": 390, "height": 800}); pctx.add_init_script(init)
            page = pctx.new_page()
            login, kids = make_family(pctx, ["Ann", "Bo"])

            # ---- P1-b: đổi hồ sơ trẻ phải đặt lại form, thông báo "đã giao" gắn đúng trẻ, phản hồi muộn bị bỏ
            page.goto(BASE + "/phu-huynh/giao-viec"); page.wait_for_load_state("networkidle")
            sel = page.get_by_label("Chọn con đang xem")
            sel.select_option(kids["Ann"]); page.wait_for_timeout(800)
            page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").click()
            page.get_by_label("Tên việc").fill("Việc riêng của Ann")
            page.get_by_role("button", name="Giao việc", exact=True).click()
            page.wait_for_selector("text=Đã giao cho Ann", timeout=8000)
            sel.select_option(kids["Bo"]); page.wait_for_timeout(1000)
            t = body(page)
            check("P1-b: đổi sang Bo thì thông báo 'Đã giao cho Ann' biến mất", "Đã giao cho Ann" not in t and "Đã giao cho" not in t, t[:160].replace("\n", " "))
            fresh = page.get_by_label("Tên việc").count() == 0 and page.get_by_label("Ba mẹ muốn con làm gì?").input_value() == ""
            page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").click()
            check("P1-b: form của Bo đặt lại (tiêu đề mẫu, không còn 'Việc riêng của Ann')", fresh and page.get_by_label("Tên việc").input_value() == "Chuẩn bị cặp cho ngày mai" and sel.input_value() == kids["Bo"] and page.get_by_role("heading", name="Giao việc", exact=True).count() == 1)
            # phản hồi muộn: giao cho Bo bị trễ, đổi sang Ann ngay, kết quả muộn không hiện
            def slow(route):
                if route.request.method == "POST": page.wait_for_timeout(1800)
                route.continue_()
            page.route("**/api/tasks", slow)
            page.get_by_role("button", name="Giao việc", exact=True).click()
            page.wait_for_timeout(300)
            sel.select_option(kids["Ann"]); page.wait_for_timeout(2800)
            t = body(page)
            check("P1-b: phản hồi muộn của Bo không hiện thành 'Đã giao' ở hồ sơ Ann", "Đã giao cho" not in t and sel.input_value() == kids["Ann"] and page.get_by_role("heading", name="Giao việc", exact=True).count() == 1, t[:160].replace("\n", " "))
            page.unroute("**/api/tasks")
            _, lst = api(pctx, "GET", f"/api/tasks?child_id={kids['Bo']}&from={date.today().isoformat()}&to={date.today().isoformat()}")
            check("P1-b: việc của Bo vẫn được tạo đúng một lần cho Bo (không rơi sang Ann)", isinstance(lst, dict) and len(lst.get("tasks", [])) == 1, str(lst)[:120])

            # ---- tài khoản bé cho hai thiết bị
            _, acc = api(pctx, "POST", f"/api/family/children/{kids['Ann']}/account", {"pin": "2468"})
            cctx = b.new_context(viewport={"width": 390, "height": 800}); cctx.add_init_script(init)
            st, _ = api(cctx, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": "2468"})
            check("hai thiết bị: bé đăng nhập bằng tài khoản riêng", st == 201, str(st))

            # ---- P1-c: máy đang có phiên ba mẹ, tab giữ danh tính cũ vẫn bị chặn, không ghi đè cookie
            before = [c for c in pctx.cookies() if c["name"] == "lac_session"]
            st, data = api(pctx, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": "2468"}, {"x-lac-expect": "parent|khac||1"})
            after = [c for c in pctx.cookies() if c["name"] == "lac_session"]
            check("P1-c: 409 device_has_parent khi cookie ba mẹ còn sống (kể cả tab lệch danh tính)", st == 409 and data["error"]["code"] == "device_has_parent", f"{st} {data}")
            check("P1-c: cookie ba mẹ không bị ghi đè", before and after and before[0]["value"] == after[0]["value"])

            # ---- P1-d: bé hỏi bài trong kho; trình duyệt không tự chấm, đáp án chỉ hiện khi máy chủ cho phép
            cp = cctx.new_page()
            cp.goto(BASE + "/hoi-bai?on=1"); cp.wait_for_load_state("networkidle"); cp.wait_for_timeout(1200)
            lesson_calls = []
            cp.on("request", lambda r: lesson_calls.append(r.post_data_json) if r.url.endswith("/lesson") and r.method == "POST" else None)
            t = body(cp)
            check("P1-d: màn đầu bài chưa có kết quả '17' và có dữ kiện do máy chủ trả", "17" not in t and cp.locator("[data-testid=facts]").count() == 1 and "Đang có" in t, t[:200].replace("\n", " "))
            check("đọc màn hình: khung dữ kiện không có aria-label nhắc lại nội dung", cp.locator("[data-testid=facts][aria-label]").count() == 0 and cp.locator("[aria-label^='Dữ kiện']").count() == 0)
            cp.get_by_role("button", name="Trừ").click(); cp.wait_for_timeout(1200)
            t = body(cp)
            check("P1-d: chọn sai phép tính: có gợi ý 1, không lộ phép đúng hay kết quả", "Gợi ý 1" in t and "17" not in t and "13 + 4 bằng" not in t, t[:300].replace("\n", " "))
            cp.get_by_role("button", name="Cộng").click(); cp.wait_for_timeout(1200)
            check("P1-d: chọn đúng phép: câu hỏi bước 2 do máy chủ trả", cp.get_by_label("13 + 4 bằng bao nhiêu?").count() == 1)
            check("P1-d: chưa tính xong thì chưa có kết quả trên màn", "= 17" not in body(cp))
            cp.get_by_label("13 + 4 bằng bao nhiêu?").fill("18"); cp.get_by_role("button", name="Thử kết quả").click(); cp.wait_for_timeout(1200)
            t = body(cp)
            check("P1-d: tính sai: chưa đúng, không lộ kết quả", "17" not in t and ("Chưa đúng" in t), t[-300:].replace("\n", " "))
            cp.get_by_label("13 + 4 bằng bao nhiêu?").fill("17"); cp.get_by_role("button", name="Thử kết quả").click(); cp.wait_for_timeout(1500)
            check("P1-d: tính đúng: máy chủ cho phép hiện phép tính và kết quả", cp.locator("[data-testid=eq]").count() == 1 and cp.locator("[data-testid=eq]").inner_text().strip() == "13 + 4 = 17", body(cp)[-200:].replace("\n", " "))
            steps = [c.get("step") for c in lesson_calls if c.get("action") == "check"]
            check("P1-d: mọi lần kiểm đều đi qua máy chủ (plan, plan, calc, calc)", steps == ["plan", "plan", "calc", "calc"], str(lesson_calls))
            cp.get_by_role("button", name="Thử một câu nhỏ").click(); cp.wait_for_timeout(600)
            cp.locator("[data-testid=num-input]").fill("5"); cp.get_by_role("button", name="Trả lời").click(); cp.wait_for_timeout(1000)
            check("P1-d: câu nhỏ do máy chủ chấm và giải thích", "Đúng rồi" in body(cp) or "Mình cùng xem" in body(cp))
            # mã tải về trình duyệt không chứa nội dung dạy theo bài hay phép tính đáp án
            urls = cp.evaluate("performance.getEntriesByType('resource').map(e => e.name).filter(n => n.includes('/_next/static') && n.endsWith('.js'))")
            blob = "".join(cctx.request.fetch(u).text() for u in urls)
            bad = [m for m in ["Vậy kết quả là", "không phải đáp án của con", "Gộp 3 quả và 2 quả", "Gộp 3 và 2", "Tính từng bước nhỏ", "Dùng phép cộng", "13 + 4 = 17", "lesson-demo"] if m in blob]
            check("P1-d: JS của trang không chứa lời giải, đáp án mẫu hay mã demo", urls and not bad, f"{len(urls)} tệp; còn: {bad}")
            cp.screenshot(path=os.path.join(OUT, "hoi_bai_390.png"), full_page=True)

            # ---- PH3 + BE16: ba mẹ chọn bước cần xem lại khi bé tự báo; bé thấy lý do ngắn
            today = date.today().isoformat()
            st, task = api(pctx, "POST", "/api/tasks", {"child_id": kids["Ann"], "title": "Soạn cặp tối", "kind": "cap", "due_date": today, "assign": True}, {"idempotency-key": "r16-" + secrets.token_hex(6)})
            assert st == 201, (st, task)
            def child_act(path, body_):
                s_, d_ = api(cctx, "POST", path, body_)
                assert s_ == 200, (path, s_, d_)
                return d_
            def cur():
                return api(cctx, "GET", f"/api/tasks/{task['id']}")[1]
            t_ = child_act(f"/api/tasks/{task['id']}/actions", {"action": "start", "expected_version": task["version"], "client_action_id": secrets.token_hex(8)})
            for s_ in t_["steps"]:
                t_ = child_act(f"/api/tasks/{task['id']}/steps/{s_['id']}/actions", {"action": "mark_step_done", "expected_version": cur()["version"], "client_action_id": secrets.token_hex(8)})
            child_act(f"/api/tasks/{task['id']}/actions", {"action": "child_report_done", "expected_version": cur()["version"], "client_action_id": secrets.token_hex(8)})
            sel.select_option(kids["Ann"]) if False else None
            page.evaluate("sessionStorage.setItem('lac-active-child', %s)" % json.dumps(kids["Ann"]))
            page.goto(BASE + f"/phu-huynh/viec/{task['id']}"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(800)
            page.get_by_role("button", name=re.compile("^Nhờ .+ làm lại$")).click(); page.wait_for_timeout(300)
            check("PH3: khi bé tự báo xong (chế độ máy chủ) có chọn 'Bước cần làm lại'", page.get_by_label("Bước cần làm lại").count() == 1, body(page)[:200].replace("\n", " "))
            page.get_by_label("Bước cần làm lại").get_by_role("radio").nth(2).check()
            page.get_by_label("Lời nhờ con xem lại (không bắt buộc)").fill("Xem lại món này nhé")
            page.get_by_role("button", name=re.compile("^Gửi cho ")).click(); page.wait_for_timeout(1500)
            sc, tk = api(pctx, "GET", f"/api/tasks/{task['id']}")
            steps_now = tk["steps"]
            check("PH3: máy chủ mở lại đúng bước đã chọn (chỉ bước đó chưa xong)", [s_["done"] for s_ in steps_now].count(False) == 1 and not steps_now[1]["done"], str([s_["done"] for s_ in steps_now]))
            cp2 = cctx.new_page(); cp2.goto(BASE + f"/viec-hom-nay/{task['id']}"); cp2.wait_for_load_state("networkidle"); cp2.wait_for_timeout(1200)
            t = body(cp2)
            check("BE16: bé thấy lý do ba mẹ nhờ xem lại việc (qua API)", re.search(r"Ba mẹ nhờ (con )?xem lại", t) is not None and "Xem lại món này nhé" in t, t[:300].replace("\n", " "))
            _, kid_view = api(cctx, "GET", f"/api/tasks/{task['id']}")
            check("BE16: bé không nhận thêm dữ liệu ngoài lý do ngắn (không có sự kiện lạ có detail)", all("detail" not in e or e["type"] in ("reopen", "reopen_confirmed", "mark_step_done", "undo_step", "ask_hint") for e in kid_view["events"]))
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
