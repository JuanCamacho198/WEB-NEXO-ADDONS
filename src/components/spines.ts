import type { AddonCategory } from '@/data/addons';

// Same category, same spine color, so a category can be followed down the
// catalog and recognized on the detail page.
export const spines: Record<AddonCategory, { spine: string; band: string }> = {
  'dominio-publico': { spine: 'bg-accent text-accent-ink', band: 'border-accent-ink' },
  bibliotecas: { spine: 'bg-text-primary text-accent-ink', band: 'border-accent-ink' },
  audiolibros: { spine: 'bg-accent-soft text-accent-ink', band: 'border-accent-ink' },
  wikis: { spine: 'bg-accent-ink text-accent-soft', band: 'border-accent-soft' },
  prensa: { spine: 'bg-border-subtle text-text-primary', band: 'border-text-muted' },
  independientes: { spine: 'bg-text-muted text-surface-0', band: 'border-surface-0' },
};
