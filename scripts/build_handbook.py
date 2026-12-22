"""Render selected trusted local docs and snapshot tasks. See docs/00-readme.md."""
from pathlib import Path
import os,re,json,csv,base64
from playwright.sync_api import sync_playwright
p=Path('docs')
t=Path(os.environ.get('LAC_DOC_TOOLS', str(Path(os.environ.get('TEMP','/tmp'))/'lac-docs-1221')))
def part(i,start='',end=''):
 s=next(p.glob(f'{i:02}-*.md')).read_text(encoding='utf-8')
 return s[s.index(start):s.index(end,s.index(start)) if end else None].strip()
from graphlib import TopologicalSorter

# Keep the original IDs for traceability. Assignment and scope now come from 23.
with (p/'phan-cong.csv').open(encoding='utf-8-sig') as file:
    legacy = {r[0]: r for r in list(csv.reader(file))[1:]}
features = json.loads(Path('.harness/features.json').read_text(encoding='utf-8'))
groups = {f['id']: f['depends_on'] for f in features['features']}
plan = part(23)
rows = []
owners = {}
waits = {}
tickets = re.compile(
    r'^- \[([ xX])\] \*\*(\w+) · (.+?)\*\* \((\d+)h\)\n'
    r'  - (.+?) · Kiểm ([ABC]) · Chờ phiếu (.+)\n'
    r'  - Bàn giao — (.+)\n  - Đạt khi — (.+)$', re.M)
for owner, block in re.findall(r'^## Người ([ABC]) .*?\n(.*?)(?=^## Người |\Z)',plan,re.M|re.S):
    for tick, code, name, hours, role, reviewer, wait, output, ok in tickets.findall(block):
        assert owner != reviewer and code not in owners, code
        owners[code] = owner
        waits[code] = re.findall(r'(\w+) \(([ABC])\)',wait)
        assert wait == (', '.join(f'{i} ({a})' for i,a in waits[code]) or '—'), code
        group = {'T':'Thử nghiệm','V':'Voice'}.get(code[0],code[:3])
        parent = ', '.join(groups.get(group,[]))
        if code.startswith('B'):
            assert f'Chờ nhóm {parent}' in block.split(f'**{code} ·')[0].rsplit('### ',1)[1], code
        old = legacy.get(code)
        criteria = old[14] if old else group
        docs = old[15] if old else {'T':'22, 08','V':'06, 09','B03':'04, 13, 18','B08':'06, 13','B10':'04, 13, 20','B16':'08'}[code[0] if code[0] in 'TV' else group]
        state = 'Đã đánh dấu ở 23' if tick.strip() else ('Sẵn sàng' if parent=='H00' and wait=='—' else '')
        rows.append([code,name,role,state,owner,'','',hours,reviewer,output,ok,
                     '' if wait=='—' else wait,group,parent,criteria,docs,''])
assert len(rows)==plan.count('- [')==88 and (legacy.keys()-{'B10e','B10f','B10g','B10h'})<=owners.keys()
for code, refs in waits.items():
    assert all(owners[i]==a for i,a in refs), code
graph = {k:[i for i,_ in refs]+[i for i in owners if i[:3] in groups.get(k[:3],[])]
         for k,refs in waits.items()}
