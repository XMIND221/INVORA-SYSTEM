import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";

const cta = cva(
  "press inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-colors disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap",
  {
    variants: {
      variant: {
        primary: "bg-[color:var(--foreground)] text-[color:var(--background)] hover:bg-white",
        secondary: "bg-[color:var(--surface-2)] text-[color:var(--foreground)] border border-[color:var(--border-strong)]",
        glass: "glass-panel text-[color:var(--foreground)]",
        inviter: "text-[#1A1028] shadow-[0_10px_30px_rgba(212,175,55,0.35)]",
        vendre: "text-white shadow-[0_10px_30px_rgba(59,130,246,0.35)]",
        whatsapp: "bg-[color:var(--whatsapp)] text-white",
        destructive: "bg-[color:var(--destructive)] text-white",
        ghost: "text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)]",
      },
      size: {
        sm: "h-10 px-4 text-sm",
        md: "h-12 px-5 text-[15px]",
        lg: "h-14 px-6 text-base",
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  }
);

type Props = VariantProps<typeof cta> & {
  to?: string;
  children: ReactNode;
  className?: string;
  type?: "button" | "submit";
} & Omit<ComponentProps<"button">, "type">;

export function CtaButton({ variant, size, block, to, children, className, ...rest }: Props) {
  const style =
    variant === "inviter" ? { background: "var(--gradient-gold)" } :
    variant === "vendre" ? { background: "var(--gradient-blue)" } :
    undefined;
  const cls = cn(cta({ variant, size, block }), className);
  if (to) {
    return <Link to={to} className={cls} style={style}>{children}</Link>;
  }
  return <button className={cls} style={style} {...rest}>{children}</button>;
}
