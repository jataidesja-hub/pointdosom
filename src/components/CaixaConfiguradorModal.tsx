import { useState } from 'react';
import { X, Palette, Send, RotateCcw } from 'lucide-react';
import { useStore } from '@/store/StoreContext';

type ColorKey = 'frame' | 'corpo' | 'espuma' | 'gradeWoofer' | 'coneWoofer' | 'tweeterArea';

const DEFAULT_COLORS: Record<ColorKey, string> = {
  frame:       '#b0b0b0',
  corpo:       '#111111',
  espuma:      '#FFE000',
  gradeWoofer: '#e8e8e8',
  coneWoofer:  '#1a1a1a',
  tweeterArea: '#f0f0f0',
};

const PARTS: { id: ColorKey; label: string; desc: string }[] = [
  { id: 'frame',       label: 'Estrutura / Frame',  desc: 'Bordas e estrutura externa'   },
  { id: 'corpo',       label: 'Corpo da Caixa',      desc: 'Painel interno de fundo'      },
  { id: 'espuma',      label: 'Espuma Angular',      desc: 'Pecas decorativas coloridas'  },
  { id: 'gradeWoofer', label: 'Grade do Woofer',     desc: 'Anel externo do alto-falante' },
  { id: 'coneWoofer',  label: 'Cone do Woofer',      desc: 'Membrana do subwoofer'        },
  { id: 'tweeterArea', label: 'Tweeter / Mid',       desc: 'Componentes de agudo'         },
];

function CaixaSVG({
  colors,
  selectedPart,
  onSelectPart,
}: {
  colors: Record<ColorKey, string>;
  selectedPart: ColorKey;
  onSelectPart: (p: ColorKey) => void;
}) {
  const sel = (p: ColorKey) =>
    selectedPart === p
      ? { filter: 'drop-shadow(0 0 8px rgba(59,130,246,0.9))', cursor: 'pointer' as const }
      : { cursor: 'pointer' as const };


  return (
    <svg viewBox="0 0 700 340" xmlns="http://www.w3.org/2000/svg" className="w-full select-none">
      {/* OUTER FRAME */}
      <rect x="0" y="0" width="700" height="340" rx="8"
        fill={colors.frame} onClick={() => onSelectPart('frame')} style={sel('frame')} />

      {/* LEFT PANEL - WOOFER */}
      <rect x="8" y="8" width="326" height="324"
        fill={colors.corpo} onClick={() => onSelectPart('corpo')} style={sel('corpo')} />

      {/* Foam - evenodd: preenche tudo entre o retangulo e o circulo do woofer */}
      <path
        fillRule="evenodd"
        d="M8,8 H334 V332 H8 Z M171,170 m-124,0 a124,124 0 1,0 248,0 a124,124 0 1,0 -248,0"
        fill={colors.espuma}
        onClick={() => onSelectPart('espuma')}
        style={sel('espuma')}
      />

      {/* Woofer - anel externo (grade) */}
      <circle cx="171" cy="170" r="124" fill={colors.gradeWoofer}
        onClick={() => onSelectPart('gradeWoofer')} style={sel('gradeWoofer')} />
      {/* Surround / aranha */}
      <circle cx="171" cy="170" r="109" fill={colors.corpo} className="pointer-events-none" />
      {/* Cone */}
      <circle cx="171" cy="170" r="80" fill={colors.coneWoofer}
        onClick={() => onSelectPart('coneWoofer')} style={sel('coneWoofer')} />
      <circle cx="171" cy="170" r="66" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="3" className="pointer-events-none" />
      <circle cx="171" cy="170" r="50" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="3" className="pointer-events-none" />
      <circle cx="171" cy="170" r="28" fill="#252525" className="pointer-events-none" />
      <circle cx="171" cy="170" r="14" fill="#333"    className="pointer-events-none" />
      <circle cx="171" cy="170" r="5"  fill="#555"    className="pointer-events-none" />
      <circle cx="171" cy="152" r="4"  fill="red" opacity="0.75" className="pointer-events-none" />

      {/* DIVISORIA CENTRAL */}
      <rect x="336" y="8" width="12" height="324" fill="#555" className="pointer-events-none" />

      {/* RIGHT PANEL - TWEETER / MID */}
      <rect x="350" y="8" width="342" height="324"
        fill={colors.corpo} onClick={() => onSelectPart('corpo')} style={sel('corpo')} />

      {/* Foam direito - evenodd ao redor dos componentes */}
      <path
        fillRule="evenodd"
        d={[
          'M350,8 H692 V332 H350 Z',
          'M500,102 m-65,0 a65,65 0 1,0 130,0 a65,65 0 1,0 -130,0',
          'M500,208 m-26,0 a26,26 0 1,0 52,0 a26,26 0 1,0 -52,0',
          'M598,272 m-50,0 a50,50 0 1,0 100,0 a50,50 0 1,0 -100,0',
        ].join(' ')}
        fill={colors.espuma}
        onClick={() => onSelectPart('espuma')}
        style={sel('espuma')}
      />

      {/* Modulo Triton */}
      <rect x="354" y="178" width="86" height="54" rx="5" fill="#0e0e0e" className="pointer-events-none" />
      <rect x="360" y="184" width="74" height="42" rx="3" fill="#080808" className="pointer-events-none" />
      <text x="397" y="209" textAnchor="middle" fill="#333" fontSize="7"
        fontFamily="monospace" fontWeight="bold" className="pointer-events-none">TRITON</text>

      {/* Tweeter grande */}
      <circle cx="500" cy="102" r="65" fill={colors.tweeterArea}
        onClick={() => onSelectPart('tweeterArea')} style={sel('tweeterArea')} />
      <circle cx="500" cy="89"  r="47" fill="#d8d8d8" className="pointer-events-none" />
      <circle cx="500" cy="77"  r="31" fill="#c0c0c0" className="pointer-events-none" />
      <circle cx="500" cy="67"  r="18" fill="#a8a8a8" className="pointer-events-none" />
      <circle cx="500" cy="59"  r="9"  fill="#888"    className="pointer-events-none" />
      <circle cx="500" cy="53"  r="4"  fill="#666"    className="pointer-events-none" />

      {/* Driver de medio */}
      <circle cx="500" cy="208" r="26" fill="#333" className="pointer-events-none" />
      <circle cx="500" cy="208" r="17" fill="#222" className="pointer-events-none" />
      <circle cx="500" cy="208" r="8"  fill="#444" className="pointer-events-none" />

      {/* Tweeter pequeno */}
      <circle cx="598" cy="272" r="50" fill={colors.tweeterArea}
        onClick={() => onSelectPart('tweeterArea')} style={sel('tweeterArea')} />
      <circle cx="598" cy="272" r="36" fill="#c8c8c8" className="pointer-events-none" />
      <circle cx="598" cy="272" r="22" fill="#aaa"    className="pointer-events-none" />
      <circle cx="598" cy="272" r="10" fill="#888"    className="pointer-events-none" />
    </svg>
  );
}

