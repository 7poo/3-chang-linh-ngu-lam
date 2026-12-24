// Bảng hình đếm (docs/27 mục 3, Cân bằng): mỗi việc đã xong là một hình của loại việc đó. Đếm được bằng mắt, không có tỉ lệ "chuẩn".
import type { Balance } from "@/lib/insights";
import c from "./charts.module.css";

const SHOWN = 10;
function Art({ art, size }: { art: string; size: number }) {
  return <img src={`/illustrations/${art}.svg`} alt="" width={size} height={size}
    onError={(e) => { const img = e.currentTarget; if (!img.src.endsWith("/star.svg")) img.src = "/illustrations/star.svg"; }} />;
}

export function CategoryPictogram({ balance, onSelect }: { balance: Balance; onSelect: (title: string, refs: Balance["groups"][number]["refs"]) => void }) {
  return (
    <ul className={c.picto}>
      {balance.groups.map((g) => (
        <li key={g.category} data-category={g.category}>
          <button type="button" className={c.pictoBtn} aria-label={`${g.label}: ${g.refs.length} việc đã xong. Xem nguồn`} onClick={() => onSelect(g.label, g.refs)}>
            <span className={c.pictoName}>{g.label}</span>
            <span className={c.pictoIcons} aria-hidden="true">
              {g.refs.slice(0, SHOWN).map((r) => <Art key={r.taskId} art={g.art} size={24} />)}
              {g.refs.length > SHOWN && <span className={c.pictoMore}>+{g.refs.length - SHOWN}</span>}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function CategoryPictogramMini({ balance }: { balance: Balance }) {
  const icons = balance.groups.flatMap((g) => g.refs.map((r) => ({ key: r.taskId, art: g.art })));
  // Ô nhỏ: mỗi loại ít nhất một hình, tối đa tám hình.
  const first = balance.groups.map((g) => ({ key: g.refs[0].taskId, art: g.art }));
  const shown = [...first, ...icons.filter((i) => !first.some((f) => f.key === i.key))].slice(0, 8).sort((a, b) => a.art.localeCompare(b.art));
  return (
    <span className={`${c.mini} ${c.miniPicto}`} aria-hidden="true">
      {shown.map((i) => <Art key={i.key} art={i.art} size={26} />)}
      {shown.length === 0 && <i className={c.miniNone} />}
    </span>
  );
}
