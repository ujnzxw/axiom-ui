/** @file CommandShortcutPattern.tsx @author zhaoxiaowei @date 2026/12/16 @responsibility Show registry-backed commands beside visible shortcut hints. */
import { useMemo } from "react";
import { createCommandRegistry } from "@ujnzxw/axiom-workbench";
import { CommandGroup, KeyboardHints } from "@ujnzxw/axiom-workbench/react";

/** 业务命令只改变本地状态，注册表负责搜索、作用域与冲突契约。 */
export default function CommandShortcutPattern() {
  const registry = useMemo(() => createCommandRegistry([
    { id: "new", title: "新建研究记录", group: "资料", shortcut: { key: "n", mod: true }, run: () => undefined },
    { id: "find", title: "查找来源", group: "浏览", keywords: ["search", "source"], shortcut: { key: "f", mod: true }, run: () => undefined },
    { id: "archive", title: "归档全部记录", group: "危险操作", disabled: true, run: () => undefined },
  ]), []);
  return <div className="docs-pattern__stack"><CommandGroup label="资料命令" commands={registry.list()} /><KeyboardHints label="当前快捷键" items={registry.list().flatMap((command) => command.shortcut ? [{ keys: command.shortcut, label: command.title }] : [])} /><p className="ax-text-muted">禁用命令仍保留在列表中并显示原因；实际执行、权限判断与系统快捷键注册由宿主负责。</p></div>;
}
