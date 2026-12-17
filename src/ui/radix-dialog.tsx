import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ComponentProps } from "react";

export const Dialog = DialogPrimitive.Root;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({ className = "", children, ...props }: ComponentProps<typeof DialogPrimitive.Content>) {
    return (
        <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm" />
            <DialogPrimitive.Content
              className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-white/10 bg-slate-900 p-6 shadow-xl focus:outline-none ${className}`}
              {...props}
            >{children}
           </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
    )
}

export function DialogTitle({ className = "", ...props}: ComponentProps<typeof DialogPrimitive.Title>) {
    return (
      <div className="flex justify-between items-center">
        <DialogPrimitive.Title className={`text-lg font-semibold tracking-tight text-slate-100 ${className}`} {...props} />
        <DialogPrimitive.Close
          aria-label="Close"
          className="-mr-1.5 rounded-lg p-1.5 text-slate-400 transition-colors hover:cursor-pointer hover:bg-white/5 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="size-4"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </DialogPrimitive.Close>
      </div>
    )
}

export function DialogDescription({ className = '', ...props }: ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={`mt-1 text-sm text-slate-400 ${className}`} {...props} />;
}
