import { Product } from '@/types';

export interface StageTheme {
  id: string;
  name: string;
  accent: string;
  accentRgb: [number, number, number];
  secondary: string;
  tagline: string;
  cameraAngles: {
    enterY: number;
    focusY: number;
    exitY: number;
    tiltX: number;
  };
}

export const STAGE_THEMES: StageTheme[] = [
  {
    id: 'crimson-studio',
    name: 'Studio Red',
    accent: '#ef4444',
    accentRgb: [239, 68, 68],
    secondary: '#f97316',
    tagline: 'PRESSÃO SONORA & IMPACTO',
    cameraAngles: { enterY: -34, focusY: -8, exitY: 36, tiltX: 7 },
  },
  {
    id: 'electric-cyan',
    name: 'Acoustic Cyan',
    accent: '#06b6d4',
    accentRgb: [6, 182, 212],
    secondary: '#3b82f6',
    tagline: 'PRECISÃO EM CADA FREQUÊNCIA',
    cameraAngles: { enterY: 34, focusY: 10, exitY: -34, tiltX: -6 },
  },
  {
    id: 'solar-gold',
    name: 'Gold Edition',
    accent: '#f59e0b',
    accentRgb: [245, 158, 11],
    secondary: '#ef4444',
    tagline: 'ACABAMENTO PREMIUM SOB MEDIDA',
    cameraAngles: { enterY: -30, focusY: -6, exitY: 32, tiltX: 8 },
  },
  {
    id: 'neon-violet',
    name: 'Night Bass',
    accent: '#a855f7',
    accentRgb: [168, 85, 247],
    secondary: '#ec4899',
    tagline: 'SUBGRAVE DE ALTA DEFINIÇÃO',
    cameraAngles: { enterY: 32, focusY: 8, exitY: -32, tiltX: -5 },
  },
  {
    id: 'emerald-pulse',
    name: 'Emerald SPL',
    accent: '#10b981',
    accentRgb: [16, 185, 129],
    secondary: '#06b6d4',
    tagline: 'ENGENHARIA ACÚSTICA SINTONIZADA',
    cameraAngles: { enterY: -32, focusY: -9, exitY: 34, tiltX: 6 },
  },
  {
    id: 'titanium-blue',
    name: 'Cobalt Stage',
    accent: '#3b82f6',
    accentRgb: [59, 130, 246],
    secondary: '#8b5cf6',
    tagline: 'PROJEÇÃO LIMPA EM LONGA DISTÂNCIA',
    cameraAngles: { enterY: 30, focusY: 7, exitY: -34, tiltX: -7 },
  },
];

export function getThemeForIndex(index: number): StageTheme {
  return STAGE_THEMES[index % STAGE_THEMES.length];
}

