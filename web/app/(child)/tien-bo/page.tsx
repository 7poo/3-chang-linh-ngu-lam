"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LacSays } from "@/components/Lac";
import { Empty, PageHeader } from "@/components/ui";
import { bank, observationStatus, photos, recommend, skills, type Item, type Observation, type Skill } from "@/lib/math";
import { useStore } from "@/lib/store";

// Năm nhóm kỹ năng ở docs/03. Chỉ nhóm có `skill` mới có bước quan sát trong bản thử.
const groups: { name: string; skill?: Skill }[] = [
  { name: "Hiểu đề" },
  { name: "Biểu diễn tình huống" },
  { name: "Chọn cách giải", skill: 0 },
  { name: "Thực hiện phép tính", skill: 1 },
  { name: "Giải thích và kiểm tra" },
];

// Ôn chung: mỗi dạng một bài cơ bản, không dựa trên lịch sử của con.
const general = ["1", "5", "9"].flatMap((id) => bank.filter((q) => q.id === id));

type Card = { key: string; item: Item; skill: Skill; goal: string; reason: string };

// Thẻ bước "Chọn phép tính" không được nêu dạng bài, chủ đề hay phép tính.
const goalFor = (item: Item, skill: Skill) =>
  skill === 0 ? "Tự chọn cách làm cho một bài mới" : `Tính kết quả trong một bài ${item.knowledge.toLowerCase()}`;

const reasonFor = (last: Observation) =>
  last.independent ? "Lần trước con làm đúng ngay ở bước này. Mình thử thêm một bài nhé."
    : last.corrected ? "Lần trước con làm được bước này sau một gợi ý. Mình thử thêm nhé."
      : "Lần trước bước này chưa đúng, kể cả sau gợi ý. Mình cùng thử lại nhé.";

