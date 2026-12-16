/**
 * @file react-knowledge.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Provide storage-agnostic React memory and knowledge interface components.
 */
import { useId, useState, type ReactNode } from "react";
import { Button, EmptyState, Icon, Textarea } from "@ujnzxw/axiom-react";
import type { MemoryRecord, ResourceRecord } from "./core.js";

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export interface MemoryCardProps { memory: MemoryRecord; selected?: boolean; onSelect?: (id: string) => void; }
export function MemoryCard({ memory, selected, onSelect }: MemoryCardProps) {
  return <article className={cx("ax-memory-card", selected && "is-selected")} data-memory-id={memory.id}><button type="button" className="ax-memory-card__body" aria-current={selected ? "true" : undefined} onClick={() => onSelect?.(memory.id)}><span className="ax-memory-card__icon"><Icon name="brain" size={18} /></span><span className="ax-memory-card__copy"><strong>{memory.title}</strong>{memory.summary ? <span>{memory.summary}</span> : null}<small>{[memory.scope, memory.updatedAt].filter(Boolean).join(" · ")}</small></span></button>{memory.tags?.length ? <div className="ax-memory-card__tags">{memory.tags.map((tag) => <span key={tag}>{tag}</span>)}</div> : null}</article>;
}

export interface MemoryListProps { items: readonly MemoryRecord[]; selectedId?: string; onSelect?: (id: string) => void; query?: string; onQueryChange?: (value: string) => void; loading?: boolean; emptyText?: string; }
/** Controlled memory list with optional search text supplied by the host. */
export function MemoryList({ items, selectedId, onSelect, query, onQueryChange, loading, emptyText = "没有记忆条目" }: MemoryListProps) {
  const [localQuery, setLocalQuery] = useState("");
  const text = query ?? localQuery;
  const setText = (value: string) => { if (query === undefined) setLocalQuery(value); onQueryChange?.(value); };
  const needle = text.trim().toLowerCase();
  const visible = items.filter((memory) => !needle || [memory.title, memory.summary ?? "", memory.content ?? "", ...(memory.tags ?? [])].join(" ").toLowerCase().includes(needle));
  return <section className="ax-memory-list" aria-label="记忆列表"><label className="ax-memory-list__search"><Icon name="search" size={16} /><input type="search" value={text} onChange={(event) => setText(event.target.value)} placeholder="搜索记忆" aria-label="搜索记忆" /></label>{loading ? <div role="status" className="ax-memory-state">正在加载记忆…</div> : visible.length ? <div className="ax-memory-list__items">{visible.map((memory) => <MemoryCard key={memory.id} memory={memory} selected={memory.id === selectedId} {...(onSelect ? { onSelect } : {})} />)}</div> : <EmptyState title={emptyText} description="调整关键词或创建新条目。" icon="brain" />}</section>;
}

export interface MemoryEditorProps { value: string; onChange: (value: string) => void; onSave?: () => void; onCancel?: () => void; saving?: boolean; error?: string; label?: string; placeholder?: string; }
export function MemoryEditor({ value, onChange, onSave, onCancel, saving = false, error, label = "记忆内容", placeholder = "写下希望长期保留的事实或约定…" }: MemoryEditorProps) {
  return <section className="ax-memory-editor" aria-label={label}><div className="ax-memory-editor__head"><strong>{label}</strong><span>仅编辑当前条目文本</span></div><Textarea aria-label={label} value={value} rows={8} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />{error ? <p role="alert" className="ax-memory-editor__error">{error}</p> : null}<div className="ax-memory-editor__actions">{onCancel ? <Button size="sm" onClick={onCancel} disabled={saving}>取消</Button> : null}{onSave ? <Button size="sm" variant="primary" onClick={onSave} loading={saving} disabled={!value.trim()}>保存</Button> : null}</div></section>;
}

