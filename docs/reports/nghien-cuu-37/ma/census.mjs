const W = new URL("../../../../web/lib/", import.meta.url).href;
const { ALL } = await import(W+"companion/content/all.ts");
const { THINGS } = await import(W+"companion/games/doanvat.ts");
const { RIDDLES } = await import(W+"companion/games/caudo.ts");
const { FACTS } = await import(W+"companion/games/thathaybia.ts");
const { WORDS } = await import(W+"companion/games/noitu.ts");
const { packs } = await import(W+"tutor/packs/all.ts");
const { selfPickCards, pickFour } = await import(W+"self-pick.ts");
const { begin, step, view } = await import(W+"companion/engine.ts");
const by={}; for(const s of ALL){(by[s.activity]??=[]).push(s);}
for(const [a,l] of Object.entries(by)) console.log(a,l.length,"minutes",l.map(s=>s.minutes).join(","),"nodes",l.reduce((x,s)=>x+s.nodes.length,0));
const lv=(a)=>[1,2,3].map(k=>a.filter(x=>x.level===k).length);
console.log("riddles",RIDDLES.length,lv(RIDDLES),"things",THINGS.length,lv(THINGS),"facts",FACTS.length,lv(FACTS),"words",WORDS.length,"packs",packs.length,"selfpick",selfPickCards?selfPickCards().length:"?");
console.log("selfpick seed0",pickFour(0).map(c=>c.title));
// path coverage: random walks
let tot=0;
for(const s of ALL.filter(s=>["phieu-luu","vi-sao","day-lac"].includes(s.activity))){
  let r=1; const rand=()=>(r=(r*16807)%2147483647)/2147483647;
  const walk=()=>{let st=begin(s);let n=0;while(!st.done&&n++<100){const v=view(s,st);const nd=v.node;
    st=step(s,st,nd.choices?{type:"choose",id:v.choices[Math.floor(rand()*v.choices.length)].id}:nd.ask?{type:"say",text:"a"}:nd.tool?{type:"tool"}:{type:"next"});}return st;};
  let len=0,newFrac=0,decisions=0,words=0,N=300;
  for(let i=0;i<N;i++){const a=walk(),b=walk();len+=a.path.length;decisions+=a.acts;newFrac+=b.path.filter(x=>!a.path.includes(x)).length/b.path.length;
    words+=a.path.reduce((w,id)=>w+s.nodes.find(n=>n.id===id).say.split(/\s+/).length,0);}
  console.log(s.id.padEnd(22),"nodes",s.nodes.length,"path",(len/N).toFixed(1),"decisions",(decisions/N).toFixed(1),"tiengPerPlay",(words/N).toFixed(0),"newOnReplay%",(100*newFrac/N).toFixed(0));
}
