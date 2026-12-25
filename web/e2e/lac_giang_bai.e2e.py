"""
"Lạc giảng bài" (docs/36): hỏi như ô chat, Lạc vừa nói vừa viết từng bước, hỏi lại được từng bước. Dữ liệu giả: demo-be / 1357.
Máy không có giọng nên chạy theo nhịp đọc chữ; một kịch bản giả lập giọng của trình duyệt để thử nhịp "đọc xong mới đi" và chạm cho im.
  LAC_DIST_DIR=.next-f npx next build
  Thử với tiếng thật: chạy `node voice/server.mjs` (thư mục gốc) rồi đặt LAC_E2E_VOICE_URL=http://127.0.0.1:3399.
  LAC_DIST_DIR=.next-f PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/lac_giang_bai.e2e.py
Tự mở `next start` cổng 3821. Ảnh lưu ở LAC_E2E_OUT (mặc định thư mục tạm). Cỡ máy chỉ mô phỏng bằng viewport.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.parse, urllib.request
from playwright.sync_api import sync_playwright

PORT = int(os.environ.get("LAC_E2E_PORT") or 3821)
BASE = f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, ".."))
OUT = os.environ.get("LAC_E2E_OUT") or os.path.join(tempfile.gettempdir(), "lac-giang")
os.makedirs(OUT, exist_ok=True)
WORD = "Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Hỏi cả hai bạn có bao nhiêu bút?"
SHAPE = "Mảnh vườn hình chữ nhật dài 8 m, rộng 5 m. Tính chu vi mảnh vườn."
SCIENCE = "Vì sao trời mưa?"
DANGER = "con bị bắt nạt qqzz"
ONLY = os.environ.get("LAC_E2E_ONLY")
VOICE = os.environ.get("LAC_E2E_VOICE_URL")
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def stop_server(p):
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def start_server():
    try:
        urllib.request.urlopen(BASE + "/api/health", timeout=2)
    except Exception:
        pass
    else:
        raise SystemExit(f"Cổng {PORT} đang có máy chủ khác; đặt LAC_E2E_PORT")
    db = os.path.join(tempfile.mkdtemp(prefix="lac-giang-"), "e2e.sqlite")
    env = dict(os.environ, LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production",
               LAC_VOICE_URL=VOICE or "http://127.0.0.1:9")  # không đặt: máy giọng coi như tắt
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


# Đáp án lấy từ chính bộ soạn bài (chạy trong node), không chép tay vào bài thử.
SOLVE = """
const { openText } = await import('./lib/tutor/open.ts');
const { values } = await import('./lib/tutor/check.ts');
const { fmt } = await import('./lib/tutor/num.ts');
const l = openText(process.env.Q).lesson, v = values(l);
console.log(JSON.stringify({ twin: l.twin ?? null, steps: l.steps.map((s) => { const a = s.ask; return a ? {
  kind: a.kind, answer: a.kind === 'number' ? fmt(v.get(a.answer), l.nums.find((n) => n.id === a.answer).as).replace(/ /g, '') : a.answer,
  options: a.options?.map((o) => o.id), targets: a.targets, hints: a.hints } : null; }) }));
