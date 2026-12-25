const W=new URL("../../../../web/lib/", import.meta.url).href;
const {ALL}=await import(W+"companion/content/all.ts");
const {invite}=await import(W+"companion/director.ts");
const E=await import(W+"companion/engine.ts");
const C=await import(W+"companion/games/common.ts");
const CD=await import(W+"companion/games/caudo.ts");
const FA=await import(W+"companion/games/thathaybia.ts");
const DV=await import(W+"companion/games/doanvat.ts");
const NT=await import(W+"companion/games/noitu.ts");
const {LINES}=await import(W+"companion/games/lines.ts");
const {pickFour}=await import(W+"self-pick.ts");

const DAY0=Date.parse("2026-12-25T00:00:00Z"), DAYS=60;
const dstr=i=>new Date(DAY0+i*864e5).toISOString().slice(0,10);
const invScripts=ALL.filter(s=>["phieu-luu","vi-sao","day-lac"].includes(s.activity));
const act=a=>ALL.filter(s=>s.activity===a);
const POOL={"phieu-luu":8,"vi-sao":16,"day-lac":12,"noi-voi-lac":11,"tap-noi":8,"cau-do":64,"that-hay-bia":41,"doan-vat":81};
const MIN={"phieu-luu":6,"vi-sao":3,"day-lac":4,"noi-voi-lac":4,"tap-noi":5,"cau-do":4,"that-hay-bia":4,"doan-vat":3,"noi-tu":4};

const P={
 A_8t:{name:"A: 8t, 10p/ngày, hay nghe Lạc rủ",min:10,follow:.8,skill:.45,w:{"phieu-luu":3,"vi-sao":2,"day-lac":2,"cau-do":2,"doan-vat":2,"noi-tu":.5,"that-hay-bia":1,"noi-voi-lac":.3,"tap-noi":.3},days:()=>true,abandon:.08},
 B_10t:{name:"B: 10t thích đố",min:10,follow:.3,skill:.7,w:{"cau-do":4,"that-hay-bia":3,"doan-vat":3,"noi-tu":2,"phieu-luu":1,"vi-sao":1,"day-lac":.3},days:()=>true,abandon:.03},
 C_12t:{name:"C: 12t chê trẻ con",min:8,follow:.2,skill:.8,w:{"noi-tu":3,"that-hay-bia":3,"phieu-luu":1,"doan-vat":1,"vi-sao":1,"noi-voi-lac":1,"cau-do":.5},days:()=>true,abandon:.2},
 D_bai:{name:"D: chỉ hỏi bài",min:10,follow:0,skill:.5,w:{},days:()=>true,abandon:0},
 E_2x:{name:"E: 2 lần/tuần, 15p",min:15,follow:.7,skill:.55,w:{"phieu-luu":3,"cau-do":2,"doan-vat":2,"vi-sao":2,"day-lac":1,"that-hay-bia":1},days:d=>d%7===1||d%7===4,abandon:.1},
};

