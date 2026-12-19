const test = require("node:test");
const assert = require("node:assert/strict");
const {photos,bank,observe,recommend} = require("../prototype/math");
const [a,b,c,d] = photos;
test("No recommendations without observations",()=>assert.deepEqual(recommend([]),[]));
test("Separate selection from calculation and preserve first attempt",()=>{
  const log = [observe(b,0,"−"),observe(b,1,"36","26")];
  assert.equal(log[1].corrected,true);
  assert.equal(log[1].first,"36");
  const picks = recommend(log);
  assert.deepEqual(picks.map(p=>[p.skill,p.misses]),[[1,1],[0,0]]);
  assert.equal(picks[0].task.topic,b.topic);
  assert.equal(picks[0].task.knowledge,b.knowledge);
});
test("Match level and topic, deduplicate repeated photos, rank repeated misses first",()=>{
  const log = [observe(a,0,"×","+"),observe(a,0,"×","+"),observe(d,0,"+"),observe(c,0,"×")];
  const picks = recommend(log);
  assert.equal(picks.length,3);
  assert.equal(picks[0].group.length,1);
  const q = picks[0].task;
  assert.equal(q.level,1);
  log.push(observe(q,0,"−","×"),observe(b,0,"+","−"));
  const next = recommend(log)[0];
  assert.equal(next.misses,2);
  assert.notEqual(next.task.id,q.id);
});
test("Recent independent work changes priority, exhausted banks stop",()=>{
  const log = [observe(c,1,"0","24"),observe(b,1,"0","26")];
  for (const q of bank.filter(q=>q.topic===c.topic)) {
    log.push(observe(q,1,String(q.result)));
    assert.equal(recommend(log)[0].task.topic,b.topic);
  }
  assert.equal(recommend(log).length,1);
});
