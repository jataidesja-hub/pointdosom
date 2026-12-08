import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  Upload,
  FileText,
  Image as ImageIcon,
  Layers,
  RefreshCw,
  Volume2,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Cpu,
  Ruler,
  Sliders,
  Palette,
  Crosshair,
} from 'lucide-react';
import { Peca3DViewer } from '@/components/pecas3d/Peca3DViewer';
import {
  salvarPeca3D,
  SEED_PECAS_3D,
  uploadAssetPeca3D,
} from '@/lib/pecas3dService';
import {
  ACABAMENTO_LABELS,
  AcabamentoCarcaca,
  CATEGORIA_LABELS,
  CategoriaPeca,
  HotspotCamada,
  NovaPecaCatalogo,
} from '@/types/pecas3d';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
    reader.readAsDataURL(file);
  });
}

const DEFAULT_FORM: NovaPecaCatalogo = {
  nome: SEED_PECAS_3D[0].nome,
  marca: SEED_PECAS_3D[0].marca,
  categoria: SEED_PECAS_3D[0].categoria,
  foto_frontal_url: null,
  foto_traseira_url: null,
  manual_pdf_url: null,
  dimensoes_cad: { ...SEED_PECAS_3D[0].dimensoes_cad },
  parametros_ts: { ...SEED_PECAS_3D[0].parametros_ts },
  aparencia_3d: { ...SEED_PECAS_3D[0].aparencia_3d },
  hotspots: SEED_PECAS_3D[0].hotspots.map((h) => ({ ...h })),
};