function makeDemoSpeakerSvg(accent: string, secondary: string, title: string, subtitle: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 920" width="800" height="920">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#18181b"/>
        <stop offset="50%" stop-color="#09090b"/>
        <stop offset="100%" stop-color="#111114"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="55%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.32"/>
        <stop offset="70%" stop-color="${secondary}" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#09090b" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="cone" cx="42%" cy="38%" r="60%">
        <stop offset="0%" stop-color="#3f3f46"/>
        <stop offset="55%" stop-color="#18181b"/>
        <stop offset="100%" stop-color="#050507"/>
      </radialGradient>
      <linearGradient id="trim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${accent}"/>
        <stop offset="100%" stop-color="${secondary}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="920" fill="url(#bg)"/>
    <rect width="800" height="920" fill="url(#glow)"/>
    <rect x="64" y="54" width="672" height="812" rx="44" fill="#101014" stroke="url(#trim)" stroke-width="5"/>
    <rect x="86" y="76" width="628" height="768" rx="32" fill="#0b0b0e" stroke="#27272a" stroke-width="2"/>
    <rect x="130" y="114" width="540" height="82" rx="16" fill="#050507" stroke="#27272a" stroke-width="2"/>
    <rect x="150" y="136" width="220" height="38" rx="8" fill="#18181b" stroke="${accent}" stroke-opacity="0.65" stroke-width="1.5"/>
    <circle cx="590" cy="155" r="24" fill="#18181b" stroke="${accent}" stroke-width="2.5"/>
    <circle cx="590" cy="155" r="10" fill="${accent}"/>
    <circle cx="510" cy="155" r="20" fill="#18181b" stroke="#52525b" stroke-width="2"/>
    <ellipse cx="400" cy="306" rx="165" ry="62" fill="#050507" stroke="${accent}" stroke-width="3"/>
    <ellipse cx="400" cy="306" rx="115" ry="36" fill="#141418" stroke="#3f3f46" stroke-width="2"/>
    <circle cx="400" cy="306" r="22" fill="${accent}" fill-opacity="0.85"/>
    <circle cx="400" cy="598" r="206" fill="#18181b" stroke="url(#trim)" stroke-width="7"/>
    <circle cx="400" cy="598" r="184" fill="#09090b" stroke="#3f3f46" stroke-width="3"/>
    <circle cx="400" cy="598" r="158" fill="url(#cone)" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>
    <circle cx="400" cy="598" r="118" fill="none" stroke="#27272a" stroke-width="2" stroke-dasharray="10 8"/>
    <circle cx="400" cy="598" r="64" fill="#121216" stroke="url(#trim)" stroke-width="3"/>
    <text x="400" y="606" text-anchor="middle" fill="#fafafa" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="22" letter-spacing="4">POINT</text>
    <text x="166" y="160" fill="${accent}" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="18" letter-spacing="3">${title}</text>
    <text x="400" y="832" text-anchor="middle" fill="#71717a" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="16" letter-spacing="5">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const FALLBACK_DEMO_BOXES: Product[] = [
  {
    id: 'demo-bob-pro',
    name: 'Caixa Bob Residencial Pro 12"',
    description:
      'Projeto acústico em MDF de alta densidade com duto sintonizado, pintura automotiva, LED rítmico e equilíbrio perfeito entre subgrave encorpado e voz cristalina.',
    price: 2490,
    stock: 5,
    category: 'Caixas Bob',
    imageUrl: makeDemoSpeakerSvg('#ef4444', '#f97316', 'BOB PRO 12"', 'POINT DO SOM • STUDIO EDITION'),
  },
  {
    id: 'demo-trio-15',
    name: 'Caixa Trio Automotiva Extreme 15"',
    description:
      'Construída para máxima pressão sonora ao ar livre. Subgrave pesado com corneta longa e super tweeter alinhados em fase para projeção limpa.',
    price: 1890,
    stock: 4,
    category: 'Caixas Trio',
    imageUrl: makeDemoSpeakerSvg('#06b6d4', '#3b82f6', 'TRIO 15" SPL', 'POINT DO SOM • HIGH POWER'),
  },
  {
    id: 'demo-torre-led',
    name: 'Caixa Bob Torre VIP Dual LED',
    description:
      'Design vertical imponente para áreas gourmet e eventos. Acabamento premium personalizado, painel de controle dedicado e resposta de graves profunda.',
    price: 3690,
    stock: 3,
    category: 'Caixas Bob',
    imageUrl: makeDemoSpeakerSvg('#f59e0b', '#ef4444', 'TORRE VIP', 'POINT DO SOM • GOLD SERIES'),
  },
  {
    id: 'demo-slim-sub',
    name: 'Caixa Sub Grave Sintonizada 12" Slim',
    description:
      'Compacta no porta-malas e gigante no grave. Litragem calculada sob medida para entregar batida seca e precisa sem perder espaço.',
    price: 1190,
    stock: 8,
    category: 'Subwoofers',
    imageUrl: makeDemoSpeakerSvg('#a855f7', '#ec4899', 'SUB SLIM 12"', 'POINT DO SOM • PRECISION BASS'),
  },
];

export function extractBoxSpecs(product: Product): { label: string; value: string }[] {
  const text = `${product.name} ${product.description || ''}`;
  const inchMatch = text.match(/(\d{1,2})\s*(?:["”]|pol|polegadas)/i);
  const wattsMatch = text.match(/(\d{3,5})\s*(?:w\b|watts|rms)/i);

  return [
    {
      label: 'Categoria',
      value: product.category || 'Caixa Acústica',
    },
    {
      label: 'Falante / Porte',
      value: inchMatch ? `${inchMatch[1]}" Alta Excursion` : 'Projeto Sob Medida',
    },
    {
      label: 'Potência / SPL',
      value: wattsMatch ? `${wattsMatch[1]}W RMS` : 'Alta Pressão Sonora',
    },
    {
      label: 'Gabinete',
      value: 'MDF Acústico Sintonizado',
    },
  ];
}
