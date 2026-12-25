const W=new URL("../../../../web/lib/", import.meta.url).href;
const {ALL}=await import(W+"companion/content/all.ts");const {invite}=await import(W+"companion/director.ts");
const sc=ALL.filter(s=>["phieu-luu","vi-sao","day-lac"].includes(s.activity));
const c=new Map();
for(let d=0;d<365;d++){const date=new Date(Date.parse("2026-12-25")+d*864e5).toISOString().slice(0,10);
 const i=invite({date,hour:17,view:{runs:[],games:{},memory:[],followUp:null},scripts:sc,played:0});c.set(i.href,(c.get(i.href)||0)+1);}
console.log("365 ngay khong bam: so dich khac nhau",c.size,"/",sc.length+1);console.log([...c]);
const lam=ALL.filter(s=>["phieu-luu","vi-sao","day-lac"].includes(s.activity)).map(s=>[...new Set(s.nodes.filter(n=>n.end).map(n=>n.end.followUp))].join()).reduce((m,k)=>(m[k]=(m[k]||0)+1,m),{});
console.log("followUp theo truyen",lam);
