import { Link } from "@tanstack/react-router";
import { ArrowLeft, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface ScreenHeaderProps {
  title?: string;
  back?: string;
  close?: string;
  right?: ReactNode;
  transparent?: boolean;
}
export function ScreenHeader({ title, back, close, right, transparent }: ScreenHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 items-center gap-2 px-4",
        transparent ? "bg-transparent" : "bg-[color:var(--background)]/85 backdrop-blur-xl border-b border-[color:var(--border)]"
      )}
    >
      {back ? (
        <Link to={back} className="press grid h-10 w-10 place-items-center rounded-full bg-[color:var(--surface-2)]/80">
          <ArrowLeft className="h-5 w-5" />
        </Link>
      ) : <span className="w-10" />}
      <h1 className="min-w-0 flex-1 truncate text-center text-[15px] font-semibold tracking-tight">{title}</h1>
      <div className="flex items-center gap-2">
        {right}
        {close ? (
          <Link to={close} className="press grid h-10 w-10 place-items-center rounded-full bg-[color:var(--surface-2)]/80">
            <X className="h-5 w-5" />
          </Link>
        ) : !right ? <span className="w-10" /> : null}
      </div>
    </header>
  );
}
