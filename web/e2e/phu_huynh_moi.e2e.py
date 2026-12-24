"""
Hành trình PHỤ HUYNH MỚI, 5 phút đầu (docs/23-chia-task.md, PH06-PH20; docs/reports/hanh-trinh-phu-huynh-moi.md).
Trang chào -> tạo tài khoản đúng form -> hồ sơ bé -> tải lại giữ bước -> quyền -> thiết bị một câu -> Hôm nay trống ba lựa chọn
-> giao việc -> màn thành công theo ngữ cảnh thiết bị. Kèm: chiều dài từng màn thiết lập <= ~1,5 màn hình ở 360x780 và 390x844, chữ 200%.
Chạy từ web/ sau `npm run build`:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/phu_huynh_moi.e2e.py
Tự mở `next start` cổng 3499 (theo LAC_DIST_DIR nếu có) với CSDL tạm. Dữ liệu giả. Ảnh chụp: docs/reports/ux-ba-me/moi-*.png
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date
from contextlib import contextmanager
from playwright.sync_api import sync_playwright
from _wordcount import count_words

PORT = 3499
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
# Địa chỉ "mạng" (KHÔNG phải localhost, cũng không *.localhost): tên máy giả trong mạng nội bộ, trình duyệt thử được ánh xạ về 127.0.0.1
# bằng --host-resolver-rules, để thử màn có địa chỉ cho máy của bé. (vòng 30: isLocalHost nay nhận cả *.localhost nên không dùng lac.localhost nữa.)
NET_HOST = "may-lac.lan.test"
NET = BASE if os.environ.get("LAC_E2E_BASE") else f"http://{NET_HOST}:{PORT}"
RESOLVE = f"--host-resolver-rules=MAP {NET_HOST} 127.0.0.1"
# Máy chủ chạy NODE_ENV=production nên cookie phiên có Secure: địa chỉ http không phải localhost chỉ đăng nhập được khi coi là an toàn (giả lập HTTPS của môi trường thật).
SECURE = f"--unsafely-treat-insecure-origin-as-secure=http://{NET_HOST}:{PORT}"
SHOTS = os.environ.get("LAC_E2E_SHOTS") or os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "docs", "reports", "ux-ba-me"))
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


@contextmanager
def net_base():
    """Trong khối này go()/enter() dùng địa chỉ mạng (không phải localhost). Gọi api() bằng ctx của địa chỉ khác (cookie riêng theo máy)."""
    global BASE
    old = BASE; BASE = NET
    try: yield
    finally: BASE = old


def body(page):
    return page.inner_text("body")


def settle(page, ms=900):
    page.wait_for_load_state("networkidle"); page.wait_for_timeout(ms)


def go(page, path, ms=900):
    page.goto(BASE + path); settle(page, ms)


def shot(page, name):
    os.makedirs(SHOTS, exist_ok=True)
    w = page.viewport_size["width"]; h = page.viewport_size["height"]
    page.screenshot(path=os.path.join(SHOTS, f"moi-{name}-{w}x{h}.png"), full_page=True)


def ratio(page):
    """Chiều dài trang / chiều cao khung nhìn."""
    return page.evaluate("() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) / innerHeight")


def overflow(page):
    return page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")


def bottom_of(locator):
    b = locator.first.bounding_box()
    return (b["y"] + b["height"]) if b else 9999


def nonget_api(page, bucket):
    page.on("request", lambda r: bucket.append((r.method, r.url)) if "/api/" in r.url and r.method != "GET" else None)


HIT_JS = """e => {
  e.scrollIntoView({ block: 'center' });
  const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  return { vis: r.width > 0 && r.height > 0 && r.left >= -0.5 && r.right <= innerWidth + 0.5 && r.top >= -0.5 && r.bottom <= innerHeight + 0.5,
           hit: !!t && (t === e || e.contains(t)), cover: t ? (t.className || t.tagName) + '' : 'none' };
}"""
END_JS = """e => {
  window.scrollTo(0, document.documentElement.scrollHeight);
  const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return { inview: false, hit: true };
  const t = document.elementFromPoint(r.x + r.width / 2, Math.min(Math.max(r.y + r.height / 2, 1), innerHeight - 1));
  return { inview: true, hit: !!t && (t === e || e.contains(t)), cover: t ? (t.className || t.tagName) + '' : 'none' };
}"""


UNSAFE_REAL = ("Tạo tài khoản", "Giao máy", "Tạo hồ sơ", "Đăng xuất", "Xóa", "Lưu lựa chọn", "Để tất cả tắt")


def real_click_changes(page, nd, loc):
    """Bấm THẬT (không trial) ngay trên trang đang thử, ở chữ 200%; True khi URL hoặc nội dung đổi (màn đích, bước kế, thông báo).
    Sau đó quay lại bằng lịch sử trình duyệt và đặt lại 200%; không dựng lại được màn thì trả (changed, False) để dừng bấm tiếp."""
    url0, text0 = page.url, page.inner_text("body")
    try:
        loc.first.scroll_into_view_if_needed(); loc.first.click(timeout=4000); page.wait_for_timeout(1200)
    except Exception:
        return False, False
    changed = page.url != url0 or page.inner_text("body") != text0
    restored = True
    if page.url != url0:
        page.go_back(); page.wait_for_timeout(1200)
        restored = page.url == url0 and loc.count() >= 1
    page.evaluate("() => { document.documentElement.style.fontSize = '200%'; }"); page.wait_for_timeout(250)
    return changed, restored


def big(page, label, need=None, real=True):
    """Chữ 200% (vòng 28 P2a): không tràn ngang; mỗi nút chính của bước nhìn thấy ĐỦ trong khung, không bị thanh dưới/lớp phủ che
    (elementFromPoint ở giữa nút, cả khi cuộn xuống đáy), và bấm thật được (click thử có kiểm tra vùng nhận chuột của Playwright)."""
    page.evaluate("() => { document.documentElement.style.fontSize = '200%'; }"); page.wait_for_timeout(250)
    needs = [] if need is None else (list(need) if isinstance(need, (list, tuple)) else [need])
    check(f"Chữ 200% {label}: không tràn ngang", overflow(page) <= 1, str(overflow(page)))
    todo = []
    for nd in needs:
        loc = page.get_by_role("button", name=nd).or_(page.get_by_role("link", name=nd))
        n = loc.count(); nm = nd.pattern if hasattr(nd, "pattern") else nd
        if n < 1:
            check(f"Chữ 200% {label}: nút '{nm}' còn", False, "không thấy"); continue
        el = loc.first
        r1 = el.evaluate(HIT_JS)
        check(f"Chữ 200% {label}: nút '{nm}' nhìn thấy đầy đủ và không bị che (giữa khung)", r1["vis"] and r1["hit"], str(r1))
        # Vòng 30 P2: không còn click(trial=True) cho kết luận. Nút khóa (disabled) KHÔNG tính là đạt "bấm được": ghi chú, không PASS.
        # Nút CTA an toàn được bấm THẬT trên một trang nhân bản (cùng URL, chữ 200%) và kiểm màn đích/trạng thái đổi.
        if not el.is_enabled():
            print(f"NOTE Chữ 200% {label}: nút '{nm}' đang khóa -> không tính là bấm được (chỉ kiểm vị trí)", flush=True)
        elif any(u in nm for u in UNSAFE_REAL):
            print(f"NOTE Chữ 200% {label}: nút '{nm}' ghi dữ liệu -> chưa bấm thật ở chữ 200%", flush=True)
        elif not real:
            print(f"NOTE Chữ 200% {label}: nút '{nm}' chưa bấm thật (màn không khôi phục được sau khi bấm)", flush=True)
        else:
            todo.append((nd, nm))
        r2 = el.evaluate(END_JS)
        check(f"Chữ 200% {label}: nút '{nm}' không bị thanh dưới che khi cuộn tới đáy", r2["hit"], str(r2))
    page.evaluate("() => { document.documentElement.style.fontSize = '200%'; window.scrollTo(0, 0); }"); page.wait_for_timeout(200)
    for nd, nm in todo:  # bấm thật SAU các kiểm bố cục (mỗi lần bấm có thể rời màn); dừng khi không quay lại được
        loc = page.get_by_role("button", name=nd).or_(page.get_by_role("link", name=nd))
        if loc.count() < 1: print(f"NOTE Chữ 200% {label}: nút '{nm}' không còn sau lần bấm trước, chưa bấm thật", flush=True); continue
        ch, ok = real_click_changes(page, nd, loc)
        check(f"Chữ 200% {label}: nút '{nm}' BẤM THẬT -> màn đích/trạng thái đổi", ch, "")
        if not ok: print(f"NOTE Chữ 200% {label}: không quay lại được màn sau khi bấm '{nm}'", flush=True); break
    page.evaluate("() => { document.documentElement.style.fontSize = ''; window.scrollTo(0, 0); }")


def make_family(ctx, kid="An", consents=(), account=False):
    login = "moi" + secrets.token_hex(4)
    assert api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà thử"})[0] == 201
    _, d = api(ctx, "POST", "/api/family/children", {"nickname": kid, "age": 9})
    cid = d["child"]["id"]
    for p in consents:
        assert api(ctx, "PATCH", f"/api/consent/{cid}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
    if account:
        assert api(ctx, "POST", f"/api/family/children/{cid}/account", {"sessionMinutes": 30})[0] in (200, 201)
    return login, cid


def enter(page, login, path="/phu-huynh"):
    """Tab mới phải nhập PIN một lần (luật xác thực lại ba mẹ): đăng nhập bằng form."""
    page.goto(BASE + "/phu-huynh/dang-nhap"); settle(page, 800)
    page.get_by_label("Tên đăng nhập").fill(login); page.locator("#ph-pin").fill("123456"); page.locator("form").get_by_role("button", name="Đăng nhập", exact=True).click(); settle(page, 1800)
    if path != "/phu-huynh": go(page, path)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe, args=[RESOLVE, SECURE]) if exe else pw.chromium.launch(args=[RESOLVE, SECURE])
            for (W, H) in [(360, 780), (390, 844)]:
                journey(b, W, H, first=(W == 360))
            contexts(b)
            detail_and_progress(b)
            perms_regress(b)
            perms_overlap(b)
            create_reload(b)
            retry_after_partial_revoke(b)
            lost_key_reconcile(b)
            device_regress(b)
            round31(b)
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {SHOTS}")
    for f in fails: print("FAIL:", f[0], f[2])
    sys.exit(1 if fails else 0)


def journey(b, W, H, first):
    tag = f"@{W}x{H}"
    ctx = b.new_context(viewport={"width": W, "height": H})
    page = ctx.new_page()
    posts = []
    nonget_api(page, posts)

    # ---------- PH13: trang chào cho thiết bị mới ----------
    go(page, "/")
    t = body(page)
    check(f"PH13 {tag}: thiết bị mới thấy trang chào với ba giá trị, không bắt đăng ký ngay",
          all(x in t for x in ["Con hỏi bài, Lạc cùng con tìm cách", "Con tự làm từng việc nhỏ", "Ba mẹ biết khi nào con cần giúp"]) and page.locator("input[type=password]").count() == 0, t[:80].replace("\n", " "))
    check(f"PH13 {tag}: ba nút Bắt đầu cho gia đình / Đã có tài khoản? Đăng nhập / Con vào Lạc, nút chính thấy trước khi cuộn",
          page.get_by_role("link", name="Bắt đầu cho gia đình").count() == 1 and page.get_by_role("link", name=re.compile("Đã có tài khoản")).count() == 1
          and page.get_by_role("button", name="Con vào Lạc").count() == 1 and bottom_of(page.get_by_role("button", name="Con vào Lạc")) <= H)
    check(f"P1c {tag}: Reader chưa sẵn sàng -> trang chào không hứa chụp bài", "Con chụp bài" not in t and "chụp" not in t.lower(), t[:120].replace("\n", " "))
    check(f"PH13 {tag}: trang chào có đúng một nút chính", page.locator("main .btn.primary").count() == 1)
    if first: shot(page, "01-chao")
    big(page, f"trang chào {tag}", ["Bắt đầu cho gia đình", "Con vào Lạc"], real=False)  # rời màn thì cờ "đã xem giới thiệu" đổi, không quay lại được

    # PH06: nút tạo tài khoản mở đúng form TẠO MỚI
    page.get_by_role("link", name="Bắt đầu cho gia đình").click(); settle(page, 700)
    check(f"PH06 {tag}: 'Bắt đầu cho gia đình' mở form tạo mới (có Tên gia đình, nút Tạo tài khoản)",
          "mode=register" in page.url and page.get_by_role("heading", name="Tạo tài khoản").count() == 1 and page.get_by_label("Tên gia đình").count() == 1
          and page.get_by_role("button", name="Tạo tài khoản", exact=True).count() == 1)
    go(page, "/vao")
    check(f"PH06 {tag}: /vao vẫn mở form của con, không phải form ba mẹ", page.get_by_role("button", name="Vào Lạc").count() == 1)
    go(page, "/")  # đã xem trang chào: máy này vào thẳng form của con
    check(f"PH13 {tag}: đã bấm qua trang chào thì lần sau không giới thiệu lại", "Con hỏi bài, Lạc" not in body(page) and page.get_by_role("link", name="Tạo tài khoản cho gia đình").count() == 1)
    page.get_by_role("link", name="Tạo tài khoản cho gia đình").click(); settle(page, 700)
    check(f"PH06 {tag}: 'Tạo tài khoản cho gia đình' (màn của con) cũng mở form tạo mới", "mode=register" in page.url and page.get_by_label("Tên gia đình").count() == 1)
    go(page, "/")
    page.get_by_role("link", name="Ba mẹ đăng nhập").click(); settle(page, 700)
    check(f"PH06 {tag}: 'Ba mẹ đăng nhập' mở form đăng nhập (không có Tên gia đình)", page.get_by_role("heading", name="Ba mẹ đăng nhập").count() == 1 and page.get_by_label("Tên gia đình").count() == 0)

    # đăng ký
    go(page, "/phu-huynh/dang-nhap?mode=register")
    login = "moi" + secrets.token_hex(4)
    page.get_by_label("Tên đăng nhập").fill(login); page.locator("#ph-pin").fill("123456"); page.get_by_label("Tên gia đình").fill("Nhà thử")
    page.get_by_role("button", name="Tạo tài khoản", exact=True).click(); settle(page, 1800)
    check(f"PH09 {tag}: sau đăng ký vào luồng thiết lập, ẩn thanh điều hướng chính và menu", "/phu-huynh/bat-dau" in page.url
          and page.locator(".parent-nav").count() == 0 and page.get_by_role("button", name="Menu").count() == 0)

    # ---------- bước 2: hồ sơ bé ----------
    h1 = page.locator("h1").inner_text()
    check(f"PH09 {tag}: tiêu đề chưa có hồ sơ không hiện chữ 'con'", re.search(r"\bcon\b", h1, re.I) is None, h1)
    check(f"PH09 {tag}: có nút quay lại, 4 chấm tiến độ, lối thoát", page.get_by_role("link", name="Quay lại").count() == 1
          and page.get_by_role("group", name="Bước 2 trên 4").locator("i").count() == 4 and page.get_by_role("link", name="Thoát thiết lập").count() == 1)
    check(f"Bước hồ sơ {tag}: dài <= 1,5 màn hình", ratio(page) <= 1.5, f"{ratio(page):.2f}")
    if first: shot(page, "02-ho-so")
    big(page, f"bước hồ sơ {tag}", ["Tạo hồ sơ"])
    page.get_by_label("Biệt danh của bé").fill("An")
    check(f"P2 {tag}: tuổi không chọn sẵn; nút Tạo hồ sơ khóa và có nhãn 'Chọn tuổi của bé để tiếp tục'",
          page.get_by_label("Tuổi của bé").input_value() == "" and page.get_by_role("button", name="Tạo hồ sơ").is_disabled() and "Chọn tuổi của bé để tiếp tục" in body(page))
    page.get_by_label("Tuổi của bé").select_option("9")
    check(f"P2 {tag}: chọn tuổi xong thì nút Tạo hồ sơ mở", page.get_by_role("button", name="Tạo hồ sơ").is_enabled())
    page.get_by_role("button", name="Tạo hồ sơ").click(); settle(page, 1500)

    # ---------- PH07: tải lại giữ bước, không tạo hồ sơ trùng ----------
    check(f"PH10 {tag}: sau hồ sơ sang bước quyền, tiêu đề đúng", page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ An điều gì?").count() == 1)
    page.reload(); settle(page, 1500)
    check(f"PH07 {tag}: tải lại ở bước quyền thì vẫn ở bước quyền (không quay về hồ sơ)", page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ An điều gì?").count() == 1 and page.get_by_label("Biệt danh của bé").count() == 0)
    _, fam = api(ctx, "GET", "/api/family")
    check(f"PH07 {tag}: không tạo hồ sơ trùng sau khi tải lại", len(fam["children"]) == 1, str(len(fam["children"])))
    kid_id = fam["children"][0]["id"]

    # ---------- PH10: quyền ----------
    sw = page.get_by_role("switch")
    check(f"PH10 {tag}: ba thẻ quyền, mặc định tắt, mỗi thẻ có 'Tìm hiểu thêm'", sw.count() == 3 and all(sw.nth(i).get_attribute("aria-checked") == "false" for i in range(3))
          and page.get_by_role("button", name=re.compile("^Tìm hiểu thêm")).count() == 3)
    names = [sw.nth(i).get_attribute("aria-label") for i in range(3)]
    check(f"PH10 {tag}: quyền ảnh tách khỏi lưu tiến bộ (ba mục riêng)", names == ["Hướng dẫn học từng bước", "Hỏi bài bằng ảnh", "Ghi lại tiến bộ"], str(names))
    t = body(page)
    check(f"PH10 {tag}: có 'Với lựa chọn hiện tại, An có thể:' (mặc định: chưa hướng dẫn, nhập chữ, chưa ghi)", "Với lựa chọn hiện tại, An có thể:" in t and "Chưa hỏi bài được (cần bật Hướng dẫn)" in t and "Chưa ghi lại tiến bộ" in t and "Chỉ nhập đề bằng chữ" not in t)
    check(f"PH10 {tag}: nút 'Lưu lựa chọn' thấy ngay, không cần cuộn (đáy <= {H})", bottom_of(page.get_by_role("button", name="Lưu lựa chọn")) <= H, str(bottom_of(page.get_by_role("button", name="Lưu lựa chọn"))))
    check(f"Bước quyền {tag}: dài <= 1,5 màn hình", ratio(page) <= 1.5, f"{ratio(page):.2f}")
    check(f"PH09 {tag}: bước quyền có nút Quay lại (xem hồ sơ bé vừa tạo, không ra danh sách)", page.get_by_role("button", name="Quay lại hồ sơ của bé").count() == 1)
    check(f"P2 {tag}: 'Tìm hiểu thêm' có vùng chạm >= 44px", all(page.get_by_role("button", name=re.compile("^Tìm hiểu thêm")).nth(i).bounding_box()["height"] >= 43.5 for i in range(3)))
    page.get_by_role("button", name="Quay lại hồ sơ của bé").click(); page.wait_for_timeout(300)
    check(f"P2 {tag}: Quay lại ở bước quyền cho xem hồ sơ vừa tạo (An, 9 tuổi), có Tiếp tục; không tạo thêm hồ sơ",
          page.get_by_role("heading", name="Hồ sơ của An").count() == 1 and "9 tuổi" in body(page) and page.get_by_label("Biệt danh của bé").count() == 0 and "/phu-huynh/bat-dau" in page.url and len(api(ctx, "GET", "/api/family")[1]["children"]) == 1)
    page.get_by_role("button", name="Tiếp tục").click(); page.wait_for_timeout(300)
    check(f"P2 {tag}: Tiếp tục trở lại bước quyền", page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ An điều gì?").count() == 1)
    check(f"P2 {tag}: 'Tìm hiểu thêm' tách khỏi câu mô tả (xuống dòng, không dính 'bài.Tìm')", ".Tìm hiểu thêm" not in t and page.locator("button", has_text="Tìm hiểu thêm").first.evaluate("e => getComputedStyle(e).display") in ("block", "flex"))
    check(f"P1c {tag}: thẻ 'Hỏi bài bằng ảnh' không hứa chụp khi Reader chưa sẵn sàng ('Sắp có')", "Bé tự chụp đề" not in t and "Sắp có. Chưa dùng được." in t and "Hiện bé gõ đề bằng chữ" not in t)
    big(page, f"bước quyền {tag}", ["Lưu lựa chọn", "Để tất cả tắt"])
    if first: shot(page, "03-quyen")
    sw.nth(1).click(); page.wait_for_timeout(200)
    t = body(page)
    check(f"P1c {tag}: vòng 28: Reader chưa sẵn sàng + ảnh bật + Hướng dẫn tắt -> không hứa 'dùng được sau khi bật Hướng dẫn', thẻ ảnh không nói 'bé gõ đề bằng chữ' (ảnh 03)", "Chụp ảnh đề sắp có, chưa dùng được" in t and "dùng được sau khi bật Hướng dẫn" not in t and "Chụp ảnh đề bài" not in t and "Chỉ nhập đề bằng chữ" not in t and "Hiện bé gõ đề bằng chữ" not in t)
    sw.nth(0).click(); page.wait_for_timeout(200)
    t = body(page)
    check(f"P1c {tag}: Hướng dẫn + ảnh nhưng Reader chưa sẵn sàng -> 'Chụp ảnh đề sắp có, hiện con nhập đề bằng chữ', không hứa chụp", "Chụp ảnh đề sắp có" in t and "Chụp ảnh đề bài" not in t and "Sắp có. Hiện bé gõ đề bằng chữ." in t)
    sw.nth(0).click(); page.wait_for_timeout(200)
    t = body(page)
    check(f"PH10 {tag}: tóm tắt cập nhật theo công tắc (bật ảnh); không tự bật mục khác", "Chụp ảnh đề sắp có, chưa dùng được" in t and sw.nth(0).get_attribute("aria-checked") == "false" and sw.nth(2).get_attribute("aria-checked") == "false")
    check(f"PH10 {tag}: bật trên màn hình chưa ghi gì lên máy chủ", "granted" not in json.dumps(api(ctx, "GET", f"/api/consent/{kid_id}")[1]))
    sw.nth(1).click()  # tắt lại
    page.get_by_role("button", name=re.compile("^Tìm hiểu thêm")).first.click(); page.wait_for_timeout(300)
    check(f"PH10 {tag}: 'Tìm hiểu thêm' mở giải thích", page.get_by_role("dialog").count() == 1 and "Mặc định tắt" in body(page))
    page.keyboard.press("Escape"); page.wait_for_timeout(200)

    # lưu một phần: ghi lại tiến bộ lỗi, hai quyền kia đã lưu -> thông báo nói đúng quyền nào
    sw.nth(0).click(); sw.nth(2).click()
    page.route("**/api/consent/**", lambda r: r.abort() if "learning_profile" in (r.request.post_data or "") else r.continue_())
    page.get_by_role("button", name="Lưu lựa chọn").click(); page.wait_for_timeout(2500)
    al = page.get_by_role("alert").all_inner_texts()
    msg = " ".join(al)
    check(f"PH10 {tag}: lưu một phần lỗi -> nêu quyền nào đã lưu và quyền nào chưa", "Đã lưu: Hướng dẫn học từng bước" in msg and "Chưa lưu: Ghi lại tiến bộ" in msg, msg[:200])
    check(f"PH10 {tag}: vẫn ở bước quyền khi lỗi, nút lưu thử lại được", page.get_by_role("button", name="Lưu lựa chọn").count() == 1)
    page.unroute("**/api/consent/**")
    page.get_by_role("button", name="Lưu lựa chọn").click(); settle(page, 1800)
    _, cons = api(ctx, "GET", f"/api/consent/{kid_id}")
    cj = json.dumps(cons)
    check(f"PH10 {tag}: lưu lại thành công: hướng dẫn và tiến bộ đã bật, ảnh vẫn tắt (chỉ bật mục ba mẹ chọn)",
          re.search(r'"guidance"[^}]*"granted"', cj) is not None and not re.search(r'"photo"[^}]*"granted"', cj) and re.search(r'"learning_profile"[^}]*"granted"', cj) is not None, cj[:300])

    # ---------- PH08: thiết bị một câu ----------
    check(f"PH08 {tag}: sang bước thiết bị: một câu 'An sẽ dùng Lạc ở đâu?'", page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").count() == 1)
    check(f"P2 {tag}: đổi bước thì focus chuyển về tiêu đề bước mới", page.evaluate("() => document.activeElement && document.activeElement.tagName") == "H1")
    page.reload(); settle(page, 1500)
    check(f"PH07 {tag}: tải lại ở bước thiết bị (đã có quyền) thì không quay lại bước quyền/hồ sơ", page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").count() == 1)
    radios = [page.get_by_role("radio", name=re.compile("Dùng chung điện thoại")), page.get_by_role("radio", name=re.compile("Có thiết bị riêng"))]
    check(f"PH08 {tag}: hai thẻ có hình, 'Thiết lập sau' và không có form tài khoản khi chưa chọn", all(r.count() == 1 for r in radios) and page.locator("main img[src*='device']").count() == 2
          and page.get_by_role("button", name="Thiết lập sau").count() == 1 and page.get_by_text("Tên đăng nhập").count() == 0)
    if first: shot(page, "04-thiet-bi")
    radios[0].check(); page.wait_for_timeout(500)
    t = body(page)
    check(f"PH08 {tag}: Dùng chung -> không form tài khoản/PIN của bé, giải thích PIN ba mẹ, cho giao việc trước",
          "Tên đăng nhập" not in t and "PIN của bé" not in t and "PIN" in t and page.get_by_role("link", name="Giao việc đầu tiên").count() == 1)
    check(f"Bước thiết bị (dùng chung) {tag}: dài <= 1,5 màn hình", ratio(page) <= 1.5, f"{ratio(page):.2f}")
    radios[1].check(); page.wait_for_timeout(1200)
    t = body(page)
    check(f"PH08/PH11 {tag}: Thiết bị riêng, CHƯA có tài khoản -> chỉ nút 'Tạo tài khoản cho An', chưa hiện hướng dẫn đăng nhập/địa chỉ",
          page.get_by_role("button", name="Tạo tài khoản cho An").count() == 1 and page.get_by_label("Địa chỉ cho máy của bé").count() == 0 and "Mở địa chỉ trên máy" not in t and page.locator("ol li").count() == 0)
    check(f"P2 {tag}: máy riêng chưa có tài khoản: đúng một nút chính, tiêu đề 'Thời gian dùng mỗi lần', placeholder PIN không giãn chữ",
          page.locator("main .btn.primary").count() == 1 and page.get_by_text("Thời gian dùng mỗi lần", exact=True).count() == 1
          and page.locator("#tk-pin").evaluate("e => getComputedStyle(e, '::placeholder').letterSpacing") in ("normal", "0px"))
    prim = page.locator("main .btn.primary")
    check(f"P2c vòng 28 {tag}: máy riêng chưa có tài khoản -> 'Tạo tài khoản' là CTA chính duy nhất; 'Giao việc đầu tiên' và 'Vào Hôm nay' hạ nhấn (ghost)",
          prim.count() == 1 and "Tạo tài khoản" in prim.first.inner_text() and page.get_by_role("link", name="Giao việc đầu tiên").evaluate("e => e.classList.contains('ghost') && !e.classList.contains('primary')")
          and page.get_by_role("button", name="Vào Hôm nay").evaluate("e => e.classList.contains('ghost')"))
    check(f"Bước thiết bị (máy riêng) {tag}: dài <= 1,5 màn hình (không còn trang 1.400px)", ratio(page) <= 1.5, f"{ratio(page):.2f} ({page.evaluate('() => document.documentElement.scrollHeight')}px)")
    big(page, f"bước thiết bị (máy riêng) {tag}", [re.compile("^(Thiết lập sau|Vào Hôm nay)$"), "Giao việc đầu tiên", "Tạo tài khoản cho An"])
    if first: shot(page, "05-thiet-bi-rieng")
    # chữ 200% ở bước thiết bị
    page.evaluate("() => { document.documentElement.style.fontSize = '200%'; }"); page.wait_for_timeout(300)
    check(f"Chữ 200% {tag}: bước thiết bị không tràn ngang, nút Thiết lập sau còn thấy", overflow(page) <= 1 and page.get_by_role("button", name="Thiết lập sau").count() + page.get_by_role("button", name="Vào Hôm nay").count() >= 1, str(overflow(page)))
    page.evaluate("() => { document.documentElement.style.fontSize = ''; }")
    # đổi ý: chọn dùng chung lại, rồi thiết lập sau
    radios[0].check(); page.wait_for_timeout(300)
    page.get_by_role("button", name=re.compile("^(Thiết lập sau|Vào Hôm nay)$")).click(); settle(page, 1500)

    # ---------- PH14: Hôm nay trống: ba lựa chọn ----------
    check(f"PH14 {tag}: Hôm nay chưa có việc -> ba lựa chọn + 'Tôi muốn khám phá sau' (không còn 'Giao việc đầu tiên nhé!')",
          "/phu-huynh" in page.url and page.get_by_role("link", name=re.compile("thử hỏi bài")).count() == 1 and page.get_by_role("link", name="Giao việc đầu tiên").count() == 1
          and page.get_by_role("link", name=re.compile("Xem trước trải nghiệm")).count() == 1 and page.get_by_role("button", name="Tôi muốn khám phá sau").count() == 1
          and "Giao việc đầu tiên nhé" not in body(page) and page.locator(".parent-nav").count() == 1)
    check(f"P2 {tag}: Hôm nay trống: 'Giao việc đầu tiên' là nút nổi nhất, 'Xem trước' hạ mức nhấn",
          page.get_by_role("link", name="Giao việc đầu tiên").evaluate("e => e.classList.contains('primary')") and not page.get_by_role("link", name=re.compile("Xem trước trải nghiệm")).evaluate("e => e.classList.contains('primary')")
          and page.get_by_role("link", name=re.compile("Xem trước trải nghiệm")).evaluate("e => e.classList.contains('ghost')"))
    check(f"PH14 {tag}: quyền hướng dẫn đã bật -> 'thử hỏi bài' đi tới Giao máy", page.get_by_role("link", name=re.compile("thử hỏi bài")).get_attribute("href").endswith("/phu-huynh/giao-may"))
    if first: shot(page, "06-hom-nay-trong")

    # ---------- PH15: xem trước, không ghi dữ liệu ----------
    n0 = len(posts)
    page.get_by_role("link", name=re.compile("Xem trước trải nghiệm")).click(); settle(page, 800)
    check(f"PH15 {tag}: xem trước ghi rõ 'Bản minh họa, không ghi dữ liệu'", "Bản minh họa, không ghi dữ liệu" in body(page))
    big(page, f"xem trước {tag}", ["Cảnh sau", "Quay lại"])
    seen = {page.locator("h2").first.inner_text()}
    check(f"P2 {tag}: xem trước cảnh đầu không có 'Cảnh trước'; Reader chưa sẵn sàng -> cảnh đầu là 'Con hỏi bài'", page.get_by_role("button", name="Cảnh trước").count() == 0 and "Con hỏi bài" in " ".join(seen) and "Con chụp bài" not in " ".join(seen))
    for _ in range(4):
        page.get_by_role("button", name="Cảnh sau").click(); page.wait_for_timeout(250)
        seen.add(page.locator("main h2").first.inner_text())
    check(f"PH15 {tag}: bản minh họa có 5 cảnh (con hỏi bài -> ba mẹ xác nhận)", len(seen) == 5, str(seen))
    page.get_by_role("button", name="Cảnh trước").click(); page.wait_for_timeout(250)
    check(f"P2 {tag}: 'Cảnh trước' quay lại cảnh ngay trước (cảnh 4)", page.get_by_label("Cảnh 4 trên 5").count() == 1)
    page.wait_for_timeout(600)
    _, me = api(ctx, "GET", "/api/auth/me")
    check(f"PH15 {tag}: không gọi ghi (POST/PATCH/PUT/DELETE) nào và không tạo phiên bé (vẫn là ba mẹ)", len(posts) == n0 and me.get("role") == "parent", str(posts[n0:]))
    page.go_back(); settle(page, 700)
    page.get_by_role("button", name="Tôi muốn khám phá sau").click(); page.wait_for_timeout(500)
    check(f"PH14 {tag}: 'Tôi muốn khám phá sau' đưa về Hôm nay thường (ô số, nút Giao việc)", page.get_by_role("button", name=re.compile("^Cần ba mẹ: ")).count() == 1)

    # ---------- PH11: giao việc -> màn thành công theo ngữ cảnh ----------
    go(page, "/phu-huynh/giao-viec")
    page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").click(); page.wait_for_timeout(500)
    check(f"PH11 {tag}: nhãn ngày 'Khi nào An thực hiện?'", page.get_by_text("Khi nào An thực hiện?").count() == 1 and page.get_by_role("group", name="Khi nào An thực hiện?").count() == 1)
    page.get_by_role("button", name="Giao việc", exact=True).click(); settle(page, 1500)
    t = body(page)
    check(f"PH11 {tag}: đã chọn 'Dùng chung' ở bước thiết bị -> 'Giao máy cho An' + 'Xem việc'",
          "Đã giao cho An" in t and page.get_by_role("link", name="Giao máy cho An").count() == 1 and page.get_by_role("link", name="Xem việc").count() == 1, t[:120].replace("\n", " "))
    if first: shot(page, "07-giao-xong-chung")
    big(page, f"thành công (giao việc) {tag}", ["Giao máy cho An", "Xem việc", "Về Hôm nay"], real=False)  # màn là trạng thái trong bộ nhớ: không quay lại được
    # chữ 200%: bấm THẬT "Giao máy cho An" (CTA chính của màn này), kiểm màn đích
    page.evaluate("() => { document.documentElement.style.fontSize = '200%'; }"); page.wait_for_timeout(250)
    page.get_by_role("link", name="Giao máy cho An").click(); settle(page, 900)
    check(f"Chữ 200% thành công (giao việc) {tag}: bấm thật 'Giao máy cho An' -> sang màn giao máy", "/phu-huynh/giao-may" in page.url, page.url)
    page.evaluate("() => { document.documentElement.style.fontSize = ''; }")
    check(f"PH11 {tag}: 'Giao máy cho An' mở đúng màn giao máy dùng chung", "cach=chung" in page.url and page.get_by_role("button", name="Giao máy cho An").count() == 1)
    ctx.close()


def contexts(b):
    """Ngữ cảnh thiết bị khác: chưa thiết lập (hỏi), máy riêng; quyền chưa bật -> giải thích và mở đúng phần quyền, không tự bật."""
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    login, cid = make_family(ctx, "Bi")
    page = ctx.new_page(); enter(page, login)
    link = page.get_by_role("link", name=re.compile("thử hỏi bài"))
    check("PH14: quyền hướng dẫn chưa bật -> giải thích ngắn và mở đúng phần quyền", link.count() == 1 and link.get_attribute("href").endswith("/phu-huynh/ho-so#quyen-rieng-tu") and "Cần bật" in body(page))
    link.click(); settle(page, 900)
    _, cons = api(ctx, "GET", f"/api/consent/{cid}")
    check("PH14: mở phần quyền không tự bật quyền nào", "granted" not in json.dumps(cons), json.dumps(cons)[:120])
    go(page, "/phu-huynh/giao-viec")
    page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").click()
    page.get_by_role("button", name="Giao việc", exact=True).click(); settle(page, 1500)
    t = body(page)
    check("PH11: chưa thiết lập thiết bị -> hỏi 'Bi sẽ dùng Lạc ở đâu?' với Dùng chung máy / Máy riêng / Để sau",
          page.get_by_text("Bi sẽ dùng Lạc ở đâu?").count() == 1 and page.get_by_role("button", name="Dùng chung máy").count() == 1 and page.get_by_role("button", name="Máy riêng").count() == 1
          and page.get_by_role("button", name="Để sau").count() == 1 and page.get_by_role("link", name="Giao máy cho Bi").count() == 0, t[:100].replace("\n", " "))
    page.get_by_role("button", name="Để sau").click(); page.wait_for_timeout(300)
    check("PH11: 'Để sau' ẩn câu hỏi, vẫn còn Xem việc", page.get_by_text("Bi sẽ dùng Lạc ở đâu?").count() == 0 and page.get_by_role("link", name="Xem việc").count() == 1)
    ctx.close()

    ctx0 = b.new_context(viewport={"width": 390, "height": 844})
    login, cid = make_family(ctx0, "Cúc", account=True)
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    page = ctx.new_page()
    with net_base():  # địa chỉ mạng (không phải localhost): mới có địa chỉ cho máy của bé
      enter(page, login, "/phu-huynh/giao-viec")
      page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").click()
      page.get_by_role("button", name="Giao việc", exact=True).click(); settle(page, 1800)
      check("PH11: máy riêng (bé đã có tài khoản) -> 'Xem cách Cúc đăng nhập', không có 'Giao máy cho'",
          page.get_by_role("link", name="Xem cách Cúc đăng nhập").count() == 1 and page.get_by_role("link", name="Giao máy cho Cúc").count() == 0)
      page.get_by_role("link", name="Xem cách Cúc đăng nhập").click(); settle(page, 1500)
      t = body(page)
      check("PH20: màn hướng dẫn máy riêng có địa chỉ đầy đủ + 3 bước thay cho '/vao' trần", page.get_by_label("Địa chỉ cho máy của bé").input_value().startswith("http") and page.locator("ol li").count() >= 3 and "Mở địa chỉ trên máy của Cúc" in t)
      check("P1 vòng 28: địa chỉ mạng (không localhost) -> không cảnh báo localhost, có nút sao chép", "chỉ mở được trên chính máy này" not in t and page.get_by_role("button", name="Sao chép địa chỉ").count() == 1)
    ctx.close(); ctx0.close()


def perm_state(ctx, cid):
    _, d = api(ctx, "GET", "/api/family")
    k = next(c for c in d["children"] if c["id"] == cid)
    return [bool(k["consents"].get(p, {}).get("granted")) for p in ("guidance", "photo", "learning_profile")]


def switches(page):
    return [page.get_by_role("switch").nth(i).get_attribute("aria-checked") == "true" for i in range(3)]


def perms_regress(b):
    """P0/P1 vòng 26: đổi ý ở bước quyền phải thu hồi THẬT trên máy chủ; lỗi một phần, mất mạng sau POST, storage bị chặn."""
    for (W, H) in [(360, 780), (390, 844)]:
        tag = f"@{W}x{H}"
        # (a) 'Để tất cả tắt' sau khi đã có quyền: máy chủ phải tắt cả ba, tải lại vẫn tắt
        ctx = b.new_context(viewport={"width": W, "height": H})
        login, cid = make_family(ctx, "An", consents=("guidance", "photo", "learning_profile"))
        page = ctx.new_page(); enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
        check(f"P0 {tag}: chưa có cờ 'đã trả lời' -> về bước quyền, hiện đúng trạng thái máy chủ (ba quyền bật)", page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ An điều gì?").count() == 1 and switches(page) == [True, True, True])
        page.get_by_role("button", name="Để tất cả tắt").click(); settle(page, 1800)
        check(f"P0 {tag}: 'Để tất cả tắt' -> máy chủ thu hồi cả ba quyền", perm_state(ctx, cid) == [False, False, False], str(perm_state(ctx, cid)))
        check(f"P0 {tag}: sang bước thiết bị sau khi thu hồi xong", page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").count() == 1)
        page.reload(); settle(page, 1500)
        check(f"P0 {tag}: quay lại quyền -> tắt hết -> tải lại: vẫn ở bước thiết bị và máy chủ vẫn tắt cả ba", perm_state(ctx, cid) == [False, False, False] and page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").count() == 1)
        _, cons = api(ctx, "GET", f"/api/consent/{cid}")
        check(f"P0 {tag}: sổ đồng ý ghi 'revoked' cho cả ba mục đích", json.dumps(cons).count("revoked") >= 3, json.dumps(cons)[:200])
        page.get_by_role("button", name="Quay lại bước quyền").click(); page.wait_for_timeout(300)
        check(f"P0 {tag}: Quay lại bước quyền cho thấy cả ba đang tắt", switches(page) == [False, False, False])
        ctx.close()

        # (b) tắt một công tắc rồi lưu
        ctx = b.new_context(viewport={"width": W, "height": H})
        login, cid = make_family(ctx, "An", consents=("guidance", "photo", "learning_profile"))
        page = ctx.new_page(); enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
        page.get_by_role("switch").nth(1).click(); page.get_by_role("button", name="Lưu lựa chọn").click(); settle(page, 1800)
        check(f"P0 {tag}: tắt riêng 'ảnh' rồi Lưu -> máy chủ chỉ thu hồi ảnh", perm_state(ctx, cid) == [True, False, True], str(perm_state(ctx, cid)))
        ctx.close()

        # (c) lưu một phần lỗi -> tải lại không nhảy sang bước thiết bị; trạng thái máy chủ được hiện để xác nhận
        ctx = b.new_context(viewport={"width": W, "height": H})
        login, cid = make_family(ctx, "An")
        page = ctx.new_page(); enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
        page.get_by_role("switch").nth(0).click(); page.get_by_role("switch").nth(2).click()
        page.route("**/api/consent/**", lambda r: r.abort() if "learning_profile" in (r.request.post_data or "") else r.continue_())
        page.get_by_role("button", name="Lưu lựa chọn").click(); page.wait_for_timeout(2500)
        page.unroute("**/api/consent/**")
        check(f"P1 {tag}: lưu một phần lỗi: máy chủ có 'hướng dẫn', chưa có 'tiến bộ'", perm_state(ctx, cid) == [True, False, False], str(perm_state(ctx, cid)))
        page.reload(); settle(page, 1500)
        check(f"P1 {tag}: tải lại sau lưu một phần KHÔNG sang bước thiết bị; về bước quyền với trạng thái máy chủ", page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ An điều gì?").count() == 1 and switches(page) == [True, False, False])
        # (c2) lỗi lưu rồi truy vấn lại gia đình cũng lỗi -> không khẳng định 'Chưa lưu quyền nào'
        page.get_by_role("switch").nth(2).click()
        def fail_all(r):
            if r.request.method == "PATCH" or (r.request.method == "GET" and r.request.url.rstrip("/").endswith("/api/family")): r.abort()
            else: r.continue_()
        page.route("**/api/**", fail_all)
        page.get_by_role("button", name="Lưu lựa chọn").click(); page.wait_for_timeout(6500)
        msg = " ".join(page.get_by_role("alert").all_inner_texts())
        page.unroute("**/api/**")
        check(f"P1 {tag}: lưu lỗi và không hỏi lại được máy chủ -> nói chưa xác định, không khẳng định 'Chưa lưu quyền nào'", "Chưa xác định được" in msg and "Chưa lưu quyền nào" not in msg, msg[:200])
        page.get_by_role("button", name="Lưu lựa chọn").click(); settle(page, 1800)
        check(f"P1 {tag}: thử lại thành công -> máy chủ đủ ba lựa chọn, sang bước thiết bị", perm_state(ctx, cid) == [True, False, True] and page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").count() == 1, str(perm_state(ctx, cid)))
        ctx.close()

    # (d) localStorage bị chặn: không lỗi, không tạo dữ liệu sai; tải lại về bước quyền với trạng thái máy chủ
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    ctx.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });")
    login, cid = make_family(ctx, "An")
    page = ctx.new_page(); enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
    page.get_by_role("switch").nth(0).click(); page.get_by_role("button", name="Lưu lựa chọn").click(); settle(page, 1800)
    check("P1: storage bị chặn: lưu vẫn ghi đúng lên máy chủ và sang bước thiết bị", perm_state(ctx, cid) == [True, False, False] and page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").count() == 1)
    page.reload(); settle(page, 1500)
    check("P1: storage bị chặn + tải lại: về bước quyền hiện đúng trạng thái máy chủ, không tạo hồ sơ/quyền sai", page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ An điều gì?").count() == 1 and switches(page) == [True, False, False] and perm_state(ctx, cid) == [True, False, False])
    ctx.close()

    # (e) mất mạng sau POST tạo hồ sơ (chặn GET sau đó): thử lại không tạo bản trùng
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    login = "moi" + secrets.token_hex(4)
    assert api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà thử"})[0] == 201
    page = ctx.new_page(); enter(page, login, "/phu-huynh/bat-dau")
    page.get_by_label("Biệt danh của bé").fill("Mít"); page.get_by_label("Tuổi của bé").select_option("9")
    # (vòng 31: GET đối chiếu trước khi tạo phải chạy được; chỉ GET SAU khi POST đã tới máy chủ mới bị chặn)
    seen_post = []
    page.on("request", lambda r: seen_post.append(1) if r.method == "POST" and r.url.rstrip("/").endswith("/api/family/children") else None)
    page.route("**/api/family", lambda r: r.abort() if r.request.method == "GET" and seen_post else r.continue_())
    page.get_by_role("button", name="Tạo hồ sơ").click(); page.wait_for_timeout(3500)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1: mất mạng sau POST: báo lỗi, vẫn ở bước hồ sơ; máy chủ đã có đúng 1 hồ sơ", page.get_by_label("Biệt danh của bé").count() == 1 and len(fam["children"]) == 1 and page.get_by_role("alert").count() >= 1, str(len(fam["children"])))
    page.unroute("**/api/family")
    page.get_by_role("button", name="Tạo hồ sơ").click(); settle(page, 2000)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1: thử lại sau khi có mạng: sang bước quyền và KHÔNG tạo hồ sơ trùng (vẫn 1)", page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ Mít điều gì?").count() == 1 and len(fam["children"]) == 1, str(len(fam["children"])))
    ctx.close()

    # (e2) vòng 27 P1b: máy chủ ĐÃ INSERT nhưng phản hồi của chính POST bị rơi; thử lại (cùng khóa) vẫn đúng một hồ sơ
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    login = "moi" + secrets.token_hex(4)
    assert api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà thử"})[0] == 201
    page = ctx.new_page(); enter(page, login, "/phu-huynh/bat-dau")
    page.get_by_label("Biệt danh của bé").fill("Mít"); page.get_by_label("Tuổi của bé").select_option("9")
    posted = []
    def drop_post_response(r):
        if r.request.method == "POST":
            posted.append(r.request.headers.get("idempotency-key", ""))
            r.fetch(); r.abort()  # gửi thật tới máy chủ rồi làm rơi phản hồi
        else: r.continue_()
    page.route("**/api/family/children", drop_post_response)
    page.get_by_role("button", name="Tạo hồ sơ").click(); page.wait_for_timeout(3500)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1b vòng 27: rơi phản hồi của chính POST: máy chủ đã có 1 hồ sơ, giao diện báo lỗi và ở lại bước hồ sơ", len(fam["children"]) == 1 and page.get_by_label("Biệt danh của bé").count() == 1 and page.get_by_role("alert").count() >= 1, str(len(fam["children"])))
    page.get_by_role("button", name="Tạo hồ sơ").click(); page.wait_for_timeout(3500)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1b vòng 27: thử lại (phản hồi lại bị rơi) vẫn đúng 1 hồ sơ; hai lần gửi cùng một khóa", len(fam["children"]) == 1 and len(posted) == 2 and posted[0] == posted[1] and len(posted[0]) >= 8, f"{len(fam['children'])} {posted}")
    page.unroute("**/api/family/children")
    page.get_by_role("button", name="Tạo hồ sơ").click(); settle(page, 2000)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1b vòng 27: có mạng lại: sang bước quyền, không hồ sơ trùng, quyền vẫn tắt", page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ Mít điều gì?").count() == 1 and len(fam["children"]) == 1 and perm_state(ctx, fam["children"][0]["id"]) == [False, False, False], str(len(fam["children"])))
    ctx.close()

    # (f) vòng 27 P0: PATCH thành công một phần -> mọi lần đọc lại gia đình lỗi -> 'Để tất cả tắt' vẫn phải tắt THẬT cả ba trên máy chủ
    for (W, H) in [(360, 780), (390, 844)]:
        tag = f"@{W}x{H}"
        ctx = b.new_context(viewport={"width": W, "height": H})
        login, cid = make_family(ctx, "An")
        page = ctx.new_page(); enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
        page.get_by_role("switch").nth(0).click(); page.get_by_role("switch").nth(2).click()
        def flaky(r):
            rq = r.request
            if rq.method == "PATCH" and "learning_profile" in (rq.post_data or ""): r.abort()
            elif rq.method == "GET" and rq.url.rstrip("/").endswith("/api/family"): r.abort()
            else: r.continue_()
        page.route("**/api/**", flaky)
        page.get_by_role("button", name="Lưu lựa chọn").click(); page.wait_for_timeout(3500)
        check(f"P0 vòng 27 {tag}: PATCH một phần thành công, đọc lại lỗi: máy chủ có 'hướng dẫn' bật", perm_state(ctx, cid) == [True, False, False], str(perm_state(ctx, cid)))
        page.unroute("**/api/**")
        def only_get_fails(r):
            if r.request.method == "GET" and r.request.url.rstrip("/").endswith("/api/family"): r.abort()
            else: r.continue_()
        page.route("**/api/**", only_get_fails)
        for i in range(3):
            if switches(page)[i]: page.get_by_role("switch").nth(i).click()
        page.get_by_role("button", name="Để tất cả tắt").click(); page.wait_for_timeout(3500)
        check(f"P0 vòng 27 {tag}: 'Để tất cả tắt' khi không đọc lại được máy chủ -> cả ba quyền tắt THẬT trên máy chủ", perm_state(ctx, cid) == [False, False, False], str(perm_state(ctx, cid)))
        check(f"P0 vòng 27 {tag}: chỉ sang bước thiết bị sau khi máy chủ xác nhận (PATCH 2xx)", page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").count() == 1)
        page.unroute("**/api/**")
        ctx.close()

        # (g) vòng 27 P1a: lưu xong -> quay lại sửa -> lưu lỗi một phần -> tải lại vẫn ở bước quyền
        ctx = b.new_context(viewport={"width": W, "height": H})
        login, cid = make_family(ctx, "An")
        page = ctx.new_page(); enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
        page.get_by_role("switch").nth(0).click(); page.get_by_role("button", name="Lưu lựa chọn").click(); settle(page, 1800)
        check(f"P1a vòng 27 {tag}: lưu xong sang bước thiết bị", page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").count() == 1)
        page.get_by_role("button", name="Quay lại bước quyền").click(); page.wait_for_timeout(300)
        page.get_by_role("switch").nth(2).click()
        page.route("**/api/consent/**", lambda r: r.abort() if "learning_profile" in (r.request.post_data or "") else r.continue_())
        page.get_by_role("button", name="Lưu lựa chọn").click(); page.wait_for_timeout(2500)
        page.unroute("**/api/consent/**")
        page.reload(); settle(page, 1500)
        check(f"P1a vòng 27 {tag}: sửa quyền dở dang rồi tải lại vẫn ở bước quyền (không nhảy sang thiết bị)", page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ An điều gì?").count() == 1)
        ctx.close()



def perms_overlap(b):
    """Vòng 32 P1.1 (thay thiết kế xếp hàng của vòng 28 bằng KHÓA): khi GET/PATCH chậm, công tắc và cả hai nút bị khóa;
    nút đang lưu đổi nhãn 'Đang lưu…'; bấm lặp (kể cả ép bằng JS và phím) không sinh yêu cầu thứ hai; máy chủ = lựa chọn của lần bấm được nhận;
    đổi ý thì bấm lại SAU khi lưu xong; tải lại vẫn đúng trạng thái máy chủ."""
    for (W, H) in [(360, 780), (390, 844)]:
        tag = f"@{W}x{H}"
        for name, initial, first, second, first_final, second_final, exp_patch in [
            ("bật Hướng dẫn rồi Lưu, bấm lặp rồi 'Để tất cả tắt'", (), "save", "off", [True, False, False], [False, False, False], 1),
            ("đang bật cả ba: 'Để tất cả tắt', bấm lặp rồi 'Lưu lựa chọn'", ("guidance", "photo", "learning_profile"), "off", "save", [False, False, False], [False, False, False], 3),
        ]:
            ctx = b.new_context(viewport={"width": W, "height": H})
            login, cid = make_family(ctx, "An", consents=initial)
            page = ctx.new_page(); enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
            if not initial: page.get_by_role("switch").nth(0).click()
            held = []; order = []
            def hold(r):
                req = r.request
                if req.method == "GET" and req.url.rstrip("/").endswith("/api/family"): order.append("GET"); held.append(r)
                elif req.method == "PATCH" and "/api/consent/" in req.url: order.append("PATCH"); held.append(r)
                else: r.continue_()
            page.route("**/api/**", hold)
            btn = {"save": lambda: page.get_by_role("button", name=re.compile("^(Lưu lựa chọn|Đang lưu…)$")),
                   "off": lambda: page.get_by_role("button", name=re.compile("^(Để tất cả tắt|Đang lưu…)$"))}
            btn[first]().click()
            for _ in range(40):  # chờ lần GET đầu bị giữ lại
                if held: break
                page.wait_for_timeout(50)
            states = {k: [x.is_disabled() for x in (page.get_by_role("button", name=re.compile("^(Lưu lựa chọn|Để tất cả tắt|Đang lưu…)$")).all())] for k in ("a",)}["a"]
            sw_dis = [page.get_by_role("switch").nth(i).is_disabled() for i in range(3)]
            check(f"P1.1 vòng 32 {tag} [{name}]: đang lưu -> cả hai nút và ba công tắc bị khóa", all(states) and len(states) == 2 and all(sw_dis), f"{states} {sw_dis}")
            check(f"P1.1 vòng 32 {tag} [{name}]: nút vừa bấm đổi nhãn 'Đang lưu…', nút kia giữ nhãn", page.get_by_role("button", name="Đang lưu…").count() == 1)
            # bấm lặp: ép click bằng JS lên cả hai nút (nút disabled không nhận) và nhấn Enter/Space
            page.evaluate("() => document.querySelectorAll('main button.btn, .stack button.btn').forEach((b) => { b.click(); b.click(); })")
            for _ in range(3): page.keyboard.press("Enter")
            page.wait_for_timeout(500)
            check(f"P1.1 vòng 32 {tag} [{name}]: bấm lặp không sinh yêu cầu thứ hai (chỉ 1 GET đang chờ)", order == ["GET"], f"{order}")
            for _ in range(200):  # nhả từng yêu cầu theo thứ tự đến, như mạng chậm
                if held: held.pop(0).continue_()
                else:
                    page.wait_for_timeout(60)
                    if not held and page.get_by_role("heading", name=re.compile("sẽ dùng Lạc ở đâu")).count(): break
            page.unroute("**/api/**"); settle(page, 1200)
            first_patch = order.index("PATCH") if "PATCH" in order else len(order)
            check(f"P1.1 vòng 32 {tag} [{name}]: bấm lặp không thêm lần lưu: đúng 1 lần đọc trước khi ghi, số PATCH = số quyền đổi ({exp_patch}), không ghi hai lượt", order[:1] == ["GET"] and order[:first_patch].count("GET") == 1 and order.count("PATCH") == exp_patch, f"{order}")
            check(f"P1.1 vòng 32 {tag} [{name}]: máy chủ khớp lựa chọn của lần bấm đầu", perm_state(ctx, cid) == first_final, f"{perm_state(ctx, cid)} {order}")
            check(f"P1.1 vòng 32 {tag} [{name}]: sang bước thiết bị sau khi lưu xong", page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").count() == 1)
            page.get_by_role("button", name="Quay lại bước quyền").click(); page.wait_for_timeout(300)
            check(f"P1.1 vòng 32 {tag} [{name}]: công tắc khớp máy chủ", switches(page) == first_final == perm_state(ctx, cid), f"{switches(page)}")
            # đổi ý SAU khi lưu xong: bấm nút còn lại
            btn[second]().click(); page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").wait_for(); settle(page, 600)
            check(f"P1.1 vòng 32 {tag} [{name}]: bấm lại sau khi lưu xong -> máy chủ đổi đúng", perm_state(ctx, cid) == second_final, f"{perm_state(ctx, cid)}")
            ctx.close()
    # 'Để tất cả tắt' khi GET/PATCH chậm rồi TẢI LẠI giữa chừng và sau khi xong: vẫn tắt hết, không tự bật
    ctx = b.new_context(viewport={"width": 360, "height": 780})
    login, cid = make_family(ctx, "An", consents=("guidance", "photo", "learning_profile"))
    page = ctx.new_page(); enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
    def slow_off(r):
        if r.request.method in ("GET", "PATCH") and "/api/" in r.request.url and not r.request.url.endswith("/api/me"): time.sleep(0.8)
        r.continue_()
    page.route("**/api/**", slow_off)
    page.get_by_role("button", name="Để tất cả tắt").click()
    page.evaluate("() => document.querySelectorAll('.stack button.btn').forEach((b) => { b.click(); b.click(); })")
    page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").wait_for(timeout=15000)
    page.unroute("**/api/**")
    check("P1.1 vòng 32: 'Để tất cả tắt' khi mạng chậm + bấm lặp -> máy chủ tắt hết", perm_state(ctx, cid) == [False, False, False], f"{perm_state(ctx, cid)}")
    page.reload(); settle(page, 1200)
    page.goto(BASE + f"/phu-huynh/bat-dau?con={cid}"); settle(page, 1200)
    if page.get_by_role("switch").count() == 0: page.get_by_role("button", name="Quay lại bước quyền").click(); page.wait_for_timeout(400)
    check("P1.1 vòng 32: tải lại vẫn tắt hết, không tự bật (máy chủ và công tắc)", perm_state(ctx, cid) == [False, False, False] and switches(page) == [False, False, False], f"{perm_state(ctx, cid)} {switches(page) if page.get_by_role('switch').count() == 3 else 'không ở bước quyền'}")
    ctx.close()


def retry_after_partial_revoke(b):
    """Vòng 30 P1.1: 'Để tất cả tắt' mà PATCH thứ hai lỗi -> giao diện hiện đúng lựa chọn muốn (toàn tắt), thử lại bằng 'Lưu lựa chọn'
    KHÔNG cấp lại quyền vừa thu hồi; máy chủ cuối cùng tắt cả ba; bé khác nguyên."""
    for (W, H) in [(360, 780), (390, 844)]:
        tag = f"@{W}x{H}"
        ctx = b.new_context(viewport={"width": W, "height": H})
        login, cid = make_family(ctx, "An", consents=("guidance", "photo", "learning_profile"))
        _, d = api(ctx, "POST", "/api/family/children", {"nickname": "Bi", "age": 10}); other = d["child"]["id"]
        for pp in ("guidance", "photo", "learning_profile"):
            assert api(ctx, "PATCH", f"/api/consent/{other}", {"purpose": pp, "status": "granted", "policy_version": "p0.1"})[0] == 200
        page = ctx.new_page(); enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
        n = {"patch": 0}
        def flaky(r):
            if r.request.method == "PATCH" and "/api/consent/" in r.request.url:
                n["patch"] += 1
                if n["patch"] >= 2: return r.abort()
            r.continue_()
        page.route("**/api/consent/**", flaky)
        page.get_by_role("button", name="Để tất cả tắt").click(); page.wait_for_timeout(2500)
        mid = perm_state(ctx, cid)
        check(f"P1.1 vòng 30 {tag}: PATCH thứ hai lỗi -> máy chủ chỉ thu hồi được một phần", mid.count(False) == 1, str(mid))
        check(f"P1.1 vòng 30 {tag}: công tắc hiển thị = lựa chọn muốn (toàn tắt), không còn lựa chọn cũ", switches(page) == [False, False, False], str(switches(page)))
        page.unroute("**/api/consent/**")
        page.get_by_role("button", name="Lưu lựa chọn").click(); settle(page, 1800)
        check(f"P1.1 vòng 30 {tag}: thử lại bằng 'Lưu lựa chọn' -> máy chủ tắt cả ba, không cấp lại", perm_state(ctx, cid) == [False, False, False], str(perm_state(ctx, cid)))
        check(f"P1.1 vòng 30 {tag}: bé khác nguyên ba quyền bật", perm_state(ctx, other) == [True, True, True], str(perm_state(ctx, other)))
        ctx.close()


def lost_key_reconcile(b):
    """Vòng 30 P1.2: storage bị chặn + POST tạo hồ sơ mất phản hồi + tải lại + nhập lại -> HỎI 'Dùng hồ sơ đã có?', không tạo hồ sơ thứ hai."""
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    login = "moi" + secrets.token_hex(4)
    assert api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà thử"})[0] == 201
    # Mô phỏng MẤT khóa chống trùng (storage bị chặn/mất): đọc/ghi khóa `lac-ck-*` ném lỗi, phần còn lại của storage dùng bình thường để vẫn đăng nhập được.
    ctx.add_init_script("""(() => { const g = Storage.prototype.getItem, s = Storage.prototype.setItem;
      Storage.prototype.getItem = function (k) { if (String(k).startsWith('lac-ck-')) throw new DOMException('blocked', 'SecurityError'); return g.call(this, k); };
      Storage.prototype.setItem = function (k, v) { if (String(k).startsWith('lac-ck-')) throw new DOMException('blocked', 'SecurityError'); return s.call(this, k, v); }; })();""")
    page = ctx.new_page(); enter(page, login, "/phu-huynh/bat-dau")
    page.get_by_label("Biệt danh của bé").fill("Mít"); page.get_by_label("Tuổi của bé").select_option("9")
    def drop(r):
        if r.request.method == "POST": r.fetch(); r.abort()
        else: r.continue_()
    page.route("**/api/family/children", drop)
    page.get_by_role("button", name="Tạo hồ sơ").click(); page.wait_for_timeout(2500)
    page.unroute("**/api/family/children")
    _, fam = api(ctx, "GET", "/api/family")
    check("P1.2 vòng 30: mất khóa chống trùng, POST tới máy chủ nhưng phản hồi mất: đã có 1 hồ sơ", len(fam["children"]) == 1, str(len(fam["children"])))
    page.goto(BASE + "/phu-huynh/bat-dau?them=1"); settle(page, 1500)
    page.get_by_label("Biệt danh của bé").fill("Mít"); page.get_by_label("Tuổi của bé").select_option("9")
    page.get_by_role("button", name="Tạo hồ sơ").click(); settle(page, 1800)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1.2 vòng 30: nhập lại -> hỏi 'Dùng hồ sơ Mít đã có?', CHƯA tạo hồ sơ thứ hai", page.get_by_role("button", name="Dùng hồ sơ Mít đã có").count() == 1 and len(fam["children"]) == 1, str(len(fam["children"])))
    page.get_by_role("button", name="Dùng hồ sơ Mít đã có").click(); settle(page, 1500)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1.2 vòng 30: chọn dùng hồ sơ đã có -> sang bước quyền của đúng hồ sơ đó, vẫn một hồ sơ", page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ Mít điều gì?").count() == 1 and len(fam["children"]) == 1)
    # người dùng muốn tạo bé khác trùng tên: vẫn được (hỏi, không chặn)
    page.goto(BASE + "/phu-huynh/bat-dau?them=1"); settle(page, 1500)
    page.get_by_label("Biệt danh của bé").fill("Mít"); page.get_by_label("Tuổi của bé").select_option("9")
    page.get_by_role("button", name="Tạo hồ sơ").click(); settle(page, 1500)
    page.get_by_role("button", name="Không, tạo hồ sơ mới").click(); settle(page, 1800)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1.2 vòng 30: 'Không, tạo hồ sơ mới' -> tạo được bé thứ hai trùng tên", len(fam["children"]) == 2, str(len(fam["children"])))
    ctx.close()


def round31(b):
    """Vòng 31: P1.2 (không tạo khi không đối chiếu được; dùng lại không reload; ẩn nút tạo cũ), P1.3 (PATCH ok nhưng mất phản hồi; khóa điều hướng), P2 (sửa biệt danh)."""
    # P1.2a: mất khóa chống trùng + GET đối chiếu lỗi -> KHÔNG tạo hồ sơ, báo thử lại; hết lỗi thì tạo đúng một
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    login = "moi" + secrets.token_hex(4)
    assert api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà thử"})[0] == 201
    ctx.add_init_script("""(() => { const g = Storage.prototype.getItem, s = Storage.prototype.setItem;
      Storage.prototype.getItem = function (k) { if (String(k).startsWith('lac-ck-')) throw new DOMException('blocked', 'SecurityError'); return g.call(this, k); };
      Storage.prototype.setItem = function (k, v) { if (String(k).startsWith('lac-ck-')) throw new DOMException('blocked', 'SecurityError'); return s.call(this, k, v); }; })();""")
    page = ctx.new_page(); enter(page, login, "/phu-huynh/bat-dau")
    page.get_by_label("Biệt danh của bé").fill("Mít"); page.get_by_label("Tuổi của bé").select_option("9")
    posts = []
    def gate(r):
        rq = r.request
        if rq.method == "POST" and rq.url.rstrip("/").endswith("/api/family/children"): posts.append(1)
        if rq.method == "GET" and rq.url.rstrip("/").endswith("/api/family"): r.abort()
        else: r.continue_()
    page.route("**/api/**", gate)
    page.get_by_role("button", name="Tạo hồ sơ").click(); page.wait_for_timeout(2000)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1.2a vòng 31: mất khóa + GET đối chiếu lỗi -> KHÔNG gửi POST tạo, 0 hồ sơ, báo 'Chưa kiểm tra được hồ sơ đã có. Thử lại.'",
          not posts and len(fam["children"]) == 0 and page.get_by_text("Chưa kiểm tra được hồ sơ đã có. Thử lại.").count() == 1, f"{len(posts)} {len(fam['children'])}")
    page.unroute("**/api/**")
    page.get_by_role("button", name="Tạo hồ sơ").click(); settle(page, 2000)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1.2a vòng 31: thử lại khi hết lỗi -> đúng một hồ sơ, sang bước quyền", len(fam["children"]) == 1 and page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ Mít điều gì?").count() == 1, str(len(fam["children"])))
    ctx.close()

    # P1.2b/c: hồ sơ giống hệt xuất hiện trên máy chủ mà store cục bộ chưa biết (không tải lại trang)
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    login = "moi" + secrets.token_hex(4)
    assert api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà thử"})[0] == 201
    page = ctx.new_page(); enter(page, login, "/phu-huynh/bat-dau")
    check("P1.2b vòng 31: (chuẩn bị) trang đang ở form hồ sơ", page.get_by_label("Biệt danh của bé").count() == 1)
    assert api(ctx, "POST", "/api/family/children", {"nickname": "Mít", "age": 9})[0] == 201  # máy chủ có hồ sơ, store trang chưa biết
    page.get_by_label("Biệt danh của bé").fill("Mít"); page.get_by_label("Tuổi của bé").select_option("9")
    page.get_by_role("button", name="Tạo hồ sơ").click(); settle(page, 1500)
    check("P1.2c vòng 31: hiện câu hỏi dùng lại thì ẨN nút 'Tạo hồ sơ' cũ; còn 'Dùng hồ sơ Mít đã có' và 'Không, tạo hồ sơ mới'",
          page.get_by_role("button", name="Dùng hồ sơ Mít đã có").count() == 1 and page.get_by_role("button", name="Không, tạo hồ sơ mới").count() == 1 and page.get_by_role("button", name="Tạo hồ sơ", exact=True).count() == 0)
    page.get_by_label("Biệt danh của bé").fill("Mít2")
    check("P1.2c vòng 31: đổi biệt danh -> gợi ý cũ biến mất, nút 'Tạo hồ sơ' trở lại", page.get_by_role("button", name="Dùng hồ sơ Mít đã có").count() == 0 and page.get_by_role("button", name="Tạo hồ sơ", exact=True).count() == 1)
    page.get_by_label("Biệt danh của bé").fill("Mít"); page.get_by_role("button", name="Tạo hồ sơ").click(); settle(page, 1500)
    page.get_by_role("button", name="Dùng hồ sơ Mít đã có").click(); settle(page, 1500)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1.2b vòng 31: dùng lại KHÔNG tải lại trang -> bước quyền đầy đủ (tiêu đề, 3 công tắc, nút Lưu), vẫn một hồ sơ",
          page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ Mít điều gì?").count() == 1 and page.get_by_role("switch").count() == 3 and page.get_by_role("button", name="Lưu lựa chọn").count() == 1 and len(fam["children"]) == 1)
    # P2: sửa biệt danh tại chỗ (chỉ biệt danh)
    page.get_by_role("button", name="Quay lại hồ sơ của bé").click(); page.wait_for_timeout(400)
    page.get_by_role("button", name="Sửa biệt danh").click(); page.get_by_label("Biệt danh mới").fill("Bông")
    page.get_by_role("button", name="Lưu biệt danh").click(); settle(page, 1500)
    _, fam = api(ctx, "GET", "/api/family")
    check("P2 vòng 31: sửa biệt danh tại chỗ -> máy chủ và tiêu đề đều 'Bông', tuổi giữ nguyên", fam["children"][0]["nickname"] == "Bông" and fam["children"][0]["age"] == 9 and page.get_by_role("heading", name="Hồ sơ của Bông").count() == 1)
    ctx.close()

    # P1.3: PATCH tới máy chủ nhưng phản hồi mất -> đọc lại thấy khớp -> thành công, không lỗi giả, không gửi lại
    for (W, H) in [(360, 780), (390, 844)]:
        tag = f"@{W}x{H}"
        ctx = b.new_context(viewport={"width": W, "height": H})
        login, cid = make_family(ctx, "An")
        page = ctx.new_page(); enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
        page.get_by_role("switch").nth(0).click()
        patches = []
        def lose(r):
            if r.request.method == "PATCH" and "/api/consent/" in r.request.url: patches.append(1); r.fetch(); r.abort()
            else: r.continue_()
        page.route("**/api/**", lose)
        page.get_by_role("button", name="Lưu lựa chọn").click(); settle(page, 3000)
        page.unroute("**/api/**")
        body_txt = page.inner_text("body")
        check(f"P1.3 vòng 31 {tag}: PATCH thành công nhưng mất phản hồi -> sang bước thiết bị, không báo lỗi giả, không 'Chưa lưu'", page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").count() == 1 and "Chưa lưu" not in body_txt and page.locator("p.error").count() == 0)
        check(f"P1.3 vòng 31 {tag}: không cấp lại quyền (đúng 1 PATCH), máy chủ khớp", len(patches) == 1 and perm_state(ctx, cid) == [True, False, False], f"{len(patches)} {perm_state(ctx, cid)}")
        ctx.close()
    # P1.3: khóa Quay lại/Thoát khi đang ghi quyền
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    login, cid = make_family(ctx, "An")
    page = ctx.new_page(); enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
    page.get_by_role("switch").nth(0).click()
    def slow(r):
        if r.request.method == "PATCH" and "/api/consent/" in r.request.url: time.sleep(1.5)
        r.continue_()
    page.route("**/api/**", slow)
    page.get_by_role("button", name="Lưu lựa chọn").click(); page.wait_for_timeout(500)
    back_off = page.get_by_role("button", name="Quay lại hồ sơ của bé").is_disabled()
    exit_off = page.get_by_role("button", name="Thoát thiết lập").count() == 1 and page.get_by_role("button", name="Thoát thiết lập").is_disabled()
    check("P1.3 vòng 31: đang ghi quyền -> nút Quay lại và Thoát bị khóa", back_off and exit_off, f"{back_off} {exit_off}")
    page.wait_for_timeout(3500); page.unroute("**/api/**")
    check("P1.3 vòng 31: ghi xong -> sang bước thiết bị, nút Thoát lại là liên kết", page.get_by_role("heading", name="An sẽ dùng Lạc ở đâu?").count() == 1 and page.get_by_role("link", name="Thoát thiết lập").count() == 1)
    ctx.close()


def create_reload(b):
    """Vòng 28 P1a: máy chủ ĐÃ tạo hồ sơ nhưng phản hồi POST mất -> tải lại ?them=1 -> nhập lại cùng thông tin -> đúng một hồ sơ (khóa lưu qua tải lại)."""
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    login = "moi" + secrets.token_hex(4)
    assert api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà thử"})[0] == 201
    page = ctx.new_page(); enter(page, login, "/phu-huynh/bat-dau")
    page.get_by_label("Biệt danh của bé").fill("Mít"); page.get_by_label("Tuổi của bé").select_option("9")
    posted = []
    def drop(r):
        if r.request.method == "POST":
            posted.append(r.request.headers.get("idempotency-key", "")); r.fetch(); r.abort()
        else: r.continue_()
    page.route("**/api/family/children", drop)
    page.get_by_role("button", name="Tạo hồ sơ").click(); page.wait_for_timeout(3000)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1a vòng 28: POST đã tới máy chủ, phản hồi mất: đã có 1 hồ sơ, giao diện báo lỗi", len(fam["children"]) == 1 and page.get_by_role("alert").count() >= 1, str(len(fam["children"])))
    page.unroute("**/api/family/children")
    page.goto(BASE + "/phu-huynh/bat-dau?them=1"); settle(page, 1500)  # tải lại (bộ nhớ trang mất)
    check("P1a vòng 28: tải lại ?them=1 thấy form hồ sơ mới", page.get_by_label("Biệt danh của bé").count() == 1)
    page.on("request", lambda r: posted.append(r.headers.get("idempotency-key", "")) if r.method == "POST" and r.url.endswith("/api/family/children") else None)
    page.get_by_label("Biệt danh của bé").fill("Mít"); page.get_by_label("Tuổi của bé").select_option("9")
    page.get_by_role("button", name="Tạo hồ sơ").click(); settle(page, 2000)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1a vòng 28: nhập lại cùng thông tin sau tải lại -> vẫn đúng MỘT hồ sơ, cùng khóa gửi lại", len(fam["children"]) == 1 and len(posted) == 2 and posted[0] == posted[1] and len(posted[0]) >= 8, f"{len(fam['children'])} {posted}")
    check("P1a vòng 28: sau đó sang bước quyền của hồ sơ đó", page.get_by_role("heading", name="Ba mẹ muốn Lạc hỗ trợ Mít điều gì?").count() == 1)
    ctx.close()

    # đổi biệt danh/tuổi thì là hồ sơ khác: khóa mới, tạo thêm được
    ctx = b.new_context(viewport={"width": 390, "height": 844})
    login, cid = make_family(ctx, "An")
    page = ctx.new_page(); enter(page, login, "/phu-huynh/bat-dau?them=1")
    page.get_by_label("Biệt danh của bé").fill("Bi"); page.get_by_label("Tuổi của bé").select_option("10")
    page.get_by_role("button", name="Tạo hồ sơ").click(); settle(page, 2000)
    _, fam = api(ctx, "GET", "/api/family")
    check("P1a vòng 28: thông tin khác -> hồ sơ thứ hai được tạo bình thường (khóa không chặn nhầm)", len(fam["children"]) == 2, str(len(fam["children"])))
    ctx.close()


def device_regress(b):
    """P1/P2 vòng 26: 'đã chọn máy riêng' khác 'đã có tài khoản bé'; cảnh báo localhost; hướng dẫn đăng nhập chỉ khi tài khoản tồn tại."""
    for (W, H) in [(360, 780), (390, 844)]:
        tag = f"@{W}x{H}"
        ctx = b.new_context(viewport={"width": W, "height": H})
        login, cid = make_family(ctx, "Bi", consents=("guidance",))
        page = ctx.new_page(); enter(page, login, "/phu-huynh/giao-viec")
        page.evaluate(f"() => localStorage.setItem('lac-ob-may-{cid}', 'rieng')")
        page.reload(); settle(page, 1200)
        page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").click()
        page.get_by_role("button", name="Giao việc", exact=True).click(); settle(page, 1800)
        check(f"P1 {tag}: chọn máy riêng nhưng CHƯA có tài khoản -> 'Tạo tài khoản cho Bi', không 'Xem cách Bi đăng nhập'",
              page.get_by_role("link", name="Tạo tài khoản cho Bi").count() == 1 and page.get_by_role("link", name="Xem cách Bi đăng nhập").count() == 0)
        page.get_by_role("link", name="Tạo tài khoản cho Bi").click(); settle(page, 1500)
        check(f"P1 {tag}: màn máy riêng chưa tài khoản: có form tạo, KHÔNG có địa chỉ/ba bước đăng nhập", page.get_by_role("button", name="Tạo tài khoản cho Bi").count() == 1 and page.get_by_label("Địa chỉ cho máy của bé").count() == 0)
        page.get_by_role("button", name="Tạo tài khoản cho Bi").click(); settle(page, 1800)
        t = body(page)
        check(f"P1 {tag}: vòng 28: localhost -> sau khi tạo tài khoản KHÔNG hiện ô địa chỉ/ba bước đăng nhập vô dụng, chỉ cảnh báo + cách mở địa chỉ mạng", page.get_by_label("Địa chỉ cho máy của bé").count() == 0 and page.locator("ol li").count() == 0 and "Mở địa chỉ trên máy của Bi" not in t and page.get_by_role("note").count() >= 1)
        check(f"P1 {tag}: địa chỉ localhost -> cảnh báo 'địa chỉ mạng của máy này'", "localhost" in BASE and "địa chỉ mạng của máy này" in t)
        check(f"P1d vòng 27 {tag}: localhost -> KHÔNG có nút 'Sao chép địa chỉ' như thể dùng được; có cách mở bằng địa chỉ mạng cụ thể", page.get_by_role("button", name="Sao chép địa chỉ").count() == 0 and "cùng một mạng Wi-Fi" in t and "192.168" in t)
        ctx.close()

        # vòng 27 P1d: lỗi tải tài khoản KHÁC chưa có tài khoản -> không hướng dẫn tạo lại
        ctx = b.new_context(viewport={"width": W, "height": H})
        login, cid = make_family(ctx, "Na", consents=("guidance",), account=True)
        page = ctx.new_page(); enter(page, login, "/phu-huynh/giao-viec")
        page.evaluate(f"() => localStorage.setItem('lac-ob-may-{cid}', 'rieng')")
        page.route("**/api/family/children/*/account", lambda r: r.abort() if r.request.method == "GET" else r.continue_())
        page.reload(); settle(page, 1200)
        page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").click()
        page.get_by_role("button", name="Giao việc", exact=True).click(); settle(page, 2500)
        t = body(page)
        check(f"P1d vòng 27 {tag}: lỗi tải tài khoản (bé ĐÃ có tài khoản) -> báo lỗi và 'Thử tải lại', không hiện 'Tạo tài khoản cho Na'",
              "Chưa tải được thông tin tài khoản của Na" in t and page.get_by_role("button", name="Thử tải lại").count() == 1 and page.get_by_role("link", name="Tạo tài khoản cho Na").count() == 0)
        page.unroute("**/api/family/children/*/account")
        page.get_by_role("button", name="Thử tải lại").click(); settle(page, 1500)
        check(f"P1d vòng 27 {tag}: thử tải lại thành công -> 'Xem cách Na đăng nhập'", page.get_by_role("link", name="Xem cách Na đăng nhập").count() == 1)
        ctx.close()

        # bước thiết bị của thiết lập, bé đã có tài khoản: độ dài + chữ 200%
        ctx0 = b.new_context(viewport={"width": W, "height": H})
        login, cid = make_family(ctx0, "Cúc", consents=("guidance",), account=True)
        ctx = b.new_context(viewport={"width": W, "height": H})
        page = ctx.new_page()
        with net_base(): enter(page, login, f"/phu-huynh/bat-dau?con={cid}")
        page.get_by_role("button", name="Lưu lựa chọn").click(); settle(page, 1500)
        page.get_by_role("radio", name=re.compile("Có thiết bị riêng")).check(); settle(page, 1200)
        check(f"P1 {tag}: bé đã có tài khoản: hiện hướng dẫn đăng nhập, nút chính là 'Giao việc đầu tiên'", page.get_by_label("Địa chỉ cho máy của bé").count() == 1 and page.get_by_role("link", name="Giao việc đầu tiên").evaluate("e => e.classList.contains('primary')"))
        # Cảnh báo localhost chỉ có khi thử trên máy này (địa chỉ thật không có): trừ chiều cao của nó khỏi số đo.
        warn = page.locator("section[aria-label^='Cách'] .note[role=note]")
        wh = warn.first.bounding_box()["height"] + 8 if warn.count() else 0
        check(f"Bước thiết bị (máy riêng, đã tài khoản) {tag}: dài <= 1,5 màn hình (không tính cảnh báo localhost {wh:.0f}px)", ratio(page) - wh / H <= 1.5, f"{ratio(page):.2f} - {wh / H:.2f}")
        big(page, f"bước thiết bị (đã tài khoản) {tag}", ["Giao việc đầu tiên", "Vào Hôm nay"])
        ctx.close(); ctx0.close()

        # vòng 28 P1b: lựa chọn 'dùng chung' mới nhất không bị 'bé đã có tài khoản' ép thành 'máy riêng'
        ctx = b.new_context(viewport={"width": W, "height": H})
        login, cid = make_family(ctx, "Dung", consents=("guidance",), account=True)
        page = ctx.new_page(); enter(page, login, "/phu-huynh/giao-viec")
        page.evaluate(f"() => localStorage.setItem('lac-ob-may-{cid}', 'chung')")
        page.reload(); settle(page, 1200)
        page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").click()
        page.get_by_role("button", name="Giao việc", exact=True).click(); settle(page, 1800)
        check(f"P1b vòng 28 {tag}: bé có tài khoản nhưng ba mẹ vừa chọn DÙNG CHUNG -> 'Giao máy cho Dung', không 'Xem cách ... đăng nhập'",
              page.get_by_role("link", name="Giao máy cho Dung").count() == 1 and page.get_by_role("link", name="Xem cách Dung đăng nhập").count() == 0)
        ctx.close()


def detail_and_progress(b):
    ctx = b.new_context(viewport={"width": 390, "height": 844}); cc = b.new_context(viewport={"width": 390, "height": 844})
    login, cid = make_family(ctx, "An", consents=("guidance", "photo", "learning_profile"))
    st, sec = api(ctx, "POST", f"/api/family/children/{cid}/account", {"sessionMinutes": 60})
    assert api(cc, "POST", "/api/auth/child-login", {"login": sec["login"], "pin": sec["pin"]})[0] == 201
    due = date.today().isoformat()

    def mk(title, steps):
        s, t = api(ctx, "POST", "/api/tasks", {"child_id": cid, "title": title, "kind": "hoc", "due_date": due, "assign": True, **({"steps": steps} if steps else {})}, {"idempotency-key": secrets.token_hex(8)})
        assert s == 201, (s, t); return t

    def child(tid, *acts):
        for a in acts:
            _, t = api(cc, "GET", f"/api/tasks/{tid}")
            s, o = api(cc, "POST", f"/api/tasks/{tid}/actions", {"action": a, "expected_version": t["version"], "client_action_id": secrets.token_hex(8)}); assert s == 200, (a, s, o)

    tNew = mk("Ôn bài cộng", ["Làm bài một", "Làm bài hai", "Làm bài ba"])
    tHelp = mk("Ôn bài trừ", ["Đọc đề", "Tìm số bớt đi"])
    tWait = mk("Đọc sách 15 phút", None)
    child(tHelp["id"], "start", "request_help")
    child(tWait["id"], "start", "child_report_done")
    page = ctx.new_page()
    enter(page, login)

    # PH16 nhãn
    t = body(page)
    tiles = [page.get_by_role("button", name=re.compile("^" + x + ": ")).count() for x in ["Cần ba mẹ", "Chờ xác nhận", "Đã xác nhận"]]
    check("PH16: ba ô số mang nhãn 'Cần ba mẹ' / 'Chờ xác nhận' / 'Đã xác nhận'; 'Chưa xong' thay 'Còn lại'; không còn 'Con báo'/'Cần giúp'",
          tiles == [1, 1, 1] and page.get_by_role("button", name=re.compile("^Chưa xong: ")).count() == 1 and "Con báo" not in t and "Còn lại" not in t and "Cần giúp" not in t, str(tiles))
    check("PH16: việc chưa làm hiện '0/3 bước' thay vì ba vòng tròn trống", page.get_by_text("0/3 bước").count() == 1)
    check("PH16: 'Luyện tập 0' thu gọn thành 'Chưa có lượt luyện tập'", page.get_by_text("Chưa có lượt luyện tập").count() == 1 and "Luyện tập 0" not in t.replace("\n", " "))
    shot(page, "08-hom-nay")

    # chi tiết việc mới giao
    page.goto(BASE + f"/phu-huynh/viec/{tNew['id']}"); settle(page, 1200)
    t = body(page)
    check("PH16: chi tiết ghi 'Ba mẹ giao lúc HH:MM'", re.search(r"Ba mẹ giao lúc \d{1,2}:\d{2}", t) is not None)
    check("PH12: bước chưa xong là 'Bước tiếp theo', không có biểu tượng 'Cần giúp' khi không có sự kiện nguồn", "Bước tiếp theo" in t and page.get_by_label("Cần giúp", exact=True).count() == 0 and page.get_by_text("đang cần ba mẹ giúp").count() == 0)
    check("PH18: 'Hủy việc' không nằm cạnh nút thao tác chính; ở 'Quản lý việc' cuối trang",
          page.locator("section[aria-label='Thao tác'] >> text=Hủy việc").count() == 0 and page.locator("details summary", has_text="Quản lý việc").count() == 1)
    pos_cancel = page.locator("details", has_text="Quản lý việc").bounding_box()["y"]; pos_steps = page.locator("section[aria-label='Các bước']").bounding_box()["y"]
    check("PH18: 'Quản lý việc' nằm dưới các bước (cuối trang)", pos_cancel > pos_steps)
    page.locator("details summary", has_text="Quản lý việc").click(); page.get_by_role("button", name="Hủy việc").click(); page.wait_for_timeout(300)
    check("PH18: hủy việc vẫn hỏi xác nhận trước khi hủy", page.get_by_role("button", name="Xác nhận hủy").count() == 1)

    # PH17: Giúp con
    page.goto(BASE + f"/phu-huynh/viec/{tHelp['id']}"); settle(page, 1200)
    t = body(page)
    check("PH17: hộp 'An đang cần ba mẹ giúp' + 'Bước tiếp theo: <bước>' + gợi ý câu hỏi + 'Xem các bước'",
          page.get_by_role("heading", name="An đang cần ba mẹ giúp").count() == 1 and "Bước tiếp theo: Đọc đề" in t.replace("\n", " ")
          and page.locator("summary", has_text="Nên hỏi con").count() == 1 and page.locator("summary", has_text="Xem các bước").count() == 1)
    n_fb0 = len((api(ctx, "GET", f"/api/tasks/{tHelp['id']}")[1] or {}).get("feedback", []))
    page.locator("summary", has_text="Nên hỏi con").click(); page.wait_for_timeout(200)
    check("PH17: có ba câu gợi ý hỏi con", page.get_by_role("group", name="Gợi ý câu hỏi cho con").get_by_role("button").count() == 3)
    check("P2: hộp 'cần giúp' không còn hai dấu cách ('An đang cần ba mẹ giúp')", page.get_by_role("heading", name="An đang cần ba mẹ giúp").inner_text().strip() == "An đang cần ba mẹ giúp")
    page.get_by_role("button", name="Con đang vướng ở đâu?").click(); page.wait_for_timeout(300)
    n_fb1 = len((api(ctx, "GET", f"/api/tasks/{tHelp['id']}")[1] or {}).get("feedback", []))
    check("PH17: chọn câu mẫu chưa gửi; chỉ MỘT vùng gửi lời nhắn (một ô nhập, một nút 'Gửi lời nhắn'), ô nhập chứa câu đã chọn",
          n_fb1 == n_fb0 and page.get_by_label("Lời nhắn ngắn").count() == 1 and page.get_by_role("button", name="Gửi lời nhắn").count() == 1 and page.get_by_label("Lời nhắn ngắn").input_value() == "Con đang vướng ở đâu?")
    page.get_by_role("button", name="Gửi lời nhắn").click(); page.wait_for_timeout(1500)
    _, tk = api(ctx, "GET", f"/api/tasks/{tHelp['id']}")
    check("PH17: chỉ sau khi ba mẹ bấm gửi mới có lời nhắn; việc không tự đổi trạng thái hoàn thành", len(tk.get("feedback", [])) == n_fb0 + 1 and tk["status"] != "parent_confirmed" and tk["needs_help"] is True, tk["status"])
    check("PH17: phản hồi nêu đối tượng 'Đã gửi cho An' (không còn 'Đã gửi' đứng riêng)", "Đã gửi cho An" in body(page))
    shot(page, "09-giup-con")
    # vòng 28 P2b: đo chữ + chiều cao + focus + cuộn SAU khi gửi lời nhắn (ngân sách chi tiết việc: 60 từ, 1.266 px; docs/23)
    wc = count_words(page); hh = page.evaluate("() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)")
    print(f"MEASURE Giúp con sau khi gửi @390x844: {wc['ui_words']} từ giao diện (+{wc['user_content_words']} nội dung), cao {hh}px", flush=True)
    if os.environ.get("DEBUG_WORDS"): print("  TEXT:", wc["text"], flush=True)
    check("P2b vòng 28: Giúp con sau khi gửi lời nhắn: chữ <= 60 từ và cao <= 1.266 px (1,5 màn)", wc["ui_words"] <= 60 and hh <= 1266, f"{wc['ui_words']} từ, {hh}px")
    check("P2b vòng 28: sau khi gửi, ô nhập trống và có thông báo 'Đã gửi cho An' trong vùng trạng thái (đọc màn hình)", page.get_by_label("Lời nhắn ngắn").input_value() == "" and "Đã gửi cho An" in page.locator("[role=status]").first.inner_text())
    foc = page.evaluate("() => { const a = document.activeElement; return a ? (a.getAttribute('aria-label') || a.tagName) : 'none'; }")
    check("P2b vòng 28: focus còn trong vùng gửi (ô nhắn) sau khi gửi, không rơi về <body>", foc == "Lời nhắn ngắn", foc)
    page.evaluate("() => window.scrollTo(0, document.documentElement.scrollHeight)"); page.wait_for_timeout(300)
    last = page.evaluate("""() => {
      const nav = document.querySelector('.parent-nav'); const nb = nav ? nav.getBoundingClientRect().top : innerHeight;
      const els = [...document.querySelectorAll('main a, main button, main summary, main input, main textarea')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility({ visibilityProperty: true, contentVisibilityAuto: true }); });
      const e = els[els.length - 1]; const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, Math.min(r.y + r.height / 2, innerHeight - 1));
      return { label: e.getAttribute('aria-label') || e.textContent.trim().slice(0, 30), bottom: Math.round(r.bottom), navTop: Math.round(nb), hit: !!t && (t === e || e.contains(t)) };
    }""")
    check("P2b vòng 28: cuộn thật tới đáy: phần tử tương tác cuối không bị thanh điều hướng che (bấm được)", last["hit"] and last["bottom"] <= last["navTop"] + 1, str(last))

    # PH18 / PH16: việc con báo
    page.goto(BASE + f"/phu-huynh/viec/{tWait['id']}"); settle(page, 1200)
    t = body(page)
    check("PH18: 'Xác nhận đã xong' là nút chính duy nhất, 'Nhờ An làm lại' là nút phụ, 'Hủy việc' không cạnh chúng",
          page.get_by_role("button", name="Xác nhận đã xong").count() == 1 and page.get_by_role("button", name="Nhờ An làm lại").count() == 1 and page.locator("section[aria-label='Thao tác'] .btn.primary").count() == 1 and "Hủy việc" not in page.locator("section[aria-label='Thao tác']").inner_text())
    check("PH16: trạng thái 'Chờ xác nhận' (con tự báo) phân biệt với 'Đã xác nhận'", page.get_by_text("Chờ xác nhận").count() >= 1 and "tự báo" in t)
    page.get_by_role("button", name="Nhờ An làm lại").click(); page.wait_for_timeout(300)
    check("PH18: mở bảng 'Nhờ An xem lại một bước' (chọn bước), lời động viên mẫu ở khối riêng bên dưới",
          page.get_by_text("Nhờ An xem lại một bước").count() == 1 and page.get_by_role("group", name="Lời động viên mẫu").count() == 1)

    # PH19: Tiến bộ khi tắt lưu
    api(ctx, "PATCH", f"/api/consent/{cid}", {"purpose": "learning_profile", "status": "revoked", "policy_version": "p0.1"})
    go(page, "/phu-huynh/tien-bo?xem=thang&mang=hoc_tap&mon=lam-bai", 1500)  # docs/28: biểu đồ học nằm trong môn Toán
    t = body(page)
    check("PH19: tắt lưu -> nêu sẽ xem được gì (bài con tự làm được, bài còn cần gợi ý, hoạt động theo ngày)", all(x in t for x in ["Bài con tự làm được", "Bài còn cần gợi ý", "Hoạt động theo ngày"]))
    check("PH19: 'Ba mẹ có thể tắt lại bất cứ lúc nào', 'Xem và quản lý quyền', 'Để sau', hình mẫu ghi rõ dữ liệu mẫu",
          "Ba mẹ có thể tắt lại bất cứ lúc nào" in t and page.get_by_role("link", name="Xem và quản lý quyền").count() == 1 and page.get_by_role("link", name="Để sau").count() == 1 and "dữ liệu mẫu" in t)
    check("PH19: không tự bật quyền, không số liệu thật", "revoked" in json.dumps(api(ctx, "GET", f"/api/consent/{cid}")[1]) and "Ghi nhận" not in t and page.locator("#open-history, button[data-obs], [data-path], [data-branch]").count() == 0)
    shot(page, "10-tien-bo-tat")
    ctx.close(); cc.close()


main()
