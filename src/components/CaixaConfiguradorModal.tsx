import { useState } from 'react';
import { X, Palette, Send, RotateCcw } from 'lucide-react';
import { useStore } from '@/store/StoreContext';

type ColorKey = 'frame' | 'espuma' | 'gradeWoofer' | 'coneWoofer' | 'tweeterArea';

const DEFAULT_COLORS: Record<ColorKey, string> = {
  frame:       '#b0b0b0',
  espuma:      '#FFE000',
  gradeWoofer: '#e8e8e8',
  coneWoofer:  '#1a1a1a',
  tweeterArea: '#f0f0f0',
};

const PARTS: { id: ColorKey; label: string; desc: string }[] = [
  { id: 'frame',       label: 'Estrutura / Frame',  desc: 'Bordas externas'             },
  { id: 'espuma',      label: 'Espuma Angular',      desc: 'Pecas decorativas coloridas' },
  { id: 'gradeWoofer', label: 'Grade do Woofer',     desc: 'Anel do alto-falante'        },
  { id: 'coneWoofer',  label: 'Cone do Woofer',      desc: 'Membrana do subwoofer'       },
  { id: 'tweeterArea', label: 'Tweeter / Mid',       desc: 'Corneta e tweeter'           },
];



function CaixaPreview({
  colors,
  selectedPart,
  onSelectPart,
}: {
  colors: Record<ColorKey, string>;
  selectedPart: ColorKey;
  onSelectPart: (p: ColorKey) => void;
}) {
  const bl = (extra?: object) => ({
    mixBlendMode: 'color' as const,
    cursor: 'pointer' as const,
    ...(extra || {}),
  });

  return (
    <div
      className="relative rounded-xl overflow-hidden select-none"
      style={{ isolation: 'isolate' }}
    >
      <img
        src="/caixa-premium.png"
        className="w-full block"
        alt="Caixa Acustica Premium"
        draggable={false}
      />

      {/* Overlay SVG — mix-blend-mode: color tinge a foto mantendo textura */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 815 414"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Espuma painel esquerdo (evenodd: rect minus circulo do woofer) */}
        <path
          fillRule="evenodd"
          d="M6,6 H417 V401 H6 Z M209,203 m-143,0 a143,143 0 1,0 286,0 a143,143 0 1,0 -286,0"
          fill={colors.espuma}
          onClick={() => onSelectPart('espuma')}
          style={bl({ opacity: 0.88 })}
        />

        {/* Espuma painel direito (evenodd: rect minus componentes) */}
        <path
          fillRule="evenodd"
          d={
            'M423,6 H834 V401 H423 Z ' +
            'M568,108 m-68,0 a68,68 0 1,0 136,0 a68,68 0 1,0 -136,0 ' +
            'M568,215 m-26,0 a26,26 0 1,0 52,0 a26,26 0 1,0 -52,0 ' +
            'M670,289 m-50,0 a50,50 0 1,0 100,0 a50,50 0 1,0 -100,0 ' +
            'M423,168 H507 V232 H423 Z'
          }
          fill={colors.espuma}
          onClick={() => onSelectPart('espuma')}
          style={bl({ opacity: 0.88 })}
        />

        {/* Frame externo */}
        <rect
          x="2" y="2" width="836" height="403" rx="5"
          fill="none"
          stroke={colors.frame}
          strokeWidth="18"
          onClick={() => onSelectPart('frame')}
          style={bl()}
        />

        {/* Grade (anel externo do woofer) */}
        <circle
          cx="209" cy="203" r="143"
          fill="none"
          stroke={colors.gradeWoofer}
          strokeWidth="22"
          onClick={() => onSelectPart('gradeWoofer')}
          style={bl()}
        />

        {/* Cone do woofer */}
        <circle
          cx="209" cy="203" r="96"
          fill={colors.coneWoofer}
          onClick={() => onSelectPart('coneWoofer')}
          style={bl({ opacity: 0.72 })}
        />

        {/* Tweeter grande (corneta) */}
        <circle
          cx="568" cy="108" r="68"
          fill={colors.tweeterArea}
          onClick={() => onSelectPart('tweeterArea')}
          style={bl({ opacity: 0.6 })}
        />

        {/* Tweeter pequeno */}
        <circle
          cx="670" cy="289" r="50"
          fill={colors.tweeterArea}
          onClick={() => onSelectPart('tweeterArea')}
          style={bl({ opacity: 0.6 })}
        />

        {/* Highlight da parte selecionada (ring azul) */}
        {selectedPart === 'espuma' && (
          <path
            fillRule="evenodd"
            d="M6,6 H834 V401 H6 Z M209,203 m-143,0 a143,143 0 1,0 286,0 a143,143 0 1,0 -286,0"
            fill="none"
            stroke="#3b82f6"
            strokeWidth="3"
            className="pointer-events-none"
            style={{ opacity: 0.7 }}
          />
        )}
        {selectedPart === 'frame' && (
          <rect x="2" y="2" width="836" height="403" rx="5"
            fill="none" stroke="#3b82f6" strokeWidth="5"
            className="pointer-events-none" />
        )}
        {selectedPart === 'gradeWoofer' && (
          <circle cx="209" cy="203" r="143"
            fill="none" stroke="#3b82f6" strokeWidth="5"
            className="pointer-events-none" />
        )}
        {selectedPart === 'coneWoofer' && (
          <circle cx="209" cy="203" r="96"
            fill="none" stroke="#3b82f6" strokeWidth="4"
            className="pointer-events-none" />
        )}
        {selectedPart === 'tweeterArea' && (
          <>
            <circle cx="568" cy="108" r="68"
              fill="none" stroke="#3b82f6" strokeWidth="4"
              className="pointer-events-none" />
            <circle cx="670" cy="289" r="50"
              fill="none" stroke="#3b82f6" strokeWidth="4"
              className="pointer-events-none" />
          </>
        )}
      </svg>
    </div>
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
              <CaixaPreview colors={colors} selectedPart={selectedPart} onSelectPart={setSelectedPart} />
            </div>
            <p className="text-[10px] text-zinc-400 text-center mt-2 font-bold uppercase tracking-widest">
              Clique nas partes da foto para colorir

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
