// Bộ hình dùng chung (sách tranh tay vẽ) cho trang chào, khu ba mẹ và khu của con.
//   <Scene variant="full" | "band" />                       cảnh nền (full: fixed phủ màn; band: dải 250px đầu trang, cha cần position: relative)
//   <Tree skill="toan.nhan" stage={1|2|3} size={96} />      mầm, cây, hoa; skill là mã ở docs/39 hoặc tên nhóm TreeGroup
//   <MoodFace mood="vui" size={48} />                       sáu tâm trạng (lib/growth-catalog)
//   <TaskArt category={artFor(task)} size={56} />           việc nhà theo loại
//   <ActArt kind="tro" size={48} />                         từng loại việc con đã làm (ActKind)
//   <LessonArt text={đề bài} />   <EmptyArt />
// Mọi hình: thêm title="…" nếu hình mang thông tin, bỏ trống là trang trí.
export { Scene } from "./Scene";
export { Tree, treeGroup, TREE_GROUP_NAME, TREE_STAGE_NAME, type TreeGroup, type TreeStage } from "./Tree";
export { MoodFace } from "./MoodFace";
export { TaskArt, artFor } from "./TaskArt";
export { ActArt, LessonArt, EmptyArt, type ActArtKind } from "./ActArt";
export { INK, type ArtProps } from "./base";
