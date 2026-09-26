/**
 * Run: npx tsx apps/mobile/scripts/test-web-ticket-checkout-wiring.ts
 */
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const claim = resolve(root, "_import/my-invitation-pass-main/my-invitation-pass-main");
const src = (rel: string) => readFileSync(resolve(claim, rel), "utf8");

let passed = 0;
function check(name: string, ok: boolean) {
  if (!ok) throw new Error(`FAIL: ${name}`);
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log("test-web-ticket-checkout-wiring");

check("come with me buy cta", src("src/components/ComeWithMePage.tsx").includes("Acheter directement"));
check("checkout page", src("src/components/WebTicketCheckoutPage.tsx").includes("Payer maintenant"));
check("web checkout lib", src("src/lib/web-ticket-checkout.ts").includes("ticket-purchase-initiate-web"));
check("success page", src("src/components/WebTicketPurchaseSuccess.tsx").includes("getWebTicketPurchaseStatus"));
check("acheter route", src("src/routes/billetterie.$eventId.acheter.tsx").includes("WebTicketCheckoutPage"));
check("initiate web fn", readFileSync(resolve(root, "supabase/functions/ticket-purchase-initiate-web/index.ts"), "utf8").includes("returnBaseUrl"));
check("status web fn", readFileSync(resolve(root, "supabase/functions/ticket-purchase-web-status/index.ts"), "utf8").includes("device_id"));

console.log(`\nPASS ${passed}`);
