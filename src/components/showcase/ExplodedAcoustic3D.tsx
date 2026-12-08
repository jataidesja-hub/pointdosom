import { useRef, useState, useEffect } from 'react';
import { useScroll, useSpring } from 'framer-motion';
import { Layers, Disc3, Radio, Sparkles } from 'lucide-react';
import { Product } from '@/types';
import { optimizeImageUrl } from '@/lib/utils';

interface ExplodedAcoustic3DProps {
  featuredProduct: Product;
  accent: string;
  bassActive: boolean;
}

const LAYERS = [
  {
    id: 'mdf',
    step: '01',
    title: 'Estrutura MDF Sintonizada',
    desc: 'Litragem calculada e reforço interno para eliminar vibrações indesejadas e entregar grave limpo.',
    icon: Layers,
    threshold: 0.12,
  },
  {
    id: 'woofer',
    step: '02',
    title: 'Subgrave & Duto Acústico',
    desc: 'Alta excursão com fluxo de ar contínuo — pressão sonora forte tanto em ambiente aberto quanto fechado.',
    icon: Disc3,
    threshold: 0.36,
  },
  {
    id: 'drivers',
    step: '03',
    title: 'Médios, Corneta & Tweeter',
    desc: 'Alinhamento de fase e corte limpo para voz presente sem distorção mesmo em volumes altos.',
    icon: Radio,
    threshold: 0.62,
  },
  {
    id: 'finish',
    step: '04',
    title: 'Acabamento & Personalização',
    desc: 'Pintura premium, moldura de destaque e visual exclusivo com a assinatura Point do Som.',
    icon: Sparkles,
    threshold: 0.82,
  },
];

