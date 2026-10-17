import { useMemo } from "react";
import { buildCircularQR, type EyeShape } from "@/lib/circularQr";

export const QR_COLORS = {
  ink: "#0B0E13",
  paper: "#F6F4EF",
  copper: "#E2A386",
  copperDeep: "#D98A4A",
};

type Props = {
  value: string;
  size: number;
  eyes?: EyeShape;
  ornament?: "ink" | "copper";
  symbol?: "ink" | "copper" | "none";
  quietBand?: 0 | 1;
  paper?: string | null;
};

export function InvoraCircularQR({
  value,
  size,
  eyes = "round",
  ornament = "ink",
  symbol = "ink",
  quietBand = 0,
  paper = QR_COLORS.paper,
}: Props) {
  const g = useMemo(
    () => buildCircularQR(value, { ecLevel: "H", eyes, logo: symbol !== "none", quietBand }),
    [value, eyes, symbol, quietBand],
  );
  const fillPaper = paper ?? QR_COLORS.paper;

  return (
    <svg
      width={size}
      height={size}
      viewBox={g.viewBox}
      aria-label="QR code du pass"
      style={{ display: "block", flexShrink: 0 }}
    >
      <circle cx="0" cy="0" r={g.radius} fill={fillPaper} />
      <path d={g.data} fill={QR_COLORS.ink} />
      <path d={g.ornament} fill={ornament === "copper" ? QR_COLORS.copper : QR_COLORS.ink} />
      <path d={g.eyes} fill={QR_COLORS.ink} />
      {g.logo ? (
        <path d={g.logo} fill={symbol === "copper" ? QR_COLORS.copperDeep : QR_COLORS.ink} />
      ) : null}
    </svg>
  );
}