export default function PecaCadastro3D() {
  const navigate = useNavigate();

  const [form, setForm] = useState<NovaPecaCatalogo>(DEFAULT_FORM);
  const [fotoFrontal, setFotoFrontal] = useState<File | null>(null);
  const [fotoFrontalPreview, setFotoFrontalPreview] = useState<string | null>(null);
  const [fotoTraseira, setFotoTraseira] = useState<File | null>(null);
  const [fotoTraseiraPreview, setFotoTraseiraPreview] = useState<string | null>(null);
  const [manualPdf, setManualPdf] = useState<File | null>(null);

  const [extracting, setExtracting] = useState(false);
  const [extractStatus, setExtractStatus] = useState<string | null>(null);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Controles do Preview 3D em tempo real
  const [exploded, setExploded] = useState(false);
  const [showingRear, setShowingRear] = useState(false);
  const [bassPlaying, setBassPlaying] = useState(false);

  const handleSelectFotoFrontal = (file: File | null) => {
    setFotoFrontal(file);
    setFotoFrontalPreview(file ? URL.createObjectURL(file) : null);
  };

  const handleSelectFotoTraseira = (file: File | null) => {
    setFotoTraseira(file);
    setFotoTraseiraPreview(file ? URL.createObjectURL(file) : null);
  };

  // Envia Foto + PDF para /api/processar-peca (Gemini 2.5 Flash / GPT-4o)
  const handleExtrairComIA = async () => {
    if (!fotoFrontal && !manualPdf) {
      setExtractError('Envie pelo menos a Foto Frontal ou o Manual PDF para a IA analisar.');
      return;
    }

    setExtracting(true);
    setExtractError(null);
    setExtractStatus('Codificando foto e manual PDF para análise multimodal...');

    try {
      const payload: Record<string, string | undefined> = {
        nomeSugerido: form.nome,
        categoriaSugerida: form.categoria,
      };

      if (fotoFrontal) {
        payload.fotoFrontalBase64 = await fileToBase64(fotoFrontal);
        payload.fotoFrontalMime = fotoFrontal.type || 'image/jpeg';
      }
      if (fotoTraseira) {
        payload.fotoTraseiraBase64 = await fileToBase64(fotoTraseira);
        payload.fotoTraseiraMime = fotoTraseira.type || 'image/jpeg';
      }
      if (manualPdf) {
        payload.manualPdfBase64 = await fileToBase64(manualPdf);
      }

      setExtractStatus('Extraindo medidas CAD (mm), Thiele-Small, cores HEX e hotspots...');

      const res = await fetch('/api/processar-peca', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Endpoint /api/processar-peca disponível na Vercel (em dev local use `vercel dev` ou clique em "Simular Extração IA").'
        );
      }

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Falha na API /api/processar-peca.');
      }

      const ext = json.data;
      setForm((prev) => ({
        ...prev,
        nome: ext.nome || prev.nome,
        marca: ext.marca || prev.marca,
        categoria: ext.categoria || prev.categoria,
        dimensoes_cad: { ...prev.dimensoes_cad, ...(ext.dimensoes_cad || {}) },
        parametros_ts: { ...prev.parametros_ts, ...(ext.parametros_ts || {}) },
        aparencia_3d: { ...prev.aparencia_3d, ...(ext.aparencia_3d || {}) },
        hotspots: Array.isArray(ext.hotspots) && ext.hotspots.length > 0 ? ext.hotspots : prev.hotspots,
      }));

      setExtractStatus(
        `Extração concluída via ${json.provider}! Confira o Preview 3D ao lado e ajuste se desejar.`
      );
    } catch (err: any) {
      setExtractError(err?.message || 'Erro ao processar peça com IA.');
      setExtractStatus(null);
    } finally {
      setExtracting(false);
    }
  };

  // Carregar preset demo / simular extração IA localmente
  const aplicarPreset = (presetIndex: number) => {
    const p = SEED_PECAS_3D[presetIndex] || SEED_PECAS_3D[0];
    setExtractError(null);
    setForm({
      nome: p.nome,
      marca: p.marca,
      categoria: p.categoria,
      foto_frontal_url: null,
      foto_traseira_url: null,
      manual_pdf_url: null,
      dimensoes_cad: { ...p.dimensoes_cad },
      parametros_ts: { ...p.parametros_ts },
      aparencia_3d: { ...p.aparencia_3d },
      hotspots: p.hotspots.map((h) => ({ ...h })),
    });
    setExtractStatus(`Preset "${p.nome}" aplicado no Preview 3D em tempo real!`);
  };

  const handleSalvar = async () => {
    if (!form.nome.trim()) {
      setExtractError('Informe o nome da peça antes de salvar.');
      return;
    }
    setSaving(true);
    setExtractError(null);

    try {
      let fotoFrontalUrl = form.foto_frontal_url || null;
      let fotoTraseiraUrl = form.foto_traseira_url || null;
      let manualPdfUrl = form.manual_pdf_url || null;

      if (fotoFrontal) {
        fotoFrontalUrl = await uploadAssetPeca3D(fotoFrontal, 'fotos');
      }
      if (fotoTraseira) {
        fotoTraseiraUrl = await uploadAssetPeca3D(fotoTraseira, 'fotos');
      }
      if (manualPdf) {
        manualPdfUrl = await uploadAssetPeca3D(manualPdf, 'manuais');
      }

      const { peca } = await salvarPeca3D({
        ...form,
        foto_frontal_url: fotoFrontalUrl,
        foto_traseira_url: fotoTraseiraUrl,
        manual_pdf_url: manualPdfUrl,
      });

      navigate(`/pecas-3d/estudio/${peca.id}`);
    } catch (err: any) {
      setExtractError(err?.message || 'Erro ao salvar peça no catálogo.');
    } finally {
      setSaving(false);
    }
  };

  const updateCad = (field: keyof NovaPecaCatalogo['dimensoes_cad'], val: string) => {
    setForm((prev) => ({
      ...prev,
      dimensoes_cad: { ...prev.dimensoes_cad, [field]: Number(val) || 0 },
    }));
  };

  const updateTs = (field: keyof NovaPecaCatalogo['parametros_ts'], val: string) => {
    setForm((prev) => ({
      ...prev,
      parametros_ts: {
        ...prev.parametros_ts,
        [field]: field === 'impedancia' ? val : Number(val) || 0,
      },
    }));
  };

  const updateAparencia = <K extends keyof NovaPecaCatalogo['aparencia_3d']>(
    field: K,
    val: NovaPecaCatalogo['aparencia_3d'][K]
  ) => {
    setForm((prev) => ({
      ...prev,
      aparencia_3d: { ...prev.aparencia_3d, [field]: val },
    }));
  };

  const updateHotspot = (
    idx: number,
    field: 'badge' | 'titulo' | 'descricao' | 'spec' | 'camada',
    val: string
  ) => {
    setForm((prev) => {
      const next = prev.hotspots.map((h, i) =>
        i === idx
          ? { ...h, [field]: field === 'camada' ? (val as HotspotCamada) : val }
          : h
      );
      return { ...prev, hotspots: next };
    });
  };

  return (
    <div
      className="min-h-screen bg-[#090c12] text-slate-100 antialiased"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-[#090c12]/90 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/pecas-3d"
            className="h-9 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Catálogo 3D</span>
          </Link>
          <div className="min-w-0">
            <h1
              className="text-lg sm:text-xl font-extrabold uppercase tracking-wide text-white leading-none truncate"
              style={{ fontFamily: "'Rajdhani', sans-serif" }}
            >
              Cadastro Inteligente IA • Reconstrução 3D
            </h1>
            <span className="text-[11px] text-slate-400 block truncate">
              Foto + Datasheet PDF → Extração Estruturada → Preview 3D Paramétrico
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSalvar}
          disabled={saving}
          className="h-10 px-4 sm:px-5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-lg shadow-red-600/30 transition active:scale-95 disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Salvando...' : 'Salvar Peça no Catálogo'}</span>
        </button>
      </header>

      {/* LAYOUT SPLIT: FORMULÁRIO ESQUERDA + PREVIEW 3D AO VIVO DIREITA */}
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6 lg:p-8">
        {/* COLUNA ESQUERDA: UPLOAD IA + FORMULÁRIO EDITÁVEL */}
        <div className="lg:col-span-6 space-y-6">
          {/* BLOCO 1: UPLOAD FOTO + MANUAL PDF + EXTRAÇÃO POR IA */}
          <section className="rounded-3xl bg-slate-900/65 border border-white/10 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    className="text-lg font-bold uppercase text-white leading-tight"
                    style={{ fontFamily: "'Rajdhani', sans-serif" }}
                  >
                    1. Upload &amp; Extração Multimodal por IA
                  </h2>
                  <p className="text-xs text-slate-400">
                    Envie as fotos e o datasheet PDF para a IA extrair CAD, Thiele-Small e cores HEX.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Foto Frontal */}
              <label className="group cursor-pointer rounded-2xl border border-dashed border-slate-700 hover:border-red-400/70 bg-slate-950/60 p-4 flex flex-col items-center justify-center text-center min-h-[132px] transition relative overflow-hidden">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleSelectFotoFrontal(e.target.files?.[0] || null)}
                />
                {fotoFrontalPreview ? (
                  <>
                    <img
                      src={fotoFrontalPreview}
                      alt="Foto frontal"
                      className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:opacity-75 transition"
                    />
                    <span className="relative z-10 px-2.5 py-1 rounded-full bg-black/80 text-[10px] font-bold text-emerald-300">
                      Foto Frontal OK
                    </span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-6 h-6 text-slate-400 group-hover:text-red-400 mb-2 transition" />
                    <span className="text-xs font-bold text-slate-200">Foto Frontal</span>
                    <span className="text-[10px] text-slate-500 mt-0.5">JPG / PNG / WebP</span>
                  </>
                )}
              </label>

              {/* Foto Traseira */}
              <label className="group cursor-pointer rounded-2xl border border-dashed border-slate-700 hover:border-sky-400/70 bg-slate-950/60 p-4 flex flex-col items-center justify-center text-center min-h-[132px] transition relative overflow-hidden">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleSelectFotoTraseira(e.target.files?.[0] || null)}
                />
                {fotoTraseiraPreview ? (
                  <>
                    <img
                      src={fotoTraseiraPreview}
                      alt="Foto traseira"
                      className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:opacity-75 transition"
                    />
                    <span className="relative z-10 px-2.5 py-1 rounded-full bg-black/80 text-[10px] font-bold text-sky-300">
                      Foto Traseira OK
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="w-6 h-6 text-slate-400 group-hover:text-sky-400 mb-2 transition" />
                    <span className="text-xs font-bold text-slate-200">Foto Traseira</span>
                    <span className="text-[10px] text-slate-500 mt-0.5">Opcional (Motor/Ímã)</span>
                  </>
                )}
              </label>

              {/* Manual PDF */}
              <label className="group cursor-pointer rounded-2xl border border-dashed border-slate-700 hover:border-amber-400/70 bg-slate-950/60 p-4 flex flex-col items-center justify-center text-center min-h-[132px] transition">
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => setManualPdf(e.target.files?.[0] || null)}
                />
                <FileText
                  className={`w-6 h-6 mb-2 transition ${
                    manualPdf ? 'text-amber-400' : 'text-slate-400 group-hover:text-amber-400'
                  }`}
                />
                <span className="text-xs font-bold text-slate-200 line-clamp-1 px-1">
                  {manualPdf ? manualPdf.name : 'Datasheet / Manual PDF'}
                </span>
                <span className="text-[10px] text-slate-500 mt-0.5">
                  {manualPdf ? `${(manualPdf.size / 1024).toFixed(0)} KB` : 'Medidas & Thiele-Small'}
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleExtrairComIA}
                disabled={extracting}
                className="flex-1 min-w-[220px] h-12 px-5 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:brightness-110 text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-red-600/25 transition active:scale-[0.99] disabled:opacity-60"
              >
                {extracting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>
                  {extracting ? 'Analisando Foto + PDF...' : 'Extrair Dados & Reconstruir 3D (IA)'}
                </span>
              </button>
            </div>

            {/* Presets de demonstração instantânea */}
            <div className="pt-2 border-t border-white/10">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-2">
                Ou teste instantaneamente com um preset oficial:
              </span>
              <div className="flex flex-wrap gap-2">
                {SEED_PECAS_3D.map((seed, idx) => (
                  <button
                    key={seed.id}
                    type="button"
                    onClick={() => aplicarPreset(idx)}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-200 transition"
                  >
                    {seed.nome}
                  </button>
                ))}
              </div>
            </div>

            {extractStatus && (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 flex items-start gap-2.5 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{extractStatus}</span>
              </div>
            )}
            {extractError && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 flex items-start gap-2.5 text-xs text-amber-200">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>{extractError}</span>
              </div>
            )}
          </section>

          {/* BLOCO 2: IDENTIFICAÇÃO */}
          <section className="rounded-3xl bg-slate-900/65 border border-white/10 p-5 sm:p-6 space-y-4">
            <h2
              className="text-lg font-bold uppercase text-white flex items-center gap-2"
              style={{ fontFamily: "'Rajdhani', sans-serif" }}
            >
              <Sliders className="w-4 h-4 text-red-400" /> 2. Identificação da Peça
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Nome da Peça
                </label>
                <input
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-red-500 outline-none text-sm text-white"
                  placeholder='Ex: Snake 15" Cobra Bass 4K'
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Marca
                </label>
                <input
                  value={form.marca}
                  onChange={(e) => setForm({ ...form, marca: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-red-500 outline-none text-sm text-white"
                  placeholder="Ex: Snake Pro Audio"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Categoria (define a geometria 3D paramétrica)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(Object.keys(CATEGORIA_LABELS) as CategoriaPeca[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setForm({ ...form, categoria: cat })}
                      className={`h-9 px-2 rounded-xl text-[11px] font-bold border transition ${
                        form.categoria === cat
                          ? 'bg-red-600 border-red-400 text-white shadow-md'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {CATEGORIA_LABELS[cat]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* BLOCO 3: DIMENSÕES CAD (mm) */}
          <section className="rounded-3xl bg-slate-900/65 border border-white/10 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2
                className="text-lg font-bold uppercase text-white flex items-center gap-2"
                style={{ fontFamily: "'Rajdhani', sans-serif" }}
              >
                <Ruler className="w-4 h-4 text-amber-400" /> 3. Dimensões CAD (mm)
              </h2>
              <span className="text-[10px] font-mono text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/25">
                Escala 1u = 200mm
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(
                [
                  ['diametro_externo_mm', 'Ø Externo (mm)'],
                  ['diametro_corte_mm', 'Ø Corte Baffle (mm)'],
                  ['profundidade_mm', 'Profundidade (mm)'],
                  ['ima_diametro_mm', 'Ø Ímã Ferrite (mm)'],
                  ['bobina_mm', 'Ø Bobina (mm)'],
                  ['xmax_mm', 'Excursão Xmax (mm)'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    {label}
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={form.dimensoes_cad[key]}
                    onChange={(e) => updateCad(key, e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-amber-400 outline-none text-sm font-mono text-white"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* BLOCO 4: PARÂMETROS THIELE-SMALL */}
          <section className="rounded-3xl bg-slate-900/65 border border-white/10 p-5 sm:p-6 space-y-4">
            <h2
              className="text-lg font-bold uppercase text-white flex items-center gap-2"
              style={{ fontFamily: "'Rajdhani', sans-serif" }}
            >
              <Volume2 className="w-4 h-4 text-sky-400" /> 4. Parâmetros Thiele-Small
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(
                [
                  ['potencia_rms', 'Potência RMS (W)', 'number'],
                  ['programa_musical', 'Prog. Musical (W)', 'number'],
                  ['impedancia', 'Impedância', 'text'],
                  ['sensibilidade_db', 'Sensibilidade (dB)', 'number'],
                  ['fs_hz', 'Ressonância Fs (Hz)', 'number'],
                  ['vas_l', 'Volume Vas (L)', 'number'],
                  ['qts', 'Fator Qts', 'number'],
                  ['bl_tm', 'Fator BL (Tm)', 'number'],
                  ['peso_kg', 'Peso (kg)', 'number'],
                ] as const
              ).map(([key, label, type]) => (
                <div key={key}>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    {label}
                  </label>
                  <input
                    type={type}
                    step="any"
                    value={form.parametros_ts[key]}
                    onChange={(e) => updateTs(key, e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-sky-400 outline-none text-sm font-mono text-white"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* BLOCO 5: APARÊNCIA 3D & MATERIAIS PBR */}
          <section className="rounded-3xl bg-slate-900/65 border border-white/10 p-5 sm:p-6 space-y-4">
            <h2
              className="text-lg font-bold uppercase text-white flex items-center gap-2"
              style={{ fontFamily: "'Rajdhani', sans-serif" }}
            >
              <Palette className="w-4 h-4 text-emerald-400" /> 5. Aparência 3D &amp; Materiais PBR
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Cor Carcaça (HEX)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.aparencia_3d.cor_carcaca}
                    onChange={(e) => updateAparencia('cor_carcaca', e.target.value)}
                    className="w-10 h-10 rounded-xl bg-transparent cursor-pointer border border-slate-700"
                  />
                  <input
                    value={form.aparencia_3d.cor_carcaca}
                    onChange={(e) => updateAparencia('cor_carcaca', e.target.value)}
                    className="flex-1 h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Cor Cone (HEX)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.aparencia_3d.cor_cone}
                    onChange={(e) => updateAparencia('cor_cone', e.target.value)}
                    className="w-10 h-10 rounded-xl bg-transparent cursor-pointer border border-slate-700"
                  />
                  <input
                    value={form.aparencia_3d.cor_cone}
                    onChange={(e) => updateAparencia('cor_cone', e.target.value)}
                    className="flex-1 h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Cor Calota (HEX)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.aparencia_3d.cor_calota}
                    onChange={(e) => updateAparencia('cor_calota', e.target.value)}
                    className="w-10 h-10 rounded-xl bg-transparent cursor-pointer border border-slate-700"
                  />
                  <input
                    value={form.aparencia_3d.cor_calota}
                    onChange={(e) => updateAparencia('cor_calota', e.target.value)}
                    className="flex-1 h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Acabamento da Carcaça
                </label>
                <select
                  value={form.aparencia_3d.acabamento_carcaca}
                  onChange={(e) =>
                    updateAparencia('acabamento_carcaca', e.target.value as AcabamentoCarcaca)
                  }
                  className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none"
                >
                  {(Object.keys(ACABAMENTO_LABELS) as AcabamentoCarcaca[]).map((k) => (
                    <option key={k} value={k}>
                      {ACABAMENTO_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Pares de Hastes Duplas ({form.aparencia_3d.qtd_hastes_duplas})
                </label>
                <input
                  type="range"
                  min={3}
                  max={8}
                  value={form.aparencia_3d.qtd_hastes_duplas}
                  onChange={(e) => updateAparencia('qtd_hastes_duplas', Number(e.target.value))}
                  className="w-full accent-red-500 h-10"
                />
              </div>
              <label className="h-10 px-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer">
                <span className="text-xs font-semibold text-slate-200">Furo Central Ímã</span>
                <input
                  type="checkbox"
                  checked={form.aparencia_3d.tem_furo_central_ima}
                  onChange={(e) => updateAparencia('tem_furo_central_ima', e.target.checked)}
                  className="w-4 h-4 accent-red-500"
                />
              </label>
            </div>
          </section>

          {/* BLOCO 6: HOTSPOTS TÉCNICOS */}
          <section className="rounded-3xl bg-slate-900/65 border border-white/10 p-5 sm:p-6 space-y-4">
            <h2
              className="text-lg font-bold uppercase text-white flex items-center gap-2"
              style={{ fontFamily: "'Rajdhani', sans-serif" }}
            >
              <Crosshair className="w-4 h-4 text-red-400" /> 6. Hotspots Técnicos Clicáveis
            </h2>
            <div className="space-y-3">
              {form.hotspots.map((hs, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-slate-950/75 border border-slate-800 p-3.5 space-y-2.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      value={hs.badge}
                      onChange={(e) => updateHotspot(idx, 'badge', e.target.value)}
                      placeholder="Badge"
                      className="h-9 px-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white"
                    />
                    <input
                      value={hs.titulo}
                      onChange={(e) => updateHotspot(idx, 'titulo', e.target.value)}
                      placeholder="Título do componente"
                      className="h-9 px-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white"
                    />
                    <select
                      value={hs.camada}
                      onChange={(e) => updateHotspot(idx, 'camada', e.target.value)}
                      className="h-9 px-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white"
                    >
                      <option value="cone">Camada: Cone / Frente</option>
                      <option value="coil">Camada: Bobina / Interno</option>
                      <option value="basket">Camada: Carcaça</option>
                      <option value="motor">Camada: Motor Magnético</option>
                    </select>
                  </div>
                  <input
                    value={hs.descricao}
                    onChange={(e) => updateHotspot(idx, 'descricao', e.target.value)}
                    placeholder="Descrição técnica"
                    className="w-full h-9 px-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
                  />
                  <input
                    value={hs.spec}
                    onChange={(e) => updateHotspot(idx, 'spec', e.target.value)}
                    placeholder="Especificação resumida (ex: Xmax 11mm • 4 Ohms)"
                    className="w-full h-9 px-3 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-amber-300"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* COLUNA DIREITA: PREVIEW 3D PARAMÉTRICO EM TEMPO REAL (STICKY) */}
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-24 rounded-3xl overflow-hidden border border-white/15 bg-[#090c12] shadow-2xl flex flex-col h-[520px] lg:h-[calc(100vh-7.5rem)]">
            {/* Barra do Preview 3D */}
            <div className="px-4 py-3 bg-slate-950/90 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 z-20">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span
                  className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white"
                  style={{ fontFamily: "'Rajdhani', sans-serif" }}
                >
                  Preview 3D em Tempo Real
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border flex items-center gap-1.5 transition ${
                    exploded
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {exploded ? 'Montar' : 'Explodir'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowingRear((v) => !v)}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-slate-900 border border-slate-700 hover:border-sky-400 text-slate-200 flex items-center gap-1.5 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
                  {showingRear ? 'Frente' : 'Motor'}
                </button>
                <button
                  type="button"
                  onClick={() => setBassPlaying((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition ${
                    bassPlaying
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                      : 'bg-red-600/20 border border-red-500/40 text-red-300 hover:bg-red-600 hover:text-white'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  {bassPlaying ? 'Parar' : `${form.parametros_ts.fs_hz} Hz`}
                </button>
              </div>
            </div>

            {/* Viewport Three.js */}
            <div className="flex-1 relative min-h-0">
              <Peca3DViewer
                peca={form}
                exploded={exploded}
                showingRear={showingRear}
                bassPlaying={bassPlaying}
                showHotspots={true}
              />

              {/* HUD Inferior de Conferência CAD */}
              <div className="absolute bottom-3 left-3 right-3 z-20 pointer-events-none flex flex-wrap items-center justify-between gap-2 bg-slate-950/75 backdrop-blur-md border border-white/10 rounded-2xl px-4 py-2.5 text-[11px]">
                <div className="flex flex-wrap items-center gap-3 font-mono text-slate-300">
                  <span>Ø {form.dimensoes_cad.diametro_externo_mm}mm</span>
                  <span>Ímã {form.dimensoes_cad.ima_diametro_mm}mm</span>
                  <span>Bobina {form.dimensoes_cad.bobina_mm}mm</span>
                  <span className="text-amber-400">Xmax {form.dimensoes_cad.xmax_mm}mm</span>
                </div>
                <span className="text-slate-400">Arraste para girar • Scroll dá zoom</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
