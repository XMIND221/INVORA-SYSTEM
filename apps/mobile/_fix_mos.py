from pathlib import Path
import subprocess

root = Path(r"c:\Dev\Projects\INVORA SYSTEM")
rel = Path("apps/mobile/lib/mode-operating-system.ts")
subprocess.run(["git", "checkout", "--", str(rel)], cwd=root, check=True)

p = root / rel
text = p.read_text(encoding="utf-8")

old = """export function canonicalHubRedirect(
  route: string,
  universe: MotherCardUniverse,
): string | null {
  if (universe === 'inviter') {
    if (route === 'invitations' || route === 'pass-digitaux' || route === 'studio') {
      return INVITER_DISTRIBUTION_ROUTE;
    }
    if (route === 'billets' || route === 'wallet') return 'mes-acces';
  } else {
    /** VENDRE : billetterie = /billets (pas le hub Accès INVITER). */
    if (route === 'mes-acces' || route === 'invitations' || route === 'pass-digitaux') {
      return 'billets';
    }
  }
  if (route === 'participants') return universe === 'vendre' ? 'billets' : 'mes-acces';
  return null;
}"""

new = """export function canonicalHubRedirect(
  route: string,
  universe: MotherCardUniverse,
): string | null {
  /** Portes / pages Organisation legacy — hors hub Mother Card live. */
  if (route === 'preparer' || route === 'supports' || route === 'partenaires') {
    return '';
  }
  if (route === 'collaborateurs') return 'parametres';
  if (route === 'badges') return 'equipe';
  if (route === 'scanner-share' || route === 'activite') return 'jour-j';
  if (universe === 'inviter') {
    if (route === 'invitations' || route === 'pass-digitaux' || route === 'studio') {
      return INVITER_DISTRIBUTION_ROUTE;
    }
    if (route === 'billets' || route === 'wallet') return 'mes-acces';
  } else {
    /** VENDRE : billetterie = /billets (pas le hub Accès INVITER). */
    if (route === 'mes-acces' || route === 'invitations' || route === 'pass-digitaux') {
      return 'billets';
    }
  }
  if (route === 'participants') return universe === 'vendre' ? 'billets' : 'mes-acces';
  return null;
}"""

if old not in text:
    raise SystemExit("canonical block missing")

text = text.replace(old, new, 1)

# Use unicode escapes to avoid source encoding issues
label = "modifier l\\'" + "\u00e9" + "v" + "\u00e9" + "nement"
text = text.replace(
    "vendre: 'Infos & publication'",
    f"vendre: '{label}'",
    1,
)

p.write_bytes(text.encode("utf-8"))
print("ok")
print(p.read_text(encoding="utf-8")[p.read_text(encoding="utf-8").find("settings:"):][:160])