export interface MemoryInspectorProps { memory?: MemoryRecord; onEdit?: (id: string) => void; onDelete?: (id: string) => void; }
export function MemoryInspector({ memory, onEdit, onDelete }: MemoryInspectorProps) {
  if (!memory) return <aside className="ax-memory-inspector" aria-label="记忆详情"><EmptyState title="选择一条记忆" description="这里显示来源、作用域和更新时间。" icon="brain" /></aside>;
  return <aside className="ax-memory-inspector" aria-label="记忆详情"><div className="ax-memory-inspector__head"><div><small>来源与内容</small><h3>{memory.title}</h3></div><Icon name="brain" size={20} /></div>{memory.summary ? <p>{memory.summary}</p> : null}{memory.content ? <pre className="ax-memory-inspector__content">{memory.content}</pre> : null}<dl><div><dt>作用域</dt><dd>{memory.scope ?? "未声明"}</dd></div><div><dt>更新时间</dt><dd>{memory.updatedAt ?? "未声明"}</dd></div><div><dt>标识</dt><dd><code>{memory.id}</code></dd></div></dl>{memory.tags?.length ? <div className="ax-memory-inspector__tags">{memory.tags.map((tag) => <span key={tag}>{tag}</span>)}</div> : null}<div className="ax-memory-inspector__actions">{onEdit ? <Button size="sm" icon="edit" onClick={() => onEdit(memory.id)}>编辑</Button> : null}{onDelete ? <Button size="sm" variant="danger" icon="trash" onClick={() => onDelete(memory.id)}>删除</Button> : null}</div></aside>;
}

export interface TopicRecord { id: string; title: string; description?: string; count?: number; }
export function TopicCollection({ topics, activeId, onSelect, label = "知识主题" }: { topics: readonly TopicRecord[]; activeId?: string; onSelect?: (id: string) => void; label?: string }) {
  return <nav className="ax-topic-collection" aria-label={label}>{topics.map((topic) => <button key={topic.id} type="button" aria-current={topic.id === activeId ? "page" : undefined} className={"ax-topic-card" + (topic.id === activeId ? " is-active" : "")} onClick={() => onSelect?.(topic.id)}><span><strong>{topic.title}</strong>{topic.description ? <small>{topic.description}</small> : null}</span>{topic.count !== undefined ? <span className="ax-topic-card__count">{topic.count}</span> : null}</button>)}</nav>;
}

export function KnowledgeSpace({ title, description, actions, children }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return <section className="ax-knowledge-space" aria-label={typeof title === "string" ? title : "知识空间"}><header><div><h2>{title}</h2>{description ? <p>{description}</p> : null}</div>{actions ? <div className="ax-knowledge-space__actions">{actions}</div> : null}</header><div className="ax-knowledge-space__body">{children}</div></section>;
}

export function KnowledgeBrowser({ topics, activeId, onSelect, query, onQueryChange, children }: { topics: readonly TopicRecord[]; activeId?: string; onSelect?: (id: string) => void; query?: string; onQueryChange?: (value: string) => void; children: ReactNode }) {
  const [localQuery, setLocalQuery] = useState("");
  const text = query ?? localQuery;
  const setText = (value: string) => { if (query === undefined) setLocalQuery(value); onQueryChange?.(value); };
  return <KnowledgeSpace title="知识空间" description="按主题浏览资料与上下文，不连接具体存储或向量服务。"><div className="ax-knowledge-browser"><aside><label className="ax-memory-list__search"><Icon name="search" size={16} /><input type="search" aria-label="搜索知识主题" placeholder="搜索主题" value={text} onChange={(event) => setText(event.target.value)} /></label><TopicCollection topics={topics} {...(activeId === undefined ? {} : { activeId })} {...(onSelect ? { onSelect } : {})} /></aside><div className="ax-knowledge-browser__content">{children}</div></div></KnowledgeSpace>;
}

