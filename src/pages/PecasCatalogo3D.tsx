import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Box,
  Cpu,
  Trash2,
  FileText,
  ArrowRight,
  Database,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { deletarPeca3D, listarPecas3D } from '@/lib/pecas3dService';
import {
  CATEGORIA_LABELS,
  CategoriaPeca,
  PecaCatalogo,
} from '@/types/pecas3d';

export default function PecasCatalogo3D() {
  const [pecas, setPecas] = useState<PecaCatalogo[]>([]);
  const [fonte, setFonte] = useState<'supabase' | 'local'>('local');
  const [loading, setLoading] = useState(true);
  const [categoria, setCategoria] = useState<CategoriaPeca | 'todas'>('todas');
  const [busca, setBusca] = useState('');

  const carregar = async () => {
    setLoading(true);
    const res = await listarPecas3D();
    setPecas(res.pecas);
    setFonte(res.fonte);
    setLoading(false);
  };

  useEffect(() => {
    carregar();
  }, []);

  const filtradas = useMemo(() => {
    return pecas.filter((p) => {
      const matchCat = categoria === 'todas' || p.categoria === categoria;
      const q = busca.trim().toLowerCase();
      const matchBusca =
        !q ||
        p.nome.toLowerCase().includes(q) ||
        p.marca.toLowerCase().includes(q);
      return matchCat && matchBusca;
    });
  }, [pecas, categoria, busca]);

  const handleExcluir = async (peca: PecaCatalogo) => {
    if (!window.confirm(`Remover "${peca.nome}" do catálogo 3D?`)) return;
    await deletarPeca3D(peca.id);
    setPecas((prev) => prev.filter((item) => item.id !== peca.id));
  };

  return (
    <div
      className="min-h-screen bg-[#090c12] text-slate-100 antialiased"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Fundo sutil radial de estúdio */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 18% 12%, rgba(239,68,68,0.14) 0%, transparent 40%), radial-gradient(circle at 82% 20%, rgba(56,189,248,0.12) 0%, transparent 40%)',
        }}
      />

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-[#090c12]/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-slate-900 border border-red-500/40 flex items-center justify-center shadow-lg shrink-0">
              <Box className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h1
                className="text-lg sm:text-xl font-extrabold uppercase tracking-wider text-white leading-none truncate"
                style={{ fontFamily: "'Rajdhani', sans-serif" }}
              >
                Catálogo Modular 3D • Peças Paramétricas
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  <Database className="w-3 h-3 text-emerald-400" />
                  {fonte === 'supabase' ? 'Supabase Conectado' : 'Modo Local (Demo)'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/cliente"
              className="h-10 px-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Loja</span>
            </Link>
            <Link
              to="/pecas-3d/cadastro"
              className="h-10 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:brightness-110 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-lg shadow-red-600/30 transition active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Peça (IA)</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
        {/* BANNER HERO */}
        <section className="rounded-3xl bg-slate-900/65 border border-white/10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/15 border border-red-400/30 text-red-300 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Reconstrução 3D Paramétrica em Escala Real
            </span>
            <h2
              className="text-3xl sm:text-4xl font-extrabold uppercase text-white tracking-tight leading-tight"
              style={{ fontFamily: "'Rajdhani', sans-serif" }}
            >
              Cadastre Foto + Manual PDF e Gere a Peça 3D Pronta para Estúdio
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Cada peça armazena dimensões CAD em milímetros, parâmetros Thiele-Small, materiais PBR e hotspots técnicos — pronta para inspeção 360°, vista explodida e teste de ressonância na frequência real (Fs).
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/pecas-3d/cadastro"
              className="h-12 px-6 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:brightness-110 text-white text-sm font-bold flex items-center gap-2 shadow-xl shadow-red-600/25 transition"
            >
              <Cpu className="w-4 h-4" />
              Nova Peça com IA
            </Link>
            <Link
              to={`/pecas-3d/estudio/${pecas[0]?.id || 'snake-15-cobra-bass-4k'}`}
              className="h-12 px-6 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-bold flex items-center gap-2 transition"
            >
              Abrir Estúdio 3D
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* BUSCA E FILTROS */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por modelo ou marca..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-slate-900/80 border border-white/10 focus:border-red-500 outline-none text-sm text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategoria('todas')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                categoria === 'todas'
                  ? 'bg-red-600 border-red-400 text-white'
                  : 'bg-slate-900/70 border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              Todas ({pecas.length})
            </button>
            {(Object.keys(CATEGORIA_LABELS) as CategoriaPeca[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoria(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  categoria === cat
                    ? 'bg-red-600 border-red-400 text-white'
                    : 'bg-slate-900/70 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {CATEGORIA_LABELS[cat]}
              </button>
            ))}
          </div>
        </section>

        {/* GRID DE PEÇAS */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 rounded-3xl bg-slate-900/50 border border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : filtradas.length === 0 ? (
          <div className="rounded-3xl bg-slate-900/50 border border-white/10 p-12 text-center space-y-4">
            <p className="text-slate-300 text-sm">
              Nenhuma peça encontrada com esse filtro.
            </p>
            <Link
              to="/pecas-3d/cadastro"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 text-white text-xs font-bold uppercase tracking-wider"
            >
              <Plus className="w-4 h-4" /> Cadastrar Peça Agora
            </Link>
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtradas.map((peca) => (
              <article
                key={peca.id}
                className="group rounded-3xl bg-slate-900/70 border border-white/10 hover:border-red-500/50 overflow-hidden flex flex-col transition-all duration-300 shadow-xl"
              >
                {/* Capa Visual (foto real se enviada ou diagrama CAD estilizado com a cor real da carcaça) */}
                <div className="relative h-48 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center overflow-hidden border-b border-white/10">
                  {peca.foto_frontal_url && !peca.foto_frontal_url.startsWith('local://') ? (
                    <img
                      src={peca.foto_frontal_url}
                      alt={peca.nome}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="relative flex items-center justify-center">
                      <div
                        className="w-32 h-32 rounded-full border-[10px] flex items-center justify-center shadow-2xl transition-transform duration-500 group-hover:scale-105"
                        style={{
                          borderColor: peca.aparencia_3d.cor_carcaca,
                          backgroundColor: peca.aparencia_3d.cor_cone,
                          boxShadow: `0 0 36px ${peca.aparencia_3d.cor_carcaca}33`,
                        }}
                      >
                        <div
                          className="w-12 h-12 rounded-full border-2 border-white/15 flex items-center justify-center text-[9px] font-black uppercase text-slate-200 tracking-wider"
                          style={{ backgroundColor: peca.aparencia_3d.cor_calota }}
                        >
                          {peca.marca.split(' ')[0].slice(0, 6)}
                        </div>
                      </div>
                    </div>
                  )}

                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-bold uppercase tracking-widest text-slate-200">
                    {CATEGORIA_LABELS[peca.categoria]}
                  </span>

                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-red-600/90 text-[10px] font-black uppercase tracking-wider text-white">
                    {peca.parametros_ts.potencia_rms} W RMS
                  </span>
                </div>

                {/* Detalhes */}
                <div className="p-5 flex-1 flex flex-col gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-red-400">
                      {peca.marca}
                    </span>
                    <h3
                      className="text-xl font-extrabold uppercase text-white leading-tight mt-0.5"
                      style={{ fontFamily: "'Rajdhani', sans-serif" }}
                    >
                      {peca.nome}
                    </h3>
                  </div>

                  {/* Mini grid CAD + Thiele-Small */}
                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    <div className="rounded-xl bg-slate-950/80 border border-white/5 p-2.5">
                      <span className="text-slate-500 block">Ø Externo</span>
                      <strong className="font-mono text-white">
                        {peca.dimensoes_cad.diametro_externo_mm} mm
                      </strong>
                    </div>
                    <div className="rounded-xl bg-slate-950/80 border border-white/5 p-2.5">
                      <span className="text-slate-500 block">Fs</span>
                      <strong className="font-mono text-amber-400">
                        {peca.parametros_ts.fs_hz} Hz
                      </strong>
                    </div>
                    <div className="rounded-xl bg-slate-950/80 border border-white/5 p-2.5">
                      <span className="text-slate-500 block">Xmax</span>
                      <strong className="font-mono text-sky-400">
                        {peca.dimensoes_cad.xmax_mm} mm
                      </strong>
                    </div>
                  </div>

                  {/* Ações */}
                  <div className="mt-auto pt-3 border-t border-white/10 flex items-center gap-2">
                    <Link
                      to={`/pecas-3d/estudio/${peca.id}`}
                      className="flex-1 h-11 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:brightness-110 text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-red-600/20 transition"
                    >
                      <Box className="w-4 h-4" />
                      Abrir no Estúdio 3D
                    </Link>

                    {peca.manual_pdf_url && !peca.manual_pdf_url.startsWith('local://') && (
                      <a
                        href={peca.manual_pdf_url}
                        target="_blank"
                        rel="noreferrer"
                        className="h-11 w-11 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-300 transition"
                        title="Abrir Datasheet PDF"
                      >
                        <FileText className="w-4 h-4" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleExcluir(peca)}
                      className="h-11 w-11 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/40 flex items-center justify-center text-slate-400 hover:text-red-400 transition"
                      title="Excluir peça"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