export default function Progress() {
  const { ready, consent, observations, disputed, disputeObservation } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const [reported, setReported] = useState(false);
  const [later, setLater] = useState<string[]>([]);
  const [wantGeneral, setWantGeneral] = useState(false);
  const personal = consent.learningProfile;

  // Nội dung phía trên đổi chiều cao sau khi nạp xong, nên cuộn lại tới mục ôn.
  useEffect(() => {
    if (ready && window.location.hash === "#on-tap") document.getElementById("on-tap")?.scrollIntoView();
  }, [ready]);

  const useGeneral = !personal || wantGeneral;
  const all: Card[] = useGeneral
    ? general.map((item) => ({ key: `${item.id}:0`, item, skill: 0, goal: "Ôn chung: đọc đề rồi chọn cách làm", reason: "Bài ôn chung trong kho bài của bản thử." }))
    : recommend(observations)
      .filter((p) => !disputed.includes(`${p.task.id}:${p.skill}`))
      .map((p) => ({ key: `${p.task.id}:${p.skill}`, item: p.task, skill: p.skill, goal: goalFor(p.task, p.skill), reason: reasonFor(p.group[0]) }));
  const cards = all.filter((c) => !later.includes(c.key)).slice(0, 3);

  return (
    <div className="narrow stack">
      <PageHeader title="Mình đang luyện gì?" sub="Xem lại các bước con đã thử. Đây không phải điểm số." back="/" />
      <p className="muted small">Bản thử, dữ liệu giả.</p>

      {!ready ? <p role="status">Đang mở…</p> : (
        <>
          <section aria-labelledby="ky-nang" className="stack">
            <h2 id="ky-nang">Các kỹ năng</h2>
            {!personal && <p className="note">Hồ sơ luyện tập đang tắt, nên mình không xem lại các lần làm của con. Con vẫn ôn chung được.</p>}
            {personal && (
              <ul className="list">
                {groups.map((g) => {
                  const found = observations.map((o, index) => ({ o, index })).filter((x) => x.o.skill === g.skill);
                  const expanded = open === g.name;
                  return (
                    <li key={g.name} className="stack">
                      <button type="button" className="option" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : g.name)}>
                        <span className="grow">
                          <strong>{g.name}</strong>
                          {g.skill !== undefined && <span className="muted small"> · {skills[g.skill]}</span>}
                          <br />
                          <span className="small">Chưa đủ lần thử để kết luận{found.length > 0 && ` · có ${found.length} lần thử`}</span>
                        </span>
                        <span className="chip">{expanded ? "Đóng" : "Xem"}</span>
                      </button>
                      {expanded && (found.length === 0 ? <Empty>Chưa có lần thử nào để xem ở kỹ năng này.</Empty> : found.map(({ o, index }) => (
                        <article key={`${o.task.id}:${index}`} className="card stack">
                          <div className="row">
                            <span className="chip brand">{photos.some((q) => q.id === o.task.id) ? "Bài con hỏi" : "Bài luyện"}</span>
                            <span className={`chip ${o.independent ? "ok" : "gold"}`}>{observationStatus(o)}</span>
                          </div>
                          {o.at && <p className="muted small">Ngày làm: {new Date(o.at).toLocaleDateString("vi-VN")}</p>}
                          <p>{o.task.question}</p>
                          <p className="muted small">Mức hỗ trợ: {o.independent ? "tự làm, chưa cần gợi ý" : "đã xem gợi ý"}.</p>
                          <div>
                            <button type="button" className="btn" onClick={() => { disputeObservation(index); setReported(true); }}>Báo chưa đúng</button>
                          </div>
                        </article>
                      )))}
                    </li>
                  );
                })}
              </ul>
            )}
            <div role="status">
              {reported && <p className="note">Cảm ơn con đã báo. Mình đã đánh dấu mục này để xem lại và không dùng nó để chọn bài nữa.</p>}
            </div>
          </section>
        </>
      )}

      <section id="on-tap" aria-labelledby="on-tap-title" className="stack">
        <h2 id="on-tap-title">Ôn cùng mình</h2>
        {!ready ? <p>Đang mở…</p> : cards.length === 0 ? (
          <Empty>
            <p>{later.length > 0 ? "Con đã để các bài này lại sau. Nghỉ cũng được nhé."
              : observations.length === 0 ? "Chưa có lần thử nào để chọn bài riêng cho con."
                : "Mình hết bài tương tự để gợi ý rồi."}</p>
            <div className="row" style={{ justifyContent: "center" }}>
              {later.length > 0 && <button type="button" className="btn" onClick={() => setLater([])}>Xem lại bài đã để sau</button>}
              {!useGeneral && <button type="button" className="btn" onClick={() => { setWantGeneral(true); setLater([]); }}>Ôn chung</button>}
              <Link href="/hoi-bai" className="btn primary">Hỏi một bài mới</Link>
            </div>
          </Empty>
        ) : (
          <>
            <LacSays size={88}>{useGeneral ? "Mình cùng ôn chung vài bài nhé. Con chọn một bài thôi cũng được." : "Con chọn một bài muốn thử. Để sau cũng được."}</LacSays>
            {cards.map((c, i) => (
              <article key={c.key} className="card stack">
                <h3>{c.goal}</h3>
                <p className="muted">{c.reason}</p>
                {useGeneral && <p>{c.item.question}</p>}
                <div className="row">
                  <Link href={`/hoi-bai?on=${c.item.id}&ky=${c.skill}`} className={`btn ${i === 0 ? "primary" : ""}`}>Thử bài này</Link>
                  <button type="button" className="btn ghost" onClick={() => setLater([...later, c.key])}>Để sau</button>
                </div>
              </article>
            ))}
          </>
        )}
      </section>

      <div className="row">
        <Link href="/" className="btn">Dừng ở đây</Link>
        <Link href="/gioi-thieu#can-giup" className="btn">Con cần người lớn</Link>
      </div>
    </div>
  );
}
