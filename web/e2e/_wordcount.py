"""
Bộ đếm chữ DUY NHẤT cho mọi ca nghiệm thu "ít chữ" (docs/23-chia-task.md, bảng kiểm; F3). Dùng chung, không tự chế cách đếm riêng.

Quy tắc đếm (chuẩn):
  1. Chỉ tính chữ NGƯỜI DÙNG THẤY: bỏ phần tử display:none, visibility:hidden, hidden, opacity:0, nội dung <details> đang gấp (checkVisibility),
     `.sr-only`/`.skip`/phần tử bị cắt <=1px, <script>/<style>/<svg>/<noscript>, thông báo định tuyến của Next.
     aria-hidden KHÔNG loại (chữ nhìn thấy vẫn đếm). Giá trị ô nhập (input/textarea, không phải mật khẩu) đếm vào user_content_words.
     aria-label, title, placeholder KHÔNG được tính (người dùng không thấy). <option> chỉ tính mục đang chọn.
  2. Ranh giới phần tử: xuống dòng ảo ở đầu/cuối mọi phần tử không phải inline (block, flex/grid, inline-block, nút, mục flex-item) và <br>,
     nên "Cộng" + "12" ở hai ô cạnh nhau không bao giờ dính thành một chữ. Chữ trong cùng phần tử inline (ví dụ <b> giữa câu) vẫn liền nhau.
  3. Tách theo khoảng trắng; một "từ" phải có ít nhất một chữ cái hoặc chữ số (ký hiệu lẻ như "+", "›", "·" không tính).
     Số trong ô đếm ("12") là một từ. Thanh điều hướng được tính (là phần màn hình bé/ba mẹ thấy).
  4. Nội dung người dùng (phần tử có thuộc tính data-user-text: biệt danh, tên việc; và selector truyền thêm qua `user_selectors`,
     ví dụ đề bài `.question`) đếm riêng thành user_content_words, vì không do giao diện tạo ra.

Trả về {ui_words, user_content_words, total, text}; total = ui + user_content (hoặc = ui nếu exclude_user=True).
Chạy độc lập (từ web/, sau `npm run build`) để in bảng 10 màn x 3 kích thước với cùng seed demo 36 việc:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/_wordcount.py
"""
import json, os, secrets, subprocess, sys, tempfile, time, urllib.request

WORDCOUNT_JS = """(userSelectors) => {
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'TEMPLATE', 'HEAD']);
  const userSel = ['[data-user-text]', ...(userSelectors || [])].join(',');
  const ui = [], user = [];
  const hiddenBox = (e, s) => {
    const r = e.getBoundingClientRect();
    return (s.position === 'absolute' || s.position === 'fixed') && r.width <= 1 && r.height <= 1 && s.overflow !== 'visible';
  };
  const emit = (bucket, t) => { bucket.push(t); };
  const walk = (n, inUser) => {
    if (n.nodeType === 3) { const t = n.textContent; if (t && t.trim()) emit(inUser ? user : ui, t); return; }
    if (n.nodeType !== 1) return;
    const e = n; const tag = e.tagName.toUpperCase();
    if (SKIP_TAGS.has(tag) || tag.startsWith('NEXT-') || tag === 'NEXTJS-PORTAL') return;
    if (e.hidden) return;  // aria-hidden KHÔNG loại: chữ trang trí nhìn thấy vẫn là chữ mắt người đọc (GrowthPath, nhãn ngày).
    if (e.classList.contains('sr-only') || e.classList.contains('skip')) return;
    if (tag === 'OPTION') { if (e.selected) emit(inUser || e.matches(userSel) ? user : ui, ' ' + e.textContent + ' '); return; }
    if (tag === 'SELECT') { for (const o of e.options) if (o.selected) emit(inUser || o.matches(userSel) ? user : ui, ' ' + o.textContent + ' '); return; }
    if (tag === 'TEXTAREA' || (tag === 'INPUT' && !['checkbox', 'radio', 'button', 'submit', 'hidden', 'file', 'range'].includes(e.type))) {
      // Nội dung ô nhập (điền sẵn) nhìn thấy được nhưng do người dùng/dữ liệu tạo: đếm vào user_content. Không tính placeholder, ô mật khẩu.
      if (e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.type !== 'password' && e.value) { user.push('\\n' + e.value + '\\n'); }
      return;
    }
    if (tag === 'INPUT') return;
    if (!e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return;
    const s = getComputedStyle(e);
    if (hiddenBox(e, s)) return;
    const user2 = inUser || e.matches(userSel);
    const pd = e.parentElement ? getComputedStyle(e.parentElement).display : 'block';
    const sep = s.display !== 'inline' || tag === 'BR' || /flex|grid/.test(pd);
    if (sep) { ui.push('\\n'); user.push('\\n'); }
    for (const c of e.childNodes) walk(c, user2);
    if (sep) { ui.push('\\n'); user.push('\\n'); }
  };
  walk(document.body, false);
  return { ui: ui.join(''), user: user.join('') };
}"""


def _n(text):
    return len([w for w in text.split() if any(ch.isalnum() for ch in w)])


def count_words(page, exclude_user=False, user_selectors=()):
    r = page.evaluate(WORDCOUNT_JS, list(user_selectors))
    ui, user = _n(r["ui"]), _n(r["user"])
    return {"ui_words": ui, "user_content_words": user, "total": ui if exclude_user else ui + user,
            "text": " ".join(r["ui"].split())}


