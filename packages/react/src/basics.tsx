/**
 * @file basics.tsx
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Provide typed native React primitives for buttons, typography, status and content surfaces.
 */
import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode, type SVGAttributes } from "react";
import { getIcon, type AxiomIconName } from "@ujnzxw/axiom-icons";
import { cx, type ControlSize, type Tone } from "./utils.js";

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, "children"> {
  name: AxiomIconName;
  size?: number;
  label?: string;
}

export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ name, size = 18, label, className, ...props }, ref) {
  const icon = getIcon(name);
  return (
    <svg ref={ref} className={cx("ax-icon", className)} width={size} height={size} viewBox="0 0 24 24" fill={icon.filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} {...props}>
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
  /** 禁用内置类，保留加载语义和宿主类。 */
  unstyled?:boolean; spinnerClassName?:string;
  icon?: AxiomIconName;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ unstyled,spinnerClassName, variant = "secondary", size = "md", loading, block, icon, className, children, disabled, type = "button", ...props }, ref) {
  return (
    <button ref={ref} type={type} className={unstyled ? className : cx("ax-button", `ax-button--${variant}`, `ax-button--${size}`, block && "ax-button--block", className)} disabled={disabled || loading} data-loading={loading || undefined} {...props} aria-busy={loading || props["aria-busy"]}>
      {loading ? <span className={cx(!unstyled && "ax-spinner", spinnerClassName)} aria-hidden="true" /> : icon ? <Icon name={icon} /> : null}
      {children}
    </button>
  );
});

export interface IconButtonProps extends Omit<ButtonProps, "children" | "icon"> {
  icon: AxiomIconName;
  label: string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({ unstyled,icon, label, variant = "ghost", size = "md", loading, className, ...props }, ref) {
  return (
    <Button ref={ref} variant={variant} size={size} loading={Boolean(loading)} unstyled={Boolean(unstyled)} className={cx(!unstyled && "ax-icon-button", className)} aria-label={label} title={label} {...props}>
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

export function Divider({ unstyled,vertical, className, ...props }: HTMLAttributes<HTMLHRElement> & { vertical?: boolean; unstyled?:boolean }) {
  return <hr aria-orientation={vertical ? "vertical" : "horizontal"} className={unstyled ? className : cx("ax-divider", vertical && "ax-divider--vertical", className)} {...props} />;
}

export function Kbd({ unstyled,children, className, ...props }: HTMLAttributes<HTMLElement> & {unstyled?:boolean}) {
  return <kbd className={unstyled ? className : cx("ax-kbd", className)} {...props}>{children}</kbd>;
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

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> { tone?: Tone; tag?: boolean; unstyled?:boolean }
export function Badge({ unstyled,tone = "neutral", tag, className, ...props }: BadgeProps) {
  return <span className={unstyled ? className : cx(tag ? "ax-tag" : "ax-badge", `ax-${tag ? "tag" : "badge"}--${tone}`, className)} {...props} />;
}
export function Tag(props: Omit<BadgeProps, "tag">) { return <Badge tag {...props} />; }

export function StatusIndicator({ unstyled,tone = "neutral", children, className, ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone | "active"; unstyled?:boolean }) {
  return <span className={unstyled ? className : cx("ax-status", `ax-status--${tone}`, className)} {...props}>{children}</span>;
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

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> { unstyled?:boolean; barClassName?:string; value?: number; label?: string; className?: string; }
export function Progress({ unstyled,barClassName,value, label = "进度", className,...props }: ProgressProps) {
  const indeterminate = value === undefined;
  const bounded = indeterminate ? 0 : Math.max(0, Math.min(100, value));
  return <div {...props} className={unstyled ? className : cx("ax-progress", indeterminate && "ax-progress--indeterminate", className)} role="progressbar" aria-label={label} aria-valuemin={indeterminate ? undefined : 0} aria-valuemax={indeterminate ? undefined : 100} aria-valuenow={indeterminate ? undefined : bounded}><div className={cx(!unstyled && "ax-progress__bar",barClassName)} style={{ width: indeterminate ? undefined : `${bounded}%` }} /></div>;
}

export function Spinner({ unstyled,label = "正在加载", className,...props }: HTMLAttributes<HTMLSpanElement> & { label?: string; unstyled?:boolean }) { return <span role="status" aria-label={label} {...props} className={unstyled ? className : cx("ax-spinner", className)} />; }
export function Skeleton({ unstyled,width, height, className, ...props }: HTMLAttributes<HTMLSpanElement> & {unstyled?:boolean; width?: string; height?: string }) { return <span aria-hidden="true" className={unstyled ? className : cx("ax-skeleton", className)} style={unstyled ? {width,height} : { display: "block", width: width ?? "100%", height: height ?? "1rem" }} {...props} />; }
export function ScrollArea({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={cx("ax-scroll-area", className)} {...props} />; }
