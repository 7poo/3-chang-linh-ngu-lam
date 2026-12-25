"""
Chữ 200% (WCAG 1.4.4): đặt font-size gốc 200% rồi kiểm các màn chính của bé và ba mẹ:
không mất nội dung (chữ giữ nguyên, không bị cắt ngang), không tràn ngang trang, CTA/nút/liên kết đều thấy được và bấm được
(phần tử ở giữa chính nó khi cuộn tới), các điều khiển không chồng nhau.
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/text200.e2e.py
Dùng dữ liệu demo giả, tài khoản demo-be / 1357. Tự mở `next start` cổng 3498 (theo LAC_DIST_DIR nếu có).
"""
import json, os, re, secrets, datetime, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

PORT = 3498
BASE = f"http://localhost:{PORT}"
WEB = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SIZES = [(360, 780), (390, 844)]
CHILD = [("Nhà", "/"), ("Việc", "/viec-hom-nay"), ("Soạn cặp", "/chuan-bi-cap"), ("Hỏi bài", "/hoi-bai"), ("Của tớ", "/tien-bo"), ("Tìm người lớn", "/gioi-thieu/nguoi-lon")]
PARENT = [("PH Hôm nay", "/phu-huynh"), ("PH Tiến bộ", "/phu-huynh/tien-bo"), ("PH Giao việc", "/phu-huynh/giao-viec"), ("PH Gia đình", "/phu-huynh/ho-so"), ("PH Giao máy", "/phu-huynh/giao-may")]
results = []

TEXT_JS = "() => (document.querySelector('main, .main') || document.body).innerText.replace(/\\s+/g, ' ').trim()"
OVER_JS = "() => document.documentElement.scrollWidth - window.innerWidth"
# Chữ bị cắt ngang: phần tử overflow hidden mà nội dung rộng hơn khung (bỏ qua clamp nhiều dòng có chủ ý và sr-only).
CLIP_JS = """() => [...document.querySelectorAll('main *, .main *')].filter((e) => {
  const c = getComputedStyle(e); const r = e.getBoundingClientRect();
  if (!r.width || c.overflowX === 'visible' || e.classList.contains('sr-only') || c.webkitLineClamp !== 'none') return false;
  return e.scrollWidth > e.clientWidth + 2 && (e.innerText || '').trim().length > 0 && c.overflowX === 'hidden';
}).map((e) => (e.innerText || '').slice(0, 30))"""
# Điều khiển: thấy được, bấm được (đúng phần tử ở tâm sau khi cuộn tới), không chồng nhau.
CTRL_JS = """() => {
  const els = [...document.querySelectorAll('a[href], button, input, select, textarea, [role=button]')].filter((e) => {
    const r = e.getBoundingClientRect(); const c = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && e.checkVisibility({ checkVisibilityCSS: true }) && !e.disabled && !e.classList.contains('skip') && !e.closest('[hidden], [aria-hidden=true]');
  });
  const bad = []; const boxes = [];
  for (const e of els) {
    e.scrollIntoView({ block: 'center', inline: 'nearest' });
    const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const top = document.elementFromPoint(x, y);
    const name = (e.getAttribute('aria-label') || e.innerText || e.tagName).trim().slice(0, 24);
    if (x < 0 || x > innerWidth) bad.push('ngoài khung: ' + name);
    else if (!top || !(e === top || e.contains(top) || top.contains(e))) bad.push('bị che: ' + name);
  }
  // Chồng nhau: đo một lần ở cùng vị trí cuộn; bỏ phần tử cố định (thanh điều hướng) vì chúng đã được kiểm bằng 'bị che'.
  scrollTo(0, 0); document.querySelectorAll('.main, main').forEach((m) => { m.scrollTop = 0; });
  const fixedOf = (e) => { for (let n = e; n; n = n.parentElement) if (['fixed', 'sticky'].includes(getComputedStyle(n).position)) return true; return false; };
  for (const e of els) {
    if (fixedOf(e) || e.closest('nav')) continue;
    const r = e.getBoundingClientRect();
    boxes.push({ name: (e.getAttribute('aria-label') || e.innerText || e.tagName).trim().replace(/\\s+/g, ' ').slice(0, 24), r: { l: r.left, t: r.top + scrollY, r: r.right, b: r.bottom + scrollY }, e });
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.r.r, b.r.r) - Math.max(a.r.l, b.r.l), h = Math.min(a.r.b, b.r.b) - Math.max(a.r.t, b.r.t);
    if (w > 4 && h > 4) bad.push('chồng nhau: ' + a.name + ' / ' + b.name);
  }
  return { n: els.length, bad };
}"""


