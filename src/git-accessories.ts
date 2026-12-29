import { Color, Icon, type List } from "@raycast/api";
import type { GitStatus } from "./git";

export function gitAccessories(status?: GitStatus): List.Item.Accessory[] {
  if (!status) return [];
  const { branch, ahead, behind, conflicts, changes } = status;
  const label = branch.length > 22 ? branch.slice(0, 10) + "…" + branch.slice(-10) : branch;
  const items: List.Item.Accessory[] = [{ icon: Icon.GitBranch, text: label, tooltip: branch }];
  if (ahead || behind) {
    items.push({
      text: [ahead && "↑" + ahead, behind && "↓" + behind].filter(Boolean).join(" "),
      tooltip: `相对本地上游记录，领先 ${ahead} 个提交，落后 ${behind} 个提交`,
    });
  }
  if (conflicts) {
    items.push({
      tag: { value: `${conflicts} 冲突`, color: Color.Red },
      tooltip: `共 ${changes} 项改动，其中 ${conflicts} 项冲突`,
    });
  } else if (changes) {
    items.push({ tag: { value: `${changes} 改动`, color: Color.Orange }, tooltip: "包含已暂存、未暂存和未跟踪的改动" });
  } else {
    items.push({ icon: { source: Icon.CheckCircle, tintColor: Color.Green }, tooltip: "工作区干净" });
  }
  return items;
}
