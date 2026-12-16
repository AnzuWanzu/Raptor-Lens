import type { ReactNode } from 'react';
import type { Category } from '../lib/api';

/** Simple line drawings so the shop has pictures without image files. */
const ART: Record<string, { bg: string; draw: ReactNode }> = {
  p_keyboard: { bg: '#e8efe9', draw: <><rect x="14" y="34" width="72" height="32" rx="5" /><path d="M22 44h6M34 44h6M46 44h6M58 44h6M70 44h8M22 52h8M36 52h6M48 52h6M60 52h6M72 52h6M30 60h40" /></> },
  p_mouse: { bg: '#efe9e1', draw: <><rect x="34" y="22" width="32" height="56" rx="16" /><path d="M50 22v18M42 40h16" /></> },
  p_headphones: { bg: '#e6ebf2', draw: <><path d="M24 60V48a26 26 0 0 1 52 0v12" /><rect x="18" y="56" width="14" height="22" rx="5" /><rect x="68" y="56" width="14" height="22" rx="5" /></> },
  p_speaker: { bg: '#f1e8e4', draw: <><rect x="32" y="20" width="36" height="60" rx="6" /><circle cx="50" cy="58" r="11" /><circle cx="50" cy="33" r="5" /></> },
  p_monitor: { bg: '#e7eaf0', draw: <><rect x="14" y="20" width="72" height="44" rx="4" /><path d="M50 64v10M36 78h28" /></> },
  p_stand: { bg: '#ecebe6', draw: <><path d="M20 70h60M30 70l12-34h30M42 36l26 34" /><rect x="40" y="26" width="38" height="10" rx="2" /></> },
  p_lamp: { bg: '#f4ecd9', draw: <><path d="M36 80h28M50 80V52l14-18" /><path d="M56 26l20 10-8 12-20-10z" /><path d="M66 50l-4 8" /></> },
  p_mug: { bg: '#efe6dc', draw: <><path d="M28 34h36v32a10 10 0 0 1-10 10H38a10 10 0 0 1-10-10z" /><path d="M64 42h6a8 8 0 0 1 0 16h-6" /><path d="M40 22c0 4 4 4 4 8M50 22c0 4 4 4 4 8" /></> },
  p_cable: { bg: '#e6eeec', draw: <><path d="M22 30c20 0 10 40 30 40s10-40 26-40" /><rect x="14" y="26" width="10" height="8" rx="2" /><rect x="76" y="26" width="10" height="8" rx="2" /></> },
};

const FALLBACK: Record<Category, string> = { input: '#e8efe9', audio: '#e6ebf2', display: '#e7eaf0', desk: '#efe6dc' };

export function ProductArt({ productId, category, label }: { productId: string; category: Category; label: string }) {
  const art = ART[productId];
  return (
    <div className="art" style={{ background: art?.bg ?? FALLBACK[category] }}>
      <svg role="img" aria-label={label} viewBox="0 0 100 100" fill="none" stroke="#2b3a33" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {art?.draw ?? <rect x="25" y="25" width="50" height="50" rx="8" />}
      </svg>
    </div>
  );
}
