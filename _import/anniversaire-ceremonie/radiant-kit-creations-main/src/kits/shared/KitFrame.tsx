import type { CSSProperties, ReactNode } from "react";
import { FORMAT_DIMENSIONS, type SupportKind } from "./types";

type Props = {
  kind: SupportKind;
  children: ReactNode;
  style?: CSSProperties;
};

export function KitFrame({ kind, children, style }: Props) {
  const { w, h } = FORMAT_DIMENSIONS[kind];
  return (
    <div
      className="kit-frame"
      style={{
        width: w,
        height: h,
        position: "relative",
        overflow: "hidden",
        flexShrink: 0,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
