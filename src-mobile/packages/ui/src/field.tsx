import {
  cloneElement,
  forwardRef,
  type AriaAttributes,
  type InputHTMLAttributes,
  type ReactElement,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

import { cx } from "./lib/cx";

export interface FieldProps {
  children: ReactElement<FieldControlProps>;
  className?: string;
  error?: string | undefined;
  hint?: string | undefined;
  htmlFor: string;
  label: string;
  optional?: boolean;
}

interface FieldControlProps {
  "aria-describedby"?: string;
  "aria-invalid"?: AriaAttributes["aria-invalid"];
  id?: string;
}

export function Field({ children, className, error, hint, htmlFor, label, optional }: FieldProps) {
  const descriptionId = error ? `${htmlFor}-error` : hint ? `${htmlFor}-hint` : undefined;
  const describedBy = [children.props["aria-describedby"], descriptionId].filter(Boolean).join(" ");
  const control = cloneElement(children, {
    ...(describedBy ? { "aria-describedby": describedBy } : {}),
    ...(error ? { "aria-invalid": true } : {}),
    id: children.props.id ?? htmlFor,
  });

  return (
    <div className={cx("oh-field", className)} data-invalid={error ? "true" : undefined}>
      <label className="oh-field__label" htmlFor={htmlFor}>
        <span>{label}</span>
        {optional ? <span className="oh-field__optional">İsteğe bağlı</span> : null}
      </label>
      <div className="oh-field__control">{control}</div>
      {error ? (
        <p className="oh-field__message oh-field__message--error" id={`${htmlFor}-error`}>
          {error}
        </p>
      ) : hint ? (
        <p className="oh-field__message" id={`${htmlFor}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input ref={ref} className={cx("oh-input", className)} {...props} />
  ),
);
Input.displayName = "Input";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cx("oh-input oh-textarea", className)} {...props} />
));
Textarea.displayName = "Textarea";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ children, className, ...props }, ref) => (
    <select ref={ref} className={cx("oh-input oh-select", className)} {...props}>
      {children}
    </select>
  ),
);
Select.displayName = "Select";
