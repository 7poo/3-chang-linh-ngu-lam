// R2: sinh đố bằng mã từ dữ liệu có sẵn. Chỉ đọc repo. Chạy: node gen.mjs
import {pathToFileURL} from 'url';
const root=decodeURIComponent(new URL('../../../../web', import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/,'');
const imp=p=>import(pathToFileURL(root+'/'+p).href);
const {THINGS,ATTRS,QUESTIONS}=await imp('lib/companion/games/doanvat.ts');
const {RIDDLES}=await imp('lib/companion/games/caudo.ts');
const {WORDS}=await imp('lib/companion/games/noitu.ts');
const {rng,shuffle,pick}=await imp('lib/companion/games/common.ts');
const short=a=>QUESTIONS.find(q=>q[0]===a)[2];
const v=(t,a)=>t.values[a];
const R=rng(7);
const five=(list)=>shuffle(list,rng(11)).slice(0,5);
const head=s=>console.log('\n=== '+s+' ===');

// 1. KẺ LẠC LOÀI: 4 vật, 3 cùng có (hoặc không) một đặc điểm, 1 khác. Duy nhất: không đặc điểm nào khác tách ra vật KHÁC.
// Đặc điểm "luc" loại cả câu.
const splits=(four,a)=>{const x=four.map(t=>v(t,a)); if(x.includes('luc'))return 'mo'; const y=x.filter(s=>s==='co').length; return y===3?x.indexOf('khong'):y===1?x.indexOf('co'):-1;};
const odd=new Map(); let tried=0,rej=0;
for(let i=0;i<400000;i++){
  const a=pick(ATTRS,R);
  const yes=THINGS.filter(t=>v(t,a)==='co'), no=THINGS.filter(t=>v(t,a)==='khong');
  if(yes.length<3||!no.length)continue;
  const four=shuffle([...shuffle(yes,R).slice(0,3),pick(no,R)],R); if(process.env.SAME){const cat=t=>['dv','qua','do','noi'].find(k=>v(t,k)==='co'); if(new Set(four.map(cat)).size!==1)continue;}
  const o=splits(four,a); tried++;
  const others=ATTRS.map(b=>splits(four,b)).filter(s=>typeof s==='number'&&s>=0&&s!==o);
  // đặc điểm "lúc có lúc không" tách được ra vật khác cũng coi là mơ hồ
  const soft=ATTRS.some(b=>{const x=four.map(t=>v(t,b)==='khong'?0:1);const y=x.reduce((p,q)=>p+q,0);const s=y===3?x.indexOf(0):y===1?x.indexOf(1):-1;return s>=0&&s!==o});
  if(others.length||soft){rej++;continue;}
  const k=a+'|'+four[o].id; if(!odd.has(k))odd.set(k,{a,four,o});
}
head('KẺ LẠC LOÀI');
console.log('thử',tried,'loại vì mơ hồ',(rej/tried*100).toFixed(1)+'%','| cặp (luật, vật lạc) khác nhau',odd.size,'| số luật khác nhau',new Set([...odd.values()].map(p=>p.a)).size);
for(const p of five([...odd.values()]))console.log('-',p.four.map(t=>t.name).join(' · '),'=>',p.four[p.o].name,'(3 kia:',short(p.a),v(p.four[p.o],p.a)==='co'?'thì không':'',')');

// 2. THÁM TỬ: 6 nghi phạm, manh mối có/không, đúng 1 vật khớp, bộ manh mối tối giản (bỏ câu nào cũng còn >=2).
const CLUE_SAY=(a,ans)=>(ans==='co'?'CÓ: ':'KHÔNG: ')+short(a);
const det=new Map(); let fail=0;
for(let i=0;i<6000;i++){
  const kind=pick(['dv','qua','do','noi'],R);
  const pool=THINGS.filter(t=>v(t,kind)==='co'); if(pool.length<6)continue;
  const six=shuffle(pool,R).slice(0,6), secret=six[0];
  let left=six, clues=[];
  for(const a of shuffle(ATTRS,R)){
    const s=v(secret,a); if(s==='luc')continue;
    if(left.some(t=>v(t,a)==='luc'))continue;
    const nx=left.filter(t=>v(t,a)===s);
    if(nx.length<left.length && left.length-nx.length<=3){left=nx;clues.push([a,s]);}
    if(left.length===1)break;
  }
  if(left.length!==1){fail++;continue;}
  clues=clues.reduce((cs,c)=>{const w=cs.filter(x=>x!==c);return six.filter(t=>w.every(([a,s])=>v(t,a)===s)).length===1?w:cs},clues);
  if(clues.length<2||clues.length>4)continue;
  const sols=six.filter(t=>clues.every(([a,s])=>v(t,a)===s)); if(sols.length!==1)throw new Error('sai');
  const k=secret.id+'|'+clues.map(c=>c.join(':')).sort().join(',');
  det.set(k,{six:shuffle(six,R),secret,clues});
}
head('THÁM TỬ MANH MỐI');
console.log('vụ khác nhau (thủ phạm + bộ manh mối)',det.size,'| thủ phạm khác nhau',new Set([...det.values()].map(d=>d.secret.id)).size,'(trần =',THINGS.length,') | không giải được duy nhất',fail);
for(const d of five([...det.values()]))console.log('- trong',d.six.map(t=>t.name).join(', '),'\n    ',d.clues.map(c=>CLUE_SAY(...c)).join(' ; '),'=>',d.secret.name);

// 3. THANG TỪ: đi từ từ A tới từ B bằng nối từ, k bước; đường ngắn nhất đúng bằng k và DUY NHẤT.
const by=new Map(); for(const w of WORDS){const h=w.split(' ')[0];(by.get(h)??by.set(h,[]).get(h)).push(w);}
const tail=w=>w.split(' ')[1];
const ladders={2:0,3:0,4:0}, sample={2:[],3:[],4:[]};
for(const s of WORDS){
  let fr=[s], dist=new Map([[s,0]]), ways=new Map([[s,1]]), par=new Map();
  for(let d=1;d<=4;d++){const nx=[];for(const w of fr)for(const u of by.get(tail(w))??[]){if(!dist.has(u)){dist.set(u,d);ways.set(u,ways.get(w));par.set(u,w);nx.push(u)}else if(dist.get(u)===d)ways.set(u,ways.get(u)+ways.get(w));}
    if(d>=2)for(const u of nx)if(ways.get(u)===1){ladders[d]++; if(R()<0.002&&sample[d].length<300){const p=[u];while(p[0]!==s)p.unshift(par.get(p[0]));sample[d].push(p)}}
    fr=nx;}
}
head('THANG TỪ');
console.log('từ trong từ điển',WORDS.length,'tiếng đầu',by.size,'| thang duy nhất theo số bước',ladders);
for(const p of five([...sample[2],...sample[3]]))console.log('-',p[0],'-> ? ->',p.at(-1),' (đáp:',p.join(' → '),')');

// 4. Ô CHỮ: gợi ý = câu đố, đáp án = lõi (bỏ loại từ), bỏ dấu; đan 5 từ, không chạm cạnh sai.
const strip=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z]/g,'').toUpperCase();
const LEAD=/^(con|cái|quả|trái|chiếc|cây|hoa|bông|quyển|cuốn|đôi|hạt|lá|ngọn|tấm|cục) /;
const words=RIDDLES.map(r=>({id:r.id,q:r.q,ans:r.answer,w:strip(r.answer.replace(LEAD,''))})).filter(x=>x.w.length>=3&&x.w.length<=10);
function place(grid,w,r,c,d){const[dr,dc]=d?[1,0]:[0,1];let cross=0;
  if(grid.has((r-dr)+','+(c-dc))||grid.has((r+dr*w.length)+','+(c+dc*w.length)))return -1;
  for(let i=0;i<w.length;i++){const y=r+dr*i,x=c+dc*i,g=grid.get(y+','+x);
    if(g){if(g!==w[i])return -1;cross++;}else if(grid.has((y+dc)+','+(x+dr))||grid.has((y-dc)+','+(x-dr)))return -1;}
  return cross;}