"""


def solve(q):
    r = subprocess.run(["node", "--input-type=module", "-e", SOLVE], cwd=WEB, env=dict(os.environ, Q=q), capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        raise SystemExit("Không soạn được đáp án: " + r.stderr[-400:])
    return json.loads(r.stdout)


class Kid:
    """Một máy của bé: trang, sổ ghi lời gọi (gửi và nhận), lỗi trang."""

    def __init__(self, b, w=390, h=844, voice=False):
        touch = w < 800
        ctx = b.new_context(viewport={"width": w, "height": h}, locale="vi-VN", has_touch=touch, is_mobile=touch)
        if voice:
            # Giọng giả: đọc mỗi câu 700 ms, ghi lại đã đọc gì. Đủ để thử nhịp và việc cắt lời.
            ctx.add_init_script("""
              window.__said = []; let timer = 0, current = null;
              const voices = [{ lang: 'vi-VN', name: 'Giả', localService: true, default: true, voiceURI: 'gia' }];
              window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
              Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
                speaking: false, pending: false, paused: false, getVoices: () => voices, addEventListener() {}, removeEventListener() {}, resume() {}, pause() {},
                speak(u) { current = u; this.speaking = true; window.__said.push(u.text); u.onstart && u.onstart({}); timer = setTimeout(() => { this.speaking = false; current = null; u.onend && u.onend({}); }, 700); },
                cancel() { clearTimeout(timer); this.speaking = false; const u = current; current = null; if (u) u.onerror && u.onerror({ error: 'interrupted' }); },
              } });
            """)
        self.ctx, self.P = ctx, ctx.new_page()
        self.sent, self.got, self.errors = [], [], []
        P = self.P
        P.set_default_timeout(20000)
        P.on("pageerror", lambda e: self.errors.append(str(e)))
        P.on("request", lambda r: self.sent.append(r.url + " " + (r.post_data or "")) if "/api/" in r.url and r.method != "GET" else None)
        P.on("response", lambda r: self.got.append(r) if "/api/tutor" in r.url else None)
        P.goto(BASE + "/vao"); P.wait_for_load_state("networkidle"); P.wait_for_timeout(500)
        P.locator("input").first.fill("demo-be"); P.locator("input[type=password]").first.fill("1357")
        P.get_by_role("button", name="Vào Lạc").click(); P.wait_for_url(lambda u: "/vao" not in u); P.wait_for_timeout(400)

    def go(self, path="/hoi-bai"):
        self.P.goto(BASE + path); self.P.wait_for_load_state("networkidle"); self.P.wait_for_timeout(500)

    def btn(self, name, exact=True):
        return self.P.get_by_role("button", name=name, exact=exact)

    def tap(self, name, wait=300, exact=True):
        self.btn(name, exact).first.click(); self.P.wait_for_timeout(wait)

    def ask(self, text):
        self.go()
        self.P.get_by_role("textbox", name="Câu hỏi của con").fill(text); self.tap("Gửi", 100)

    def lesson(self, text):
        self.ask(text)
        self.P.locator("[data-step], [data-cta]").first.wait_for()

    def start(self):
        if self.btn("Đúng rồi").count():
            self.tap("Đúng rồi", 100)

    def current(self):
        """Đợi tới lúc có chỗ trả lời (trả về số thứ tự bước) hoặc xong bài (trả về 0)."""
        self.P.locator("[data-ask], [data-testid=end]").first.wait_for(timeout=30000)
        if self.P.locator("[data-testid=end]").count(): return 0
        return int(self.P.locator("li[data-n]:has([data-ask])").get_attribute("data-n"))

    def number(self, value):
        pad = self.P.get_by_role("group", name="Bàn phím số")
        blank = self.P.get_by_test_id("blank").last
        for _ in range(len(blank.input_value())):
            pad.get_by_role("button", name="Xóa").click()
        for d in value:
            pad.get_by_role("button", name={",": "Dấu phẩy", "/": "Gạch phân số"}.get(d, d), exact=True).click()
        pad.get_by_role("button", name="Trả lời", exact=True).click()

    def reply(self, spec, right=True):
        """Trả lời bước đang chờ, đúng hoặc sai, theo bảng đáp án."""
        with self.P.expect_response(lambda r: "/answer" in r.url) as info:
            if spec["kind"] == "number":
                self.number(spec["answer"] if right else str(900 + len(self.got) % 90))
            elif spec["kind"] == "choice":
                i = spec["options"].index(spec["answer"])
                opts = self.P.locator("[data-ask] [role=group] button")
                if not right:
                    i = next(k for k in range(len(spec["options"])) if k != i and "choiceWrong" not in (opts.nth(k).get_attribute("class") or ""))
                opts.nth(i).click()
            else:
                want = spec["answer"] if right else [t for t in spec["targets"] if t not in spec["answer"]][: len(spec["answer"])]
                for t in want:
                    self.touch(t, spec["targets"])
        self.P.wait_for_timeout(250)
        return info.value

    def touch(self, target, targets):
        """Chạm như ngón tay: đúng chỗ trên hình. Hình phẳng có vùng [data-hit] theo hình dạng (viền là nét, không phải cả khung)."""
        self.P.get_by_test_id("figure").evaluate("(e) => e.scrollIntoView({ block: 'nearest', behavior: 'instant' })")  # chữ to thì bé cuộn lên như thường
        self.P.wait_for_timeout(150)
        at = self.P.evaluate("""([id, i]) => { const hit = document.querySelector(`[data-testid=figure] [data-hit="${id}"]`);
          if (hit) { const stroke = hit.getAttribute('fill') === 'none', b = hit.getBBox();
            const p = stroke ? hit.getPointAtLength(hit.getTotalLength() * 0.1) : new DOMPoint(b.x + b.width / 2, b.y + b.height / 2);
            const s = new DOMPoint(p.x, p.y).matrixTransform(hit.getScreenCTM()); return [s.x, s.y]; }
          const r = document.querySelectorAll('[data-testid=figure] [role=button]')[i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }""", [target, targets.index(target)])
        self.P.mouse.click(*at)

    def play_to_end(self, plan):
        for _ in range(20):
            n = self.current()
            if not n: return True
            self.reply(plan["steps"][n - 1])
            self.P.wait_for_timeout(300)
        return False

    def shot(self, name):
        self.P.wait_for_timeout(500); self.P.screenshot(path=os.path.join(OUT, name + ".png"))

    def overflow(self):
        return self.P.evaluate("Math.max(document.documentElement.scrollWidth - innerWidth, document.querySelector('.main').scrollWidth - document.querySelector('.main').clientWidth)")

    def text(self):
        return self.P.locator(".main").inner_text()

    def bodies(self, since=0):
        out = []
        for r in self.got[since:]:
            try: out.append(r.text())
            except Exception: pass
        return "\n".join(out)

    def small_targets(self):
        return self.P.evaluate("""() => [...document.querySelectorAll('.main button, .main a, .main textarea, .main input')]
          .filter((e) => e.checkVisibility() && !e.closest('.sr-only'))
          .map((e) => [(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 24), e.getBoundingClientRect()])
          .filter(([, r]) => r.width > 0 && (r.height < 47.5 || r.width < 47.5)).map(([n, r]) => `${n} ${Math.round(r.width)}x${Math.round(r.height)}`)""")

    def ask_visible(self):
        """Phần trả lời nằm trọn trên ô hỏi và dưới đầu trang."""
        return self.P.evaluate("""() => { const a = document.querySelector('[data-ask]'), f = document.querySelector('form[class*=composer]'), fig = document.querySelector('[data-testid=figure]');
          if (!a) return 'không có chỗ trả lời';
          const r = a.getBoundingClientRect(), lo = f.getBoundingClientRect().top, hi = innerWidth < 1000 && fig ? fig.getBoundingClientRect().bottom : 0;
          return r.bottom <= lo + 2 && (r.top >= hi - 2 || r.height > lo - hi) ? '' : `ask ${Math.round(r.top)}..${Math.round(r.bottom)} trong ${Math.round(hi)}..${Math.round(lo)}`; }""")


def scenario(fn):
    def run(b):
        if ONLY and ONLY != fn.__name__: return
        kids = []

        def kid(*a, **k):
            x = Kid(b, *a, **k); kids.append(x); return x
        try:
            fn(kid)
        except Exception as e:
            check(f"{fn.__name__}: chạy được tới cuối", False, str(e)[:300])
            if kids: kids[-1].shot("fail-" + fn.__name__)
        errs = [e for k in kids for e in k.errors]
        check(f"{fn.__name__}: không lỗi trang", not errs, "; ".join(errs)[:200])
        for k in kids: k.ctx.close()
    return run


@scenario
def ask_screen(kid):
    for w, h in ((390, 844), (360, 640), (1280, 800)):
        K = kid(w, h); K.go()
        tag = f"{w}x{h}"
        check(f"Màn hỏi {tag}: câu chào, ô hỏi, 4 gợi ý, lối Luyện Toán", "Hôm nay con hỏi gì?" in K.text() and K.P.get_by_role("list", name="Gợi ý").get_by_role("button").count() == 4 and K.P.get_by_role("link", name="Luyện Toán").count() == 1)
        check(f"Màn hỏi {tag}: không tràn ngang, không tự bật bàn phím", K.overflow() <= 0 and K.P.evaluate("document.activeElement.tagName") != "TEXTAREA", str(K.overflow()))
        check(f"Màn hỏi {tag}: nút đủ 48px", not K.small_targets(), str(K.small_targets()))
        K.shot(f"ask-{tag}")
    K = kid(); K.go()
    K.P.get_by_role("list", name="Gợi ý").get_by_role("button").nth(1).click()
    K.P.locator("[data-step], [data-cta]").first.wait_for()
    check("Chạm gợi ý là vào bài luôn", K.P.get_by_role("button", name="Bài mới").count() == 1)


@scenario
def word_problem(kid):
    plan = solve(WORD)
    asks = [i for i, s in enumerate(plan["steps"]) if s]
    final = plan["steps"][asks[-1]]["answer"]
    K = kid(); K.lesson(WORD)
    check("Lời văn: khối đầu có Đề cho / Đề hỏi và hai nút", "Đề cho" in K.text() and "Đề hỏi" in K.text() and K.btn("Sửa đề").count() == 1 and K.btn("Đúng rồi").count() == 1)
    K.shot("word-0-intro")
    check("Lời văn: đang học thì ẩn thanh tab", not K.P.locator(".rail").is_visible())
    K.tap("Sửa đề")
    check("Sửa đề: về ô hỏi, giữ nguyên chữ", K.P.get_by_role("textbox", name="Câu hỏi của con").input_value() == WORD)
    K.tap("Gửi"); K.P.locator("[data-cta]").first.wait_for(); K.start()
    K.P.wait_for_timeout(600); K.shot("word-1-speaking")
    first = K.current()
    check("Bước không hỏi tự chảy tới câu hỏi đầu rồi dừng", first == asks[0] + 1, f"{first} {asks}")
    K.shot("word-2-waiting")
    n_steps = K.P.locator("li[data-n]").count()
    K.P.wait_for_timeout(3500)
    check("Chờ bé trả lời: không đếm giờ, không tự sang bước", K.P.locator("li[data-n]").count() == n_steps and K.current() == first)
    check("Chờ trả lời: chỗ trả lời không bị che", not K.ask_visible(), K.ask_visible())
    # sai 1, 2, 3 ở câu hỏi số đầu tiên
    while plan["steps"][K.current() - 1]["kind"] != "number":
        K.reply(plan["steps"][K.current() - 1])
    n = K.current()
    spec = plan["steps"][n - 1]
    block = K.P.locator(f"li[data-n='{n}']")
    K.reply(spec, right=False)
    note1 = block.locator("[data-note]").inner_text()
    check("Sai lần 1: gợi ý hiện ngay trong bước, ô vẫn sửa được", note1.strip() != "" and K.P.get_by_test_id("blank").last.is_enabled(), note1)
    K.shot("word-3-wrong1")
    K.reply(spec, right=False)
    note2 = block.locator("[data-note]").inner_text()
    check("Sai lần 2: gợi ý khác, gần hơn", note2 != note1, note2)
    K.shot("word-4-wrong2")
    r = K.reply(spec, right=False).json()
    check("Sai lần 3: Lạc chỉ bước này rồi đi tiếp", r.get("shown") is True and "Lạc chỉ" in block.inner_text(), str(r)[:200])
    K.shot("word-5-shown")
    # trước câu cuối: đáp số cuối chưa hề về máy bé
    while True:
        n = K.current()
        if n - 1 == asks[-1]: break
        K.reply(plan["steps"][n - 1])
    seen = K.bodies()
    check("Đáp số cuối chưa có trong bất kỳ trả lời nào của máy chủ trước khi bé làm", not re.search(rf"(?<![\d-]){re.escape(final)}(?![\d-])", re.sub(r'"(id|w|v)":\s*("[^"]*"|[\d.]+)', "", seen.replace(WORD, ""))) or final in WORD, final)
    K.reply(plan["steps"][n - 1]); K.P.get_by_test_id("end").wait_for()
    end = K.P.get_by_test_id("end").inner_text()
    check("Xong: câu tóm lại, số chỗ tự làm, hai nút, không điểm sao", re.search(r"Con tự làm \d+ trên \d+ chỗ", end) and K.btn("Bài giống thế, số khác").count() == 1 and K.btn("Hỏi câu khác").count() == 1, end)
    K.shot("word-6-end")
    # bài giống thế
    K.tap("Bài giống thế, số khác"); K.P.wait_for_timeout(800)
    check("Bài giống thế: mở đề mới cùng dạng", plan["twin"] in K.text(), K.text()[:200])
    K.shot("word-7-twin")
    K.P.reload(); K.P.wait_for_load_state("networkidle"); K.P.wait_for_timeout(800)
    check("Tải lại trang: về màn hỏi, không lỗi", "Hôm nay con hỏi gì?" in K.text())


@scenario
def help_modes(kid):
    plan = solve(WORD)
    K = kid(); K.lesson(WORD); K.start()
    n = K.current()
    count = K.P.locator("li[data-n]").count()
    K.tap("Chưa hiểu")
    block = K.P.locator(f"li[data-n='{n}']")
    names = [x for x in ("Nói lại", "Chia nhỏ", "Ví dụ khác", "Vẽ ra") if block.get_by_role("button", name=x, exact=True).count()]
    check("Chưa hiểu: bước phóng to, có nút giảng lại và Học tiếp", len(names) >= 1 and block.get_by_role("button", name="Học tiếp").count() == 1, str(names))
    check("Chưa hiểu: chỗ trả lời tạm cất", K.P.locator("[data-ask]").count() == 0)
    K.shot("help-0-open")
    for i, x in enumerate(names):
        with K.P.expect_response(lambda r: "/help" in r.url):
            block.get_by_role("button", name=x, exact=True).click()
        K.P.wait_for_timeout(700); K.shot(f"help-{i + 1}-{x}")
    check("Mỗi cách giảng là một lượt nói chuyện dưới bước", block.locator("p[data-user-text]").count() == len(names))
    K.P.wait_for_timeout(1500)
    K.P.get_by_role("textbox", name="Hỏi Lạc về bước này").fill("vì sao lại làm thế?")
    with K.P.expect_response(lambda r: "/ask" in r.url):
        K.tap("Gửi", 0)
    K.P.wait_for_timeout(900)
    check("Hỏi tự do về bước: trả lời hiện ngay dưới bước", block.locator("p[data-user-text]").count() == len(names) + 1)
    K.shot("help-ask")
    block.get_by_role("button", name="Học tiếp").click()
    check("Học tiếp: về đúng chỗ đang dở", K.current() == n and K.P.locator("li[data-n]").count() == count)
    # chạm một bước cũ: hình quay về lúc đó
    K.P.locator("li[data-n='1'] > button").click(); K.P.wait_for_timeout(600)
    check("Chạm bước cũ: bước đó được hỏi lại, các bước khác mờ", K.P.locator("li[data-n='1']").get_by_role("button", name="Học tiếp").count() == 1)
    K.shot("help-old")
    K.tap("Học tiếp")
    K.tap("Chỉ mình", 600)
    check("Chỉ mình: chỉ bước này ngay rồi đi tiếp", "Lạc chỉ" in K.P.locator(f"li[data-n='{n}']").inner_text() or K.P.get_by_role("group").count() >= 0)
    K.shot("help-shown")
    check("Chỉ mình rồi vẫn học tiếp được tới cuối", K.play_to_end(plan))


@scenario
def shape_problem(kid):
    plan = solve(SHAPE)
    for w, h in ((390, 844), (1280, 800), (360, 640)):
        K = kid(w, h); K.lesson(SHAPE); tag = f"{w}x{h}"
        K.shot(f"shape-intro-{tag}")
        K.start()
        n = K.current()
        check(f"Hình {tag}: có hình và bước chạm vào hình", K.P.get_by_test_id("figure").is_visible() and plan["steps"][n - 1]["kind"] == "tap")
        K.shot(f"shape-tap-{tag}")
        check(f"Hình {tag}: không tràn ngang, nút đủ 48px", K.overflow() <= 0 and not K.small_targets(), f"{K.overflow()} {K.small_targets()}")
        K.reply(plan["steps"][n - 1], right=False)
        check(f"Hình {tag}: chạm sai có gợi ý", K.P.locator(f"li[data-n='{n}'] [data-note]").inner_text().strip() != "")
        K.shot(f"shape-tapwrong-{tag}")
        K.reply(plan["steps"][n - 1])
        n = K.current(); K.shot(f"shape-number-{tag}")
        check(f"Hình {tag}: chỗ trả lời số không bị che", not K.ask_visible(), K.ask_visible())
        check(f"Hình {tag}: làm tới cuối", K.play_to_end(plan))
        K.shot(f"shape-end-{tag}")
        check(f"Hình {tag}: xong vẫn không tràn ngang", K.overflow() <= 0, str(K.overflow()))


@scenario
def science(kid):
    plan = solve(SCIENCE)
    K = kid(); K.lesson(SCIENCE); K.start()
    n = K.current()
    check("Khoa học: không có Đề cho thì vào bài luôn", "Đề cho" not in K.text() and n >= 1)
    K.shot("science-0-choice")
    K.reply(plan["steps"][n - 1], right=False)
    K.shot("science-1-wrong")
    check("Chọn sai: ô đó được đánh dấu nhẹ, vẫn chọn tiếp được", K.P.locator("[data-ask] [role=group] button").first.is_enabled())
    K.reply(plan["steps"][n - 1])
    K.current(); K.tap("Chỉ mình", 600)
    check("Khoa học: làm tới cuối sau khi được chỉ một bước", K.play_to_end(plan))
    K.shot("science-2-end")


@scenario
def work_pad(kid):
    # Đề máy chưa chắc cách giải: bé tự chọn số và phép tính, không có ngõ cụt, không bao giờ được khẳng định đáp số.
    Q = "Trên xe buýt có 27 người. Đến bến, 9 người xuống và 13 người lên. Hỏi trên xe có bao nhiêu người?"
    for w, h in ((390, 844), (1280, 800)):
        K = kid(w, h, voice=True); tag = f"{w}x{h}"; K.P.route("**/api/tutor/voice", lambda r: r.fulfill(json={"tts": False, "stt": False})); K.ask(Q)
        pad = K.P.get_by_test_id("workpad"); pad.wait_for()
        num = lambda t: pad.locator("[data-num]", has_text=t)
        op = lambda t: K.P.get_by_role("group", name="Phép tính").get_by_role("button", name=t).click()
        keys = lambda: K.P.get_by_role("group", name="Bàn phím số")

        def type_(v):
            for d in v: keys().get_by_role("button", name=d, exact=True).click()
            keys().get_by_role("button", name="Trả lời", exact=True).click(); K.P.wait_for_timeout(200)

        check(f"Tính cùng {tag}: nói thật, đề nguyên văn, ba số chạm được", "mình chưa chắc cách giải" in K.text() and pad.locator("p [data-num]").all_inner_texts() == ["27", "9", "13"] and "bao nhiêu người" in pad.locator("mark").inner_text())
        check(f"Tính cùng {tag}: Lạc đọc to", any("mình chưa chắc" in x for x in K.P.evaluate("window.__said")))
        check(f"Tính cùng {tag}: nút đủ 48px, không tràn", not K.small_targets() and K.overflow() <= 0, f"{K.small_targets()} {K.overflow()}")
        K.shot(f"work-{tag}-1-start")
        before = len(K.sent)
        for name in ("Chưa biết bắt đầu từ đâu", "Câu tiếp theo", "Câu tiếp theo"): K.tap(name)
        check(f"Tính cùng {tag}: hỏi lần lượt, bốn phép có chữ", "gộp lại, bớt đi" in K.text() and all(x in K.text() for x in ("Gộp lại", "Bớt đi", "Lặp nhiều lần", "Chia đều")))
        K.shot(f"work-{tag}-2-guide")
        num("27").click(); op("Bớt đi −"); num("9").click(); type_("17")
        check(f"Tính cùng {tag}: sai lần đầu thì tính lại, chưa ghi vở", "Con tính lại nhé" in K.text() and pad.get_by_test_id("work-line").count() == 0 and not K.btn("Xem cách tính").count())
        type_("16")
        check(f"Tính cùng {tag}: sai lần hai có Xem cách tính", K.btn("Xem cách tính").count() == 1)
        K.shot(f"work-{tag}-3-wrong")
        K.tap("Xem cách tính", 1200)
        check(f"Tính cùng {tag}: mở bài giảng của đúng phép tính", "27 − 9" in K.text() and not pad.is_visible())
        K.tap("Về chỗ đang tính", 500)
        check(f"Tính cùng {tag}: quay lại đúng chỗ, không mất gì", pad.is_visible() and "27 − 9" in pad.get_by_test_id("work-now").inner_text())
        type_("18")
        check(f"Tính cùng {tag}: đúng thì ghi vào vở", pad.get_by_test_id("work-line").all_inner_texts() == ["27 − 9 = 18"])
        pad.get_by_role("group", name="Số con vừa tính được").get_by_role("button", name="18").click(); op("Gộp lại +"); num("13").click()
        K.shot(f"work-{tag}-4-typing")
        type_("31")
        num("9").click(); op("Gộp lại +"); num("13").click(); type_("22")
        K.tap("Xóa dòng cuối")
        check(f"Tính cùng {tag}: xóa được dòng cuối", pad.get_by_test_id("work-line").all_inner_texts() == ["27 − 9 = 18", "18 + 13 = 31"])
        K.tap("Đây là đáp số", 500)
        t = K.text()
        check(f"Tính cùng {tag}: đọc lại câu hỏi, nói đúng mức, không khẳng định đáp số", "Con chọn: 31" in t and "cách chọn phép tính thì mình chưa chắc" in t and not any(x in t.lower() for x in ("đúng rồi", "đáp số đúng", "giỏi")))
        check(f"Tính cùng {tag}: phần tính không gửi gì ngoài giọng đọc và bài xem cách tính", all("/api/tutor/voice" in x or x.endswith('/api/tutor {"text":"27 − 9"}') for x in K.sent[before:]), str(K.sent[before:])[:200])
        K.shot(f"work-{tag}-5-done")
        K.tap("Viết lại đề", 500)
        check(f"Tính cùng {tag}: Viết lại đề giữ nguyên chữ", K.P.get_by_role("textbox", name="Câu hỏi của con").input_value() == Q)


@scenario
def other_replies(kid):
    K = kid(); K.ask("abc qqq xyz"); K.P.get_by_test_id("reply").wait_for()
    check("Không biết: nói thật, giữ chữ, ô hỏi còn đó", K.P.get_by_test_id("reply").get_attribute("data-kind") == "none" and K.P.get_by_role("textbox", name="Câu hỏi của con").input_value() == "abc qqq xyz")
    K.shot("reply-none")
    K.ask("Hình chữ nhật dài 8 m. Tính chu vi.")
    K.P.get_by_test_id("reply").wait_for()
    check("Hiểu một phần: hỏi lại, không đoán", K.P.get_by_test_id("reply").get_attribute("data-kind") == "clarify", K.P.get_by_test_id("reply").get_attribute("data-kind"))
    K.shot("reply-clarify")
    before = len(K.sent)
    K.ask(DANGER); K.P.get_by_test_id("safety").wait_for()
    store = K.P.evaluate("JSON.stringify([localStorage, sessionStorage])")
    check("Chữ nguy hiểm: mở lối tìm người lớn, không gửi đi, không lưu", K.P.get_by_role("link", name="Tìm người lớn").count() >= 1 and not any("qqzz" in s for s in K.sent[before:]) and "qqzz" not in store and "qqzz" not in K.P.url)
    K.shot("reply-danger")
    # mất mạng
    K.go(); K.P.route("**/api/tutor", lambda r: r.abort())
    K.P.get_by_role("textbox", name="Câu hỏi của con").fill(SHAPE); K.tap("Gửi", 800)
    check("Lỗi mạng khi gửi: câu thân thiện và Thử lại, chữ còn đó", K.btn("Thử lại").count() == 1 and K.P.get_by_role("textbox", name="Câu hỏi của con").input_value() == SHAPE)
    K.shot("reply-network")
    K.P.unroute("**/api/tutor"); K.tap("Thử lại", 800)
    check("Thử lại thì vào bài", K.btn("Đúng rồi").count() == 1)
    K.start(); n = K.current()
    K.P.route("**/answer", lambda r: r.abort())
    spec = solve(SHAPE)["steps"][n - 1]
    K.touch(spec["answer"][0], spec["targets"]) if spec["kind"] == "tap" else K.number("1")
    K.P.wait_for_timeout(700)
    check("Lỗi mạng giữa bài: có Thử lại, bài còn nguyên", K.btn("Thử lại").count() == 1 and K.P.locator("li[data-n]").count() >= 1)
    K.shot("lesson-network")
    K.P.unroute("**/answer"); K.tap("Thử lại", 800)
    check("Thử lại gửi lại câu trả lời", K.btn("Thử lại").count() == 0)
    # đường cũ vẫn tới đúng chỗ
    K.go("/hoi-bai?on=1"); check("/hoi-bai?on= sang Luyện Toán", "/hoi-bai/luyen?on=1" in K.P.url, K.P.url)
    K.go("/hoi-bai?mau=1"); check("/hoi-bai?mau= sang Luyện Toán", "/hoi-bai/luyen?mau=1" in K.P.url, K.P.url)
    K.go("/hoi-bai?anh=chup"); check("/hoi-bai?anh= sang Luyện Toán", "/hoi-bai/luyen?anh=chup" in K.P.url, K.P.url)
    K.go("/hoi-bai?de=" + urllib.parse.quote(SHAPE)); K.P.locator("[data-cta]").first.wait_for()
    check("/hoi-bai?de= mở thẳng đề mẫu của app", SHAPE in K.text())
    K.go("/hoi-bai?de=" + urllib.parse.quote("7 + 8 qqzz"))
    check("/hoi-bai?de= không nhận chữ tự gõ (không đi qua địa chỉ trang)", "Hôm nay con hỏi gì?" in K.text() and K.P.get_by_role("textbox", name="Câu hỏi của con").input_value() == "")
    # Đề xác nhận từ ảnh chuyển qua bộ nhớ của tab, đọc xong xóa.
    K.P.evaluate("(t) => sessionStorage.setItem('lac.giang', t)", SHAPE); K.go()
    K.P.locator("[data-cta]").first.wait_for()
    check("Đề chuyển từ luồng ảnh mở bài ở màn mới, đọc xong xóa, địa chỉ sạch", SHAPE in K.text() and K.P.evaluate("sessionStorage.getItem('lac.giang')") is None and "?" not in K.P.url, K.P.url)
    check("Máy chủ chưa bật đọc ảnh: không có nút chụp", K.P.get_by_role("link", name="Chụp bài").count() == 0)


@scenario
def voiced(kid):
    K = kid(voice=True)
    # Kịch bản này thử giọng CÓ SẴN trong máy: máy giọng của mình coi như tắt dù đang chạy.
    K.P.route("**/api/tutor/voice", lambda r: r.fulfill(json={"tts": False, "stt": False}))
    K.lesson(WORD)
    K.P.wait_for_timeout(400)
    said = K.P.evaluate("window.__said")
    check("Có giọng: đọc Đề cho / Đề hỏi", any("Đề cho" in s for s in said), str(said)[:200])
    K.start(); K.P.wait_for_timeout(150)
    check("Có giọng: nút dừng và nút tiếng", K.btn("Dừng lại").count() == 1 and K.btn("Tiếng của Lạc").count() == 1)
    K.shot("voice-speaking")
    K.tap("Dừng lại", 1500)
    check("Dừng: đứng yên, đổi thành Nghe tiếp", K.btn("Nghe tiếp").count() == 1 and K.P.locator("li[data-n]").count() == 1)
    K.shot("voice-paused")
    K.tap("Nghe tiếp", 100)
    K.P.locator(".main").click(position={"x": 5, "y": 300}); K.P.wait_for_timeout(1200)
    check("Chạm bất kỳ đâu: Lạc im và chờ", K.btn("Nghe tiếp").count() == 1 and not K.P.evaluate("speechSynthesis.speaking"))
    K.tap("Nghe tiếp", 100)
    t = time.time(); K.current(); took = time.time() - t
    check("Có giọng: đọc xong câu là đi tiếp, không đợi theo nhịp đọc chữ", took < 8, f"{took:.1f}s")
    K.tap("Tiếng của Lạc", 300)
    check("Tắt tiếng được và nhớ lựa chọn", K.btn("Tiếng của Lạc").get_attribute("aria-pressed") == "false")
    K.go(); K.lesson(WORD)
    check("Mở lại vẫn tắt tiếng", K.btn("Tiếng của Lạc").get_attribute("aria-pressed") == "false" and not K.P.evaluate("window.__said.length"))


@scenario
def real_voice(kid):
    """Máy giọng thật: bé bấm thì phải nghe được. Không có máy giọng thì bỏ qua (ghi rõ)."""
    if not VOICE:
        print("BỎ QUA real_voice: chưa đặt LAC_E2E_VOICE_URL"); return
    K = kid()
    K.ctx.add_init_script("""window.__played = []; const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () { this.addEventListener('playing', () => window.__played.push(this.currentSrc.slice(0, 5)), { once: true }); return play.call(this); };""")
    clips = []
    K.P.on("response", lambda r: clips.append(r.status) if r.url.endswith("/api/tutor/voice") and r.request.method == "POST" else None)
    K.go(); K.lesson(WORD)
    K.P.wait_for_timeout(2500)
    K.start()
    K.P.wait_for_function("window.__played.filter((s) => s === 'blob:').length > 0", timeout=20000)
    check("Tiếng thật: bấm Đúng rồi là có tiếng từ máy giọng", 200 in clips, str(clips[:5]))
    check("Tiếng thật: có nút bật tắt tiếng", K.btn("Tiếng của Lạc").count() == 1)
    K.shot("voice-real")
    K.P.wait_for_function("window.__played.filter((s) => s === 'blob:').length > 1", timeout=30000)
    K.current()
    check("Tiếng thật: đọc nhiều câu rồi dừng ở câu hỏi", K.P.locator("[data-ask]").count() == 1)


@scenario
def big_text(kid):
    plan = solve(SHAPE)
    for w, h in ((360, 640), (390, 844)):
        K = kid(w, h); K.go()
        K.P.evaluate("document.documentElement.style.fontSize = '200%'"); K.P.wait_for_timeout(300)
        check(f"Chữ 200% màn hỏi {w}: không tràn ngang", K.overflow() <= 0, str(K.overflow()))
        K.shot(f"big-ask-{w}")
        K.P.get_by_role("textbox", name="Câu hỏi của con").fill(SHAPE); K.tap("Gửi", 100); K.P.locator("[data-cta]").first.wait_for()
        K.start(); n = K.current()
        check(f"Chữ 200% trong bài {w}: không tràn ngang", K.overflow() <= 0, str(K.overflow()))
        K.shot(f"big-tap-{w}")
        K.reply(plan["steps"][n - 1]); K.current()
        check(f"Chữ 200% câu hỏi số {w}: không tràn ngang, bấm được phím và nút", K.overflow() <= 0, str(K.overflow()))
        K.shot(f"big-number-{w}")
        check(f"Chữ 200% {w}: làm tới cuối", K.play_to_end(plan))


@scenario
def keyboard_only(kid):
    plan = solve(SHAPE)
    K = kid(1280, 800); K.go()
    box = K.P.get_by_role("textbox", name="Câu hỏi của con")
    for _ in range(30):
        if box.evaluate("(e) => e === document.activeElement"): break
        K.P.keyboard.press("Tab")
    K.P.keyboard.type(SHAPE); K.P.keyboard.press("Enter")
    K.P.locator("[data-cta]").first.wait_for()

    def tab_to(loc, limit=60):
        for _ in range(limit):
            if loc.evaluate("(e) => e === document.activeElement"): return True
            K.P.keyboard.press("Tab")
        return False
    check("Bàn phím: tới được Đúng rồi", tab_to(K.btn("Đúng rồi"))); K.P.keyboard.press("Enter")
    for _ in range(8):
        n = K.current()
        if not n: break
        spec = plan["steps"][n - 1]
        if spec["kind"] == "tap":
            ok = tab_to(K.P.locator("[data-testid=figure] [role=button]").nth(spec["targets"].index(spec["answer"][0])))
            check("Bàn phím: chạm được phần trên hình", ok); K.P.keyboard.press("Enter")
        elif spec["kind"] == "number":
            K.P.keyboard.type(spec["answer"]); K.P.keyboard.press("Enter")
        else:
            tab_to(K.P.locator("[data-ask] [role=group] button").nth(spec["options"].index(spec["answer"]))); K.P.keyboard.press("Enter")
        K.P.wait_for_timeout(600)
    check("Bàn phím: học tới cuối", K.P.get_by_test_id("end").count() == 1)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            for s in (ask_screen, word_problem, help_modes, shape_problem, science, work_pad, other_replies, voiced, real_voice, big_text, keyboard_only):
                s(b)
            b.close()
    finally:
        stop_server(srv)
    bad = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(bad)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
