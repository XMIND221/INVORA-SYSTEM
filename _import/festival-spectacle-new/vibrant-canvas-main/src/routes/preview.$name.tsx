import { createFileRoute, notFound } from "@tanstack/react-router";
import { KITS } from "@/kits/registry";
import { FORMATS } from "@/kits/types";
import { festivalDemo, spectacleDemo } from "@/kits/demo";

export const Route = createFileRoute("/preview/$name")({
  component: PreviewSolo,
  notFoundComponent: () => <div>kit not found</div>,
});

function PreviewSolo() {
  const { name } = Route.useParams();
  const idx = KITS.findIndex((k) => k.meta.name === name);
  if (idx < 0) throw notFound();
  const entry = KITS[idx];
  const fmt = FORMATS[entry.meta.primarySupportKind];
  const demo = entry.meta.categorySlug === "festival" ? festivalDemo(idx) : spectacleDemo(idx);
  const props = { ...demo, palette: entry.meta.palette };
  const { Component } = entry;
  return (
    <div
      data-kit-solo
      data-kit-name={name}
      data-kit-w={fmt.width}
      data-kit-h={fmt.height}
      style={{ background: "#000", width: fmt.width, height: fmt.height, overflow: "hidden" }}
    >
      <Component {...props} />
    </div>
  );
}
