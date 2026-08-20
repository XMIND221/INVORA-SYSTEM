import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getKit } from "../kits/shared/registry";
import { FORMAT_DIMENSIONS } from "../kits/shared/types";

export const Route = createFileRoute("/kits/$slug")({
  head: ({ params }) => ({
    meta: [{ title: `${params.slug} — INVORA Kit` }],
  }),
  loader: ({ params }) => {
    const kit = getKit(params.slug);
    if (!kit) throw notFound();
    return { slug: params.slug };
  },
  component: KitDetail,
});

function KitDetail() {
  const { slug } = Route.useLoaderData();
  const kit = getKit(slug)!;
  const { w, h } = FORMAT_DIMENSIONS[kit.meta.primarySupportKind];
  const Comp = kit.Component;

  return (
    <div style={{ background: "#0E0E12", minHeight: "100vh", color: "#F5F1E8" }}>
      <header style={{
        position: "sticky", top: 0, zIndex: 10,
        padding: "20px 32px", display: "flex", alignItems: "center", gap: 28,
        background: "#0E0E12EE", backdropFilter: "blur(8px)", borderBottom: "1px solid #1F1F26",
      }}>
        <Link to="/" style={{ color: "#C8A24A", textDecoration: "none", fontFamily: "Inter, sans-serif", fontSize: 13, letterSpacing: 4 }}>
          ← TOUS LES KITS
        </Link>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26 }}>{kit.meta.label}</div>
        <div style={{ fontFamily: "Inter, sans-serif", fontSize: 12, color: "#8A857B", letterSpacing: 3 }}>
          {kit.meta.primarySupportKind.toUpperCase()} · {w}×{h}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {Object.values(kit.meta.palette).map((col) => (
            <div key={col} title={col} style={{ width: 18, height: 18, borderRadius: "50%", background: col, border: "1px solid #25252D" }} />
          ))}
        </div>
      </header>
      <div style={{ padding: 48, display: "flex", justifyContent: "center" }}>
        <div style={{ boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
          <Comp {...kit.demo} palette={kit.meta.palette} />
        </div>
      </div>
      <div style={{ padding: "0 48px 80px", maxWidth: 900, margin: "0 auto", fontFamily: "Inter, sans-serif", color: "#A8A29A", lineHeight: 1.6 }}>
        <p style={{ fontStyle: "italic", color: "#E8E0D0" }}>{kit.meta.brief}</p>
        <div style={{ marginTop: 20, fontSize: 13, letterSpacing: 2 }}>
          <strong style={{ color: "#C8A24A" }}>Composition:</strong> {kit.meta.photoComposition} ·
          <strong style={{ color: "#C8A24A", marginLeft: 12 }}>Mood:</strong> {kit.meta.mood.join(", ")} ·
          <strong style={{ color: "#C8A24A", marginLeft: 12 }}>Template:</strong> {kit.meta.templateId}
        </div>
      </div>
    </div>
  );
}
