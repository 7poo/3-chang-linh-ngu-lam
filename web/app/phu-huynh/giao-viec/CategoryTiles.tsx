import { illustrationSrc, type IllustrationName } from "@/components/visual/logic-b";
import { CATEGORY_INFO, TASK_CATEGORIES, type TaskCategory } from "@/lib/task-catalog";
import c from "./giao.module.css";

/** Chín loại việc, thứ tự cố định (không xếp hạng). Lưới tự xuống hàng nên chữ 200% vẫn bấm được hết. */
export function CategoryTiles({ onPick }: { onPick(category: TaskCategory): void }) {
  return (
    <div className={c.tiles} role="group" aria-label="Chọn loại việc">
      {TASK_CATEGORIES.map((id) => (
        <button key={id} type="button" className={c.tile} data-category={id} onClick={() => onPick(id)}>
          <img src={illustrationSrc(CATEGORY_INFO[id].art as IllustrationName)} alt="" aria-hidden="true" />
          <span>{CATEGORY_INFO[id].label}</span>
        </button>
      ))}
    </div>
  );
}