function cross(seed){const R=rng(seed);const list=shuffle(words,R);const grid=new Map(),done=[];
  const put=(e,r,c,d)=>{for(let i=0;i<e.w.length;i++)grid.set((r+(d?i:0))+','+(c+(d?0:i)),e.w[i]);done.push({...e,r,c,d})};
  put(list[0],0,0,0);
  for(const e of list.slice(1)){if(done.length>=5)break;let ok=null;
    for(const p of shuffle(done,R)){const d=p.d?0:1;for(let i=0;i<p.w.length&&!ok;i++)for(let j=0;j<e.w.length&&!ok;j++)if(p.w[i]===e.w[j]){const r=p.d?p.r+i:p.r-j,c=p.d?p.c-j:p.c+i;if(place(grid,e.w,r,c,d)===1)ok=[r,c,d]}}
    if(ok)put(e,...ok);}
  return {grid,done};}
const sets=new Map();let short5=0;for(let s=1;s<=5000;s++){const x=cross(s);if(x.done.length<5){short5++;continue}sets.set(x.done.map(e=>e.id).sort().join(),x)}
head('Ô CHỮ');
console.log('từ dùng được',words.length,'| bộ 5 từ khác nhau (5000 seed)',sets.size,'| seed không đan đủ',short5,'| nhưng gợi ý chỉ có',words.length,'câu nên tối đa ~',Math.floor(words.length/5),'ô chữ không lặp gợi ý');
for(const x of five([...sets.values()])){const ks=[...x.grid.keys()].map(k=>k.split(',').map(Number));const mr=Math.min(...ks.map(k=>k[0])),mc=Math.min(...ks.map(k=>k[1])),Mr=Math.max(...ks.map(k=>k[0])),Mc=Math.max(...ks.map(k=>k[1]));
  console.log('- '+x.done.map(e=>e.w+'('+e.ans+')').join(' '));for(let r=mr;r<=Mr;r++)console.log('    '+Array.from({length:Mc-mc+1},(_,i)=>x.grid.get(r+','+(c=>c)(mc+i))??'·').join(' '));}