export interface ContextResourceProps { title: string; meta?: string; kind?: string; onOpen?: () => void; onRemove?: () => void; }
export function ContextResource({ title, meta, kind = "resource", onOpen, onRemove }: ContextResourceProps) {
  return <div className="ax-context-resource" data-kind={kind}>{onOpen ? <button type="button" className="ax-context-resource__main" onClick={onOpen}><Icon name="file" size={16} /><span><strong>{title}</strong>{meta ? <small>{meta}</small> : null}</span></button> : <span className="ax-context-resource__main"><Icon name="file" size={16} /><span><strong>{title}</strong>{meta ? <small>{meta}</small> : null}</span></span>}{onRemove ? <button type="button" className="ax-context-resource__remove" aria-label={"移除 " + title} onClick={onRemove}><Icon name="x" size={13} /></button> : null}</div>;
}

export interface ResourcePickerProps { resources: readonly ResourceRecord[]; selectedIds?: readonly string[]; onSelectionChange?: (ids: string[]) => void; onConfirm?: (ids: string[]) => void; multiple?: boolean; title?: string; confirmLabel?: string; emptyText?: string; }
/** Selection-only resource picker; file access and runtime retrieval stay outside the UI package. */
export function ResourcePicker({ resources, selectedIds, onSelectionChange, onConfirm, multiple = true, title = "选择资源", confirmLabel = "使用所选资源", emptyText = "没有可用资源" }: ResourcePickerProps) {
  const generated = useId();
  const inputName = "ax-resource-picker-" + generated.replace(/[^a-zA-Z0-9_-]/g, "");
  const [localSelection, setLocalSelection] = useState<string[]>(() => resources.filter((resource) => resource.selected).map((resource) => resource.id));
  const selected = selectedIds ?? localSelection;
  const toggle = (id: string, checked: boolean) => { const next = multiple ? (checked ? [...new Set([...selected, id])] : selected.filter((item) => item !== id)) : checked ? [id] : []; if (selectedIds === undefined) setLocalSelection(next); onSelectionChange?.(next); };
  return <section className="ax-resource-picker" aria-label={title}><h3>{title}</h3>{resources.length ? <div className="ax-resource-picker__items">{resources.map((resource) => <label key={resource.id} className={"ax-resource-picker__item" + (selected.includes(resource.id) ? " is-selected" : "")}><input type={multiple ? "checkbox" : "radio"} name={inputName} checked={selected.includes(resource.id)} disabled={resource.disabled} onChange={(event) => toggle(resource.id, event.target.checked)} /><span><strong>{resource.title}</strong>{resource.meta ? <small>{resource.meta}</small> : null}</span>{resource.kind ? <em>{resource.kind}</em> : null}</label>)}</div> : <EmptyState title={emptyText} icon="folder" />}{onConfirm ? <div className="ax-resource-picker__actions"><Button size="sm" variant="primary" disabled={!selected.length} onClick={() => onConfirm([...selected])}>{confirmLabel}</Button></div> : null}</section>;
}

export interface SourceRecord { id?: string; title: string; locator?: string; excerpt?: string; meta?: string; trusted?: boolean; }
export function SourceInspector({ source, onClose, label = "来源检查" }: { source?: SourceRecord; onClose?: () => void; label?: string }) {
  return <aside className="ax-source-inspector" aria-label={label}>{source ? <><header><div><small>来源依据</small><h3>{source.title}</h3></div>{onClose ? <button type="button" aria-label="关闭来源检查" onClick={onClose}><Icon name="x" size={14} /></button> : null}</header>{source.locator ? <code className="ax-source-inspector__locator">{source.locator}</code> : null}{source.excerpt ? <blockquote>{source.excerpt}</blockquote> : null}{source.meta ? <p>{source.meta}</p> : null}{source.trusted === false ? <p className="ax-source-inspector__warning"><Icon name="alert-triangle" size={14} />来源尚未验证</p> : null}</> : <EmptyState title="尚未选择来源" icon="book-open" />}</aside>;
}

