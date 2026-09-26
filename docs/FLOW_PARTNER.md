# FLOW 5 — PARTENAIRE (masqué)

**Remplacé par Parrainage Gagnant** (achats de crédits, attribution 12 mois).

L’ancien relais d’événement (`partners`, `partner_campaigns`, `/p/:code/:eventId`) reste en base. Il n’est plus exposé dans l’UI.

- Mobile `/public/partner` → `/public/parrainage`
- Mobile `finance/partenaire` → `compte/parrainage`
- Web `/p/:code/:eventId` et pages Lovable Partner* → redirections
- Rôle `partenaire` : uniquement si `referral_partners` actif (plus via `get_or_create_partner_for_user`)

Parcours officiel : candidature 0 F → validation admin `/admin/parrainage` → code + lien → réduction client + commission sur catalogue crédits → wallet / retrait 10 000 F.
