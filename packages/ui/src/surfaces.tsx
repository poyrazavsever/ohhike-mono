import type { HTMLAttributes, ReactNode } from "react";

import { cx } from "./lib/cx";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "compact" | "normal" | "none";
  tone?: "default" | "subtle" | "tinted";
}

export function Card({ className, padding = "normal", tone = "default", ...props }: CardProps) {
  return (
    <div className={cx("oh-card", className)} data-padding={padding} data-tone={tone} {...props} />
  );
}

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  action?: ReactNode;
  description?: string;
  title?: string;
}

export function Section({
  action,
  children,
  className,
  description,
  title,
  ...props
}: SectionProps) {
  return (
    <section className={cx("oh-section", className)} {...props}>
      {title || description || action ? (
        <div className="oh-section__header">
          <div>
            {title ? <h2 className="oh-section__title">{title}</h2> : null}
            {description ? <p className="oh-section__description">{description}</p> : null}
          </div>
          {action ? <div className="oh-section__action">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "primary" | "success" | "warning" | "info" | "destructive";
}

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return <span className={cx("oh-badge", className)} data-tone={tone} {...props} />;
}

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  tone?: "info" | "success" | "warning" | "destructive";
}

export function Alert({ children, className, title, tone = "info", ...props }: AlertProps) {
  return (
    <div
      className={cx("oh-alert", className)}
      data-tone={tone}
      role={tone === "destructive" ? "alert" : "status"}
      {...props}
    >
      <strong className="oh-alert__title">{title}</strong>
      {children ? <div className="oh-alert__content">{children}</div> : null}
    </div>
  );
}

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  action?: ReactNode;
  description: string;
  eyebrow?: string;
  illustration?: ReactNode;
  title: string;
}

export function EmptyState({
  action,
  className,
  description,
  eyebrow,
  illustration,
  title,
  ...props
}: EmptyStateProps) {
  return (
    <div className={cx("oh-empty-state", className)} {...props}>
      {illustration ? <div className="oh-empty-state__illustration">{illustration}</div> : null}
      {eyebrow ? <span className="oh-empty-state__eyebrow">{eyebrow}</span> : null}
      <h2 className="oh-empty-state__title">{title}</h2>
      <p className="oh-empty-state__description">{description}</p>
      {action ? <div className="oh-empty-state__action">{action}</div> : null}
    </div>
  );
}

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  height?: number | string;
  width?: number | string;
}

export function Skeleton({
  className,
  height = "1rem",
  width = "100%",
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cx("oh-skeleton", className)}
      style={{ height, width, ...style }}
      {...props}
    />
  );
}
