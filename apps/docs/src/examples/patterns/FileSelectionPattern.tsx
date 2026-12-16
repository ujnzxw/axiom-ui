/**
 * @file FileSelectionPattern.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 演示文件可见范围、本地选择与发送前确认。
 */
import { useId, useState } from "react";
import { Alert, FileUpload, Radio } from "@ujnzxw/axiom-react";

/** 只记录所选文件名，不执行上传或外发。 */
export default function FileSelectionPattern() {
  const [visibility, setVisibility] = useState<"private" | "team">("private");
  const [file, setFile] = useState("尚未选择文件");
  const group = useId();
  const selected = file !== "尚未选择文件";
  return (
    <div className="docs-pattern__body docs-pattern__narrow">
      <Radio name={group} checked={visibility === "private"} onChange={() => setVisibility("private")}>仅自己可见</Radio>
      <Radio name={group} checked={visibility === "team"} onChange={() => setVisibility("team")}>团队可见</Radio>
      <FileUpload title="选择一份参考文档" description="本地预览只记录文件名，不会上传；支持 PDF、Markdown 与 TXT。" onChange={(event) => setFile(event.target.files?.[0]?.name ?? "尚未选择文件")} />
      <Alert tone={selected ? "success" : "info"} title={file}>{selected ? "已选择 " + file + "，尚未发送。" : "等待选择文件。"}</Alert>
    </div>
  );
}
