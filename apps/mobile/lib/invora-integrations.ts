import { INVORA_V1_INTEGRATIONS } from '@/lib/invora-v1';

export type IntegrationId = keyof typeof INVORA_V1_INTEGRATIONS;

export function isIntegrationEnabled(id: IntegrationId): boolean {
  return INVORA_V1_INTEGRATIONS[id].enabled;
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