function sim(p,seed,over={}){
  p={...p,...over};
  const rand=C.rng(seed);
  const runs=new Map(); const seenIds={}; const games={};
  const log={items:{}, inv:[], lines:{}, stories:{}, sessions:0, sessionNew:[]};
  const memg=g=>games[g]??={level:1,seen:[],rounds:0};
  const line=k=>{const l=C.pick(LINES[k],rand);(log.lines[l]??={n:0,first:null}).n++;return l;};
  const item=(type,id,day)=>{const s=seenIds[type]??=new Set();(log.items[type]??=[]).push({day,id,neu:!s.has(id)});s.add(id);};
  let followUp=null, followFrom=-1;
  const playScript=(s,day)=>{
    let st=E.begin(s);let n=0;const stop=rand()<p.abandon?3:99;
    while(!st.done&&n<60){if(n>=stop)break;n++;const v=E.view(s,st);const nd=v.node;
      st=E.step(s,st,nd.choices?{type:"choose",id:v.choices[Math.floor(rand()*v.choices.length)].id}:nd.ask?{type:"say",text:"a"}:nd.tool?{type:"tool"}:{type:"next"});}
    const prev=runs.get(s.id);
    if(!(prev?.done&&!st.done)) runs.set(s.id,{script:s.id,state:st,done:st.done,updatedAt:day*1e5+n});
    item(s.activity,s.id,day);
    const ns=log.stories[s.id]??=new Set();const fresh=st.path.filter(x=>!ns.has(x)).length;st.path.forEach(x=>ns.add(x));
    (log.nodes??=[]).push({day,fresh,total:st.path.length});
    if(st.done&&E.view(s,st).end?.followUp&&rand()<.3){followUp=E.view(s,st).end.followUp;followFrom=day;}
  };
  const playGame=(g,day)=>{const m=memg(g);
    if(g==="cau-do"){let t=C.tune(m.level);const past=[];for(let i=0;i<5;i++){const r=CD.roundOf(m.seen,t.level,rand,1,past)[0];past.push(r.id);item(g,r.id,day);
      const ok=rand()<p.skill-(r.level-1)*.12;t=C.adapt(t,ok?true:rand()<.5?false:null);m.seen=C.addSeen(m.seen,[r.id]);line(ok?"right":"reveal");}m.level=t.level;line("roundEnd");}
    else if(g==="that-hay-bia"){let t=C.tune(m.level);const past=[];for(let i=0;i<5;i++){const f=FA.nextFact(m.seen,t.level,rand,past);past.push(f.id);item(g,f.id,day);
      const hit=rand()<.33+p.skill*.3;t=C.adapt(t,hit);m.seen=C.addSeen(m.seen,[f.id]);line(hit?"spotted":"fooled");}m.level=t.level;line("roundEnd");}
    else if(g==="doan-vat"){if(rand()<.5){const t=DV.pickSecret(m.seen,m.level,rand);item(g,t.id,day);m.seen=C.addSeen(m.seen,[t.id]);line("huntStart");line("huntHit");if(rand()<.5*p.skill)m.level=Math.min(3,m.level+1);}
      else{for(let i=0;i<7;i++)line("askThink");line("lacGuess");line(rand()<.6?"lacHit":"lacGiveUp");}line("roundEnd");}
    else if(g==="noi-tu"){const used=[NT.starter([],m.seen,rand)];item("noi-tu-tu-mo",used[0],day);m.seen=C.addSeen(m.seen,[used[0]]);
      while(used.length<12){const o=NT.options(NT.last(used.at(-1)),used);if(!o.length){used.push(NT.starter(used,m.seen,rand));line("trainStuck");continue;}
        used.push(C.pick(o,rand));const r=NT.lacWord(NT.last(used.at(-1)),used,m.level,rand);if(r){used.push(r);item("noi-tu-tu-Lac",r,day);line("trainOk");}else{used.push(NT.starter(used,m.seen,rand));line("trainStuck");}}line("roundEnd");}
    m.rounds++;
  };
  for(let day=0;day<DAYS;day++){
    if(!p.days(day))continue; log.sessions++;
    let used=0,played=0,first=true;
    const before=Object.values(log.items).flat().length;
    while(used<p.min&&played<3){
      const view={runs:[...runs.values()],games,memory:[],followUp:followUp&&day>followFrom?followUp:null};
      const inv=invite({date:dstr(day),hour:17,view,scripts:invScripts,played});
      if(first){log.inv.push({day,line:inv.line,kind:inv.kind,href:inv.href});first=false;}
      if(inv.kind==="follow-up"){followUp=null;continue;}
      let did=false;
      if(Object.keys(p.w).length===0)break;
      if(rand()<p.follow&&inv.kind!=="rest"){
        const m=inv.href.match(/^\/choi\/([^/]+)(?:\/(.+))?$/);
        if(m&&m[2]){const s=ALL.find(s=>s.id===m[2]);playScript(s,day);used+=MIN[s.activity];did=true;}
        else if(m&&m[1]==="do-vui"){const g=["cau-do","doan-vat","that-hay-bia","noi-tu"][Math.floor(rand()*4)];playGame(g,day);used+=MIN[g];did=true;}
      }
      if(!did){const tot=Object.values(p.w).reduce((a,b)=>a+b,0);let x=rand()*tot,k;for(const[kk,v]of Object.entries(p.w)){k=kk;if((x-=v)<=0)break;}
        if(["cau-do","doan-vat","that-hay-bia","noi-tu"].includes(k))playGame(k,day);
        else{const l=act(k);const done=new Set([...runs.values()].filter(r=>r.done).map(r=>r.script));const s=l.find(s=>!done.has(s.id))??l[Math.floor(rand()*l.length)];playScript(s,day);}
        used+=MIN[k];}
      played++;
    }
    const today=Object.values(log.items).flat().filter(x=>x.day===day);
    log.sessionNew.push({day,n:today.length,neu:today.filter(x=>x.neu).length});
  }
  return log;
}
const med=a=>{a=a.filter(x=>x!=null).sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:null;};
function summarize(p,over,N=40){
  const ls=Array.from({length:N},(_,i)=>sim(p,1000+i*7,over));
  const types=[...new Set(ls.flatMap(l=>Object.keys(l.items)))];
  const rows={};
  for(const t of types){
    const fr=[],ex=[],plays=[],neuW=[[],[],[],[]],nrep=[];
    for(const l of ls){const it=l.items[t]||[];plays.push(it.length);
      const r=it.find(x=>!x.neu);fr.push(r?r.day+1:999);
      if(POOL[t]){let c=0,e=999;for(const x of it){if(x.neu&&++c===POOL[t]){e=x.day+1;break;}}ex.push(e);}
      [[0,7],[7,14],[14,30],[30,60]].forEach(([a,b],i)=>{const w=it.filter(x=>x.day>=a&&x.day<b);if(w.length)neuW[i].push(100*w.filter(x=>x.neu).length/w.length);});
      nrep.push(it.length-new Set(it.map(x=>x.id)).size);
    }
    rows[t]={luot:med(plays),lapDau:med(fr),can:POOL[t]?med(ex):"-",moiT1:med(neuW[0])?.toFixed(0),moiT2:med(neuW[1])?.toFixed(0),moiN15_30:med(neuW[2])?.toFixed(0),moiN31_60:med(neuW[3])?.toFixed(0)};
  }
  return {ls,rows};
}
function show(key,over={}){
  const p=P[key];const {ls,rows}=summarize(p,over);
  console.log("\n#### "+p.name+" "+JSON.stringify(over));
  console.table(rows);
  // session-level
  const allNew=[[0,7],[7,14],[14,30],[30,60]].map(([a,b])=>med(ls.map(l=>{const w=l.sessionNew.filter(x=>x.day>=a&&x.day<b);const n=w.reduce((s,x)=>s+x.n,0);return n?100*w.reduce((s,x)=>s+x.neu,0)/n:null;}))?.toFixed(0));
  console.log("moi% tong (N1-7, 8-14, 15-30, 31-60):",allNew.join(" / "));
  const nodes=[[0,7],[7,14],[14,30],[30,60]].map(([a,b])=>med(ls.map(l=>{const w=(l.nodes||[]).filter(x=>x.day>=a&&x.day<b);const n=w.reduce((s,x)=>s+x.total,0);return n?100*w.reduce((s,x)=>s+x.fresh,0)/n:null;}))?.toFixed(0));
  console.log("trang truyen moi% :",nodes.join(" / "));
  // lines
  const ln=ls.map(l=>Object.entries(l.lines).sort((a,b)=>b[1].n-a[1].n)[0]).filter(Boolean);
  console.log("cau Lac trong tro lap nhieu nhat (trung vi so lan):",med(ln.map(x=>x[1].n)),ln[0]?.[0],"| so cau khac nhau:",med(ls.map(l=>Object.keys(l.lines).length)),"tong lan noi:",med(ls.map(l=>Object.values(l.lines).reduce((a,b)=>a+b.n,0))));
  // invites
  const inv=ls.map(l=>{const c={};l.inv.forEach(x=>c[x.line]=(c[x.line]||0)+1);let same=0;for(let i=1;i<l.inv.length;i++)if(l.inv[i].line===l.inv[i-1].line)same++;
    const firstRep=(()=>{const s=new Set();for(const x of l.inv){if(s.has(x.line))return x.day+1;s.add(x.line);}return 999})();
    const k={};l.inv.forEach(x=>k[x.kind]=(k[x.kind]||0)+1);
    return {distinct:Object.keys(c).length,top:Math.max(...Object.values(c)),same,firstRep,sessions:l.inv.length,k,c};});
  console.log("loi ru: phien",med(inv.map(x=>x.sessions)),"cau khac nhau",med(inv.map(x=>x.distinct)),"cau lap nhieu nhat",med(inv.map(x=>x.top)),"lan trung hom truoc",med(inv.map(x=>x.same)),"ngay lap dau",med(inv.map(x=>x.firstRep)),"kinds",JSON.stringify(inv[0].k));
  console.log(Object.entries(inv[0].c).sort((a,b)=>b[1]-a[1]).slice(0,5));
}
for(const k of Object.keys(P))show(k);
console.log("\n===== THU DOI GIA DINH =====");
show("A_8t",{min:5});show("A_8t",{min:20});show("A_8t",{follow:1,abandon:0});show("B_10t",{min:20});