order = list(TopologicalSorter(graph).static_order())
rows.sort(key=lambda r: (r[0][0], {'B17':14.5}.get(r[12],int(r[0][1:3])) if r[0][0]=='B' else 0,order.index(r[0])))
gid=0
with sync_playwright() as pl:
 browser=pl.chromium.launch(channel='msedge',headless=True)
 pg=browser.new_page(offline=True,viewport={'width':1400,'height':900})
 for q in ['marked/lib/marked.umd.js','mermaid/dist/mermaid.min.js']:pg.add_script_tag(path=str(t/'node_modules'/q))
 pg.evaluate("""()=>mermaid.initialize({startOnLoad:false,theme:'base',themeVariables:{fontFamily:'Arial',fontSize:'16px',primaryColor:'#e5f5f2',primaryTextColor:'#11384a',primaryBorderColor:'#2c8a86',lineColor:'#467489',secondaryColor:'#ffebbc',tertiaryColor:'#fff9e7'},flowchart:{htmlLabels:false,rankSpacing:40,nodeSpacing:22}})""")
 def md(src):
  global gid
  res=pg.evaluate('s=>marked.parse(s)',src)
  def render(m):
   global gid
   import html
   gid+=1
   svg=pg.evaluate("async ([s,id])=>(await mermaid.render(id,s)).svg",[html.unescape(m[1]),'chart'+str(gid)])
   return '<div class="diagram">'+svg+'</div>'
  return re.sub(r'<pre><code class="language-mermaid">([\s\S]+?)</code></pre>',render,res).replace('<table>','<div class="scroll"><table>').replace('</table>','</table></div>')
 def more(title,src):return '<details><summary>'+title+'</summary>'+md(src)+'</details>'
 entries=[
 ('muctieu','Bài toán',md(part(2,'## Bài toán','## Yêu cầu chức năng'))+more('F01 – F15 · Các yêu cầu của phương án 0.3',part(2,'## Yêu cầu chức năng','## Luồng và'))+more('Quy tắc chuyển trạng thái việc gia đình',part(2,'## Quy tắc nhiệm vụ','## Quy tắc học tập'))),
 ('demo','Trải nghiệm',md(part(22,'## Một hành trình','## 1.'))+md(part(8,'## Kịch bản thử','## Kịch bản demo'))),
 ('db','Dữ liệu & DB',md(part(5,'## Kiến trúc dữ liệu','## Mô hình'))+more('Từ điển dữ liệu · Gia đình, công việc và phiên',part(5,'## Mô hình','## Bốn lớp'))+more('Sơ đồ khóa ngoại · Danh mục Toán, bằng chứng và gợi ý',part(18,'## Sơ đồ','## 4.'))+more('Giao dịch, tính lại và xóa',part(18,'## 4.','## 5.'))+more('Thời hạn lưu, thu hồi và phục hồi',part(5,'## Retention','## Sự kiện đo'))),
 ('ai','Agent & API',md(part(13,'## Kiến trúc agent','## Runtime'))+more('Kiến trúc hệ thống và ranh giới module',part(4,'## Kiến trúc MVP','## Xử lý'))+more('API nền tảng',part(4,'## API dự kiến','## Bảo vệ phiên'))+more('API học tập',part(18,'## 5.'))+more('Trình tự gọi agent và hợp đồng dữ liệu',part(20,'## 2.','## 3.'))+more('M01 – M16 · Các ca kiểm thử cần xây',part(20,'## 3.','## 4.'))),
 ('viec','Việc theo vai trò','@BOARD@'+more('Trách nhiệm và bàn giao',part(7,'## Phân công cho ba người','## Giao việc'))+more('Bảy việc đầu của B01',part(7,'## Giao việc','## Cách lập'))+more('Phụ thuộc và điều kiện nghiệm thu nhóm',part(7,'## Backlog','## Lát cắt')))]
 browser.close()
assert gid==7, 'Check Mermaid sections before publishing a new snapshot.'
nav=''.join(f'<a href="#{id}">{n}</a>' for id,n,_ in entries)
body=''.join(f'<section id="{id}">{s}</section>' for id,_,s in entries)
img=base64.b64encode(Path('web/public/lac/avatar.webp').read_bytes()).decode()
result="""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lạc · Sổ tay sản phẩm</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#193747;background:#f4f5f1;font:16px/1.55 "Segoe UI",Arial,sans-serif}main,nav,header{width:min(1140px,96%);margin:auto}header{display:flex;align-items:center;gap:22px;padding:24px 16px 16px}header img{width:88px;border-radius:50%}small,.muted{color:#516677}h1,h2,h3,p{margin:0 0 14px}h1{margin:0;font-size:30px;letter-spacing:-.7px}h2{font-size:25px}h3{margin-top:24px}header small{color:#af3926;font-weight:700;letter-spacing:1px}nav{display:flex;gap:6px;flex-wrap:wrap;padding:8px 0}a{color:#086b69}nav a,button,select,input{padding:10px 14px;background:white;border:1px solid #dbe1df;color:#183747;border-radius:10px;font:inherit}nav a{text-decoration:none;font-weight:600}nav .active,button{background:#123d4c;color:white}button,summary,select,input[type=checkbox]{cursor:pointer}section{overflow-wrap:anywhere;display:none;background:white;border:1px solid #e1e5df;border-radius:18px;padding:clamp(14px,3vw,36px);margin:8px 0 44px}section.show{display:block}summary{font-weight:650;color:#125959;padding:14px 4px}details{min-width:0;max-width:100%;border-top:1px solid #dde5e4}details[open]{padding-bottom:14px}table{width:100%;font-size:15px;border-collapse:collapse;min-width:730px}th{text-align:left;background:#164654;color:white}td,th{padding:12px;vertical-align:top;overflow-wrap:anywhere}td{border-bottom:1px solid #dde6e5}tr:nth-child(even){background:#f3f8f7}.scroll,.diagram,pre{overflow:auto;margin-bottom:20px;border-radius:10px}.diagram{background:#fafbf8;padding:16px}.diagram svg{margin:auto;display:block;min-width:660px}pre{background:#eef5f5;padding:16px}.filters,.task{display:flex;gap:10px;align-items:start;flex-wrap:wrap}.filters{background:#eff5f2;border-radius:12px;padding:12px;align-items:center}.filters>*{max-width:100%}.task{align-items:baseline;border-top:1px solid #dde5e4;padding:7px 0}.task details{flex:1;min-width:0;border:0}.task summary{padding:7px 0;color:#173747}summary small{display:block;margin:4px 0 0 18px;font-weight:400}input[type=checkbox]{width:21px;height:21px;accent-color:#087672;align-self:flex-start;margin:9px 3px}.done summary{color:#087672}.tag{color:#a63b22;font-weight:700;margin-right:8px}#count{font-weight:bold;margin:15px 0}#warn{color:#ab401e}.task p{margin:5px 0}progress{width:100%;accent-color:#128377}#query{flex:1;min-width:125px}
@media(max-width:640px){header img{width:50px}header{gap:10px;padding:16px 4px}h1{font-size:21px}header small{font-size:10px}header .muted{font-size:13px}nav a{font-size:14px;padding:7px 10px}h2{font-size:21px}.filters>*{width:100%}.filters label{display:flex;align-items:center;gap:6px}.diagram{padding:4px}.diagram svg{min-width:640px}}
.diagram svg .edgeLabel rect.background{fill:#fff3cf!important}.diagram svg .edgeLabel text tspan{fill:#193747!important}.diagram svg[aria-roledescription="er"]{min-width:1020px} @media print{body{background:white;font-size:12px}nav,.filters,button{display:none}section{display:block;break-before:page;border:none;padding:0}section:first-child{break-before:auto}.scroll,pre{overflow:visible;white-space:normal}table{min-width:0;font-size:11px}tr,svg,.task{break-inside:avoid}.diagram svg{min-width:0;max-height:85vh}td,th{padding:5px}}
</style></head><body><header><img alt="Lạc" src="data:image/webp;base64,"""+img+""""><div><small>LẠC &nbsp; / &nbsp; 21.12.2026 &nbsp; • &nbsp; BẢN THỬ</small><h1>Sổ tay sản phẩm</h1><div class="muted">Web dùng dữ liệu giả. Kiến trúc và thử nghiệm đang đề xuất.</div></div></header><nav>"""+nav+"""</nav><main>"""+body+"""</main>"""