# Cuộn tới cuối: phần tử nhìn thấy cuối cùng trong main phải nằm trên thanh điều hướng dưới (hoặc trong khung nhìn nếu không có thanh).
END_JS = """() => {
  const main = document.querySelector('main, .main') || document.body;
  const els = [...main.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && !e.classList.contains('sr-only') && !e.closest('[hidden]') && ![...e.children].some((k) => k.getBoundingClientRect().height > 0 && getComputedStyle(k).position !== 'absolute'); });
  window.scrollTo(0, document.documentElement.scrollHeight); document.querySelectorAll('.main, main').forEach((m) => { m.scrollTop = m.scrollHeight; });
  const nav = document.querySelector('.parent-nav, nav'); const navTop = nav && getComputedStyle(nav).position === 'fixed' ? nav.getBoundingClientRect().top : innerHeight;
  const last = els.reduce((a, e) => (!a || e.getBoundingClientRect().bottom + scrollY >= a.getBoundingClientRect().bottom + scrollY ? e : a), null);
  if (!last) return { ok: true, why: 'trống' };
  const b = last.getBoundingClientRect();
  return { ok: b.bottom <= navTop + 1, why: (last.innerText || last.tagName).trim().slice(0, 24) + ' bottom=' + Math.round(b.bottom) + ' nav=' + Math.round(navTop) };
}"""
# CTA chính: nút/liên kết primary đầu tiên (nếu trang có) thấy được và đúng phần tử ở tâm sau khi cuộn tới.
CTA_JS = """() => {
  const e = document.querySelector('main .btn.primary, .main .btn.primary, main button[type=submit], .main button[type=submit]');
  if (!e) return { found: false };
  e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { found: true, ok: r.width > 0 && r.height >= 40 && !!top && (e === top || e.contains(top) || top.contains(e)), name: (e.innerText || '').trim().slice(0, 24) };
}"""


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def stop_server(p):
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def start_server():
    db = os.path.join(tempfile.mkdtemp(prefix="lac-t200-"), "e2e.sqlite")
    env = dict(os.environ, LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production")
    seed_env = {k: v for k, v in env.items() if k != "NODE_ENV"}
    r = subprocess.run("node scripts/seed-demo.ts", shell=True, cwd=WEB, env=seed_env, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        print(r.stdout[-400:], r.stderr[-400:]); raise SystemExit("Seed demo lỗi")
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=2); return p
        except Exception:
            time.sleep(1)
    stop_server(p); raise SystemExit("Máy chủ không lên")


def parent_login(page):
    page.goto(BASE + "/phu-huynh"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1200)
    if page.get_by_role("link", name="Nhập mã PIN").count():
        page.get_by_role("link", name="Nhập mã PIN").click(); page.wait_for_timeout(800)
    if page.locator("input[type=password]").count():
        page.locator("input").first.fill("demo-phuhuynh"); page.locator("input[type=password]").first.fill("246810")
        page.get_by_role("button", name="Đăng nhập").last.click(); page.wait_for_timeout(2500)


def run_screen(P, name, path, w, with_end=False):
    tag = f"{name} {w}px 200%"
    go(P, path)
    base = P.evaluate(TEXT_JS)
    P.add_style_tag(content="html { font-size: 200% !important; }"); P.wait_for_timeout(500)
    check(f"{tag}: không mất nội dung chữ", P.evaluate(TEXT_JS) == base)
    check(f"{tag}: không tràn ngang trang", P.evaluate(OVER_JS) <= 1, str(P.evaluate(OVER_JS)))
    clip = P.evaluate(CLIP_JS)
    check(f"{tag}: không có chữ bị cắt ngang", not clip, "; ".join(clip[:3]))
    r = P.evaluate(CTRL_JS)
    check(f"{tag}: {r['n']} điều khiển thấy được, bấm được, không chồng nhau", not r["bad"], "; ".join(r["bad"][:3]) + " | " + path)
    if with_end:
        c = P.evaluate(CTA_JS)
        check(f"{tag}: CTA chính thấy và bấm được", (not c["found"]) or c["ok"], (c.get("name") or "không có CTA primary trên màn này"))
        e = P.evaluate(END_JS)
        check(f"{tag}: cuộn tới phần tử cuối, không bị thanh dưới che", e["ok"], e["why"])


def audit(P, tag, path=""):
    """Kiểm một BƯỚC sâu đang hiển thị (đã ở chữ 200%): không tràn ngang, không chữ bị cắt, điều khiển bấm được, không chồng nhau."""
    check(f"{tag}: không tràn ngang trang", P.evaluate(OVER_JS) <= 1, str(P.evaluate(OVER_JS)))
    clip = P.evaluate(CLIP_JS)
    check(f"{tag}: không có chữ bị cắt ngang", not clip, "; ".join(clip[:3]))
    r = P.evaluate(CTRL_JS)
    check(f"{tag}: {r['n']} điều khiển thấy được, bấm được, không chồng nhau", not r["bad"], "; ".join(r["bad"][:3]) + " | " + path)


def api(ctx, method, path, body=None, headers=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None, headers={"content-type": "application/json", **(headers or {})})
    try: data = r.json()
    except Exception: data = None
    return r.status, data


def deep_steps(b, w, h, cp, task_ids):
    """Các bước sâu ở 200%: PIN bé, PIN ba mẹ, gõ đề, sửa đề, làm bài (hai bước), việc theo bước, ba mẹ xác nhận việc."""
    Q = "An có 13 quả cam, được tặng thêm 4 quả cam. An có tất cả bao nhiêu quả cam?"
    ZOOM = "html { font-size: 200% !important; }"
    # PIN bé và PIN ba mẹ: bàn phím nhập, ô lỗi.
    for who, path, login, pin in (("PIN bé", "/vao", "demo-be", "1357"), ("PIN ba mẹ", "/phu-huynh/dang-nhap", "demo-phuhuynh", "246810")):
        X = b.new_context(viewport={"width": w, "height": h}, locale="vi-VN").new_page()
        go(X, path, 900); base = X.evaluate(TEXT_JS)
        X.add_style_tag(content=ZOOM); X.wait_for_timeout(400)
        tag = f"{who} {w}px 200%"
        check(f"{tag}: không mất nội dung chữ", X.evaluate(TEXT_JS) == base)
        audit(X, tag + " (form trống)", path)
        X.locator("input").first.fill(login); X.locator("input[type=password]").first.fill("0000"); X.wait_for_timeout(200)
        sub = X.get_by_role("button", name=re.compile("Vào Lạc|Đăng nhập")).last
        sub.scroll_into_view_if_needed(); r = sub.bounding_box()
        check(f"{tag}: nút gửi bấm được sau khi nhập (cao >= 40px, trong khung)", r and r["height"] >= 40 and 0 <= r["x"] and r["x"] + r["width"] <= w + 1, str(r))
        sub.click(); X.wait_for_timeout(1800)
        audit(X, tag + " (sau khi PIN sai)", path)
        X.context.close()
    # Hỏi bài: gõ đề -> đọc đề -> sửa đề -> làm bài.
    C = b.new_context(viewport={"width": w, "height": h}, locale="vi-VN"); P = C.new_page()
    go(P, "/vao", 800); P.locator("input").first.fill("demo-be"); P.locator("input[type=password]").first.fill("1357")
    P.get_by_role("button", name="Vào Lạc").click(); P.wait_for_timeout(2500)
    go(P, "/hoi-bai/luyen"); P.add_style_tag(content=ZOOM); P.wait_for_timeout(400)
    audit(P, f"Hỏi bài/mở đầu {w}px 200%", "/hoi-bai")
    P.get_by_role("button", name="Gõ đề").click(); P.wait_for_timeout(500)  # docs/34: màn đầu là ba lối
    check(f"Hỏi bài/Gõ đề {w}px 200%: bấm Gõ đề thì có ô gõ đề", P.locator("textarea").count() == 1)
    P.locator("textarea").fill(Q); P.wait_for_timeout(200)
    audit(P, f"Hỏi bài/Gõ đề {w}px 200%", "/hoi-bai#input")
    P.get_by_role("button", name="Xong", exact=True).click(); P.wait_for_timeout(1600)  # docs/32: đề tự gõ vào bài luôn
    t0 = P.evaluate(TEXT_JS)
    check(f"Hỏi bài/đọc hiểu đề {w}px 200%: đề nguyên văn, không mất chữ", Q in t0, t0[:120])
    audit(P, f"Hỏi bài/đọc hiểu đề {w}px 200%", "/hoi-bai#read")
    P.get_by_role("button", name="Giúp tớ").click(); P.get_by_role("button", name="Sửa đề").click(); P.wait_for_timeout(600)  # màn xác nhận vẫn còn, qua "Sửa đề"
    check(f"Hỏi bài/sửa đề {w}px 200%: đề nguyên văn trong ô sửa", P.locator("textarea").count() == 1 and P.locator("textarea").input_value() == Q)
    audit(P, f"Hỏi bài/Xem lại đề {w}px 200%", "/hoi-bai#confirm")
    P.get_by_role("button", name="Đúng", exact=True).click(); P.wait_for_timeout(1600)
    P.get_by_role("button", name="Bỏ qua", exact=True).click(); P.wait_for_timeout(500)
    check(f"Hỏi bài/làm bài {w}px 200%: có ba phép chọn và bấm được", all(P.get_by_role("button", name=n).count() == 1 for n in ("Cộng", "Trừ", "Nhân")))
    audit(P, f"Hỏi bài/làm bài, chọn phép {w}px 200%", "/hoi-bai#solve")
    P.get_by_role("button", name="Cộng", exact=True).click(); P.wait_for_timeout(1400)
    audit(P, f"Hỏi bài/làm bài, tính kết quả {w}px 200%", "/hoi-bai#calc")
    inp = P.locator("[data-testid=num-input]")
    check(f"Hỏi bài/tính kết quả {w}px 200%: ô số trong khung nhìn", inp.count() == 1 and (inp.bounding_box() or {"x": -1})["x"] >= 0)
    # Việc theo bước (bé): bắt đầu rồi đánh dấu bước.
    go(P, f"/viec-hom-nay/{task_ids['steps']}"); P.add_style_tag(content=ZOOM); P.wait_for_timeout(400)
    audit(P, f"Việc/trước khi bắt đầu {w}px 200%", "/viec-hom-nay/[id]")
    P.get_by_role("button", name="Bắt đầu", exact=True).click(); P.wait_for_timeout(1400)
    audit(P, f"Việc/làm theo bước {w}px 200%", "/viec-hom-nay/[id]#steps")
    P.get_by_role("button", name="Tớ bí rồi").click(); P.wait_for_timeout(900)  # docs/34: một nút thay Gợi ý/Cần giúp
    audit(P, f"Việc/mở Tớ bí rồi {w}px 200%", "/viec-hom-nay/[id]#hint")
    done = P.get_by_role("button", name="Xong", exact=True)
    check(f"Việc/làm theo bước {w}px 200%: có nút 'Xong'", done.count() == 1)
    done.click(); P.wait_for_timeout(1000)
    audit(P, f"Việc/sau khi xong một bước {w}px 200%", "/viec-hom-nay/[id]#step2")
    for _ in range(2):
        P.get_by_role("button", name="Xong", exact=True).click(); P.wait_for_timeout(1000)
    check(f"Việc/hết bước {w}px 200%: có nút 'Báo ba mẹ'", P.get_by_role("button", name="Báo ba mẹ").count() == 1)
    audit(P, f"Việc/hết bước {w}px 200%", "/viec-hom-nay/[id]#review")
    P.get_by_role("button", name="Báo ba mẹ").click(); P.wait_for_timeout(1400)
    audit(P, f"Việc/đã báo {w}px 200%", "/viec-hom-nay/[id]#reported")
    # Soạn cặp đang soạn (đã chọn môn). Máy chủ nhớ môn nên cỡ sau vào thẳng trạng thái này.
    go(P, "/chuan-bi-cap"); P.add_style_tag(content=ZOOM); P.wait_for_timeout(400)
    if P.get_by_role("button", name="Toán", exact=True).count():
        P.get_by_role("button", name="Toán", exact=True).click(); P.get_by_role("button", name="Xong", exact=True).click(); P.wait_for_timeout(1200)
    if P.get_by_test_id("bag").count():  # mai là Chủ nhật thì không có đồ để soạn
        audit(P, f"Soạn cặp/đang soạn {w}px 200%", "/chuan-bi-cap#items")
    C.close()
    # Ba mẹ xác nhận việc con đã báo xong.
    Pp = cp.new_page(); Pp.set_viewport_size({"width": w, "height": h}); parent_login(Pp)
    go(Pp, f"/phu-huynh/viec/{task_ids['confirm']}"); Pp.add_style_tag(content=ZOOM); Pp.wait_for_timeout(400)
    audit(Pp, f"PH Xác nhận việc {w}px 200%", "/phu-huynh/viec/[id]")
    btn = Pp.get_by_role("button", name="Xác nhận đã xong")
    check(f"PH Xác nhận việc {w}px 200%: nút Xác nhận có, bấm được (đúng phần tử ở tâm)", btn.count() == 1 and Pp.evaluate("""() => { const e = document.querySelector('button[aria-label="Xác nhận đã xong"]'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (e === t || e.contains(t)); }"""))
    btn.click(); Pp.wait_for_timeout(1500)
    check(f"PH Xác nhận việc {w}px 200%: sau khi bấm hiện đã xác nhận", "Đã xác nhận" in Pp.inner_text("body") or "xác nhận" in Pp.inner_text("body").lower())
    audit(Pp, f"PH sau khi xác nhận {w}px 200%", "/phu-huynh/viec/[id]")
    Pp.close()


def go(page, path, wait=1200):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            C = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN").new_page()
            go(C, "/vao", 800)
            C.locator("input").first.fill("demo-be"); C.locator("input[type=password]").first.fill("1357")
            C.get_by_role("button", name="Vào Lạc").click(); C.wait_for_timeout(2500)
            for (w, h) in SIZES:
                C.set_viewport_size({"width": w, "height": h})
                for name, path in CHILD:
                    tag = f"{name} {w}px 200%"
                    go(C, path)
                    base = C.evaluate(TEXT_JS)
                    C.add_style_tag(content="html { font-size: 200% !important; }"); C.wait_for_timeout(500)
                    check(f"{tag}: không mất nội dung chữ", C.evaluate(TEXT_JS) == base)
                    check(f"{tag}: không tràn ngang trang", C.evaluate(OVER_JS) <= 1, str(C.evaluate(OVER_JS)))
                    clip = C.evaluate(CLIP_JS)
                    check(f"{tag}: không có chữ bị cắt ngang", not clip, "; ".join(clip[:3]))
                    r = C.evaluate(CTRL_JS)
                    check(f"{tag}: {r['n']} điều khiển thấy được, bấm được, không chồng nhau", not r["bad"], "; ".join(r["bad"][:3]) + " | " + path)
            # Năm màn ba mẹ (cookie qua API như e2e/_wordcount.py, rồi vượt cổng PIN giao diện nếu có).
            cp = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN")
            rr = cp.request.fetch(BASE + "/api/auth/login", method="POST", data=json.dumps({"login": "demo-phuhuynh", "pin": "246810"}), headers={"content-type": "application/json"})
            check("Đăng nhập ba mẹ demo", rr.status == 200, str(rr.status))
            P = cp.new_page(); parent_login(P)
            for (w, h) in SIZES:
                P.set_viewport_size({"width": w, "height": h})
                for name, path in PARENT:
                    run_screen(P, name, path, w, with_end=True)
            # Các bước sâu: dữ liệu giả tạo qua API (việc có bước; việc bé đã báo xong chờ ba mẹ xác nhận).
            _, kids = api(cp, "GET", "/api/family/children")
            cid = (kids.get("children") or kids.get("items") or kids)[0]["id"] if isinstance(kids, dict) else kids[0]["id"]
            cc = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN")
            api(cc, "POST", "/api/auth/child-login", {"login": "demo-be", "pin": "1357"})
            def mk(title, steps=None):
                body = {"child_id": cid, "title": title, "kind": "hoc", "due_date": datetime.date.today().isoformat(), "assign": True}
                if steps: body["steps"] = steps
                st, t = api(cp, "POST", "/api/tasks", body, {"idempotency-key": secrets.token_hex(8)})
                assert st == 201, (st, t); return t["id"]
            def do(ctx, tid, action):
                _, t = api(ctx, "GET", f"/api/tasks/{tid}")
                st, out = api(ctx, "POST", f"/api/tasks/{tid}/actions", {"action": action, "expected_version": t["version"], "client_action_id": secrets.token_hex(8)})
                assert st == 200, (action, st, out)
            ids = {"steps": mk("Đọc sách ba trang", ["Mở sách", "Đọc trang một", "Đọc trang hai"])}
            cws = []
            for (w, h) in SIZES:
                tid = mk(f"Làm bài tập {w}"); do(cc, tid, "start"); do(cc, tid, "child_report_done"); cws.append(tid)
            for i, (w, h) in enumerate(SIZES):
                # Mỗi cỡ dùng một việc làm theo bước riêng để lần chạy trước không đổi trạng thái lần sau.
                ids["steps"] = mk(f"Đọc sách {w}", ["Mở sách", "Đọc trang một", "Đọc trang hai"])
                ids["confirm"] = cws[i]
                deep_steps(b, w, h, cp, ids)
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt.")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
