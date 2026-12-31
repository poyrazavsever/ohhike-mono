import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";

import { IconButton } from "./button";
import { cx } from "./lib/cx";

export interface DialogProps {
  children: ReactNode;
  className?: string;
  description?: string;
  footer?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title: string;
  trigger?: ReactNode;
  variant?: "dialog" | "sheet";
}

export function Dialog({
  children,
  className,
  description,
  footer,
  onOpenChange,
  open,
  title,
  trigger,
  variant = "dialog",
}: DialogProps) {
  return (
    <DialogPrimitive.Root
      {...(onOpenChange ? { onOpenChange } : {})}
      {...(open === undefined ? {} : { open })}
    >
      {trigger ? <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger> : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="oh-dialog__overlay" />
        <DialogPrimitive.Content className={cx("oh-dialog", className)} data-variant={variant}>
          <div className="oh-dialog__header">
            <div>
              <DialogPrimitive.Title className="oh-dialog__title">{title}</DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="oh-dialog__description">
                  {description}
                </DialogPrimitive.Description>
              ) : null}
            </div>
            <DialogPrimitive.Close asChild>
              <IconButton label="Kapat" size="sm">
                <X aria-hidden="true" size={18} />
              </IconButton>
            </DialogPrimitive.Close>
          </div>
          <div className="oh-dialog__body">{children}</div>
          {footer ? <div className="oh-dialog__footer">{footer}</div> : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export type SheetProps = Omit<DialogProps, "variant">;

export function Sheet(props: SheetProps) {
  return <Dialog {...props} variant="sheet" />;
}
