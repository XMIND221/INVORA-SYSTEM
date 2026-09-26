import { buildColors, palettes } from '../src/mobile-design/colors.ts';
import { resolveScheme, themePreferenceLabel } from '../lib/theme-scheme.ts';

const cases: [string, boolean][] = [];

cases.push(['system + dark device', resolveScheme('system', 'dark') === 'dark']);
cases.push(['system + light device', resolveScheme('system', 'light') === 'light']);
cases.push(['system + null device', resolveScheme('system', null) === 'dark']);
cases.push(['force light', resolveScheme('light', 'dark') === 'light']);
cases.push(['force dark', resolveScheme('dark', 'light') === 'dark']);
cases.push(['label system', themePreferenceLabel('system') === 'Système']);
cases.push(['label light', themePreferenceLabel('light') === 'Clair']);
cases.push(['label dark', themePreferenceLabel('dark') === 'Sombre']);

const dark = palettes.dark;
const light = palettes.light;
const keys = Object.keys(dark) as (keyof typeof dark)[];
cases.push(['same token keys', keys.every((k) => k in light && typeof light[k] === 'string')]);
cases.push(['dark bg is night', dark.bgBase === '#0B0E13']);
cases.push(['light bg is paper', light.bgBase === '#F3EFE8']);
cases.push(['dark text is cream', dark.textPrimary === '#F2EFEA']);
cases.push(['light text is ink', light.textPrimary === '#16110E']);
cases.push(['accent stays braise', dark.accent === '#E4703A' && light.accent === '#E4703A']);
cases.push(['light gold is ink-gold', light.gold === '#8B7320']);
cases.push(['light accent text is braise', light.accentText === '#A84820']);
cases.push(['light warm is cream', light.warmForeground === '#FFF8EE']);
cases.push(['light secondary readable', light.textSecondary === '#4A3D36']);
cases.push(['light contrast', light.textPrimary !== light.bgBase]);
cases.push(['dark contrast', dark.textPrimary !== dark.bgBase]);
cases.push(['qr canvas white both', dark.qrCanvas === '#FFFFFF' && light.qrCanvas === '#FFFFFF']);
cases.push(['buildColors light', buildColors('light').background === light.bgBase]);
cases.push(['buildColors dark', buildColors('dark').background === dark.bgBase]);
cases.push(['aliases track base', light.background === light.bgBase && light.card === light.surface]);

const failed = cases.filter(([, ok]) => !ok);
console.log(failed.length === 0 ? `PASS ${cases.length}` : `FAIL ${failed.map(([n]) => n).join(', ')}`);
if (failed.length > 0) process.exit(1);
