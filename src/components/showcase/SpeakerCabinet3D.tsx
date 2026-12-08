import { useState, useEffect } from 'react';
import { optimizeImageUrl } from '@/lib/utils';
import { Volume2 } from 'lucide-react';

interface SpeakerCabinet3DProps {
  imageUrl: string;
  title: string;
  accent: string;
  rotateY: number;
  rotateX: number;
  scale?: number;
  depth?: number;
  bassActive?: boolean;
  badge?: string;
  className?: string;
}

export function SpeakerCabinet3D({
  imageUrl,
  title,
  accent,
  rotateY,
  rotateX,
  scale = 1,
  depth = 52,
  bassActive = false,
  badge,
  className = '',
}: SpeakerCabinet3DProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  const halfDepth = depth / 2;
  const resolvedSrc = imageUrl?.startsWith('data:')
    ? imageUrl
    : optimizeImageUrl(imageUrl, 900);

  // Posição do reflexo especular acompanha o ângulo 3D
  const glareX = 50 - rotateY * 1.35;
  const glareY = 38 + rotateX * 1.4;

  return (
    <div
      className={`relative select-none ${className}`}
      style={{ perspective: '1500px' }}
    >
      {/* Halo de grave traseiro */}
      <div
        className={`absolute -inset-8 rounded-[3rem] blur-3xl transition-opacity duration-500 pointer-events-none ${
          bassActive ? 'animate-pulse opacity-75' : 'opacity-45'
        }`}
        style={{
          background: `radial-gradient(circle at 50% 50%, ${accent}66 0%, ${accent}18 45%, transparent 72%)`,
          transform: `scale(${bassActive ? 1.08 : 0.96})`,
        }}
      />

      {/* Anéis de vibração sonora quando bassActive está ligado */}
      {bassActive && (
        <div
          className="absolute -inset-6 rounded-[2.6rem] border-2 pointer-events-none animate-ping"
          style={{ borderColor: `${accent}55`, animationDuration: '1.15s' }}
        />
      )}

      {/* Gabinete 3D real com volume em CSS preserve-3d */}
      <div
        className="relative w-full h-full will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: `scale(${scale}) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transition: 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* FACE FRONTAL (Foto Real da Caixa + Moldura Acústica + Brilho Especular) */}
        <div
          className="absolute inset-0 rounded-[26px] overflow-hidden bg-zinc-950 border shadow-2xl"
          style={{
            transform: `translateZ(${halfDepth}px)`,
            borderColor: `${accent}70`,
            boxShadow: `0 25px 70px -15px rgba(0,0,0,0.9), 0 0 38px -8px ${accent}55, inset 0 1px 0 rgba(255,255,255,0.22)`,
          }}
        >
          {!imgError && resolvedSrc ? (
            <img
              src={resolvedSrc}
              alt={title}
              draggable={false}
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover transition-transform duration-300 ${
                bassActive ? 'scale-[1.03]' : 'scale-100'
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-black text-zinc-400 p-6 text-center">
              <Volume2 className="w-16 h-16 mb-3" style={{ color: accent }} />
              <span className="font-black uppercase tracking-widest text-xs text-white/80">
                {title}
              </span>
            </div>
          )}

          {/* Vinheta de estúdio nas bordas da caixa */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(0,0,0,0.22) 0%, transparent 25%, transparent 72%, rgba(0,0,0,0.65) 100%)',
            }}
          />

          {/* Reflexo especular móvel (dá sensação de verniz/acrílico 3D ao girar) */}
          <div
            className="absolute inset-0 pointer-events-none mix-blend-screen"
            style={{
              background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 28%, transparent 62%)`,
            }}
          />

          {/* Filete LED na borda interna */}
          <div
            className="absolute inset-[7px] rounded-[20px] border pointer-events-none"
            style={{
              borderColor: `${accent}${bassActive ? 'aa' : '44'}`,
              boxShadow: bassActive ? `inset 0 0 24px ${accent}55` : 'none',
            }}
          />

          {/* Selo superior opcional */}
          {badge && (
            <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none">
              <span
                className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-white backdrop-blur-md border"
                style={{
                  backgroundColor: 'rgba(9,9,11,0.72)',
                  borderColor: `${accent}88`,
                }}
              >
                {badge}
              </span>
              <span
                className="w-2.5 h-2.5 rounded-full shadow-lg"
                style={{
                  backgroundColor: accent,
                  boxShadow: `0 0 12px ${accent}`,
                }}
              />
            </div>
          )}
        </div>

        {/* FACE TRASEIRA (Painel traseiro escovado do gabinete) */}
        <div
          className="absolute inset-0 rounded-[26px] border border-zinc-800 flex flex-col items-center justify-center p-6 text-center"
          style={{
            transform: `rotateY(180deg) translateZ(${halfDepth}px)`,
            background:
              'repeating-linear-gradient(135deg, #0d0d10 0px, #0d0d10 6px, #131318 6px, #131318 12px)',
          }}
        >
          <div
            className="w-20 h-20 rounded-full border-2 flex items-center justify-center mb-4"
            style={{ borderColor: `${accent}88` }}
          >
            <Volume2 className="w-9 h-9" style={{ color: accent }} />
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">
            ENGENHARIA ACÚSTICA
          </p>
          <p className="text-sm font-black uppercase text-white mt-1 tracking-wide">
            POINT DO SOM
          </p>
          <div className="mt-6 w-32 h-8 rounded-lg bg-black border border-zinc-800 flex items-center justify-around px-3">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-600" />
            <span className="w-8 h-1.5 rounded-full bg-zinc-700" />
          </div>
        </div>

        {/* LATERAL ESQUERDA (Espessura real do gabinete MDF) */}
        <div
          className="absolute top-[14px] bottom-[14px] left-0 rounded-sm border-y border-zinc-700/60"
          style={{
            width: `${depth}px`,
            transform: `rotateY(-90deg) translateZ(${halfDepth}px)`,
            background: `linear-gradient(90deg, #09090b 0%, #1c1c22 45%, #111115 100%)`,
            boxShadow: `inset 0 0 16px rgba(0,0,0,0.9), inset 2px 0 0 ${accent}55`,
          }}
        >
          {/* Detalhe de duto/alça lateral */}
          <div className="w-full h-full flex flex-col justify-between items-center py-6 opacity-60">
            <span className="w-2 h-2 rounded-full bg-zinc-600" />
            <div
              className="w-2 h-20 rounded-full border"
              style={{ borderColor: `${accent}66`, backgroundColor: '#050507' }}
            />
            <span className="w-2 h-2 rounded-full bg-zinc-600" />
          </div>
        </div>

        {/* LATERAL DIREITA */}
        <div
          className="absolute top-[14px] bottom-[14px] right-0 rounded-sm border-y border-zinc-700/60"
          style={{
            width: `${depth}px`,
            transform: `rotateY(90deg) translateZ(${halfDepth}px)`,
            background: `linear-gradient(270deg, #09090b 0%, #23232b 45%, #111115 100%)`,
            boxShadow: `inset 0 0 16px rgba(0,0,0,0.9), inset -2px 0 0 ${accent}55`,
          }}
        >
          <div className="w-full h-full flex flex-col justify-between items-center py-6 opacity-60">
            <span className="w-2 h-2 rounded-full bg-zinc-600" />
            <div
              className="w-2 h-20 rounded-full border"
              style={{ borderColor: `${accent}66`, backgroundColor: '#050507' }}
            />
            <span className="w-2 h-2 rounded-full bg-zinc-600" />
          </div>
        </div>

        {/* TOPO DO GABINETE */}
        <div
          className="absolute left-[14px] right-[14px] top-0 border-x border-zinc-700/50"
          style={{
            height: `${depth}px`,
            transform: `rotateX(90deg) translateZ(${halfDepth}px)`,
            background: 'linear-gradient(180deg, #27272f 0%, #111116 100%)',
            boxShadow: `inset 0 2px 0 ${accent}44`,
          }}
        />

        {/* BASE DO GABINETE */}
        <div
          className="absolute left-[14px] right-[14px] bottom-0 border-x border-zinc-800"
          style={{
            height: `${depth}px`,
            transform: `rotateX(-90deg) translateZ(${halfDepth}px)`,
            background: '#08080a',
          }}
        />
      </div>

      {/* Sombra projetada e reflexo suave no piso */}
      <div
        className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[82%] h-10 rounded-full blur-2xl pointer-events-none transition-transform duration-150"
        style={{
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, ${accent}40 48%, transparent 75%)`,
          transform: `translateX(calc(-50% + ${-rotateY * 0.7}px)) scaleX(${1 - Math.abs(rotateY) * 0.004})`,
        }}
      />
    </div>
  );
}
