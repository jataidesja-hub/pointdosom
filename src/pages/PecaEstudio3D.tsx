import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Layers,
  RefreshCw,
  ArrowLeft,
  Plus,
  X,
  FileText,
  ArrowUp,
} from 'lucide-react';
import { Peca3DViewer } from '@/components/pecas3d/Peca3DViewer';
import {
  buscarPeca3DPorId,
  listarPecas3D,
  SEED_PECAS_3D,
} from '@/lib/pecas3dService';
import {
  ACABAMENTO_LABELS,
  CATEGORIA_LABELS,
  Hotspot3D,
  PecaCatalogo,
} from '@/types/pecas3d';

export default function PecaEstudio3D() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const [peca, setPeca] = useState<PecaCatalogo>(SEED_PECAS_3D[0]);
  const [todasPecas, setTodasPecas] = useState<PecaCatalogo[]>(SEED_PECAS_3D);
  const [loading, setLoading] = useState(true);

  const [exploded, setExploded] = useState(false);
  const [showingRear, setShowingRear] = useState(false);
  const [bassPlaying, setBassPlaying] = useState(false);
  const [bassEnergy, setBassEnergy] = useState(0);
  const [resetCamCounter, setResetCamCounter] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState<Hotspot3D | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setActiveHotspot(null);
    setExploded(false);
    setBassPlaying(false);

    Promise.all([
      listarPecas3D(),
      id ? buscarPeca3DPorId(id) : Promise.resolve(null),
    ]).then(([listaRes, encontrada]) => {
      if (!active) return;
      setTodasPecas(listaRes.pecas);
      if (encontrada) {
        setPeca(encontrada);
      } else if (id) {
        const fallbackMatch = listaRes.pecas.find((item) => item.id === id);
        setPeca(fallbackMatch || listaRes.pecas[0] || SEED_PECAS_3D[0]);
      } else {
        setPeca(listaRes.pecas[0] || SEED_PECAS_3D[0]);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [id]);

  // Acompanha scroll da página para orbitar a câmera 3D suavemente (estilo referência GSAP ScrollTrigger)
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleBassEnergy = useCallback((e: number) => {
    setBassEnergy(e);
  }, []);

  const cad = peca.dimensoes_cad;
  const ts = peca.parametros_ts;
  const ap = peca.aparencia_3d;

  return (
    <div
      className="relative min-h-screen bg-[#090c12] text-slate-100 antialiased selection:bg-red-600 selection:text-white overflow-x-hidden"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Canvas 3D Paramétrico Fixo em Tela Cheia */}
      <div className="fixed inset-0 w-screen h-screen z-0">
        <Peca3DViewer
          peca={peca}
          exploded={exploded}
          showingRear={showingRear}
          bassPlaying={bassPlaying}
          showHotspots={true}
          resetCamCounter={resetCamCounter}
          scrollProgress={scrollProgress}
          onSelectHotspot={(spot) => setActiveHotspot(spot)}
          onBassEnergy={handleBassEnergy}
        />
      </div>

      {/* BARRA SUPERIOR FIXA */}
      <header className="fixed top-0 left-0 right-0 z-30 px-3 py-3 md:px-7 md:py-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <Link
            to="/pecas-3d"
            className="h-10 px-3 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-400/25 hover:border-white/50 text-slate-200 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition"
            title="Voltar ao Catálogo 3D"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Catálogo</span>
          </Link>

          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-400/25 px-3.5 py-2 rounded-2xl flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-xl border border-red-500/40 flex items-center justify-center shadow-lg shrink-0"
              style={{
                background: 'linear-gradient(135deg, #dc2626 0%, #0f172a 100%)',
              }}
            >
              <span
                className="font-extrabold text-white text-xs"
                style={{ fontFamily: "'Rajdhani', sans-serif" }}
              >
                3D
              </span>
            </div>
            <div className="min-w-0">
              <span
                className="font-bold tracking-wider text-xs md:text-sm uppercase text-white block leading-none truncate max-w-[140px] sm:max-w-[220px]"
                style={{ fontFamily: "'Rajdhani', sans-serif" }}
              >
                {peca.marca || 'Point do Som'}
              </span>
              <span className="text-[10px] text-red-400 font-semibold tracking-widest uppercase block">
                {CATEGORIA_LABELS[peca.categoria]} • CAD 3D
              </span>
            </div>
          </div>

          {/* Seletor rápido de peça do catálogo */}
          {todasPecas.length > 1 && (
            <select
              value={peca.id}
              onChange={(e) => navigate(`/pecas-3d/estudio/${e.target.value}`)}
              className="hidden xl:block h-10 px-3 rounded-xl bg-slate-900/85 backdrop-blur-md border border-slate-400/25 text-xs font-semibold text-slate-100 outline-none focus:border-red-400 max-w-[220px]"
              aria-label="Trocar peça no estúdio"
            >
              {todasPecas.map((item) => (
                <option key={item.id} value={item.id} className="bg-slate-950 text-white">
                  {item.nome}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Controles Interativos da Peça 3D */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`bg-slate-900/80 backdrop-blur-md border text-xs md:text-sm font-semibold px-3 py-2.5 rounded-xl flex items-center gap-2 transition active:scale-95 ${
              exploded
                ? 'border-amber-400 text-amber-300 shadow-lg shadow-amber-500/20'
                : 'border-slate-400/25 hover:border-amber-400 text-slate-100'
            }`}
          >
            <Layers className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">
              {exploded ? 'Montar Peça' : 'Vista Explodida'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowingRear((v) => !v)}
            className="bg-slate-900/80 backdrop-blur-md border border-slate-400/25 hover:border-sky-400 text-xs md:text-sm font-semibold px-3 py-2.5 rounded-xl flex items-center gap-1.5 transition active:scale-95 text-slate-100"
          >
            <RefreshCw className="w-4 h-4 text-sky-400" />
            <span className="hidden md:inline">
              {showingRear ? 'Ver Cone' : 'Ver Motor / Cone'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setBassPlaying((v) => !v)}
            className="bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white text-xs md:text-sm font-semibold px-3.5 py-2.5 rounded-xl shadow-lg shadow-red-600/30 flex items-center gap-2 transition active:scale-95"
          >
            <div className="flex items-end gap-0.5 h-3.5 w-4">
              <span
                className="w-1 bg-white rounded-full transition-all duration-75"
                style={{ height: bassPlaying ? `${4 + bassEnergy * 10}px` : '6px' }}
              />
              <span
                className="w-1 bg-amber-300 rounded-full transition-all duration-75"
                style={{ height: bassPlaying ? `${6 + bassEnergy * 12}px` : '11px' }}
              />
              <span
                className="w-1 bg-white rounded-full transition-all duration-75"
                style={{ height: bassPlaying ? `${3 + bassEnergy * 9}px` : '8px' }}
              />
            </div>
            <span>
              {bassPlaying ? 'Parar Grave' : `Testar ${Number(ts.fs_hz).toFixed(1)} Hz`}
            </span>
          </button>

          <Link
            to="/pecas-3d/cadastro"
            className="hidden lg:inline-flex h-10 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Nova Peça
          </Link>
        </div>
      </header>

      {/* CARD FLUTUANTE DE INSPEÇÃO DO HOTSPOT CLICADO */}
      {activeHotspot && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-md rounded-2xl p-5 transition-all"
          style={{
            background: 'rgba(11, 16, 26, 0.84)',
            backdropFilter: 'blur(18px)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            boxShadow: '0 24px 48px -12px rgba(0,0,0,0.85)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30 mb-1.5">
                {activeHotspot.badge}
              </span>
              <h3
                className="text-xl font-bold text-white leading-tight"
                style={{ fontFamily: "'Rajdhani', sans-serif" }}
              >
                {activeHotspot.titulo}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveHotspot(null)}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800/80 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-slate-300 text-sm mt-2 leading-relaxed">
            {activeHotspot.descricao}
          </p>
          <div className="mt-4 pt-3 border-t border-slate-700/70 flex items-center justify-between text-xs">
            <span className="text-amber-400 font-semibold">{activeHotspot.spec}</span>
            <button
              type="button"
              onClick={() => {
                setActiveHotspot(null);
                setResetCamCounter((c) => c + 1);
              }}
              className="text-slate-300 hover:text-white underline"
            >
              Resetar câmera
            </button>
          </div>
        </div>
      )}

      {/* CONTEÚDO SCROLLÁVEL SOBRE O PALCO 3D */}
      <main className="relative z-10 pointer-events-none">
        {/* SEÇÃO 1: APRESENTAÇÃO DA PEÇA */}
        <section className="min-h-screen flex flex-col justify-end md:justify-center px-5 md:px-14 pb-16 pt-24">
          <div
            className="max-w-lg rounded-3xl p-6 md:p-8 pointer-events-auto"
            style={{
              background: 'rgba(11, 16, 26, 0.76)',
              backdropFilter: 'blur(18px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow:
                '0 24px 48px -12px rgba(0, 0, 0, 0.85), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)',
            }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/15 border border-red-400/30 text-red-300 text-xs font-semibold mb-4">
              <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
              <span>
                {loading
                  ? 'Carregando peça...'
                  : 'Peça 3D Paramétrica • Escala Real (1u = 200mm)'}
              </span>
            </div>

            <h1
              className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-tight text-white leading-[1.05]"
              style={{ fontFamily: "'Rajdhani', sans-serif" }}
            >
              {peca.nome}
            </h1>

            <p className="text-slate-300 text-sm md:text-base mt-3 leading-relaxed">
              Reconstrução paramétrica com Ø externo de <strong>{cad.diametro_externo_mm} mm</strong>,
              bobina de <strong>{cad.bobina_mm} mm</strong>, conjunto magnético de{' '}
              <strong>{cad.ima_diametro_mm} mm</strong> e acabamento{' '}
              <strong>{ACABAMENTO_LABELS[ap.acabamento_carcaca]}</strong>.
            </p>

            <div className="grid grid-cols-3 gap-2.5 mt-6">
              <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-3">
                <span className="text-[11px] text-slate-400 block">Potência RMS</span>
                <strong
                  className="text-lg md:text-xl font-bold text-white"
                  style={{ fontFamily: "'Rajdhani', sans-serif" }}
                >
                  {Number(ts.potencia_rms).toLocaleString('pt-BR')} W
                </strong>
              </div>
              <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-3">
                <span className="text-[11px] text-slate-400 block">Prog. Musical</span>
                <strong
                  className="text-lg md:text-xl font-bold text-red-400"
                  style={{ fontFamily: "'Rajdhani', sans-serif" }}
                >
                  {Number(ts.programa_musical).toLocaleString('pt-BR')} W
                </strong>
              </div>
              <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-3">
                <span className="text-[11px] text-slate-400 block">Sensibilidade</span>
                <strong
                  className="text-lg md:text-xl font-bold text-amber-400"
                  style={{ fontFamily: "'Rajdhani', sans-serif" }}
                >
                  {Number(ts.sensibilidade_db).toFixed(1)} dB
                </strong>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between text-xs text-slate-400">
              <span>Arraste em 360°, clique nos pontos vermelhos ou role</span>
              <span className="text-slate-200 font-semibold">
                Ø {cad.diametro_externo_mm} mm • {ts.peso_kg} kg
              </span>
            </div>
          </div>
        </section>

        {/* SEÇÃO 2: CONJUNTO MÓVEL & EXCURSÃO XMAX */}
        <section className="min-h-screen flex items-center justify-end px-5 md:px-16 py-20">
          <div
            className="max-w-md rounded-3xl p-6 md:p-8 pointer-events-auto"
            style={{
              background: 'rgba(11, 16, 26, 0.76)',
              backdropFilter: 'blur(18px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            <span className="text-xs font-bold uppercase tracking-widest text-red-400">
              01 • Conjunto Móvel &amp; Excursão
            </span>
            <h2
              className="text-2xl md:text-3xl font-bold text-white mt-1"
              style={{ fontFamily: "'Rajdhani', sans-serif" }}
            >
              {peca.hotspots[0]?.titulo || `Cone & Xmax ${cad.xmax_mm} mm`}
            </h2>
            <p className="text-slate-300 text-sm mt-3 leading-relaxed">
              {peca.hotspots[0]?.descricao ||
                `Excursão linear calibrada para ${cad.xmax_mm} mm de pico com resposta sintonizada em ${ts.fs_hz} Hz.`}
            </p>
            <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                <span className="text-slate-400 block">Bobina Móvel</span>
                <strong className="text-white text-sm">Ø {cad.bobina_mm} mm</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                <span className="text-slate-400 block">Excursão Máx (Xmax)</span>
                <strong className="text-amber-400 text-sm">{cad.xmax_mm} mm pico</strong>
              </div>
            </div>
          </div>
        </section>

        {/* SEÇÃO 3: MOTOR MAGNÉTICO & CARCAÇA */}
        <section className="min-h-screen flex items-center justify-start px-5 md:px-16 py-20">
          <div
            className="max-w-md rounded-3xl p-6 md:p-8 pointer-events-auto"
            style={{
              background: 'rgba(11, 16, 26, 0.76)',
              backdropFilter: 'blur(18px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              02 • Motor Ø {cad.ima_diametro_mm} mm &amp; Carcaça
            </span>
            <h2
              className="text-2xl md:text-3xl font-bold text-white mt-1"
              style={{ fontFamily: "'Rajdhani', sans-serif" }}
            >
              {peca.hotspots[2]?.titulo || 'Carcaça & Conjunto Magnético'}
            </h2>
            <p className="text-slate-300 text-sm mt-3 leading-relaxed">
              {peca.hotspots[3]?.descricao ||
                `Estrutura com ${ap.qtd_hastes_duplas} pares de hastes duplas ventiladas, acabamento ${ACABAMENTO_LABELS[ap.acabamento_carcaca]} e fator de força BL de ${ts.bl_tm} Tm.`}
            </p>
            <ul className="mt-4 space-y-2 text-xs md:text-sm text-slate-200">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                Diâmetro externo {cad.diametro_externo_mm} mm • Corte baffle {cad.diametro_corte_mm} mm
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                Profundidade de montagem: {cad.profundidade_mm} mm • {ap.qtd_hastes_duplas} pares de hastes
              </li>
              <li className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full border border-white/40 inline-block shrink-0"
                  style={{ backgroundColor: ap.cor_carcaca }}
                />
                Cor da Carcaça: <span className="font-mono text-xs">{ap.cor_carcaca}</span> •{' '}
                {ap.tem_furo_central_ima ? 'Pólo central ventilado' : 'Motor selado'}
              </li>
            </ul>
          </div>
        </section>

        {/* SEÇÃO 4: FICHA TÉCNICA COMPLETA THIELE-SMALL */}
        <section className="min-h-screen flex flex-col justify-end items-center px-5 pb-12 pt-24">
          <div
            className="w-full max-w-2xl rounded-3xl p-6 md:p-8 pointer-events-auto"
            style={{
              background: 'rgba(11, 16, 26, 0.80)',
              backdropFilter: 'blur(18px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  Datasheet Extraído • {peca.marca}
                </span>
                <h2
                  className="text-2xl md:text-3xl font-bold text-white"
                  style={{ fontFamily: "'Rajdhani', sans-serif" }}
                >
                  Parâmetros Thiele-Small &amp; CAD
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                Pronto para Encaixar na Caixa 3D
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                <span className="text-slate-400 block">Ressonância (Fs)</span>
                <strong
                  className="text-white text-base"
                  style={{ fontFamily: "'Rajdhani', sans-serif" }}
                >
                  {Number(ts.fs_hz).toFixed(2)} Hz
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                <span className="text-slate-400 block">Volume (Vas)</span>
                <strong
                  className="text-white text-base"
                  style={{ fontFamily: "'Rajdhani', sans-serif" }}
                >
                  {Number(ts.vas_l).toFixed(2)} L
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                <span className="text-slate-400 block">Fator Qts</span>
                <strong
                  className="text-cyan-400 text-base"
                  style={{ fontFamily: "'Rajdhani', sans-serif" }}
                >
                  {Number(ts.qts).toFixed(2)}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                <span className="text-slate-400 block">Fator BL / Imp.</span>
                <strong
                  className="text-amber-400 text-base"
                  style={{ fontFamily: "'Rajdhani', sans-serif" }}
                >
                  {Number(ts.bl_tm).toFixed(2)} Tm / {ts.impedancia}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                <span className="text-slate-400 block">Ø Externo / Corte</span>
                <strong className="text-white text-sm">
                  {cad.diametro_externo_mm} / {cad.diametro_corte_mm} mm
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                <span className="text-slate-400 block">Profundidade</span>
                <strong className="text-white text-sm">{cad.profundidade_mm} mm</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                <span className="text-slate-400 block">Ímã / Bobina</span>
                <strong className="text-white text-sm">
                  {cad.ima_diametro_mm} / {cad.bobina_mm} mm
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                <span className="text-slate-400 block">Peso Líquido</span>
                <strong className="text-white text-sm">{Number(ts.peso_kg).toFixed(1)} kg</strong>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {peca.manual_pdf_url && !peca.manual_pdf_url.startsWith('local://') && (
                  <a
                    href={peca.manual_pdf_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-xs font-semibold text-white transition"
                  >
                    <FileText className="w-4 h-4 text-red-400" />
                    Abrir Datasheet PDF
                  </a>
                )}
                <Link
                  to="/pecas-3d"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition"
                >
                  Ver Todas as Peças
                </Link>
              </div>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 bg-slate-900/80 border border-slate-500/40 hover:border-red-400 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition active:scale-95"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                Voltar ao Topo
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
