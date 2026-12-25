import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ComponentProps } from "react";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({ className = "", children, ...props }: ComponentProps<typeof DialogPrimitive.Content>) {
    return (
        <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#1C1A17]/40 backdrop-blur-sm motion-safe:data-[state=open]:animate-overlay-in motion-safe:data-[state=closed]:animate-overlay-out" />
            <DialogPrimitive.Content
              className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[24px] border border-[#1C1A17]/10 bg-[#FBFAF7] p-6 shadow-xl focus:outline-none motion-safe:data-[state=open]:animate-menu-in motion-safe:data-[state=closed]:animate-menu-out ${className}`}
              {...props}
            >{children}
           </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
    )
}

export function DialogTitle({ className = "", ...props}: ComponentProps<typeof DialogPrimitive.Title>) {
    return (
      <div className="flex justify-between items-center">
        <DialogPrimitive.Title className={`text-[22px] font-semibold tracking-[-0.03em] text-[#1C1A17] ${className}`} {...props} />
        <DialogPrimitive.Close
          aria-label="Close"
          className="-mr-1.5 rounded-lg p-1.5 text-[#7A7368] transition-colors hover:cursor-pointer hover:bg-[#F1ECE3] hover:text-[#1C1A17] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F]/40"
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
  return <DialogPrimitive.Description className={`mt-1 text-[15px] leading-relaxed text-[#4A463F] ${className}`} {...props} />;
}