export function CaixaConfiguradorModal({ onClose }: { onClose: () => void }) {
  const { config } = useStore();
  const [colors, setColors] = useState<Record<ColorKey, string>>(DEFAULT_COLORS);
  const [selectedPart, setSelectedPart] = useState<ColorKey>('espuma');

  const setColor = (p: ColorKey, v: string) =>
    setColors(prev => ({ ...prev, [p]: v }));

  const handleWhatsApp = () => {
    const lines = PARTS.map(p => '- ' + p.label + ': ' + colors[p.id]).join('\n');
    const msg = '\uD83C\uDFA8 *PERSONALIZACAO DE CAIXA ACUSTICA*\n\n'
      + '*Modelo:* Caixa Premium\n\n'
      + '*Cores escolhidas:*\n' + lines + '\n\n'
      + 'Gostaria de solicitar orcamento para esta configuracao!';
    let wa = config.whatsapp?.replace(/\D/g, '') || '';

    if (wa.length <= 11) wa = '55' + wa;
    window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(msg), '_blank');

  };

  return (
    <div
      className="fixed inset-0 z-[600] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-zinc-900 rounded-[2rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto relative animate-in zoom-in-95"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b flex items-center justify-between sticky top-0 bg-white dark:bg-zinc-900 z-10 rounded-t-[2rem]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
              style={{ backgroundColor: config.primaryColor }}>
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black italic uppercase text-xl leading-none">Personalize sua Caixa</h2>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">
                Clique nas pecas para colorir
              </p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center active:scale-90">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 flex flex-col lg:flex-row gap-6">
          {/* Preview SVG */}
          <div className="flex-1 min-w-0">
            <div className="bg-zinc-950 rounded-2xl p-4 shadow-inner">
              <CaixaSVG colors={colors} selectedPart={selectedPart} onSelectPart={setSelectedPart} />
            </div>
            <p className="text-[10px] text-zinc-400 text-center mt-2 font-bold uppercase tracking-widest">
              Preview em tempo real · Clique nas partes para colorir
            </p>
          </div>

          {/* Controles */}
          <div className="lg:w-60 space-y-2 shrink-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">Partes coloríveis</p>

            {PARTS.map(part => (
              <button
                key={part.id}
                onClick={() => setSelectedPart(part.id)}
                className={
                  'w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ' +
                  (selectedPart === part.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40'
                    : 'border-zinc-100 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-600')
                }
              >
                <div className="w-8 h-8 rounded-lg border-2 border-white/50 shadow shrink-0"
                  style={{ backgroundColor: colors[part.id] }} />
                <div>
                  <p className="text-xs font-black uppercase leading-none">{part.label}</p>
                  <p className="text-[10px] text-zinc-400 font-bold mt-0.5">{part.desc}</p>
                </div>
              </button>
            ))}


            {/* Color picker ativo */}
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-100 dark:border-zinc-700 mt-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-3">
                {PARTS.find(p => p.id === selectedPart)?.label}
              </p>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={colors[selectedPart]}
                  onChange={e => setColor(selectedPart, e.target.value)}
                  className="w-14 h-12 rounded-xl cursor-pointer border-2 border-zinc-200 dark:border-zinc-700"
                />
                <div>
                  <p className="font-mono text-sm font-black uppercase tracking-wider">{colors[selectedPart].toUpperCase()}</p>
                  <p className="text-[10px] text-zinc-400 font-bold">Código hex</p>
                </div>
              </div>
            </div>

            <button onClick={() => setColors(DEFAULT_COLORS)}
              className="w-full h-10 rounded-xl border-2 border-dashed border-zinc-200 dark:border-zinc-700 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:border-zinc-400 transition-all flex items-center justify-center gap-2">
              <RotateCcw className="w-3.5 h-3.5" /> Resetar cores
            </button>

            <button onClick={handleWhatsApp}
              className="w-full h-14 rounded-2xl text-white font-black uppercase text-sm shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all"
              style={{ backgroundColor: config.primaryColor }}>
              <Send className="w-4 h-4" />
              Solicitar Orçamento
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
