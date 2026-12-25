const W = new URL("../../../../web/lib/", import.meta.url).href;
const { ALL } = await import(W+"companion/content/all.ts");
for(const a of ["vi-sao","day-lac"]){
  const l=ALL.filter(s=>s.activity===a);
  const count=(f)=>{const m=new Map();for(const s of l)for(const k of new Set(f(s)))m.set(k,(m.get(k)||0)+1);return [...m].filter(x=>x[1]>2).sort((p,q)=>q[1]-p[1]).slice(0,14);};
  console.log("==",a,l.length);
  console.log("choice labels",count(s=>s.nodes.flatMap(n=>(n.choices||[]).map(c=>c.label))));
  console.log("sentences",count(s=>s.nodes.flatMap(n=>[n.say,...(n.alt||[]).map(x=>x.say),n.end?.title??"",n.end?.offscreen??""].flatMap(t=>t.split(/(?<=[.?!…])\s+/)))));
  console.log("sigs",new Set(l.map(s=>s.nodes.map(n=>n.choices?"c"+n.choices.length:n.ask?"a":n.next?"n":n.end?"e":"t").join(""))));
  for(const s of l.slice(0,2)) console.log(s.id, s.nodes.map(n=>[n.id,n.say,(n.choices||[]).map(c=>c.label).join(" | "),n.ask?.ideas.join(" | "),n.end&&JSON.stringify(n.end)].filter(Boolean).join(" // ")).join("\n  "));
}
