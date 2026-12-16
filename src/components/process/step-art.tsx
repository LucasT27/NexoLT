import type { ReactNode } from 'react';

/**
 * The line drawing behind each "Cómo se trabaja" card, one per step, in the
 * same order as `processSteps`. Decorative: the styling (stroke, opacity,
 * position) lives in `.step__art`, so the shapes carry no colours of their own.
 */
function Art({ children }: { children: ReactNode }) {
  return (
    <svg className="step__art" viewBox="0 0 200 150" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

/** 01 Diagnóstico: a magnifying glass over a small table, one row highlighted. */
function DiagnosticoArt() {
  return (
    <Art>
      <rect x="14" y="16" width="120" height="96" rx="6" />
      <line x1="14" y1="40" x2="134" y2="40" />
      <line x1="14" y1="64" x2="134" y2="64" />
      <line x1="14" y1="88" x2="134" y2="88" />
      <line x1="54" y1="16" x2="54" y2="112" />
      <rect x="20" y="45" width="108" height="14" rx="3" />
      <line x1="26" y1="52" x2="44" y2="52" />
      <line x1="62" y1="52" x2="100" y2="52" />
      <line x1="62" y1="28" x2="90" y2="28" />
      <line x1="62" y1="76" x2="108" y2="76" />
      <line x1="62" y1="100" x2="94" y2="100" />
      <circle cx="130" cy="86" r="28" />
      <circle cx="130" cy="86" r="20" />
      <line x1="150" y1="106" x2="186" y2="140" />
      <line x1="153" y1="103" x2="189" y2="137" />
    </Art>
  );
}

/** 02 Diseño: a browser wireframe, a phone overlapping it and dashed guides. */
function DisenoArt() {
  return (
    <Art>
      <rect x="10" y="14" width="136" height="100" rx="6" />
      <line x1="10" y1="30" x2="146" y2="30" />
      <circle cx="21" cy="22" r="2" />
      <circle cx="30" cy="22" r="2" />
      <rect x="20" y="40" width="64" height="30" rx="3" />
      <rect x="92" y="40" width="44" height="14" rx="3" />
      <rect x="92" y="60" width="44" height="10" rx="3" />
      <line x1="20" y1="82" x2="120" y2="82" />
      <line x1="20" y1="92" x2="96" y2="92" />
      <line x1="20" y1="102" x2="70" y2="102" />
      <rect x="132" y="52" width="46" height="88" rx="8" />
      <line x1="146" y1="58" x2="164" y2="58" />
      <rect x="140" y="68" width="30" height="20" rx="3" />
      <line x1="140" y1="98" x2="170" y2="98" />
      <line x1="140" y1="108" x2="162" y2="108" />
      <line className="step__dash" x1="4" y1="76" x2="196" y2="76" />
      <line className="step__dash" x1="88" y1="6" x2="88" y2="146" />
      <line className="step__dash" x1="124" y1="6" x2="124" y2="146" />
    </Art>
  );
}

/** 03 Desarrollo: modular blocks stacking and connecting, with nodes. */
function DesarrolloArt() {
  return (
    <Art>
      <rect x="12" y="92" width="50" height="40" rx="4" />
      <rect x="72" y="92" width="50" height="40" rx="4" />
      <rect x="132" y="92" width="50" height="40" rx="4" />
      <rect x="42" y="46" width="50" height="40" rx="4" />
      <rect x="102" y="46" width="50" height="40" rx="4" />
      <rect x="72" y="6" width="50" height="34" rx="4" strokeDasharray="4 4" />
      <line x1="37" y1="92" x2="37" y2="86" />
      <line x1="97" y1="92" x2="97" y2="86" />
      <line x1="157" y1="92" x2="157" y2="86" />
      <line x1="67" y1="46" x2="67" y2="38" />
      <line x1="127" y1="46" x2="127" y2="38" />
      <path d="M67 38 H97 V40" />
      <path d="M127 38 H97" />
      <line x1="62" y1="112" x2="72" y2="112" />
      <line x1="122" y1="112" x2="132" y2="112" />
      <circle cx="37" cy="112" r="4" />
      <circle cx="97" cy="112" r="4" />
      <circle cx="157" cy="112" r="4" />
      <circle cx="67" cy="66" r="4" />
      <circle cx="127" cy="66" r="4" />
      <line x1="92" y1="66" x2="102" y2="66" />
    </Art>
  );
}

/** 04 Acompañamiento: a rising line chart with dots, a check and a calendar grid. */
function AcompanamientoArt() {
  return (
    <Art>
      <line x1="14" y1="130" x2="130" y2="130" />
      <line x1="14" y1="130" x2="14" y2="44" />
      <polyline points="14,116 42,104 70,108 100,78 130,56" />
      <circle cx="42" cy="104" r="3.5" />
      <circle cx="70" cy="108" r="3.5" />
      <circle cx="100" cy="78" r="3.5" />
      <circle cx="130" cy="56" r="3.5" />
      <circle cx="40" cy="30" r="14" />
      <polyline points="33,30 38,36 48,24" />
      <rect x="138" y="68" width="52" height="56" rx="5" />
      <line x1="138" y1="82" x2="190" y2="82" />
      <line x1="150" y1="64" x2="150" y2="72" />
      <line x1="178" y1="64" x2="178" y2="72" />
      <line x1="156" y1="82" x2="156" y2="124" />
      <line x1="172" y1="82" x2="172" y2="124" />
      <line x1="138" y1="96" x2="190" y2="96" />
      <line x1="138" y1="110" x2="190" y2="110" />
    </Art>
  );
}

/** One drawing per step, indexed like `processSteps`. */
export const STEP_ART: readonly (() => ReactNode)[] = [DiagnosticoArt, DisenoArt, DesarrolloArt, AcompanamientoArt];
