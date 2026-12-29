import { Action, ActionPanel, Form, LocalStorage, showToast, Toast, useNavigation } from "@raycast/api";
import { useState } from "react";
import { projectLabel } from "./projects";

interface AliasProps {
  path: string;
  alias?: string;
  onSaved: (alias: string) => void;
}

export function ProjectAliasForm({ path, alias, onSaved }: AliasProps) {
  const { pop } = useNavigation();
  const [saving, setSaving] = useState(false);

  async function save(values: { alias: string }) {
    if (saving) return;
    const name = values.alias.trim();
    setSaving(true);
    try {
      if (name) {
        await LocalStorage.setItem(path, name);
      } else {
        await LocalStorage.removeItem(path);
      }
    } catch (error) {
      setSaving(false);
      await showToast({
        style: Toast.Style.Failure,
        title: "无法保存项目备注",
        message: error instanceof Error ? error.message : "请稍后重试。",
      });
      return false;
    }
    onSaved(name);
    pop();
  }

  return (
    <Form
      navigationTitle="项目备注"
      isLoading={saving}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="保存备注" onSubmit={save} />
        </ActionPanel>
      }
    >
      <Form.TextField id="alias" title="备注名" defaultValue={alias ?? ""} placeholder="例如：订单管理后台" autoFocus />
      <Form.Description title="项目目录" text={projectLabel(path).subtitle.value} />
      <Form.Description text="留空保存可恢复目录名。备注仅保存在 Raycast 中。" />
    </Form>
  );
}
