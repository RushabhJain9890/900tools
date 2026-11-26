import * as React from 'react';
import { ShieldCheck, Cloud, Globe } from 'lucide-react';

export type PrivacyMode = 'on-device' | 'cloud' | 'external-data';

export function PrivacyBadge({ mode, detail }: { mode: PrivacyMode; detail?: string }) {
  const config = {
    'on-device': {
      label: 'On your device',
      icon: ShieldCheck,
      classes: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    },
    cloud: {
      label: 'Secure cloud processing',
      icon: Cloud,
      classes: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    },
    'external-data': {
      label: 'Uses external data',
      icon: Globe,
      classes: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
    },
  }[mode];

  const Icon = config.icon;
  return (
    <span
      title={detail ?? config.label}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}
