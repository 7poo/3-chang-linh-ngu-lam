"use strict";
// Synthetic fixtures stand in for confirmed OCR and a reviewed item bank.
const topics = [
  ["Gộp hai nhóm", "Phép cộng", "+", "Gộp cả hai nhóm lại."],
  ["Tìm phần còn lại", "Phép trừ", "−", "Bớt số đã cho đi khỏi số ban đầu."],
  ["Các nhóm bằng nhau", "Phép nhân", "×", "Mỗi nhóm đều có cùng số đồ vật."]
];
const skills = ["Chọn phép tính", "Tính kết quả"];
const levels = ["Cơ bản", "Có nhớ hoặc mượn"];
function item(id, type, a, b, noun, level = 0) {
  const [topic, knowledge, op, hint] = topics[type];
  const question = [
    `An có ${a} ${noun}, được tặng thêm ${b} ${noun}. An có tất cả bao nhiêu ${noun}?`,
    `An có ${a} ${noun}, tặng bạn ${b} ${noun}. An còn bao nhiêu ${noun}?`,
    `Có ${a} hộp, mỗi hộp có ${b} ${noun}. Có tất cả bao nhiêu ${noun}?`
  ][type];
  return {id, topic, knowledge, op, hint, question, level, a, b,
    result: [a+b, a-b, a*b][type]};
}
const photos = [
  item("A",0,27,15,"viên bi",1), item("B",1,42,16,"nhãn vở",1),
  item("C",2,4,6,"cây bút"), item("D",0,12,5,"que tính")
];
const bank = [
  item("1",0,13,4,"quả cam"), item("2",0,21,8,"viên bi"),
  item("3",0,26,17,"que tính",1), item("4",0,18,14,"cây bút",1),
  item("5",1,18,5,"viên bi"), item("6",1,27,4,"quả cam"),
  item("7",1,33,15,"cây bút",1), item("8",1,51,24,"que tính",1),
  item("9",2,3,5,"viên bi"), item("10",2,6,4,"quả cam"),
  item("11",2,5,7,"cây bút")
];
function observe(task, skill, first, retry = null) {
  const expected = skill === 0 ? task.op : String(task.result);
  return {task, skill, first, retry, independent:first === expected,
    corrected:first !== expected && retry === expected};
}
function recommend(history) {
  // Only compare like steps at the same difficulty. Two most recent distinct items per group.
  const groups = new Map();
  for (const event of [...history].reverse()) {
    const {task, skill} = event;
    const key = JSON.stringify([skill,task.knowledge,task.topic,task.level]);
    if (!groups.has(key)) groups.set(key, []);
    const group = groups.get(key);
    if (group.length < 2 && !group.some(e => e.task.id === task.id)) group.push(event);
  }
  const options = [];
  for (const group of groups.values()) {
    const {skill,task} = group[0];
    const misses = group.filter(e => !e.independent).length;
    const available = bank.filter(q => q.topic === task.topic && q.knowledge === task.knowledge &&
      q.level === task.level && !history.some(e => e.skill === skill && e.task.id === q.id));
    if (available.length) options.push({skill,task:available[0],group,misses});
  }
  return options.sort((a,b) => b.misses-a.misses ||
    Number(a.group[0].independent)-Number(b.group[0].independent));
}
if (typeof module !== "undefined") module.exports = {photos,bank,observe,recommend};
