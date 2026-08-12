import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

import { cx } from "./lib/cx";

export type ButtonVariant =
  "primary" | "secondary" | "soft" | "ghost" | "destructive" | "destructive-soft";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  fullWidth?: boolean;
  isLoading?: boolean;
  size?: ButtonSize;
  variant?: ButtonVariant;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      disabled,
      fullWidth = false,
      isLoading = false,
      size = "md",
      type = "button",
      variant = "primary",
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      className={cx("oh-button", fullWidth && "oh-button--full", className)}
      data-size={size}
      data-variant={variant}
      disabled={disabled || isLoading}
      type={type}
      {...props}
    >
      {isLoading ? <span aria-hidden="true" className="oh-button__spinner" /> : null}
      <span className="oh-button__content">{children}</span>
    </button>
  ),
);

Button.displayName = "Button";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  label: string;
  size?: ButtonSize;
  variant?: Exclude<ButtonVariant, "primary"> | "primary";
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    { children, className, label, size = "md", type = "button", variant = "ghost", ...props },
    ref,
  ) => (
    <button
      ref={ref}
      aria-label={label}
      className={cx("oh-icon-button", className)}
      data-size={size}
      data-variant={variant}
      title={label}
      type={type}
      {...props}
    >
      {children}
    </button>
  ),
);

IconButton.displayName = "IconButton";
