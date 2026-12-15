/**
 * @file basics.tsx
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Provide typed native React primitives for buttons, typography, status and content surfaces.
 */
import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { getIcon, type AxiomIconName } from "@ujnzxw/axiom-icons";
import { cx, type ControlSize, type Tone } from "./utils.js";

export interface IconProps extends Omit<HTMLAttributes<SVGSVGElement>, "children"> {
  name: AxiomIconName;
  size?: number;
  label?: string;
}

export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ name, size = 18, label, className, ...props }, ref) {
  const icon = getIcon(name);
  return (
    <svg ref={ref} className={cx("ax-icon", className)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} {...props}>
      {icon.circles?.map(([cx0, cy, r], index) => <circle key={`c${index}`} cx={cx0} cy={cy} r={r} />)}
      {icon.paths.map((d, index) => <path key={`p${index}`} d={d} />)}
    </svg>
  );
});

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "subtle" | "danger" | "outline";
  size?: ControlSize;
  loading?: boolean;
  block?: boolean;
  icon?: AxiomIconName;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = "secondary", size = "md", loading, block, icon, className, children, disabled, type = "button", ...props }, ref) {
  return (
    <button ref={ref} type={type} className={cx("ax-button", `ax-button--${variant}`, `ax-button--${size}`, block && "ax-button--block", className)} disabled={disabled || loading} aria-busy={loading || undefined} data-loading={loading || undefined} {...props}>
      {loading ? <span className="ax-spinner" aria-hidden="true" /> : icon ? <Icon name={icon} /> : null}
      {children}
    </button>
  );
});

export interface IconButtonProps extends Omit<ButtonProps, "children" | "icon"> {
  icon: AxiomIconName;
  label: string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({ icon, label, variant = "ghost", size = "md", loading, className, ...props }, ref) {
  return (
    <Button ref={ref} variant={variant} size={size} loading={Boolean(loading)} className={cx("ax-icon-button", className)} aria-label={label} title={label} {...props}>
      {loading ? null : <Icon name={icon} />}
    </Button>
  );
});

export function ButtonGroup({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div role="group" className={cx("ax-button-group", className)} {...props}>{children}</div>;
}

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  external?: boolean;
}
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ className, external, children, ...props }, ref) {
  return <a ref={ref} className={cx("ax-link", className)} rel={external ? "noreferrer" : undefined} {...props}>{children}</a>;
});

export interface TypographyProps extends HTMLAttributes<HTMLElement> {
  as?: "h1" | "h2" | "h3" | "p" | "span" | "code" | "div";
  variant?: "display" | "page-title" | "section-title" | "body" | "label" | "caption" | "metadata" | "code";
}
export function Typography({ as: Element = "p", variant = "body", className, ...props }: TypographyProps) {
  return <Element className={cx("ax-typography", `ax-typography--${variant}`, className)} {...props} />;
}

export function Divider({ vertical, className, ...props }: HTMLAttributes<HTMLHRElement> & { vertical?: boolean }) {
  return <hr aria-orientation={vertical ? "vertical" : "horizontal"} className={cx("ax-divider", vertical && "ax-divider--vertical", className)} {...props} />;
}

export function Kbd({ children, className, ...props }: HTMLAttributes<HTMLElement>) {
  return <kbd className={cx("ax-kbd", className)} {...props}>{children}</kbd>;
}

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  src?: string;
  alt?: string;
  fallback: string;
  size?: "sm" | "md" | "lg";
}
export function Avatar({ src, alt = "", fallback, size = "md", className, ...props }: AvatarProps) {
  return <span className={cx("ax-avatar", size !== "md" && `ax-avatar--${size}`, className)} {...props}>{src ? <img src={src} alt={alt} /> : fallback.slice(0, 2)}</span>;
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> { tone?: Tone; tag?: boolean; }
export function Badge({ tone = "neutral", tag, className, ...props }: BadgeProps) {
  return <span className={cx(tag ? "ax-tag" : "ax-badge", `ax-${tag ? "tag" : "badge"}--${tone}`, className)} {...props} />;
}
export function Tag(props: Omit<BadgeProps, "tag">) { return <Badge tag {...props} />; }

export function StatusIndicator({ tone = "neutral", children, className, ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone | "active" }) {
  return <span className={cx("ax-status", `ax-status--${tone}`, className)} {...props}>{children}</span>;
}

export interface CardProps extends HTMLAttributes<HTMLElement> { interactive?: boolean; flat?: boolean; }
export function Card({ interactive, flat, className, ...props }: CardProps) {
  return <article className={cx("ax-card", interactive && "ax-card--interactive", flat && "ax-card--flat", className)} {...props} />;
}
export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <header className={cx("ax-card__header", className)} {...props} />; }
export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={cx("ax-card__body", className)} {...props} />; }
export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <footer className={cx("ax-card__footer", className)} {...props} />; }

export interface StatisticProps { label: ReactNode; value: ReactNode; delta?: ReactNode; trend?: "up" | "down" | "neutral"; className?: string; }
export function Statistic({ label, value, delta, trend = "neutral", className }: StatisticProps) {
  return <div className={cx("ax-statistic", className)}><span className="ax-statistic__label">{label}</span><strong className="ax-statistic__value">{value}</strong>{delta ? <span className={cx("ax-statistic__delta", trend === "up" && "ax-statistic__delta--up", trend === "down" && "ax-statistic__delta--down")}>{delta}</span> : null}</div>;
}

export interface ProgressProps { value?: number; label?: string; className?: string; }
export function Progress({ value, label = "进度", className }: ProgressProps) {
  const indeterminate = value === undefined;
  const bounded = indeterminate ? 0 : Math.max(0, Math.min(100, value));
  return <div className={cx("ax-progress", indeterminate && "ax-progress--indeterminate", className)} role="progressbar" aria-label={label} aria-valuemin={indeterminate ? undefined : 0} aria-valuemax={indeterminate ? undefined : 100} aria-valuenow={indeterminate ? undefined : bounded}><div className="ax-progress__bar" style={{ width: indeterminate ? undefined : `${bounded}%` }} /></div>;
}

export function Spinner({ label = "正在加载", className }: { label?: string; className?: string }) { return <span role="status" aria-label={label} className={cx("ax-spinner", className)} />; }
export function Skeleton({ width, height, className, ...props }: HTMLAttributes<HTMLSpanElement> & { width?: string; height?: string }) { return <span aria-hidden="true" className={cx("ax-skeleton", className)} style={{ display: "block", width: width ?? "100%", height: height ?? "1rem" }} {...props} />; }
export function ScrollArea({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={cx("ax-scroll-area", className)} {...props} />; }
