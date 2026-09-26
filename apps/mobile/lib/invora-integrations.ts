import { readEnvValue } from '@/lib/env';
import { INVORA_V1_INTEGRATIONS } from '@/lib/invora-v1';

export type IntegrationId = keyof typeof INVORA_V1_INTEGRATIONS;

export function isIntegrationEnabled(id: IntegrationId): boolean {
  return INVORA_V1_INTEGRATIONS[id].enabled;
}

/** Cloud Meta uniquement si `EXPO_PUBLIC_WHATSAPP_CLOUD=1` (après paiement Meta). Sinon WhatsApp téléphone. */
export function isWhatsAppCloudReady(): boolean {
  if (!isIntegrationEnabled('whatsappBusiness')) return false;
  const raw = readEnvValue('EXPO_PUBLIC_WHATSAPP_CLOUD').trim().toLowerCase();
  return raw === '1' || raw === 'true' || raw === 'yes';
}

export function isIntegrationRequired(id: IntegrationId): boolean {
  return INVORA_V1_INTEGRATIONS[id].required;
}

/** PayTech est le rail lieux. CinetPay / wallets natifs restent optionnels. */
export function assertV1Integration(id: IntegrationId): void {
  const integration = INVORA_V1_INTEGRATIONS[id];
  if (integration.required && !integration.enabled) {
    throw new Error(`Integration requise indisponible: ${id}`);
  }
}
