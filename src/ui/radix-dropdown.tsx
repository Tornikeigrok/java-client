import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import type { ComponentProps } from "react";

export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;

export function DropdownMenuContent({ 
    className = '', 
    children, 
    ...props }: ComponentProps<typeof DropdownMenuPrimitive.Content>) {
    return (
     <DropdownMenuPrimitive.Portal>
         <DropdownMenuPrimitive.Content
          align="end"
          sideOffset={12}
          collisionPadding={12}
          className={`z-50 min-w-64 origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-3xl
                      border border-[#E6E1D8] bg-[#FDFCFA]/95 p-2 backdrop-blur-2xl backdrop-saturate-150
                      shadow-[0_24px_60px_-16px_rgba(28,26,23,0.28)]
                      motion-safe:data-[state=open]:animate-menu-in motion-safe:data-[state=closed]:animate-menu-out
                      ${className}`}
          {...props}
         >
             {children}
         </DropdownMenuPrimitive.Content>
     </DropdownMenuPrimitive.Portal>
    );
}

export function DropdownMenuItem({ className = '', ...props }: ComponentProps<typeof DropdownMenuPrimitive.Item>) {
    return (
        <DropdownMenuPrimitive.Item
          className={`flex cursor-pointer select-none items-center gap-3 rounded-2xl px-3 py-2.5
                      text-[15px] text-[#1C1A17] outline-none transition-colors
                      data-highlighted:bg-[#F1EDE5]
                      data-disabled:pointer-events-none data-disabled:opacity-40 ${className}`}
          {...props}
        />
    );
}

/* Non-interactive header row — skipped by keyboard navigation. */
export function DropdownMenuLabel({ 
    className = '', 
    ...props }: ComponentProps<typeof DropdownMenuPrimitive.Label>) {
    return (
        <DropdownMenuPrimitive.Label
          className={`px-3 pt-2 pb-1.5 text-[11px] font-medium tracking-[0.14em] text-[#7A7368] uppercase ${className}`}
          {...props}
        />
    );
}

export function DropdownMenuSeparator({ 
    className = '', 
    ...props }: ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
    return (
        <DropdownMenuPrimitive.Separator
          className={`mx-3 my-2 h-px bg-[#E6E1D8] ${className}`}
          {...props}
        />
    );
}
