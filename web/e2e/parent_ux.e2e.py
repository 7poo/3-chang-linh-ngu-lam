"""
Kiểm trình duyệt giao diện PHỤ HUYNH trên điện thoại (docs/23-chia-task.md, PH1-PH5 và bảng kiểm "kiem-ba-me").
Chạy từ web/ sau `npm run build`:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/parent_ux.e2e.py
Tự mở `next start` cổng 3480 với CSDL tạm rồi tắt đúng tiến trình đó. LAC_E2E_BASE để dùng máy chủ có sẵn.
Ảnh chụp lưu ở docs/reports/ux-ba-me/ (chỉ dữ liệu giả). Hai ca hồ sơ tiến bộ "ít quan sát" và "đủ bằng chứng" dùng PHẢN HỒI API GIẢ
(page.route) vì chưa có cách tạo bằng chứng thật qua API ở bản này; các ca còn lại dùng máy chủ thật.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

PORT = 3480
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
SHOTS = os.environ.get("LAC_E2E_SHOTS") or os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "docs", "reports", "ux-ba-me"))
VIEWS = [(360, 780), (390, 844), (1280, 800)]
results = []


ACT_RE = re.compile(r"^.+ (báo xong|cần giúp|xong một bước|xem gợi ý|bắt đầu) \d{1,2}:\d{2}|^Đã xác nhận \d{1,2}:\d{2}")  # hoạt động gần nhất cụ thể: "<tên> báo xong 20:15"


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


def make_family(ctx, names, prefix="ux"):
    login = prefix + secrets.token_hex(4)
    assert api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà UX"})[0] == 201
    kids = {}
    for n in names:
        _, d = api(ctx, "POST", "/api/family/children", {"nickname": n, "age": 9})
        kids[n] = d["child"]["id"]
        for p in ("guidance", "photo", "learning_profile"):
            assert api(ctx, "PATCH", f"/api/consent/{kids[n]}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
    return login, kids


def mk_task(ctx, kid, title, kind="hoc", due=None, steps=None):
    body = {"child_id": kid, "title": title, "kind": kind, "due_date": due or date.today().isoformat(), "assign": True}
    if steps: body["steps"] = steps
    st, t = api(ctx, "POST", "/api/tasks", body, {"idempotency-key": secrets.token_hex(8)})
    assert st == 201, (st, t)
    return t


def child_do(cctx, task_id, *actions):
    for a in actions:
        _, t = api(cctx, "GET", f"/api/tasks/{task_id}")
        st, out = api(cctx, "POST", f"/api/tasks/{task_id}/actions", {"action": a, "expected_version": t["version"], "client_action_id": secrets.token_hex(8)})
        assert st == 200, (a, st, out)


def parent_do(ctx, task_id, action, **extra):
    _, t = api(ctx, "GET", f"/api/tasks/{task_id}")
    st, out = api(ctx, "POST", f"/api/tasks/{task_id}/actions", {"action": action, "expected_version": t["version"], "client_action_id": secrets.token_hex(8), **extra})
    assert st == 200, (action, st, out)


def pin_login(page, login):
    page.locator("input").first.fill(login); page.locator("input[type=password]").first.fill("123456")
    page.get_by_role("button", name="Đăng nhập").last.click(); page.wait_for_timeout(2000)


def enter(tab, login, path="/phu-huynh"):
    tab.goto(BASE + path); tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1000)
    if tab.get_by_role("link", name="Nhập mã PIN").count():
        tab.get_by_role("link", name="Nhập mã PIN").click(); tab.wait_for_timeout(800)
    elif tab.get_by_role("button", name="Ba mẹ nhập mã PIN").count():
        tab.get_by_role("button", name="Ba mẹ nhập mã PIN").click(); tab.wait_for_timeout(1500)
    if tab.locator("input[type=password]").count():
        pin_login(tab, login)
        if path != "/phu-huynh":
            tab.goto(BASE + path)
    tab.wait_for_load_state("networkidle"); tab.wait_for_timeout(1200)


def go(page, path, wait=900):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def body(page):
    return page.inner_text("body")


def shot(page, name, full=True, fold=False):
    """Ảnh toàn trang (thanh dưới đặt ở cuối cho đúng cảnh cuộn hết) và, nếu cần, ảnh màn hình đầu (fold) đúng như người dùng thấy lúc mở."""
    os.makedirs(SHOTS, exist_ok=True)
    w = page.viewport_size["width"]; h = page.viewport_size["height"]
    if fold or not full:
        page.screenshot(path=os.path.join(SHOTS, f"{name}-{w}x{h}{'-dau' if full else ''}.png"), full_page=False)
    if full:
        page.add_style_tag(content=".parent-nav{position:static !important}.actionBar,[class*=actionBar]{position:static !important}")
        page.screenshot(path=os.path.join(SHOTS, f"{name}-{w}x{h}.png"), full_page=True)
        page.evaluate("() => document.querySelectorAll('style:last-of-type').forEach((e) => { if (e.textContent.includes('static !important')) e.remove(); })")


# ----- đo bố cục trong trình duyệt -----
JS_OVERFLOW = "() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bw: document.body.scrollWidth })"
JS_NAV = """() => {
  const nav = document.querySelector('.parent-nav'); const main = document.querySelector('.parent-main');
  if (!nav || !main) return null;
  const nr = nav.getBoundingClientRect(); const fixed = ['fixed', 'sticky'].includes(getComputedStyle(nav).position) && nr.height < innerHeight * 0.5;
  window.scrollTo(0, 1e7);
  let bottom = 0;
  main.querySelectorAll('*').forEach((e) => { if (e.closest('details:not([open])') && e.tagName !== 'SUMMARY' && !e.matches('details:not([open]) > summary *') ) return; const r = e.getBoundingClientRect(); if (r.height > 0 && r.width > 0 && getComputedStyle(e).visibility !== 'hidden') bottom = Math.max(bottom, r.bottom); });
  const res = { fixed, navTop: nr.top, navH: nr.height, bottom, padB: parseFloat(getComputedStyle(main).paddingBottom), pos: getComputedStyle(nav).position };
  window.scrollTo(0, 0); return res;
}"""
JS_TARGETS = """() => {
  const bad = []; let n = 0;
  const vis = (e) => { if (e.closest('details:not([open])') && e.tagName !== 'SUMMARY' && !e.matches('details:not([open]) > summary *')) return false; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none'; };
  document.querySelectorAll('.parent-main a, .parent-main button, .parent-main select, .parent-main summary, .parent-main input, .parent-main textarea, .parent-nav a, .parent-nav button').forEach((e) => {
    if (!vis(e)) return;
    if (e.tagName === 'A' && getComputedStyle(e).display === 'inline') return; // liên kết chữ nằm trong câu
    let t = e;
    if (e.tagName === 'INPUT' && (e.type === 'checkbox' || e.type === 'radio')) t = e.closest('label') || e;
    const r = t.getBoundingClientRect(); n++;
    if (r.height < 43.5 || r.width < 43.5) bad.push((e.getAttribute('aria-label') || e.innerText || e.className || e.tagName).slice(0, 40) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  });
  return { n, bad };
}"""
JS_CONTRAST = """() => {
  const lum = (c) => { const a = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const parse = (s) => { const m = s.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(',').map((x) => parseFloat(x)); return { c: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }; };
  const bgOf = (e) => { let el = e; let acc = null; while (el) { const b = parse(getComputedStyle(el).backgroundColor); if (b && b.a > 0.9) return b.c; el = el.parentElement; } return [250, 250, 247]; };
  const bad = []; let n = 0;
  const root = document.querySelector('.parent-main'); const nav = document.querySelector('.parent-nav');
  [root, nav].forEach((r) => { if (!r) return; r.querySelectorAll('*').forEach((e) => {
    const own = [...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim());
    if (!own) return; const s = getComputedStyle(e); const r2 = e.getBoundingClientRect();
    if (s.visibility === 'hidden' || r2.width < 2 || r2.height < 2) return;
    if (e.disabled || e.closest('[disabled]')) return;
    const fg = parse(s.color); if (!fg) return; const bg = bgOf(e);
    const L1 = lum(fg.c), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const px = parseFloat(s.fontSize); const large = px >= 24 || (px >= 18.66 && parseInt(s.fontWeight) >= 700);
    n++; if (ratio < (large ? 3 : 4.5)) bad.push(e.innerText.slice(0, 30).replace(/\\n/g, ' ') + ' ' + ratio.toFixed(2) + ' ' + s.color + ' on rgb(' + bg.join(',') + ')');
  }); });
  return { n, bad };
}"""


def layout_checks(page, label, targets=True):
    w = page.viewport_size["width"]
    o = page.evaluate(JS_OVERFLOW)
    check(f"{label} @{w}: không tràn ngang", o["sw"] <= o["cw"] + 1 and o["bw"] <= o["cw"] + 1, str(o))
    nv = page.evaluate(JS_NAV)
    if nv and nv["fixed"]:
        check(f"{label} @{w}: thanh dưới không che nội dung", nv["bottom"] <= nv["navTop"] + 1, str(nv))
    if targets:
        t = page.evaluate(JS_TARGETS)
        check(f"{label} @{w}: vùng chạm >= 44px ({t['n']} phần tử)", not t["bad"], "; ".join(t["bad"][:6]))
    c = page.evaluate(JS_CONTRAST)
    check(f"{label} @{w}: tương phản chữ >= 4,5:1 ({c['n']} vùng chữ)", not c["bad"], "; ".join(c["bad"][:5]))


def in_first_screen(page, locator):
    if locator.count() == 0:
        return False
    r = locator.first.bounding_box()
    h = page.viewport_size["height"]
    return bool(r) and r["y"] >= 0 and r["y"] + r["height"] <= h


def tile_number(page, label):
    """Số trên ô tóm tắt (nhãn mới: Cần giúp / Con báo / Xác nhận). Đọc từ aria-label 'Nhãn: số'."""
    t = page.get_by_role("button", name=re.compile("^" + label + ": ")).first
    return int(t.get_attribute("aria-label").split(":")[1].strip())


def open_menu(page):
    page.get_by_role("button", name="Menu").click(); page.wait_for_timeout(200)


def rows(page):
    """Các hàng việc (TaskVisualRow dạng nút) trong danh sách của màn Hôm nay."""
    return page.locator("main ul > li > button")


PROFILE_FEW = {"child_id": "x", "domain": "math", "as_of": 0, "rule": {"version": "r", "enabled": False, "approved": False}, "limitations": [], "tracks": [
    {"track_id": "PLAN.ADD.D1", "status": "insufficient_evidence", "reason_code": "few", "counts": {"n": 2, "c": 1, "r": 0, "a": 0}, "distinct_items": 2, "distinct_days": 1, "due_day": None, "open_disputes": 0, "excluded": [],
     "history": [{"observation_id": "o1", "local_day": date.today().isoformat(), "indicator": "i", "first_try": "correct", "after_help": "unobserved", "support_level": "none", "source": "valid_bank", "counted": True},
                 {"observation_id": "o2", "local_day": date.today().isoformat(), "indicator": "i", "first_try": "incorrect", "after_help": "correct", "support_level": "concrete_hint", "source": "valid_bank", "counted": True}]}]}


def profile_enough():
    hist = []
    for i, d in enumerate([0, 0, 1, 2, 2, 3, 5]):
        hist.append({"observation_id": f"e{i}", "local_day": (date.today() - timedelta(days=d)).isoformat(), "indicator": "i", "first_try": "correct" if i % 3 else "incorrect",
                     "after_help": "unobserved" if i % 3 else "correct", "support_level": "none" if i % 3 else "concrete_hint", "source": "valid_bank", "counted": True})
    return {"child_id": "x", "domain": "math", "as_of": 0, "rule": {"version": "r", "enabled": False, "approved": False}, "limitations": [], "tracks": [
        {"track_id": "PLAN.ADD.D1", "status": "demonstrated_recently", "reason_code": "ok", "counts": {"n": 5, "c": 3, "r": 1, "a": 0}, "distinct_items": 5, "distinct_days": 4, "due_day": None, "open_disputes": 0, "excluded": [], "history": hist}]}


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()

            # ============ ca 1: mở lần đầu, sau đó giao ba việc ============
            ctx1 = b.new_context(viewport={"width": 390, "height": 844})
            login1, kids1 = make_family(ctx1, ["An"], "ux1")
            p = ctx1.new_page()
            enter(p, login1)
            t = body(p)
            open_menu(p)
            check("PH1 (mới): đầu trang một hàng: avatar có khiên, biệt danh, Giao máy, menu; đăng xuất trong menu; bỏ lời chào", "Chào ba mẹ!" not in t and "Khu ba mẹ" in t and "An" in t and p.get_by_role("link", name="Giao máy").count() == 1 and p.get_by_role("button", name="Đăng xuất").count() == 1 and p.locator("main header").first.bounding_box()["height"] <= 64)
            p.keyboard.press("Escape"); p.wait_for_timeout(200)
            check("PH1: Esc đóng menu và trả focus về nút Menu", p.get_by_role("button", name="Đăng xuất").count() == 0 and p.evaluate("document.activeElement.getAttribute('aria-label')") == "Menu")
            navs = [a.inner_text().strip() for a in p.locator(".parent-nav a").all()]
            check("PH1: thanh dưới có đúng 4 mục, mỗi mục có biểu tượng và chữ", navs == ["Hôm nay", "Tiến bộ", "Giao việc", "Gia đình"] and p.locator(".parent-nav a svg").count() == 4, str(navs))
            check("PH1: mục đang chọn có aria-current", p.locator(".parent-nav a[aria-current=page]").inner_text().strip() == "Hôm nay")
            check("Ca 1: trống thì có lối chọn mẫu ngay trong màn hình đầu", in_first_screen(p, p.locator("main").get_by_role("link", name="Giao việc")), "")
            check("Ca 1: lần đầu không thay dữ liệu bằng số 0 hay thẻ 'không có việc'", "Không có việc cần" not in t and "Lạc kể ba mẹ nghe" not in t)
            shot(p, "01-hom-nay-lan-dau", fold=True)
            check("PH2: lối tắt Giao máy trên Hôm nay", p.get_by_role("link", name="Giao máy").count() == 1)
            p.locator("main").get_by_role("link", name="Giao việc").click(); p.wait_for_load_state("networkidle"); p.wait_for_timeout(900)
            tiles = p.get_by_role("group", name="Chọn loại việc")
            n_tiles = tiles.get_by_role("button").count()
            tiles.get_by_role("button", name="Chuẩn bị cặp").click(); p.wait_for_timeout(500)
            check("PH3: màn giao việc có chín loại việc có hình; chạm ô cặp điền sẵn mẫu", n_tiles == 9 and p.get_by_label("Tên việc").input_value() == "Chuẩn bị cặp cho ngày mai")
            p.get_by_role("button", name="Xem trước").click(); p.wait_for_timeout(200)
            check("PH3: chọn nhanh Hôm nay/Ngày mai/Ngày khác; xem trước gấp sẵn, mở bằng 1 chạm; tên con ở đầu trang và nút giao", all(p.get_by_role("button", name=n, exact=True).count() == 1 for n in ["Hôm nay", "Ngày mai", "Ngày khác"]) and p.get_by_label("Xem trước").count() == 1 and p.locator("#xem-truoc").count() == 1 and "An" in p.locator("header").first.inner_text() and p.get_by_role("button", name="Giao việc", exact=True).count() == 1)
            p.get_by_role("button", name="Xem trước").click()
            check("PH3: nút chính 'Giao việc' nằm trong màn hình đang xem; 'Lưu nháp' có đúng một", in_first_screen(p, p.get_by_role("button", name="Giao việc", exact=True)) and p.get_by_role("button", name="Lưu nháp").count() == 1)
            shot(p, "02-giao-viec", fold=True)
            t0 = time.time()
            p.get_by_role("button", name="Giao việc", exact=True).dblclick()
            p.wait_for_selector("text=Đã giao cho An", timeout=8000)
            check("PH3: giao thành công một mẫu quen thuộc (sau khi máy chủ chấp nhận), dưới 10 giây", time.time() - t0 < 10, f"{time.time() - t0:.1f}s")
            _, lst = api(ctx1, "GET", f"/api/tasks?child_id={kids1['An']}&from={(date.today() - timedelta(days=3)).isoformat()}&to={(date.today() + timedelta(days=3)).isoformat()}")
            n_tasks = len(lst["tasks"]) if isinstance(lst, dict) and "tasks" in lst else -1
            check("PH3: bấm đúp chỉ tạo MỘT việc", n_tasks == 1, f"{n_tasks} việc")
            mk_task(ctx1, kids1["An"], "Ôn bảng nhân 5", "hoc"); mk_task(ctx1, kids1["An"], "Đọc 10 trang sách", "hoc")
            go(p, "/phu-huynh")
            t = body(p)
            check("Ca 1: sau khi giao ba việc: ba hàng việc mở được, tổng 3 ở đầu danh sách", rows(p).count() == 3 and p.get_by_label("3 mục").count() == 1, t[:200].replace("\n", " "))
            check("Ca 1: không dựng hoạt động của con từ thao tác của ba mẹ", "tự báo" not in t.lower().replace("việc con báo là con tự báo", "") and "Lạc kể ba mẹ nghe" not in t and tile_number(p, "Cần ba mẹ") == 0 and tile_number(p, "Chờ xác nhận") == 0 and tile_number(p, "Đã xác nhận") == 0)
            shot(p, "03-hom-nay-ba-viec")
            ctx1.close()

            # ============ dữ liệu chính: Ann (cần giúp, tự báo, đã xác nhận), Bo ============
            cp = b.new_context(viewport={"width": 390, "height": 844}); cc = b.new_context(viewport={"width": 390, "height": 844})
            login, kids = make_family(cp, ["Ann", "Bo"], "ux2")
            tA = mk_task(cp, kids["Ann"], "Chuẩn bị cặp cho ngày mai", "cap")
            tB = mk_task(cp, kids["Ann"], "Ôn 2 bài toán lời văn " + "rất dài " * 3 + "Siêu" + "DàiKhôngCóDấuCách", "hoc", steps=["Làm bài cộng", "Làm bài trừ"])
            tC = mk_task(cp, kids["Ann"], "Đọc sách 15 phút", "hoc")
            tD = mk_task(cp, kids["Ann"], "Viết 5 dòng nhật ký", "hoc")
            tE = mk_task(cp, kids["Ann"], "Việc đã xong từ trước", "hoc")
            mk_task(cp, kids["Bo"], "Việc của Bo", "hoc")
            st, sec = api(cp, "POST", f"/api/family/children/{kids['Ann']}/account", {"sessionMinutes": 60})
            check("chuẩn bị: có tài khoản bé giả để mô phỏng con tự báo", st in (200, 201) and sec and "login" in sec and "pin" in sec, str(st))
            assert api(cc, "POST", "/api/auth/child-login", {"login": sec["login"], "pin": sec["pin"]})[0] == 201
            child_do(cc, tB["id"], "start", "request_help")
            child_do(cc, tC["id"], "start", "child_report_done")
            child_do(cc, tD["id"], "start", "child_report_done")
            child_do(cc, tE["id"], "start", "child_report_done")
            parent_do(cp, tE["id"], "parent_confirm")

            page = cp.new_page()
            enter(page, login)
            check("PH1: nhiều hồ sơ có nút đổi trẻ", page.get_by_label("Chọn con đang xem").count() == 1)
            page.get_by_label("Chọn con đang xem").select_option(kids["Ann"]); page.wait_for_timeout(1500)

            # ---------- ca 2: một việc cần giúp, một việc tự báo ----------
            t = body(page)
            check("Ca 2: yêu cầu giúp và nút 'Giúp con' hiện trước khi cuộn", in_first_screen(page, page.get_by_role("link", name="Giúp con", exact=True)) and page.get_by_role("region", name="Cần ba mẹ").count() == 1)
            check("Ca 2: ba trạng thái phân biệt bằng ô số và biểu tượng riêng (Cần giúp / Con báo / Xác nhận), không chỉ bằng màu", all(page.get_by_role("button", name=re.compile("^" + x + ": ")).locator("svg").count() == 1 for x in ["Cần ba mẹ", "Chờ xác nhận", "Đã xác nhận"]))
            check("PH2: ba ô tóm tắt có số lớn (1 cần giúp, 2 con báo, 1 xác nhận) và 'Còn lại' 1", (tile_number(page, "Cần ba mẹ"), tile_number(page, "Chờ xác nhận"), tile_number(page, "Đã xác nhận")) == (1, 2, 1) and page.get_by_role("button", name="Chưa xong: 1").count() == 1, str((tile_number(page, "Cần ba mẹ"), tile_number(page, "Chờ xác nhận"), tile_number(page, "Đã xác nhận"))))
            check("PH2: tổng ba nhóm + còn lại = tổng việc trong ngày (1+2+1+1=5)", 1 + 2 + 1 + 1 == 5 and page.get_by_label("4 mục").count() == 1 and page.get_by_role("region", name="Cần ba mẹ").count() == 1)
            check("PH2: bỏ thẻ 'Lạc kể ba mẹ nghe', bỏ câu 'Việc con báo là con tự báo', bỏ 'Hiển thị việc có ngày'", all(x not in t for x in ["Lạc kể ba mẹ nghe", "con tự báo. Chỉ việc", "Hiển thị việc có ngày", "Bước chưa đánh dấu đầu tiên", "Chào ba mẹ"]))
            check("PH2: hoạt động gần nhất nằm một dòng cạnh Lạc; chạm mở nhật ký có nguồn sự kiện", page.get_by_role("button", name=ACT_RE).count() == 1)
            page.get_by_role("button", name=ACT_RE).click(); page.wait_for_timeout(400)
            check("PH2: nhật ký trong tờ trượt, có chip 'Con tự báo' tách khỏi 'Ba mẹ xác nhận' và lối 'Mở việc'", "Con tự báo" in page.locator("[role=dialog]").inner_text() and "Mở việc" in page.locator("[role=dialog]").inner_text())
            page.keyboard.press("Escape"); page.wait_for_timeout(300)
            hero_title = page.get_by_label("Cần ba mẹ", exact=True).locator("h2").inner_text()
            check("PH2: danh sách hiện tối đa 3 hàng, việc ưu tiên không lặp lại, có 'Xem thêm 1' (nút liên kết, không viền đứt)", rows(page).count() == 3 and page.get_by_role("button", name="Xem thêm 1").count() == 1 and all(hero_title not in rows(page).nth(i).inner_text() for i in range(3)) and page.get_by_role("button", name="Xem thêm 1").evaluate("e => getComputedStyle(e).borderStyle") != "dashed")
            check("PH2: 0 phiên Hỏi bài do máy chủ đếm hiện 'Chưa có lượt luyện tập' (PH16), không đọc thiết bị", "Chưa có lượt luyện tập" in t and page.get_by_test_id("ph-practice").count() == 1)
            shot(page, "04-hom-nay-co-viec", fold=True)
            # Xem việc mở đúng việc
            page.get_by_role("link", name="Giúp con", exact=True).click(); page.wait_for_load_state("networkidle"); page.wait_for_timeout(900)
            check("Ca 2: 'Giúp con' mở đúng việc cần giúp", tB["id"] in page.url and "Siêu" in body(page))
            check("PH3: chi tiết đặt trạng thái, bước cần giúp TRƯỚC lịch sử", body(page).index("Làm bài cộng") < body(page).index("Lịch sử") and "Làm bài cộng" in page.get_by_role("heading", name=re.compile("đang cần ba mẹ giúp")).locator("xpath=..").inner_text())
            shot(page, "05-chi-tiet-can-giup")

            # ---------- lọc, nút quay lại về đúng bộ lọc ----------
            go(page, "/phu-huynh")
            page.get_by_role("button", name=re.compile("^Chờ xác nhận: ")).click(); page.wait_for_timeout(700)
            check("PH2: ô tóm tắt lọc danh sách (2 việc con báo) và có nút bỏ lọc", "loc=cho" in page.url and page.get_by_role("button", name="Bỏ lọc").count() >= 1 and rows(page).count() == 2)
            rows(page).first.click(); page.wait_for_load_state("networkidle"); page.wait_for_timeout(800)
            page.get_by_role("link", name="Quay lại").click(); page.wait_for_load_state("networkidle"); page.wait_for_timeout(800)
            check("PH1: nút quay lại từ chi tiết về đúng bộ lọc đã xem", "loc=cho" in page.url and page.get_by_role("button", name="Bỏ lọc").count() >= 1, page.url)
            page.get_by_role("button", name="Bỏ lọc").first.click(); page.wait_for_timeout(500)
            go(page, "/phu-huynh/viec/" + tC["id"] + "?ve=" + "//evil.com")
            page.get_by_role("link", name="Quay lại").click(); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1200)
            check("PH1: địa chỉ quay lại ngoài khu ba mẹ bị bỏ", page.url.rstrip("/").endswith("/phu-huynh"), page.url)

            # ---------- ca 3: lời nhắn -> xác nhận -> mở lại -> tải lại ----------
            go(page, "/phu-huynh")
            done0 = tile_number(page, "Đã xác nhận"); wait0 = tile_number(page, "Chờ xác nhận")
            go(page, "/phu-huynh/viec/" + tC["id"])
            page.get_by_role("button", name="Giỏi lắm!").click()
            check("PH3: chạm lời động viên mẫu thì điền vào ô nhắn (sửa được)", page.get_by_label("Lời nhắn ngắn").input_value() == "Giỏi lắm!")
            page.get_by_role("button", name="Gửi lời nhắn").click(); page.wait_for_timeout(1200)
            _, tsrv = api(cp, "GET", f"/api/tasks/{tC['id']}")
            check("PH3: máy chủ nhận đúng lời nhắn và việc KHÔNG tự xác nhận", tsrv["status"] == "child_reported_done" and any(f["text"] == "Giỏi lắm!" for f in tsrv["feedback"]), tsrv["status"])
            go(page, "/phu-huynh")
            check("Ca 3: lời nhắn không làm tăng số đã xác nhận", tile_number(page, "Đã xác nhận") == done0 and tile_number(page, "Chờ xác nhận") == wait0)
            go(page, "/phu-huynh/viec/" + tC["id"])
            check("PH3: sau khi con tự báo có 'Xác nhận đã xong' và 'Nhờ <tên> làm lại' (PH16)", page.get_by_role("button", name="Xác nhận đã xong").count() == 1 and page.get_by_role("button", name=re.compile("^Nhờ .+ làm lại$")).count() == 1)
            page.get_by_role("button", name="Xác nhận đã xong").click(); page.wait_for_timeout(1500)
            go(page, "/phu-huynh")
            check("Ca 3: xác nhận: Xác nhận +1, Con báo -1", tile_number(page, "Đã xác nhận") == done0 + 1 and tile_number(page, "Chờ xác nhận") == wait0 - 1, f"{tile_number(page, 'Đã xác nhận')}/{tile_number(page, 'Chờ xác nhận')}")
            go(page, "/phu-huynh/viec/" + tC["id"])
            page.get_by_role("button", name="Mở lại", exact=True).click(); page.wait_for_timeout(300)
            page.get_by_label("Lý do mở lại (bắt buộc)").fill("Kiểm tra lại cuối trang")
            page.get_by_role("button", name="Mở lại việc").click(); page.wait_for_timeout(1500)
            page.reload(); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1200)
            _, tsrv = api(cp, "GET", f"/api/tasks/{tC['id']}")
            check("Ca 3: mở lại rồi tải lại: chi tiết khớp máy chủ, nhật ký vẫn giữ lời nhắn", tsrv["status"] != "parent_confirmed" and page.locator("section ul li", has_text="Giỏi lắm!").count() >= 1, tsrv["status"])
            go(page, "/phu-huynh")
            check("Ca 3: sau mở lại, việc rời nhóm 'Đã xác nhận' (số đếm khớp)", tile_number(page, "Đã xác nhận") == done0, f"{tile_number(page, 'Đã xác nhận')} vs {done0}")

            # ---------- ca 4: đổi trẻ lúc mạng chậm; lỗi có thử lại ----------
            held = []
            page.route("**/api/tasks?**", lambda r: held.append(r))
            page.get_by_label("Chọn con đang xem").select_option(kids["Bo"])
            page.wait_for_timeout(500)
            tx = body(page)
            check("Ca 4: đổi trẻ lúc mạng chậm: không chớp dữ liệu cũ của Ann (yêu cầu còn treo)", len(held) >= 1 and "Đọc sách 15 phút" not in tx and "Ôn 2 bài toán" not in tx and "Chuẩn bị cặp cho ngày mai" not in tx and page.get_by_role("button", name=re.compile("^Cần ba mẹ: ")).count() == 0, tx[:120].replace("\n", " "))
            shot(page, "06a-hom-nay-dang-tai", full=False)
            page.get_by_label("Chọn con đang xem").select_option(kids["Ann"]); page.wait_for_timeout(300)
            page.get_by_label("Chọn con đang xem").select_option(kids["Bo"]); page.wait_for_timeout(300)
            page.unroute("**/api/tasks?**")
            # nhả phản hồi của Bo trước, phản hồi MUỘN của Ann sau cùng
            for r in sorted(held, key=lambda r: kids["Ann"] in r.request.url):
                try: r.continue_()
                except Exception: pass
            page.wait_for_timeout(2500)
            tx = body(page)
            check("Ca 4: phản hồi muộn của Ann không ghi đè danh sách của Bo", "Việc của Bo" in tx and "Đọc sách 15 phút" not in tx and "Ôn 2 bài toán" not in tx, tx[:150].replace("\n", " "))
            fail_on = {"v": True}
            def fail(route):
                route.abort() if fail_on["v"] else route.continue_()
            page.route("**/api/tasks?**", fail)
            page.get_by_label("Chọn con đang xem").select_option(kids["Ann"]); page.wait_for_timeout(4000)
            tx = body(page)
            check("Ca 4: lỗi hiện 'Chưa tải được' có 'Thử lại', không thay bằng số 0", "Chưa tải được" in tx and page.get_by_role("button", name="Thử lại").count() == 1 and page.get_by_role("button", name=re.compile("^Cần ba mẹ: ")).count() == 0, tx[:140].replace("\n", " "))
            shot(page, "06-hom-nay-loi")
            fail_on["v"] = False
            page.get_by_role("button", name="Thử lại").click(); page.wait_for_timeout(2500)
            check("Ca 4: Thử lại tải được dữ liệu", page.get_by_role("button", name=re.compile("^Cần ba mẹ: ")).count() == 1 and ("Đọc sách 15 phút" in body(page) or "Ôn 2 bài toán" in body(page)))
            page.unroute("**/api/tasks?**")

            # ---------- ca 5: tiến bộ, 5 trạng thái ----------
            # docs/28, 29: biểu đồ docs/27 nằm trong môn Toán (MATH) và Kĩ năng (LIVING)
            MATH = "/phu-huynh/tien-bo?xem=thang&mang=hoc_tap&mon=lam-bai"
            LIVING = "/phu-huynh/tien-bo?xem=thang&mang=ki_nang&mon=viec"
            MARKS = "button[data-obs]"
            CHARTS = "[aria-label='Đường dấu chân'], [aria-label='Sơ đồ nhánh']"
            def lens(name): page.get_by_role("group", name="Góc nhìn").get_by_role("button", name=name).click(); page.wait_for_timeout(300)
            go(page, LIVING)
            living_ok = page.locator("[aria-label='Lịch việc']").count() == 1
            go(page, MATH)
            check("PH4 (2) Chưa có bài Toán, chỉ có việc", living_ok and "Chưa có bài Toán" in body(page) and page.locator(MARKS).count() == 0)
            page.route("**/api/tasks?from*", lambda r: r.fulfill(status=200, content_type="application/json", body='{"tasks":[]}'))
            go(page, MATH)
            page.unroute("**/api/tasks?from*")
            tx = body(page)
            check("PH4 (2) Đã bật, chưa có quan sát: trạng thái trống bằng hình (mầm), không biểu đồ, không cột 0", "Chưa có bài Toán" in tx and page.locator("img[src*='seed']").count() == 1 and page.locator(CHARTS).count() == 0 and page.locator(MARKS).count() == 0)
            shot(page, "07-tien-bo-chua-co")
            page.route("**/api/learning/*/profile**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(PROFILE_FEW)))
            go(page, MATH)
            tx = body(page)
            got = sorted(page.locator(MARKS).evaluate_all("els => els.map((e) => e.getAttribute('data-obs'))"))
            check("PH4 (3) Ít quan sát: đúng hai dấu thật, 'Còn ít bài', không kết luận xu hướng (API giả)", got == ["o1", "o2"] and "Còn ít bài" in tx and "xu hướng" not in tx and "kết luận" not in tx, str(got))
            shot(page, "08-tien-bo-it-quan-sat")
            page.unroute("**/api/learning/*/profile**")
            page.route("**/api/learning/*/profile**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(profile_enough())))
            go(page, MATH)
            tx = body(page)
            views = page.get_by_role("group", name="Góc nhìn").get_by_role("button").all_inner_texts()
            go(page, LIVING)
            views += page.get_by_role("group", name="Góc nhìn").get_by_role("button").all_inner_texts()
            go(page, MATH)
            check("PH4 (4) Đủ bằng chứng: bốn góc nhìn, chọn 7/28 ngày, một lối vào lịch sử (API giả)", views == ["Kiến thức", "Khi gặp khó", "Nếp tự lập", "Cân bằng"] and "7 ngày" in tx and "28 ngày" in tx and page.get_by_role("button", name="Xem lịch sử").count() == 1 and "Tự làm đúng ngay" not in tx)
            go(page, "/phu-huynh/tien-bo")
            tx = body(page)
            page.get_by_role("button", name="Chi tiết: Về cuốn sổ này").click(); page.wait_for_timeout(300)
            check("PH4: ⓘ chứa lời giải thích (không điểm, không so sánh), trên màn chính không có", "không so sánh với bạn nào" in page.locator("[role=dialog]").inner_text() and "so sánh" not in tx)
            page.keyboard.press("Escape"); page.wait_for_timeout(200)
            go(page, LIVING)
            check("PH4: lịch 7 ngày có đúng 7 ô ngày", page.locator("main [data-day]").count() == 7)
            page.get_by_role("button", name="28 ngày").click(); page.wait_for_timeout(500)
            check("PH4: chọn 28 ngày đổi số ô lịch", page.locator("main [data-day]").count() == 28)
            go(page, MATH)
            tx = body(page)
            check("PH4: đủ 7 dấu, mỗi dấu có tên đọc được, có câu tóm tắt chữ; không điểm tổng/xếp hạng/phần trăm", page.locator(MARKS).count() == 7 and all(m.get_attribute("aria-label") for m in page.locator(MARKS).all()) and "bài gần đây:" in page.locator("[data-kind]").first.inner_text() and "xếp hạng" not in tx.lower() and not re.search(r"hạng \d", tx.lower()) and "%" not in page.inner_text("main"))
            page.locator("button[data-obs='e0']").click(); page.wait_for_timeout(300)
            dlg = page.locator("[role=dialog]")
            check("PH4: chạm một dấu mở đúng một lượt gốc, có nút Báo sai", dlg.locator("li[data-obs]").count() == 1 and dlg.locator("li[data-obs='e0']").count() == 1 and dlg.get_by_role("button", name="Báo sai").count() == 1)
            page.keyboard.press("Escape"); page.wait_for_timeout(200)
            page.get_by_role("button", name="Xem lịch sử").click(); page.wait_for_timeout(300)
            check("PH4: lịch sử gập theo phép tính, mở mới thấy từng lượt", page.locator("details.grp, details[class*=grp]").count() == 1 and page.locator("details[class*=grp] article").count() == 7 and page.locator("details[class*=grp] article").first.is_visible() is False)
            shot(page, "09-tien-bo-du-bang-chung")
            # đổi trẻ: bỏ ngay số liệu cũ và bỏ phản hồi đến muộn của hồ sơ trước
            page.unroute("**/api/learning/*/profile**")
            hold = []
            page.route("**/api/learning/*/profile**", lambda r: hold.append(r))
            page.goto(BASE + MATH); page.wait_for_timeout(1800)
            page.get_by_label("Chọn con đang xem").select_option(kids["Bo"]); page.wait_for_timeout(500)
            check("PH4 (5) đổi trẻ: bỏ ngay biểu đồ và số liệu của hồ sơ trước (yêu cầu còn treo)", len(hold) >= 1 and page.locator(MARKS).count() == 0 and "Phép" not in page.inner_text("main") and page.locator(CHARTS).count() == 0)
            page.unroute("**/api/learning/*/profile**")
            empty = dict(PROFILE_FEW, tracks=[])
            for r in sorted(hold, key=lambda r: kids["Ann"] in r.request.url):
                body_json = empty if kids["Bo"] in r.request.url else profile_enough()
                try: r.fulfill(status=200, content_type="application/json", body=json.dumps(body_json))
                except Exception: pass
            page.wait_for_timeout(1500)
            check("PH4 (5) phản hồi đến muộn của hồ sơ trước bị bỏ: màn của Bo không có biểu đồ của Ann", page.locator(MARKS).count() == 0 and "Phép" not in page.inner_text("main") and page.locator(CHARTS).count() == 0 and "Chưa có bài Toán" in body(page) and page.get_by_label("Chọn con đang xem").input_value() == kids["Bo"], body(page)[:100].replace("\n", " "))
            # thu hồi quyền: tắt lưu tiến bộ
            api(cp, "PATCH", f"/api/consent/{kids['Bo']}", {"purpose": "learning_profile", "status": "revoked", "policy_version": "p0.1"})
            page.get_by_label("Chọn con đang xem").select_option(kids["Ann"]); page.wait_for_timeout(500)
            page.get_by_label("Chọn con đang xem").select_option(kids["Bo"]); page.wait_for_timeout(1500)
            tx = body(page)
            check("PH4 (1) Đang tắt lưu: Lạc và ổ khóa, có 'Quản lý quyền', không số liệu", "Đang tắt lưu" in tx and page.get_by_role("link", name="Quản lý quyền").count() == 1 and "Phép" not in page.inner_text("main") and page.locator(CHARTS).count() == 0 and page.locator(MARKS).count() == 0, tx[:120].replace("\n", " "))
            check("PH4: 'Quản lý quyền' mở đúng mục trong Gia đình, không tự bật quyền", page.get_by_role("link", name="Quản lý quyền").get_attribute("href").endswith("/phu-huynh/ho-so#quyen-rieng-tu") and "revoked" in json.dumps(api(cp, "GET", f"/api/consent/{kids['Bo']}")[1]))
            shot(page, "10-tien-bo-tat")
            api(cp, "PATCH", f"/api/consent/{kids['Bo']}", {"purpose": "learning_profile", "status": "granted", "policy_version": "p0.1"})
            page.get_by_label("Chọn con đang xem").select_option(kids["Ann"]); page.wait_for_timeout(800)

            # ---------- ca 6: máy chung, máy riêng ----------
            page.set_viewport_size({"width": 360, "height": 780})
            go(page, "/phu-huynh/giao-may")
            both = [page.get_by_role("radio", name=re.compile("Dùng chung")), page.get_by_role("radio", name=re.compile("Máy riêng"))]
            cta = page.locator("main").get_by_role("button", name=re.compile("^(Tiếp tục|Giao máy|Tài khoản)$"))
            check("Ca 6 (mới): hai thẻ có hình và nút tiếp tục cùng thấy trước khi cuộn (360x780); chưa chọn thì nút khóa", all(in_first_screen(page, x) for x in both) and in_first_screen(page, cta) and cta.is_disabled() and page.locator("main img[src*='device']").count() == 2)
            shot(page, "11-giao-may", fold=True)
            both[0].check(); page.wait_for_timeout(300)
            check("Ca 6: chọn bằng radio không tự chuyển vai; nút đổi thành 'Giao máy'", "cach=" not in page.url and cta.inner_text().strip() == "Giao máy" and cta.is_enabled())
            both[1].check(); page.wait_for_timeout(300)
            check("Ca 6: đổi ý trước khi xác nhận được; nút đổi thành 'Tài khoản'", cta.inner_text().strip() == "Tài khoản")
            both[0].check(); cta.click(); page.wait_for_timeout(900)
            tx = body(page)
            check("Ca 6: nhánh dùng chung: có quyền và nút 'Giao máy cho Ann', KHÔNG bắt tạo tài khoản", page.get_by_role("button", name="Giao máy cho Ann").count() == 1 and "Tạo tài khoản cho" not in tx and "Tên đăng nhập" not in tx)
            shot(page, "12-giao-may-dung-chung")
            go(page, "/phu-huynh/giao-may")
            both[1].check(); cta.click(); page.wait_for_timeout(1500)
            check("Ca 6: nhánh máy riêng: địa chỉ đầy đủ (PH20) và quản lý tài khoản của con", ((page.get_by_label("Địa chỉ cho máy của bé").count() == 0 and "192.168" in body(page)) if "//localhost" in BASE else page.get_by_label("Địa chỉ cho máy của bé").input_value().endswith("/vao")) and page.get_by_role("button", name=re.compile("Đặt lại PIN|Tạo tài khoản cho")).count() >= 1)
            shot(page, "13-giao-may-may-rieng")
            go(page, "/phu-huynh/giao-may?cach=chung")
            # lỗi khi giao máy: giữ vai ba mẹ, cho thử lại
            page.route("**/api/family/children/*/session", lambda r: r.abort())
            page.get_by_role("button", name="Giao máy cho Ann").click(); page.wait_for_timeout(2500)
            check("PH5: giao máy lỗi thì vẫn là vai ba mẹ, có thông báo và nút thử lại", page.get_by_role("button", name="Giao máy cho Ann").count() == 1 and page.locator("[role=alert]").count() >= 1 and "/phu-huynh" in page.url)
            page.unroute("**/api/family/children/*/session")
            page.get_by_role("button", name="Giao máy cho Ann").click(); page.wait_for_timeout(3500)
            check("PH5: chỉ sau khi máy chủ xác nhận mới chuyển sang màn của con", urlpath(page) == "/", page.url)
            go(page, "/phu-huynh")
            check("PH5: mở thẳng /phu-huynh trên máy giao cho con: không vào khu ba mẹ (cần PIN)", page.get_by_text("Giao việc").count() == 0 and ("Khu này dành cho ba mẹ" in body(page) or "Phiên đã thay đổi" in body(page) or "PIN" in body(page)), body(page)[:90].replace("\n", " "))
            page.go_back(); page.wait_for_timeout(1200); page.go_forward(); page.wait_for_timeout(1500)
            check("PH5: nút quay lại/tiến của trình duyệt không mở khu ba mẹ", page.get_by_role("link", name="Giao việc").count() == 0)
            page.reload(); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1500)
            check("PH5: tải lại vẫn không vào được khu ba mẹ", page.get_by_role("link", name="Giao việc").count() == 0)
            # xác thực lại
            enter(page, login)
            check("PH5: nhập lại PIN thì vào lại khu ba mẹ", page.get_by_role("link", name="Giao việc").count() >= 1 and page.get_by_role("button", name="Menu").count() == 1)

            # ---------- gia đình ----------
            for w, h in VIEWS[:2]:
                page.set_viewport_size({"width": w, "height": h})
            go(page, "/phu-huynh/ho-so")
            tx = body(page)
            tgl = page.get_by_role("switch")
            check("PH5 (mới): Gia đình: năm công tắc quyền (thêm Sổ lớn lên docs/28, Nhớ khi chơi docs/33) nhìn thấy trên màn đầu, có biểu tượng; sổ mặc định tắt", tgl.count() == 5 and all(in_first_screen(page, tgl.nth(k)) for k in range(5)) and page.locator("[role=switch] svg").count() >= 5 and page.locator("[data-journal-consent] [role=switch]").get_attribute("aria-checked") == "false")
            check("PH5: không còn đoạn 'Khi bật/Khi tắt', không thanh nhảy nhóm, không nút xóa dữ liệu trên trang chính", "Khi bật" not in tx and "Khi tắt" not in tx and "Máy chủ chặn" not in tx and page.get_by_role("button", name=re.compile("Xóa")).count() == 0 and page.locator("nav[aria-label='Các nhóm trong Gia đình']").count() == 0)
            check("PH5: nhóm Thiết bị (Giao máy, Tài khoản con), Quyền riêng tư, Dữ liệu, Đăng xuất", all(page.get_by_role("link", name=n).count() >= 1 for n in ["Giao máy", "Tài khoản con", "Dữ liệu"]) and page.get_by_role("button", name="Đăng xuất").count() == 1 and "Quyền riêng tư" in tx)
            page.get_by_role("button", name="Chi tiết: Đọc ảnh").click(); page.wait_for_timeout(300)
            check("PH5: ⓘ mở bảng giải thích riêng của quyền, nêu cả hệ quả khi tắt", "Con tự chọn ảnh" in page.locator("[role=dialog]").inner_text() and "Khi tắt" in page.locator("[role=dialog]").inner_text())
            page.keyboard.press("Escape"); page.wait_for_timeout(300)
            sw = page.get_by_role("switch", name=re.compile("Đọc ảnh"))
            sw.click(); page.wait_for_timeout(1500)
            _, cons = api(cp, "GET", f"/api/consent/{kids['Ann']}")
            check("PH5: tắt 'Đọc ảnh' thì máy chủ ghi thu hồi và công tắc về tắt ngay", sw.get_attribute("aria-checked") == "false" and "revoked" in json.dumps(cons), json.dumps(cons)[:120])
            sw.click(); page.wait_for_timeout(1500)
            check("PH5: bật lại thì công tắc bật", sw.get_attribute("aria-checked") == "true")
            go(page, "/phu-huynh/ho-so/du-lieu")
            check("PH5: xóa dữ liệu ở màn riêng, mặc định chỉ có hàng biểu tượng; một chạm không xóa hồ sơ", page.get_by_role("button", name="Xóa toàn bộ hồ sơ của Ann").count() == 1 and page.get_by_role("button", name=re.compile("^Xác nhận|^Xóa vĩnh viễn")).count() == 0)
            page.get_by_role("button", name="Xóa toàn bộ hồ sơ của Ann").click(); page.wait_for_timeout(300)
            check("PH5: bước 1 nêu đúng tên bé; nút đỏ chỉ xuất hiện ở bước 2 sau khi gõ đúng tên", "Ann" in body(page) and page.get_by_role("button", name=re.compile("^Xóa vĩnh viễn")).count() == 0)
            page.get_by_role("button", name="Không, giữ nguyên").click(); page.wait_for_timeout(200)
            go(page, "/phu-huynh/ho-so")
            shot(page, "14-gia-dinh")

            # ============ kiểm bố cục theo 3 cỡ ============
            for w, h in VIEWS:
                page.set_viewport_size({"width": w, "height": h})
                for label, path in [("Hôm nay", "/phu-huynh"), ("Giao việc", "/phu-huynh/giao-viec"), ("Chi tiết việc", "/phu-huynh/viec/" + tB["id"]), ("Tiến bộ", "/phu-huynh/tien-bo"),
                                    ("Gia đình", "/phu-huynh/ho-so"), ("Giao máy", "/phu-huynh/giao-may?cach=chung")]:
                    go(page, path, 1100)
                    layout_checks(page, label)
                    if w != 360 or label in ("Hôm nay", "Giao việc"):
                        nm = {"Hôm nay": "hom-nay", "Giao việc": "giao-viec", "Chi tiết việc": "chi-tiet", "Tiến bộ": "tien-bo", "Gia đình": "gia-dinh", "Giao máy": "giao-may"}[label]
                        shot(page, "layout-" + nm, fold=nm in ("hom-nay", "giao-viec", "giao-may"))
                go(page, "/phu-huynh")
                if w < 900:
                    check(f"Nút chính của Hôm nay nằm trong màn hình đầu @{w}", in_first_screen(page, page.get_by_role("link", name="Giúp con", exact=True)))
                go(page, "/phu-huynh/giao-viec")
                page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").click(); page.wait_for_timeout(600)
                check(f"Nút 'Giao việc' nằm trong màn hình đầu @{w}", in_first_screen(page, page.get_by_role("button", name="Giao việc", exact=True)))

            # ---------- chữ lớn, tên dài, bàn phím ----------
            page.set_viewport_size({"width": 390, "height": 844})
            for path in ["/phu-huynh", "/phu-huynh/giao-viec", "/phu-huynh/ho-so"]:
                go(page, path)
                page.add_style_tag(content="html{font-size:200% !important}")
                page.wait_for_timeout(400)
                o = page.evaluate(JS_OVERFLOW); nv = page.evaluate(JS_NAV)
                check(f"Chữ phóng to 200% ở {path}: không tràn ngang, thanh dưới không che nội dung", o["sw"] <= o["cw"] + 1 and (not nv or nv["bottom"] <= nv["navTop"] + 1), f"{o} {nv}")
            go(page, "/phu-huynh")
            page.keyboard.press("Tab")
            seen_nav = False
            for _ in range(45):
                page.keyboard.press("Tab")
                info = page.evaluate("() => { const e = document.activeElement; if (!e) return null; const s = getComputedStyle(e); return { nav: !!e.closest('.parent-nav'), outline: s.outlineStyle, w: s.outlineWidth, cur: e.getAttribute('aria-current') }; }")
                if info and info["nav"]:
                    seen_nav = True
                    check("Bàn phím: phần tử trên thanh dưới có khung focus rõ", info["outline"] != "none" and float(info["w"].replace("px", "")) >= 2, str(info))
                    break
            check("Bàn phím: Tab tới được thanh điều hướng", seen_nav)
            check("Bàn phím: thấy rõ vị trí đang chọn (aria-current + chữ đậm + thanh chỉ báo, không chỉ màu)", page.evaluate("() => { const a = document.querySelector('.parent-nav a[aria-current=page]'); return !!a && parseInt(getComputedStyle(a).fontWeight) >= 700 && getComputedStyle(a, '::before').content !== 'none'; }"))

            # 1280: thanh bên thay cho thanh dưới
            page.set_viewport_size({"width": 1280, "height": 800}); go(page, "/phu-huynh")
            check("1280: thanh điều hướng thành thanh bên (không cố định dưới)", page.evaluate("() => getComputedStyle(document.querySelector('.parent-nav')).position") != "fixed")
            ctx_close = [cp, cc]
            for c in ctx_close: c.close()

            # ============ tên dài ============
            cl = b.new_context(viewport={"width": 360, "height": 780})
            login3, kids3 = make_family(cl, ["Nguyễn Hoàng Anh Thư"], "ux3")
            mk_task(cl, kids3["Nguyễn Hoàng Anh Thư"], "Việc " + "KhôngCóDấuCách" * 8, "hoc")
            pg = cl.new_page(); enter(pg, login3)
            o = pg.evaluate(JS_OVERFLOW); nv = pg.evaluate(JS_NAV)
            check("Tên trẻ và tiêu đề dài ở 360px: không tràn ngang, nút Menu vẫn thấy", o["sw"] <= o["cw"] + 1 and in_first_screen(pg, pg.get_by_role("button", name="Menu")), str(o))
            shot(pg, "15-ten-dai")
            cl.close()
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {SHOTS}")
    for f in fails: print("FAIL:", f[0], f[2])
    sys.exit(1 if fails else 0)


def urlpath(page):
    from urllib.parse import urlparse
    return urlparse(page.url).path


main()
