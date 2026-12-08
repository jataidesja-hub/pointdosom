import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useScroll, useSpring, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ChevronRight,
  Instagram,
  Layers,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useStore } from '@/store/StoreContext';
import { Product } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { AcousticStageCanvas } from '@/components/showcase/AcousticStageCanvas';
import { SpeakerCabinet3D } from '@/components/showcase/SpeakerCabinet3D';
import { ExplodedAcoustic3D } from '@/components/showcase/ExplodedAcoustic3D';
import { InteractiveStudio3D } from '@/components/showcase/InteractiveStudio3D';
import {
  FALLBACK_DEMO_BOXES,
  extractBoxSpecs,
  getThemeForIndex,
} from '@/components/showcase/showcaseData';

// Clamp helper
function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export default function Showcase3D() {
  const { config, products, categories, promotions, isLoading } = useStore();

  // Usa as caixas reais cadastradas no Supabase; fallback elegante só se não houver nenhuma carregada
  const showcaseBoxes = useMemo(() => {
    const withMedia = products.filter((p) => Boolean(p.imageUrl));
    const source = withMedia.length > 0 ? withMedia : products;
    if (source.length > 0) {
      return [...source].sort((a, b) => a.name.localeCompare(b.name));
    }
    return FALLBACK_DEMO_BOXES;
  }, [products]);

  const isFallbackDemo = products.length === 0;

  // Destaque no palco scroll-driven (até 8 caixas para o scroll ficar dinâmico e gostoso)
  const featuredScrollBoxes = useMemo(
    () => showcaseBoxes.slice(0, 8),
    [showcaseBoxes]
  );

  const allCategoryNames = useMemo(() => {
    const fromStore = categories.map((c) => c.name);
    const fromProducts = Array.from(
      new Set(showcaseBoxes.map((p) => p.category).filter(Boolean))
    );
    const merged = Array.from(new Set([...fromStore, ...fromProducts]));
    return ['Todos', ...merged];
  }, [categories, showcaseBoxes]);

  const activePromos = useMemo(() => {
    const now = Date.now();
    return promotions.filter(
      (p) => p.active && (!p.expiresAt || new Date(p.expiresAt).getTime() > now)
    );
  }, [promotions]);

  const getPromoPrice = useCallback(
    (productId: string, originalPrice: number): number | null => {
      for (const promo of activePromos) {
        if (promo.productIds.length === 0 || promo.productIds.includes(productId)) {
          return originalPrice * (1 - promo.discountPercent / 100);
        }
      }
      return null;
    },
    [activePromos]
  );

  // Scroll global para o fundo Canvas 3D e barra de progresso
  const { scrollYProgress: globalScroll } = useScroll();
  const smoothGlobal = useSpring(globalScroll, {
    stiffness: 95,
    damping: 26,
    mass: 0.5,
  });
  const [globalProgress, setGlobalProgress] = useState(0);

  // Scroll do Ato 1 (Hero 3D)
  const heroRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothHero = useSpring(heroScroll, { stiffness: 110, damping: 26 });
  const [heroProgress, setHeroProgress] = useState(0);

  // Scroll do Ato 2 (Palco Scroll-Driven das Caixas Existentes)
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: galleryScroll } = useScroll({
    target: galleryRef,
    offset: ['start start', 'end end'],
  });
  const smoothGallery = useSpring(galleryScroll, {
    stiffness: 105,
    damping: 26,
    mass: 0.65,
  });
  const [galleryProgress, setGalleryProgress] = useState(0);

  useEffect(() => {
    const u1 = smoothGlobal.on('change', (v) => setGlobalProgress(v));
    const u2 = smoothHero.on('change', (v) => setHeroProgress(v));
    const u3 = smoothGallery.on('change', (v) => setGalleryProgress(v));
    return () => {
      u1();
      u2();
      u3();
    };
  }, [smoothGlobal, smoothHero, smoothGallery]);

  // Micro-paralaxe do ponteiro do mouse
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setPointer({ x: nx, y: ny });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Modo "Sentir o Grave" — pulso visual + batida subgrave suave via Web Audio API (opt-in)
  const [bassActive, setBassActive] = useState(false);
  const audioRef = useRef<{ ctx: AudioContext | null; timer: number | null }>({
    ctx: null,
    timer: null,
  });

  const stopBassAudio = useCallback(() => {
    if (audioRef.current.timer !== null) {
      window.clearInterval(audioRef.current.timer);
      audioRef.current.timer = null;
    }
    if (audioRef.current.ctx) {
      audioRef.current.ctx.close().catch(() => {});
      audioRef.current.ctx = null;
    }
  }, []);

  const toggleBass = useCallback(() => {
    setBassActive((prev) => {
      const next = !prev;
      if (!next) {
        stopBassAudio();
        return false;
      }
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const ctx = new AudioCtx();
        audioRef.current.ctx = ctx;

        const playKick = () => {
          if (!audioRef.current.ctx) return;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(118, now);
          osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.36);
        };

        playKick();
        audioRef.current.timer = window.setInterval(playKick, 620);
      } catch {
        // Mesmo sem áudio no navegador, mantém a animação visual de grave
      }
      return true;
    });
  }, [stopBassAudio]);

  useEffect(() => {
    return () => stopBassAudio();
  }, [stopBassAudio]);

  // Calcula qual caixa está ativa no Ato 2 conforme o scroll
  const boxCount = featuredScrollBoxes.length;
  const scaledPos = galleryProgress * Math.max(1, boxCount - 1);
  const activeBoxIndex = clamp(Math.round(scaledPos), 0, boxCount - 1);
  const localDelta = scaledPos - activeBoxIndex; // -0.5 .. +0.5 dentro do capítulo

  const activeBox = featuredScrollBoxes[activeBoxIndex] || showcaseBoxes[0];
  const activeTheme = getThemeForIndex(
    globalProgress < 0.14 ? 0 : activeBoxIndex
  );

  // Transformações 3D do palco do Ato 2 guiadas continuamente pelo scroll
  const stageRotateY =
    activeTheme.cameraAngles.focusY - localDelta * 62 + pointer.x * 9;
  const stageRotateX =
    activeTheme.cameraAngles.tiltX + localDelta * 14 - pointer.y * 6;
  const stageScale = 1 - Math.abs(localDelta) * 0.16;
  const stageOpacity = clamp(1 - Math.abs(localDelta) * 1.15, 0.25, 1);

  // Transformações 3D do Hero (Ato 1)
  const heroBox = showcaseBoxes[0];
  const heroRotateY = -22 + heroProgress * 46 + pointer.x * 10;
  const heroRotateX = 8 - heroProgress * 14 - pointer.y * 6;
  const heroScale = 0.94 + heroProgress * 0.24;

  // Rola suavemente até uma caixa específica no Ato 2
  const scrollToBox = (idx: number) => {
    const el = galleryRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetFraction = boxCount > 1 ? idx / (boxCount - 1) : 0;
    window.scrollTo({
      top: top + scrollable * targetFraction,
      behavior: 'smooth',
    });
  };

  // Abre WhatsApp já preenchido com a caixa escolhida
  const openWhatsAppForBox = useCallback(
    (product: Product) => {
      let waNumber = (config.whatsapp || '5562991090176').replace(/\D/g, '');
      if (waNumber.length <= 11) waNumber = '55' + waNumber;
      const promo = getPromoPrice(product.id, product.price);
      const priceText =
        product.price > 0
          ? formatCurrency(promo ?? product.price)
          : 'Sob consulta';
      const photoLine =
        product.imageUrl && !product.imageUrl.startsWith('data:')
          ? `\n📸 Foto: ${product.imageUrl}`
          : '';
      const msg = `🔊 Olá *${config.name || 'Point do SOM'}*!\n\nVi a demonstração 3D e tenho interesse nesta caixa:\n\n• *${product.name}*\n• Categoria: ${product.category || 'Caixa Acústica'}\n• Valor ref.: ${priceText}${photoLine}\n\nPode me passar mais detalhes?`;
      window.open(
        `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`,
        '_blank'
      );
    },
    [config.name, config.whatsapp, getPromoPrice]
  );

  const activeSpecs = extractBoxSpecs(activeBox);
  const activePromo = getPromoPrice(activeBox.id, activeBox.price);

  return (
    <div
      className="relative min-h-screen bg-[#050508] text-white selection:bg-red-500 selection:text-white overflow-x-clip"
      style={{ fontFamily: config.font || 'Inter' }}
    >
      {/* PALCO 3D CANVAS FIXO NO FUNDO (reage ao scroll, cor da caixa e grave) */}
      <AcousticStageCanvas
        accentRgb={activeTheme.accentRgb}
        scrollProgress={globalProgress}
        bassActive={bassActive}
        pointer={pointer}
      />

      {/* BARRA DE PROGRESSO CINEMATOGRÁFICA NO TOPO */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-white/10">
        <div
          className="h-full transition-colors duration-500"
          style={{
            width: `${Math.round(globalProgress * 100)}%`,
            background: `linear-gradient(90deg, ${activeTheme.accent}, ${activeTheme.secondary})`,
            boxShadow: `0 0 14px ${activeTheme.accent}`,
          }}
        />
      </div>

      {/* HEADER FLUTUANTE GLASSMORPHISM */}
      <header className="fixed top-3 left-3 right-3 sm:left-6 sm:right-6 z-50">
        <div className="max-w-7xl mx-auto h-14 sm:h-16 px-3 sm:px-5 rounded-2xl bg-black/55 backdrop-blur-2xl border border-white/10 flex items-center justify-between shadow-2xl">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-black text-white shrink-0 bg-cover bg-center border border-white/15"
              style={{
                backgroundColor: activeTheme.accent,
                backgroundImage: config.logoUrl ? `url(${config.logoUrl})` : 'none',
              }}
            >
              {!config.logoUrl && (config.name?.charAt(0) || 'P')}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-black italic uppercase text-sm sm:text-base tracking-tight text-white truncate">
                  {config.name || 'Point do SOM'}
                </span>
                <span
                  className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border"
                  style={{
                    color: activeTheme.accent,
                    borderColor: `${activeTheme.accent}66`,
                    backgroundColor: `${activeTheme.accent}18`,
                  }}
                >
                  3D SHOWCASE
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 block truncate">
                Demonstração Interativa
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Botão Sentir o Grave */}
            <button
              onClick={toggleBass}
              className={`h-9 sm:h-10 px-3 sm:px-4 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-wider flex items-center gap-1.5 border transition-all active:scale-95 ${
                bassActive
                  ? 'text-white border-transparent shadow-lg'
                  : 'bg-white/[0.06] text-zinc-200 border-white/10 hover:bg-white/10'
              }`}
              style={
                bassActive
                  ? {
                      backgroundColor: activeTheme.accent,
                      boxShadow: `0 0 20px ${activeTheme.accent}88`,
                    }
                  : undefined
              }
              title="Ativar pulso de grave visual e sonoro"
            >
              {bassActive ? (
                <Volume2 className="w-4 h-4 animate-pulse" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
              <span className="hidden md:inline">
                {bassActive ? 'Grave Ativo' : 'Sentir Grave'}
              </span>
            </button>

            {/* Ir para a Loja tradicional */}
            <Link
              to="/cliente"
              className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-[10px] sm:text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Loja</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* ATO 1: HERO 3D CINEMATOGRÁFICO (scroll dá zoom e gira a caixa)        */}
      {/* ===================================================================== */}
      <section ref={heroRef} className="relative h-[185vh] z-10">
        <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden px-4 sm:px-8 pt-16">
          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Texto de impacto com paralaxe de profundidade */}
            <div
              className="lg:col-span-6 space-y-5 text-center lg:text-left"
              style={{
                transform: `translateY(${-heroProgress * 45}px)`,
                opacity: clamp(1 - heroProgress * 1.15, 0.15, 1),
              }}
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5" style={{ color: activeTheme.accent }} />
                <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.25em] text-zinc-200">
                  {isFallbackDemo
                    ? 'Vitrine 3D • Modo Demonstração'
                    : `Vitrine 3D • ${showcaseBoxes.length} Caixas Disponíveis`}
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl xl:text-7xl font-black italic uppercase tracking-tighter leading-[0.94] text-white">
                POTÊNCIA QUE VOCÊ{' '}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage: `linear-gradient(120deg, ${activeTheme.accent}, ${activeTheme.secondary}, #ffffff)`,
                  }}
                >
                  VÊ E SENTE
                </span>
              </h1>

              <p className="text-sm sm:text-lg text-zinc-300/90 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Role para baixo e explore nossas caixas acústicas em uma experiência 3D imersiva — ângulos dinâmicos, engenharia em camadas e rotação 360°.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <button
                  onClick={() => scrollToBox(0)}
                  className="h-12 sm:h-14 px-6 sm:px-8 rounded-2xl font-black uppercase text-xs sm:text-sm tracking-wider text-white flex items-center gap-2.5 shadow-2xl transition-transform active:scale-95 hover:brightness-110"
                  style={{
                    backgroundColor: activeTheme.accent,
                    boxShadow: `0 16px 40px -10px ${activeTheme.accent}99`,
                  }}
                >
                  Explorar Caixas em 3D
                  <ArrowDown className="w-4 h-4 animate-bounce" />
                </button>

                <a
                  href="#estudio-360"
                  className="h-12 sm:h-14 px-6 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 font-black uppercase text-xs sm:text-sm tracking-wider text-white flex items-center gap-2 transition-all"
                >
                  <Layers className="w-4 h-4" />
                  Estúdio 360°
                </a>
              </div>
            </div>

            {/* Caixa Principal em 3D flutuando e reagindo ao scroll */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center">
              {isLoading && products.length === 0 ? (
                <div className="w-[240px] h-[290px] sm:w-[320px] sm:h-[380px] rounded-[26px] bg-white/5 border border-white/10 animate-pulse flex items-center justify-center text-xs uppercase tracking-widest text-zinc-400">
                  Carregando palco 3D...
                </div>
              ) : (
                <SpeakerCabinet3D
                  imageUrl={heroBox.imageUrl}
                  title={heroBox.name}
                  accent={activeTheme.accent}
                  rotateY={heroRotateY}
                  rotateX={heroRotateX}
                  scale={heroScale}
                  depth={54}
                  bassActive={bassActive}
                  badge="DESTAQUE 3D"
                  className="w-[230px] h-[280px] sm:w-[320px] sm:h-[390px]"
                />
              )}
            </div>
          </div>

          {/* Indicador inferior de scroll */}
          <div
            className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none"
            style={{ opacity: clamp(1 - heroProgress * 3, 0, 1) }}
          >
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">
              Role para transformar a cena 3D
            </span>
            <div className="w-5 h-9 rounded-full border border-white/25 flex justify-center pt-1.5">
              <span
                className="w-1 h-2.5 rounded-full animate-bounce"
                style={{ backgroundColor: activeTheme.accent }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* ATO 2: PALCO SCROLL-DRIVEN DAS CAIXAS EXISTENTES                      */}
      {/* Conforme você rola, a caixa gira em 3D e troca para a próxima caixa!  */}
      {/* ===================================================================== */}
      <section
        ref={galleryRef}
        className="relative z-10"
        style={{ height: `${Math.max(2, featuredScrollBoxes.length) * 125}vh` }}
      >
        <div className="sticky top-0 h-screen flex items-center overflow-hidden px-4 sm:px-8 pt-20 sm:pt-24">
          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Navegador lateral de capítulos (Desktop) */}
            <div className="hidden lg:flex lg:col-span-1 flex-col items-center gap-3">
              <span className="text-[10px] font-mono font-black text-zinc-400">
                {String(activeBoxIndex + 1).padStart(2, '0')}
              </span>
              <div className="flex flex-col gap-2.5 py-2">
                {featuredScrollBoxes.map((box, idx) => {
                  const isCurrent = idx === activeBoxIndex;
                  const t = getThemeForIndex(idx);
                  return (
                    <button
                      key={box.id}
                      onClick={() => scrollToBox(idx)}
                      title={box.name}
                      className="group relative flex items-center justify-center p-1"
                    >
                      <span
                        className={`block rounded-full transition-all duration-300 ${
                          isCurrent ? 'w-3 h-9' : 'w-2 h-2 bg-white/25 group-hover:bg-white/60'
                        }`}
                        style={
                          isCurrent
                            ? {
                                backgroundColor: t.accent,
                                boxShadow: `0 0 16px ${t.accent}`,
                              }
                            : undefined
                        }
                      />
                    </button>
                  );
                })}
              </div>
              <span className="text-[10px] font-mono font-black text-zinc-500">
                {String(featuredScrollBoxes.length).padStart(2, '0')}
              </span>
            </div>

            {/* Palco Central 3D da Caixa Atual */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
              {/* Tagline cinematográfica gigante atrás da caixa */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center pointer-events-none select-none overflow-hidden"
              >
                <span
                  className="text-6xl sm:text-8xl font-black italic uppercase tracking-tighter text-white/[0.04] whitespace-nowrap block"
                  style={{
                    transform: `translateX(${localDelta * -120}px)`,
                  }}
                >
                  {activeBox.category || 'POINT DO SOM'}
                </span>
              </div>

              <div
                className="relative"
                style={{
                  opacity: stageOpacity,
                  transform: `translateY(${localDelta * -36}px)`,
                }}
              >
                <SpeakerCabinet3D
                  imageUrl={activeBox.imageUrl}
                  title={activeBox.name}
                  accent={activeTheme.accent}
                  rotateY={stageRotateY}
                  rotateX={stageRotateX}
                  scale={stageScale}
                  depth={58}
                  bassActive={bassActive}
                  badge={`#${String(activeBoxIndex + 1).padStart(2, '0')} • ${
                    activeBox.category || 'CAIXA'
                  }`}
                  className="w-[235px] h-[285px] sm:w-[325px] sm:h-[390px]"
                />
              </div>

              {/* Dots horizontais no Mobile */}
              <div className="flex lg:hidden items-center gap-2 mt-8">
                {featuredScrollBoxes.map((box, idx) => {
                  const isCurrent = idx === activeBoxIndex;
                  const t = getThemeForIndex(idx);
                  return (
                    <button
                      key={box.id}
                      onClick={() => scrollToBox(idx)}
                      aria-label={`Ir para ${box.name}`}
                      className={`h-2 rounded-full transition-all ${
                        isCurrent ? 'w-7' : 'w-2 bg-white/25'
                      }`}
                      style={isCurrent ? { backgroundColor: t.accent } : undefined}
                    />
                  );
                })}
              </div>
            </div>

            {/* Painel de Informações Dinâmico da Caixa */}
            <motion.div
              key={activeBox.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="lg:col-span-5 space-y-4 sm:space-y-5 bg-black/45 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-5 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[10px] font-black uppercase tracking-[0.24em]"
                  style={{ color: activeTheme.accent }}
                >
                  {activeTheme.tagline}
                </span>
                <span className="text-[11px] font-mono text-zinc-400">
                  {String(activeBoxIndex + 1).padStart(2, '0')} /{' '}
                  {String(featuredScrollBoxes.length).padStart(2, '0')}
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black italic uppercase tracking-tight leading-none text-white">
                {activeBox.name}
              </h2>

              {activeBox.description && (
                <p className="text-xs sm:text-sm text-zinc-300/90 leading-relaxed line-clamp-3">
                  {activeBox.description}
                </p>
              )}

              {/* Specs rápidas */}
              <div className="grid grid-cols-2 gap-2.5">
                {activeSpecs.slice(0, 4).map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2.5"
                  >
                    <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 block">
                      {s.label}
                    </span>
                    <span className="text-xs font-black uppercase text-white block truncate mt-0.5">
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Preço + Ações */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/10">
                <div>
                  {activeBox.price > 0 ? (
                    activePromo ? (
                      <>
                        <span className="text-xs text-zinc-500 line-through block leading-none">
                          {formatCurrency(activeBox.price)}
                        </span>
                        <span
                          className="text-2xl sm:text-3xl font-black italic leading-tight"
                          style={{ color: activeTheme.accent }}
                        >
                          {formatCurrency(activePromo)}
                        </span>
                      </>
                    ) : (
                      <span className="text-2xl sm:text-3xl font-black italic text-white leading-tight">
                        {formatCurrency(activeBox.price)}
                      </span>
                    )
                  ) : (
                    <span className="text-xl font-black italic text-white">
                      Sob Consulta
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openWhatsAppForBox(activeBox)}
                    className="h-11 px-5 rounded-xl font-black uppercase text-xs tracking-wider text-white flex items-center gap-2 transition-transform active:scale-95 hover:brightness-110"
                    style={{
                      backgroundColor: activeTheme.accent,
                      boxShadow: `0 10px 28px -8px ${activeTheme.accent}99`,
                    }}
                  >
                    <MessageCircle className="w-4 h-4" />
                    Orçamento
                  </button>
                  {activeBoxIndex < featuredScrollBoxes.length - 1 && (
                    <button
                      onClick={() => scrollToBox(activeBoxIndex + 1)}
                      className="h-11 w-11 rounded-xl bg-white/[0.07] hover:bg-white/15 border border-white/10 flex items-center justify-center text-white transition-all"
                      title="Próxima caixa"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* ATO 3: RAIO-X / ANATOMIA ACÚSTICA 3D EXPLODIDA NO SCROLL              */}
      {/* ===================================================================== */}
      <ExplodedAcoustic3D
        featuredProduct={activeBox}
        accent={activeTheme.accent}
        bassActive={bassActive}
      />

      {/* ===================================================================== */}
      {/* ATO 4: ESTÚDIO INTERATIVO 360° COM TODAS AS CAIXAS EXISTENTES         */}
      {/* ===================================================================== */}
      <InteractiveStudio3D
        products={showcaseBoxes}
        categories={allCategoryNames}
        bassActive={bassActive}
        onToggleBass={toggleBass}
        onWhatsAppProduct={openWhatsAppForBox}
      />

      {/* ===================================================================== */}
      {/* ATO 5: FECHAMENTO CINEMATOGRÁFICO & CTA                               */}
      {/* ===================================================================== */}
      <footer className="relative z-10 py-24 px-4 sm:px-8 border-t border-white/10 bg-black/60 backdrop-blur-2xl">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <span
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.28em] border"
            style={{
              color: activeTheme.accent,
              borderColor: `${activeTheme.accent}55`,
              backgroundColor: `${activeTheme.accent}14`,
            }}
          >
            {config.name || 'Point do SOM'} • SHOWCASE 3D
          </span>

          <h2 className="text-3xl sm:text-5xl font-black italic uppercase tracking-tight text-white">
            PRONTO PARA MONTAR O SEU PROJETO?
          </h2>

          <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
            Fale direto com nossa equipe no WhatsApp ou acesse o catálogo completo da loja para finalizar seu pedido.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => openWhatsAppForBox(activeBox)}
              className="h-13 px-7 py-3.5 rounded-2xl bg-[#25D366] hover:brightness-110 text-zinc-950 font-black uppercase text-xs sm:text-sm tracking-wider flex items-center gap-2 shadow-xl transition-transform active:scale-95"
            >
              <MessageCircle className="w-5 h-5" />
              Chamar no WhatsApp
            </button>

            <Link
              to="/cliente"
              className="h-13 px-7 py-3.5 rounded-2xl bg-white hover:bg-zinc-200 text-zinc-950 font-black uppercase text-xs sm:text-sm tracking-wider flex items-center gap-2 transition-transform active:scale-95"
            >
              Abrir Loja Completa
              <ArrowRight className="w-4 h-4" />
            </Link>

            {config.instagram && (
              <a
                href={
                  config.instagram.startsWith('http')
                    ? config.instagram
                    : `https://instagram.com/${config.instagram.replace('@', '')}`
                }
                target="_blank"
                rel="noreferrer"
                className="h-13 px-5 py-3.5 rounded-2xl bg-white/[0.07] hover:bg-white/15 border border-white/15 text-white font-black uppercase text-xs tracking-wider flex items-center gap-2 transition-all"
              >
                <Instagram className="w-4 h-4" />
                Instagram
              </a>
            )}
          </div>

          <div className="pt-10 mt-10 border-t border-white/10 text-center">
            <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-bold">
              Developed by
            </p>
            <p className="text-xs font-black uppercase tracking-widest text-zinc-400 mt-0.5">
              J.A SOFTWARE
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
