"use strict";
const view = document.querySelector("#view");
const log = [];
const button = (label, action, primary=false) =>
  `<button class="${primary?'primary':''}" onclick="${action}">${label}</button>`;
function show(html) {
  view.innerHTML = html;
  window.scrollTo(0,0);
}
function home() {
  show(`<h1>Con muốn thử bài nào?</h1>
    ${button("Hồ sơ & bài ôn · " + log.length + " bước","profile()",true)}
    <p>Chọn một ảnh đề mẫu để xem phần chữ đã đọc.</p>
    ${photos.map((q,i)=>button("Ảnh "+q.id+" · "+q.question.split(".")[0],"preview("+i+")")).join("")}
    ${button("Ảnh E · Có 3 hộp, mỗi hộp …","preview(4)")}`);
}
let current, step, practice, first;
function preview(i) {
  current = photos[i];
  show(`<h1>Đề đọc đúng chưa?</h1>${current ?
    `<section class="paper">${current.question}</section>
    ${button("Đúng rồi, bắt đầu","startPhoto()",true)}` :
    '<p class="note">Chưa đọc rõ số đồ vật mỗi hộp. Con chọn ảnh rõ hơn nhé. Bài này chưa được ghi vào hồ sơ.</p>'}
    ${button("Chọn ảnh khác","home()")}`);
}
function startPhoto() {
  if (!current) return;
  practice = false;
  ask(0);
}
function drill(id,skill) {
  current = bank.find(q=>q.id===id);
  practice = true;
  ask(skill);
}
function ask(skill) {
  step = skill;
  first = null;
  const q = current;
  show(`<h1>${skills[step]}</h1><small>${practice?"Ôn tập":"Ảnh "+q.id} · ${levels[q.level]}</small>
    <section class="paper">${step ? q.a+" "+q.op+" "+q.b+" = ?" : q.question}</section>
    <div id="hint"></div>
    ${step ? '<form><label>Con tính được bao nhiêu?<input required inputmode="numeric" pattern="[0-9]{1,4}"></label><button class="primary">Kiểm tra</button></form>' :
    topics.map(t=>button(t[1]+" "+t[2],"answer('"+t[2]+"')")).join("")}
    ${button("Dừng và xem hồ sơ","profile()")}`);
  if (step) view.querySelector("form").onsubmit = e => {
    e.preventDefault();
    answer(String(Number(view.querySelector("input").value)));
  };
}
function status(e) {
  return e.independent ? "Đúng ngay" : e.corrected ? "Đúng sau gợi ý" : "Chưa đúng sau gợi ý";
}
function tags(q,skill) {
  return `<strong>${skills[skill]}</strong><br>${q.knowledge} · ${q.topic}<br><small>${levels[q.level]}</small>`;
}
function answer(value) {
  const q = current;
  const e = observe(q,step,first ?? value,first === null ? null : value);
  if (!e.independent && first === null) {
    first = value;
    const hint = !step ? q.hint : q.op==="×" ? "Cộng "+q.b+" với chính nó cho đủ "+q.a+" số hạng." :
      "Tính hàng đơn vị trước, rồi đến hàng chục.";
    document.querySelector("#hint").innerHTML = `<p class="note">Thử lại nhé! ${hint}</p>`;
    if (step) view.querySelector("input").select();
    return;
  }
  log.push(e);
  show(`<h1>${status(e)}</h1><section>${tags(q,step)}
    <p>${step ? q.a+" "+q.op+" "+q.b+" = "+q.result : q.hint+" Dùng dấu "+q.op+"."}</p></section>
    ${!practice && !step ? button("Tiếp tục tính","ask(1)",true) : button("Xem bài ôn dành cho con","profile()",true)}
    ${button("Chọn ảnh khác","home()")}`);
}
function profile() {
  const picks = recommend(log);
  show(`<h1>Hồ sơ của con</h1>
    <p class="note">Chưa đủ dữ liệu để kết luận năng lực. Mình cùng xem từng bước nhé!</p>
    <h2>Gợi ý ôn tập</h2>
    ${picks.map(({task,skill,misses,group})=>`<section>${tags(task,skill)}
      <p>${misses ? "Con cần gợi ý ở "+misses+"/"+group.length+" bài gần đây cùng dạng." : "Con đã tự làm đúng. Thử thêm một bài nhé!"}</p>
      <small>Từ bài ${group.map(e=>e.task.id).join(", ")}</small>
      ${button("Luyện bước này","drill('"+task.id+"',"+skill+")",true)}</section>`).join("") ||
      (log.length ? "Đã hết bài mẫu phù hợp." : "Thử một bài để nhận gợi ý.")}
    ${button("Chọn ảnh đề","home()")}
    <h2>Lịch sử từng bước</h2>
    ${[...log].reverse().map(e=>`<section><small>${photos.includes(e.task)?"Ảnh":"Ôn"} ${e.task.id} · ${status(e)}</small>
    <p>${tags(e.task,e.skill)}</p><details><summary>Xem lần làm</summary>
    ${e.task.question}<p>Lần đầu chọn ${e.first}${e.retry===null?"":", sau gợi ý chọn "+e.retry}</p></details></section>`).join("")}`);
}
home();
