import { useState, useRef, useEffect, useMemo } from 'react';
import { Product } from '@/types';
import { formatCurrency, optimizeImageUrl } from '@/lib/utils';
import { SpeakerCabinet3D } from './SpeakerCabinet3D';
import { extractBoxSpecs, getThemeForIndex } from './showcaseData';
import {
  RotateCw,
  RotateCcw,
  MessageCircle,
  Sparkles,
  Hand,
  Image as ImageIcon,
  Volume2,
} from 'lucide-react';

interface InteractiveStudio3DProps {
  products: Product[];
  categories: string[];
  bassActive: boolean;
  onToggleBass: () => void;
  onWhatsAppProduct: (product: Product) => void;
}

export function InteractiveStudio3D({
  products,
  categories,
  bassActive,
  onToggleBass,
  onWhatsAppProduct,
}: InteractiveStudio3DProps) {
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedId, setSelectedId] = useState<string>(products[0]?.id || '');
  const [mediaIndex, setMediaIndex] = useState(0);
  const [rotY, setRotY] = useState(-16);
  const [rotX, setRotX] = useState(6);
  const [autoSpin, setAutoSpin] = useState(false);

  const draggingRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    initY: number;
    initX: number;
  }>({ active: false, startX: 0, startY: 0, initY: -16, initX: 6 });

  const filtered = useMemo(() => {
    if (selectedCategory === 'Todos') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const activeIndex = useMemo(() => {
    const idx = filtered.findIndex((p) => p.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [filtered, selectedId]);

  const activeProduct = filtered[activeIndex] || products[0];
  const theme = getThemeForIndex(activeIndex);

  useEffect(() => {
    setMediaIndex(0);
  }, [activeProduct?.id]);

  // Rotação automática suave quando o usuário liga o modo 360°
  useEffect(() => {
    if (!autoSpin) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setRotY((prev) => (prev + dt * 42) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoSpin]);

  if (!activeProduct) return null;

  const photoUrls = [
    activeProduct.imageUrl,
    ...(activeProduct.mediaUrls || []).filter(
      (u) => u && !u.match(/\.(mp4|mov|webm)$/i) && !u.includes('youtube.com') && !u.includes('youtu.be')
    ),
  ].filter(Boolean);

  const currentPhoto = photoUrls[mediaIndex] || activeProduct.imageUrl;
  const specs = extractBoxSpecs(activeProduct);

  const handlePointerDown = (e: React.PointerEvent) => {
    setAutoSpin(false);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    draggingRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      initY: rotY,
      initX: rotX,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.startX;
    const dy = e.clientY - draggingRef.current.startY;
    setRotY(draggingRef.current.initY + dx * 0.55);
    setRotX(Math.max(-28, Math.min(28, draggingRef.current.initX - dy * 0.35)));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    draggingRef.current.active = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <section id="estudio-360" className="relative z-10 py-24 sm:py-32 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Cabeçalho */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="min-w-0">
            <span
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.25em] border mb-3"
              style={{
                color: theme.accent,
                borderColor: `${theme.accent}55`,
                backgroundColor: `${theme.accent}14`,
              }}
            >
              <Sparkles className="w-3.5 h-3.5" /> ESTÚDIO INTERATIVO 360°
            </span>
            <h2 className="text-3xl sm:text-5xl font-black italic uppercase tracking-tight text-white leading-none">
              INSPECIONE CADA <span style={{ color: theme.accent }}>CAIXA</span>
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 mt-2 max-w-xl">
              Arraste o gabinete em 3D para girar em qualquer ângulo, alterne as fotos reais e escolha o modelo ideal.
            </p>
          </div>

          {/* Filtro por categoria real */}
          {categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${
                      active
                        ? 'text-white border-transparent shadow-lg'
                        : 'bg-white/[0.04] text-zinc-400 border-white/10 hover:text-white'
                    }`}
                    style={active ? { backgroundColor: theme.accent } : undefined}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Palco Interativo + Painel de Detalhes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-[2.2rem] bg-white/[0.03] border border-white/10 backdrop-blur-2xl p-6 sm:p-10 shadow-2xl">
          {/* Esquerda: Palco arrastável 360° */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: 'none' }}
              className="w-full py-10 sm:py-12 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing relative"
            >
              <SpeakerCabinet3D
                imageUrl={currentPhoto}
                title={activeProduct.name}
                accent={theme.accent}
                rotateY={rotY}
                rotateX={rotX}
                depth={56}
                bassActive={bassActive}
                badge={activeProduct.category || 'POINT DO SOM'}
                className="w-[240px] h-[290px] sm:w-[300px] sm:h-[360px]"
              />
            </div>

            {/* Controles 3D */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                <Hand className="w-3.5 h-3.5" /> Arraste para girar 360°
              </span>
              <button
                onClick={() => setAutoSpin((s) => !s)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${
                  autoSpin ? 'text-white border-transparent' : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                }`}
                style={autoSpin ? { backgroundColor: theme.accent } : undefined}
              >
                <RotateCw className={`w-3.5 h-3.5 ${autoSpin ? 'animate-spin' : ''}`} />
                {autoSpin ? 'Girando 360°' : 'Girar Auto'}
              </button>
              <button
                onClick={() => {
                  setAutoSpin(false);
                  setRotY(-16);
                  setRotX(6);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-black uppercase tracking-widest text-zinc-300"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Resetar
              </button>
              <button
                onClick={onToggleBass}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${
                  bassActive
                    ? 'text-white border-transparent'
                    : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                }`}
                style={bassActive ? { backgroundColor: theme.accent } : undefined}
              >
                <Volume2 className="w-3.5 h-3.5" /> {bassActive ? 'Grave ON' : 'Testar Grave'}
              </button>
            </div>

            {/* Galeria multi-ângulo se houver mais fotos */}
            {photoUrls.length > 1 && (
              <div className="flex items-center gap-2 mt-5">
                <ImageIcon className="w-3.5 h-3.5 text-zinc-500 mr-1" />
                {photoUrls.map((url, idx) => (
                  <button
                    key={url + idx}
                    onClick={() => setMediaIndex(idx)}
                    className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                      idx === mediaIndex ? 'scale-105' : 'opacity-50 hover:opacity-85 border-transparent'
                    }`}
                    style={idx === mediaIndex ? { borderColor: theme.accent } : undefined}
                  >
                    <img
                      src={url.startsWith('data:') ? url : optimizeImageUrl(url, 140)}
                      alt={`Ângulo ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Direita: Ficha técnica & CTA */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-black uppercase tracking-[0.22em]" style={{ color: theme.accent }}>
                  {activeProduct.category || 'Linha Point do Som'}
                </span>
                {activeProduct.stock !== undefined && (
                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                      activeProduct.stock > 0
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-red-500/15 text-red-400 border border-red-500/30'
                    }`}
                  >
                    {activeProduct.stock > 0 ? 'Disponível' : 'Sob Encomenda'}
                  </span>
                )}
              </div>
              <h3 className="text-2xl sm:text-4xl font-black italic uppercase tracking-tight text-white leading-tight">
                {activeProduct.name}
              </h3>
              {activeProduct.description && (
                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed mt-3 whitespace-pre-line line-clamp-4">
                  {activeProduct.description}
                </p>
              )}
            </div>

            {/* Grid de specs */}
            <div className="grid grid-cols-2 gap-3">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-2xl bg-black/40 border border-white/10 p-3.5"
                >
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 block">
                    {spec.label}
                  </span>
                  <span className="text-xs sm:text-sm font-black uppercase text-white mt-0.5 block truncate">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Preço e botão WhatsApp */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 block">
                  Valor de Referência
                </span>
                <span className="text-3xl sm:text-4xl font-black italic text-white">
                  {activeProduct.price > 0 ? formatCurrency(activeProduct.price) : 'Sob Consulta'}
                </span>
              </div>
              <button
                onClick={() => onWhatsAppProduct(activeProduct)}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl font-black uppercase text-xs sm:text-sm tracking-wider text-white shadow-xl transition-transform active:scale-95 hover:brightness-110"
                style={{
                  backgroundColor: theme.accent,
                  boxShadow: `0 14px 36px -8px ${theme.accent}88`,
                }}
              >
                <MessageCircle className="w-5 h-5" />
                Quero Essa Caixa
              </button>
            </div>
          </div>
        </div>

        {/* Seletor horizontal de todas as caixas existentes */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-[0.22em] text-zinc-400">
              Catálogo no Palco ({filtered.length} {filtered.length === 1 ? 'caixa' : 'caixas'})
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              Clique para colocar em 3D
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filtered.map((prod, idx) => {
              const isSelected = prod.id === activeProduct.id;
              const itemTheme = getThemeForIndex(idx);
              const thumb = prod.imageUrl?.startsWith('data:')
                ? prod.imageUrl
                : optimizeImageUrl(prod.imageUrl, 320);

              return (
                <button
                  key={prod.id}
                  onClick={() => {
                    setSelectedId(prod.id);
                    setAutoSpin(false);
                    setRotY(-16);
                    setRotX(6);
                  }}
                  className={`group text-left rounded-2xl overflow-hidden border transition-all duration-200 bg-white/[0.03] hover:bg-white/[0.07] ${
                    isSelected ? 'scale-[1.02] shadow-xl' : 'border-white/10 opacity-75 hover:opacity-100'
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: itemTheme.accent,
                          boxShadow: `0 10px 28px -10px ${itemTheme.accent}88`,
                        }
                      : undefined
                  }
                >
                  <div className="aspect-square relative overflow-hidden bg-zinc-950">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={prod.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-600">
                        <Volume2 className="w-8 h-8" />
                      </div>
                    )}
                    {isSelected && (
                      <span
                        className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[9px] font-black uppercase text-white"
                        style={{ backgroundColor: itemTheme.accent }}
                      >
                        Em 3D
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-black uppercase text-white line-clamp-1">
                      {prod.name}
                    </p>
                    <p className="text-[11px] font-bold mt-0.5" style={{ color: itemTheme.accent }}>
                      {prod.price > 0 ? formatCurrency(prod.price) : 'Sob consulta'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
