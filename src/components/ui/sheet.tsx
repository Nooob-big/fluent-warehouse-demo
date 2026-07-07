import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type SheetContextValue = {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
};

const SheetContext = React.createContext<SheetContextValue>({
  open: false,
});

function Sheet({
  open = false,
  onOpenChange,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <SheetContext.Provider value={{ open, onOpenChange }}>
      <div data-slot="sheet">{children}</div>
    </SheetContext.Provider>
  );
}

function SheetContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { open, onOpenChange } = React.useContext(SheetContext);

  if (!open) {
    return null;
  }

  return (
    <>
      <div
        data-slot="sheet-overlay"
        className="fixed inset-0 z-50 bg-slate-900/22 backdrop-blur-[2px]"
        onClick={() => onOpenChange?.(false)}
      />
      <div
        data-slot="sheet-content"
        role="dialog"
        aria-modal="true"
        className={cn(
          "fixed top-0 right-0 z-50 flex h-full w-full flex-col gap-4 border-l border-white/70 bg-white/78 p-6 shadow-[0_30px_90px_rgba(15,23,42,0.18)] outline-none backdrop-blur-2xl transition ease-out sm:max-w-md",
          className
        )}
        {...props}
      >
        {children}
        <button
          type="button"
          className="absolute top-4 right-4 rounded-md p-1.5 opacity-70 transition-opacity hover:bg-slate-900/5 hover:opacity-100 focus:ring-[3px] focus:ring-ring/45 focus:outline-none"
          onClick={() => onOpenChange?.(false)}
        >
          <X className="size-4" />
          <span className="sr-only">关闭</span>
        </button>
      </div>
    </>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("grid gap-1.5 pr-7", className)}
      {...props}
    />
  );
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="sheet-title"
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
};
