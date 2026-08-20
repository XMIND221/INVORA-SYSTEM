import { Link, type LinkProps } from "@tanstack/react-router";
import type { ComponentProps, ReactNode } from "react";

// Universal nav link — bypasses strict route-type inference so we can navigate
// to dynamic and runtime-built paths without ceremony. Still uses TanStack Router
// (SPA navigation, preloading, scroll restoration).
type Props = { to: string; children: ReactNode; className?: string } & Omit<
  ComponentProps<"a">,
  "href"
>;

export function NavLink({ to, children, ...rest }: Props) {
  return (
    <Link to={to as unknown as LinkProps["to"]} {...(rest as any)}>
      {children}
    </Link>
  );
}