// 5. SUDOKU 4x4 hình: đếm lớp khác nhau thật (đối xứng + đổi ký hiệu)
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
const grids=[];(function go(g){if(g.length===16){grids.push(g.join(''));return}const i=g.length,r=i>>2,c=i%4;for(let n=1;n<=4;n++){if(g.some((x,j)=>x===n&&((j>>2)===r||j%4===c||((j>>3)===(r>>1)&&((j%4)>>1)===(c>>1)))))continue;go([...g,n])}})([]);
const ax=[];for(const a of [[0,1],[1,0]])for(const b of [[0,1],[1,0]])for(const s of [[0,1],[1,0]])ax.push(s.flatMap(k=>(k?b:a).map(i=>k*2+i)));
const canon=g=>{let best=null;for(const R_ of ax)for(const C of ax)for(const tr of [0,1]){const h=[];for(let r=0;r<4;r++)for(let c=0;c<4;c++){const[y,x]=tr?[c,r]:[r,c];h.push(g[R_[y]*4+C[x]])}const m=new Map();const s=h.map(d=>m.get(d)??m.set(d,m.size+1).get(d)).join('');if(!best||s<best)best=s}return best};
head('SUDOKU 4x4');console.log('lưới hợp lệ',grids.length,'| khác nhau thật sau đối xứng + đổi hình',new Set(grids.map(canon)).size);