export function ExplodedAcoustic3D({
  featuredProduct,
  accent,
  bassActive,
}: ExplodedAcoustic3DProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.6,
  });

  const [p, setP] = useState(0);

  useEffect(() => {
    const unsub = smoothProgress.on('change', (v) => setP(v));
    return () => unsub();
  }, [smoothProgress]);

  // Curva de abertura (explode no meio do scroll e estabiliza)
  const explode = Math.min(1, Math.max(0, (p - 0.08) / 0.72));
  const rotY = -10 - explode * 34; // -10deg -> -44deg
  const rotX = 6 + explode * 18;   // 6deg -> 24deg
  const spread = explode * 66;     // separação no eixo Z em px

  const activeLayerIndex =
    p < 0.28 ? 0 : p < 0.54 ? 1 : p < 0.78 ? 2 : 3;

  const imgSrc = featuredProduct.imageUrl?.startsWith('data:')
    ? featuredProduct.imageUrl
    : optimizeImageUrl(featuredProduct.imageUrl, 700);

  return (
    <section ref={sectionRef} className="relative h-[250vh] z-10">
      <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden px-4 sm:px-8 pt-16 sm:pt-20">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Lado Esquerdo: Palco 3D Explodido */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center relative">
            <div className="mb-4 lg:mb-8 text-center lg:text-left lg:self-start">
              <span
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.25em] border mb-3"
                style={{
                  color: accent,
                  borderColor: `${accent}55`,
                  backgroundColor: `${accent}14`,
                }}
              >
                RAIO-X ACÚSTICO 3D • {Math.round(explode * 100)}% ABERTO
              </span>
              <h2 className="text-3xl sm:text-5xl font-black italic uppercase tracking-tight leading-none text-white">
                ENGENHARIA EM <span style={{ color: accent }}>CAMADAS</span>
              </h2>
            </div>

            {/* Cena 3D Multi-camadas */}
            <div
              className="relative w-[240px] h-[290px] sm:w-[310px] sm:h-[370px] flex items-center justify-center my-4"
              style={{ perspective: '1400px' }}
            >
              <div
                className="relative w-full h-full will-change-transform"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
                }}
              >
                {/* CAMADA 1: Estrutura MDF Traseira */}
                <div
                  className="absolute inset-0 rounded-[26px] border-2 bg-zinc-950/95 flex flex-col justify-between p-5 shadow-2xl"
                  style={{
                    transform: `translateZ(${-spread * 1.45}px)`,
                    borderColor: activeLayerIndex === 0 ? accent : 'rgba(255,255,255,0.16)',
                    boxShadow: activeLayerIndex === 0 ? `0 0 35px ${accent}55` : '0 15px 40px rgba(0,0,0,0.8)',
                    background:
                      'repeating-linear-gradient(45deg, #0b0b0e 0px, #0b0b0e 10px, #141419 10px, #141419 20px)',
                  }}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase text-zinc-400">
                    <span>CAMADA 01</span>
                    <span>MDF 18MM</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 my-auto opacity-60">
                    <div className="h-24 rounded-xl border border-dashed border-zinc-700" />
                    <div className="h-24 rounded-xl border border-dashed border-zinc-700" />
                    <div className="col-span-2 h-16 rounded-xl border border-dashed border-zinc-700" />
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                    CÂMARA ACÚSTICA REFORÇADA
                  </div>
                </div>

                {/* CAMADA 2: Woofer / Subgrave */}
                <div
                  className="absolute inset-0 rounded-[26px] border bg-zinc-900/70 backdrop-blur-sm flex flex-col items-center justify-end pb-7 px-5"
                  style={{
                    transform: `translateZ(${-spread * 0.45}px)`,
                    borderColor: activeLayerIndex === 1 ? accent : 'rgba(255,255,255,0.16)',
                    boxShadow: activeLayerIndex === 1 ? `0 0 35px ${accent}55` : 'none',
                  }}
                >
                  <div className="absolute top-4 left-5 right-5 flex justify-between text-[10px] font-mono text-zinc-300">
                    <span>CAMADA 02</span>
                    <span style={{ color: accent }}>SUBGRAVE</span>
                  </div>
                  {/* Cone do Woofer vetorial */}
                  <div
                    className={`w-40 h-40 sm:w-48 sm:h-48 rounded-full border-4 flex items-center justify-center relative ${
                      bassActive ? 'animate-pulse' : ''
                    }`}
                    style={{
                      borderColor: accent,
                      background:
                        'radial-gradient(circle at 42% 38%, #3f3f46 0%, #18181b 55%, #050507 100%)',
                      boxShadow: `0 0 40px ${accent}44, inset 0 0 25px rgba(0,0,0,0.9)`,
                    }}
                  >
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border border-zinc-700/80 flex items-center justify-center">
                      <div
                        className="w-14 h-14 rounded-full border-2 flex items-center justify-center text-[9px] font-black tracking-widest text-white"
                        style={{ borderColor: accent, backgroundColor: '#09090b' }}
                      >
                        SPL
                      </div>
                    </div>
                  </div>
                </div>

                {/* CAMADA 3: Médios, Corneta e Super Tweeter */}
                <div
                  className="absolute inset-0 rounded-[26px] border bg-zinc-900/50 backdrop-blur-sm flex flex-col items-center justify-start pt-10 px-6 gap-4"
                  style={{
                    transform: `translateZ(${spread * 0.55}px)`,
                    borderColor: activeLayerIndex === 2 ? accent : 'rgba(255,255,255,0.18)',
                    boxShadow: activeLayerIndex === 2 ? `0 0 35px ${accent}55` : 'none',
                  }}
                >
                  <div className="w-full flex justify-between text-[10px] font-mono text-zinc-300">
                    <span>CAMADA 03</span>
                    <span style={{ color: accent }}>VOZ & AGUDOS</span>
                  </div>
                  {/* Painel player + Corneta */}
                  <div className="w-full h-11 rounded-xl bg-black/80 border border-zinc-700 flex items-center justify-between px-3">
                    <div className="flex gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                      <span className="w-10 h-2 rounded-full bg-zinc-700" />
                    </div>
                    <span className="text-[9px] font-mono text-zinc-400">DSP / EQ</span>
                  </div>
                  <div
                    className="w-40 h-16 rounded-full border-2 bg-black/80 flex items-center justify-center"
                    style={{ borderColor: `${accent}cc`, boxShadow: `inset 0 0 18px ${accent}44` }}
                  >
                    <div
                      className="w-20 h-7 rounded-full border"
                      style={{ borderColor: accent }}
                    />
                  </div>
                </div>

                {/* CAMADA 4: Face real da caixa da loja em vidro/acabamento */}
                <div
                  className="absolute inset-0 rounded-[26px] overflow-hidden border-2 shadow-2xl"
                  style={{
                    transform: `translateZ(${spread * 1.55}px)`,
                    borderColor: activeLayerIndex === 3 ? accent : `${accent}88`,
                    opacity: 0.92 - explode * 0.32,
                    boxShadow: `0 25px 60px rgba(0,0,0,0.75), 0 0 30px ${accent}44`,
                  }}
                >
                  {imgSrc && (
                    <img
                      src={imgSrc}
                      alt={featuredProduct.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(135deg, ${accent}22 0%, transparent 55%, rgba(0,0,0,0.6) 100%)`,
                    }}
                  />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/65 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
                    <span className="text-[10px] font-black uppercase tracking-wider text-white truncate">
                      {featuredProduct.name}
                    </span>
                    <span
                      className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full text-white shrink-0 ml-2"
                      style={{ backgroundColor: accent }}
                    >
                      04
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-zinc-400 uppercase tracking-[0.22em] font-bold mt-8 sm:mt-10 text-center">
              Continue rolando para separar cada camada em 3D
            </p>
          </div>

          {/* Lado Direito: Cartões de Engenharia sincronizados com o Scroll */}
          <div className="lg:col-span-5 space-y-3">
            {LAYERS.map((layer, i) => {
              const Icon = layer.icon;
              const isActive = i === activeLayerIndex;
              const isUnlocked = p >= layer.threshold - 0.1;
              return (
                <div
                  key={layer.id}
                  className={`rounded-2xl p-4 sm:p-5 border transition-all duration-300 backdrop-blur-xl ${
                    isActive
                      ? 'bg-white/[0.09] scale-[1.02]'
                      : isUnlocked
                        ? 'bg-white/[0.03] opacity-75'
                        : 'bg-white/[0.015] opacity-35'
                  }`}
                  style={{
                    borderColor: isActive ? `${accent}aa` : 'rgba(255,255,255,0.09)',
                    boxShadow: isActive ? `0 12px 36px -12px ${accent}55` : 'none',
                  }}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border transition-colors"
                      style={{
                        backgroundColor: isActive ? accent : 'rgba(255,255,255,0.05)',
                        borderColor: isActive ? accent : 'rgba(255,255,255,0.1)',
                        color: isActive ? '#ffffff' : accent,
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-black tracking-widest text-zinc-400">
                          CAMADA {layer.step}
                        </span>
                        {isActive && (
                          <span
                            className="w-2 h-2 rounded-full animate-pulse"
                            style={{ backgroundColor: accent }}
                          />
                        )}
                      </div>
                      <h3 className="text-base sm:text-lg font-black uppercase tracking-tight text-white mt-0.5">
                        {layer.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mt-1">
                        {layer.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