# --------------------------------------------------------------------------------------------------------------------
PORT = 3497
BASE = f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, ".."))
SIZES = [(360, 780), (390, 844), (1280, 800)] + ([(768, 1024)] if os.environ.get("LAC_WC_768") == "1" else [])
PARENT = [("PH Hôm nay", "/phu-huynh"), ("PH Tiến bộ", "/phu-huynh/tien-bo"), ("PH Giao việc", "/phu-huynh/giao-viec"),
          ("PH Gia đình", "/phu-huynh/ho-so"), ("PH Giao máy", "/phu-huynh/giao-may")]
CHILD = [("Bé Nhà", "/"), ("Bé Hỏi bài", "/hoi-bai"), ("Bé Việc", "/viec-hom-nay"), ("Bé Của tớ", "/tien-bo"), ("Bé Soạn cặp", "/chuan-bi-cap")]
# Chiều cao NỘI DUNG THẬT, không phải chiều cao khung: đáy lớn nhất của các phần tử nhìn thấy, không cố định/dính (thanh điều hướng, nút nổi),
# không tính nền phủ (phần tử cao bằng khung nhìn). Nhờ vậy 768x1024 và 1280x800 không bị đo thành "1024/800" chỉ vì khung cao.
HEIGHT_JS = """() => {
  const sy = window.scrollY; const main = document.querySelector('.main, main');
  const mt = main ? main.scrollTop : 0;
  let bottom = 0;
  for (const e of document.querySelectorAll('body *')) {
    const c = getComputedStyle(e);
    if (c.display === 'none' || c.visibility === 'hidden' || ['fixed', 'sticky'].includes(c.position)) continue;
    if (e.closest('nav, .rail, .parent-nav, [hidden]') || e.classList.contains('sr-only') || e.classList.contains('skip')) continue;
    if (e.children.length && [...e.children].some((k) => k.getBoundingClientRect().height > 0)) continue; // chỉ lấy phần tử lá
    const r = e.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) continue;
    bottom = Math.max(bottom, r.bottom + sy + mt);
  }
  // Cộng đệm đáy của khung nội dung (chừa chỗ thanh dưới) để số đo cùng nghĩa với scrollHeight cũ khi nội dung dài hơn khung.
  return Math.round(bottom + (main ? parseFloat(getComputedStyle(main).paddingBottom) || 0 : 0));
}"""


def start_server():
    db = os.path.join(tempfile.mkdtemp(prefix="lac-wc-"), "e2e.sqlite")
    env = dict(os.environ, LAC_AI_MODE="mock", LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32))
    env.pop("NODE_ENV", None)
    subprocess.run("node scripts/seed-demo.ts", shell=True, cwd=WEB, env=env, check=True, stdout=subprocess.DEVNULL)
    env["NODE_ENV"] = "production"
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=2); return p
        except Exception:
            time.sleep(1)
    stop_server(p); raise SystemExit("Máy chủ không lên")


def stop_server(p):
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def parent_login(page):
    """Cổng PIN giao diện (cookie API chưa đủ nếu có màn khóa): đăng nhập bằng form nếu thấy ô mật khẩu."""
    page.goto(BASE + "/phu-huynh"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1200)
    if page.get_by_role("link", name="Nhập mã PIN").count():
        page.get_by_role("link", name="Nhập mã PIN").click(); page.wait_for_timeout(800)
    if page.locator("input[type=password]").count():
        page.locator("input").first.fill("demo-phuhuynh"); page.locator("input[type=password]").first.fill("246810")
        page.get_by_role("button", name="Đăng nhập").last.click(); page.wait_for_timeout(2500)


def main():
    from playwright.sync_api import sync_playwright
    srv = start_server()
    rows = []
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            cp = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN")
            r = cp.request.fetch(BASE + "/api/auth/login", method="POST", data=json.dumps({"login": "demo-phuhuynh", "pin": "246810"}), headers={"content-type": "application/json"})
            assert r.status == 200, r.status
            cc = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN")
            r = cc.request.fetch(BASE + "/api/auth/child-login", method="POST", data=json.dumps({"login": "demo-be", "pin": "1357"}), headers={"content-type": "application/json"})
            assert r.status in (200, 201), r.status
            for ctx, screens in ((cp, PARENT), (cc, CHILD)):
                page = ctx.new_page()
                if screens is PARENT: parent_login(page)
                for name, path in screens:
                    for (w, h) in SIZES:
                        page.set_viewport_size({"width": w, "height": h})
                        page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1800)
                        # Hỏi bài: đề bài là nội dung người dùng
                        c = count_words(page, user_selectors=[".question"])
                        rows.append((name, w, c["ui_words"], c["user_content_words"], c["total"], page.evaluate(HEIGHT_JS)))
                        if os.environ.get("LAC_E2E_DEBUG"): print(name, w, c["text"])
                page.close()
            b.close()
    finally:
        stop_server(srv)
    print(f"{'Màn':<14}" + "".join(f"| {w:>4}px ui+user (cao) " for w, _ in SIZES))
    by = {}
    for name, w, ui, us, tot, hh in rows: by.setdefault(name, {})[w] = (ui, us, hh)
    for name, d in by.items():
        print(f"{name:<14}" + "".join(f"| {d[w][0]:>3} + {d[w][1]:<3} ({d[w][2]:>4}) " for w, _ in SIZES))


if __name__ == "__main__":
    main()
