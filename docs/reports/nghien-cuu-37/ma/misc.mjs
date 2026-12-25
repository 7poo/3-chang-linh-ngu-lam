const W=new URL("../../../../web/lib/", import.meta.url).href;
const {ALL}=await import(W+"companion/content/all.ts");
const t={};let nodes={},total=0;for(const s of ALL){total+=s.nodes.length;nodes[s.activity]=(nodes[s.activity]||0)+s.nodes.length;for(const n of s.nodes)if(n.tool)(t[s.activity]??=new Set()).add(n.tool.id)}
console.log(total,nodes,t);
let k=0,n=0;const inv=ALL.filter(s=>["phieu-luu","vi-sao","day-lac"].includes(s.activity));
for(const s of inv){const te=s.nodes.find(n=>n.end?.tease)?.end.tease; if(te)k++;n++}console.log("tease",k,"/",n);
const {openText}=await import(W+"tutor/open.ts");
let miss=[];for(const s of ALL.filter(s=>s.activity==="vi-sao")){const q=s.invite;const r=openText(s.title);const r2=openText(q);if(!(r?.kind==="lesson")&&!(r2?.kind==="lesson"))miss.push(s.title)}
console.log("vi-sao title khong hoi duoc o Hoi bai",miss.length,miss);