board="""<h2>Việc theo vai trò</h2><p><a href="23-chia-task.md">Checklist chung 23</a> · 67 việc chính, 14 thử nghiệm, 4 Voice tùy chọn. Mở từng dòng để xem điều kiện đạt. Dấu tích lưu trên trình duyệt này, không cập nhật file 23 hay harness. Kiểm tra nhóm chờ trước khi nhận việc. Tải CSV để giữ bản sao.</p>
<div class="filters"><select id="person" aria-label="Người làm"><option value="">Người làm</option></select><select id="reviewer" aria-label="Người kiểm"><option value="">Người kiểm</option></select><select id="role" aria-label="Vai trò"><option value="">Tất cả vai trò</option></select><select id="group" aria-label="Nhóm"><option value="">Mọi nhóm</option></select><input id="query" type="search" placeholder="Tìm việc hoặc mã…" aria-label="Tìm việc"><label><input id="openOnly" type="checkbox"> Còn làm</label><button id="save">Tải CSV</button></div>
<div id="warn" role="alert"></div><div id="count" aria-live="polite"></div><progress id="meter" max="88" value="0"></progress><div id="tasks"></div>"""
result=result.replace('@BOARD@',board)+"""<script>
const data="""+json.dumps(rows,ensure_ascii=False).replace('<',r'\u003c')+r""";
const $=id=>document.getElementById(id), key='lac.check.v1', done=new Set();
function switchTab(){
 const id=[...document.querySelectorAll('section')].some(s=>s.id===location.hash.slice(1))?location.hash.slice(1):'muctieu';
 document.querySelectorAll('section').forEach(s=>s.classList.toggle('show',s.id===id));
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id));window.scrollTo(0,0)
}
window.onhashchange=switchTab;switchTab();
const warning=()=>$('warn').textContent='Không lưu được trạng thái trong trình duyệt. Tải CSV trước khi đóng trang.';
try{for(const i of JSON.parse(localStorage.getItem(key)||'[]'))if(data.some(r=>r[0]===i))done.add(i)}catch{warning()}
for(const [sel,col] of [['person',4],['reviewer',8],['role',2],['group',12]])for(const v of new Set(data.map(r=>r[col])))$(sel).add(new Option(v,v));
function node(parent,tag,txt,cls){const el=document.createElement(tag); el.textContent=txt; el.className=cls||'';parent.append(el);return el}
for(const [id,name,role,state,owner,,,hours,review,output,accept,wait,group,groups,criteria,refs] of data){
 const line=node($('tasks'),'div','','task');line.id='row'+id;
 const box=node(line,'input','');box.type='checkbox';box.checked=done.has(id);box.setAttribute('aria-label','Đánh dấu '+id+' '+name);
 const detail=node(line,'details',''),title=node(detail,'summary','');
 node(title,'span',id,'tag');title.append(name);node(title,'small',owner+' · '+role+'   ·   Kiểm tra bởi '+review+(hours?'   ·   Dự kiến '+hours+' giờ':'')+(state==='Sẵn sàng'?'   ·   7 việc đầu':''));
 for(let [a,b] of [['Chờ nhóm',groups],['Chờ phiếu',wait],['Bàn giao',output],['Đạt khi',accept],['Tiêu chí',criteria],['Đọc docs',refs]])if(b&&b!=='H00'&&!(a==='Bàn giao'&&b===name)){let p=node(detail,'p','');node(p,'strong',a+' · ');p.append(b)}
 box.onchange=()=>{if(box.checked)done.add(id);else done.delete(id);try{localStorage.setItem(key,JSON.stringify([...done]))}catch{warning()}filter()};
}
function filter(){
 let n=0,c=0;
 for(const r of data){let id=r[0],el=$('row'+id),v=(!$('person').value||r[4]===$('person').value)&&(!$('reviewer').value||r[8]===$('reviewer').value)&&(!$('role').value||r[2]===$('role').value)&&(!$('group').value||r[12]===$('group').value)&&(!$('openOnly').checked||!done.has(id))&&r.join(' ').toLowerCase().includes($('query').value.toLowerCase().trim());
 el.style.display=v?'flex':'none';el.classList.toggle('done',done.has(id));if(v){n++;if(done.has(id))c++}}
 $('count').textContent=n+' phiếu đang hiện · '+c+' đã đánh dấu trong bộ lọc · '+done.size+'/88 toàn bảng';$('meter').value=done.size;
}
for(const id of ['person','reviewer','role','group','openOnly','query'])$(id).oninput=filter;filter();
$('save').onclick=()=>{
 const rows=[['Mã','Tên việc','Người làm','Giờ','Vai trò','Nhóm','Đã đánh dấu cá nhân','Người kiểm','Việc chờ','Nhóm chờ','Bàn giao','Đạt khi','Đọc docs'],...data.map(r=>[r[0],r[1],r[4],r[7],r[2],r[12],done.has(r[0])?'Có':'Chưa',r[8],r[11],r[13],r[9],r[10],r[15]])];
 const a=document.createElement('a');a.download='lac-88-phieu.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
</script></body></html>"""
(p/'lac.html').write_text(result,encoding='utf-8')



# Read-only export of the shared Markdown checklist. Never overwrite the team's original workbook.
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from textwrap import wrap

book = Workbook()
book.remove(book.active)
headers = ['Mã','Người làm','Kiểm','Giờ','Nhóm','Vai trò','Việc','Chờ phiếu','Chờ nhóm','Bàn giao','Đạt khi','Đọc docs','Đã tích ở 23']
widths = [11,14,10,9,17,15,38,27,24,59,58,21,17]
for person in ('Tất cả','A','B','C'):
    sheet = book.create_sheet(person)
    selected = [r for r in rows if person=='Tất cả' or r[4]==person]
    sheet.append([f'LẠC   /   {person}   •   {len(selected)} phiếu   •   Cập nhật tiến độ chung trong 23-chia-task.md'])
    sheet.merge_cells('A1:M1')
    sheet.append(headers)
    sheet.freeze_panes = 'C3'
    sheet.sheet_view.showGridLines = False
    for index,width in enumerate(widths,1):
        sheet.column_dimensions[get_column_letter(index)].width = width
    for r in selected:
        sheet.append([r[0],r[4],r[8],int(r[7]),r[12],r[2],r[1],r[11],r[13],r[9],r[10],r[15],
                      'Có' if r[3]=='Đã đánh dấu ở 23' else 'Chưa'])
    sheet.auto_filter.ref = f'A2:M{sheet.max_row}'
    for idx,row in enumerate(sheet.rows,1):
        bg = ('14394C' if idx==1 else '14635F') if idx<=2 else ('EFF7F4' if idx%2 else 'FFFFFF')
        sheet.row_dimensions[idx].height = 32 if idx<=2 else max(55,20*max(
            len(wrap(str(cell.value),w-5)) for cell,w in zip(row,widths))+14)
        for cell in row:
            cell.fill = PatternFill('solid',fgColor=bg)
            cell.font = Font(name='Calibri',size=11,bold=idx<=2 or cell.column==1,
                             color='FFFFFF' if idx<=2 else '173747')
            cell.alignment = Alignment(vertical='center', wrap_text=True)
book.save(p/'23-phan-cong.xlsx')
