import { supabase } from '@/lib/supabase';
import { NovaPecaCatalogo, PecaCatalogo } from '@/types/pecas3d';

const LOCAL_STORAGE_KEY = 'point_do_som_pecas_3d_v1';
const BUCKET_NAME = 'pecas-3d-assets';

export const SEED_PECAS_3D: PecaCatalogo[] = [
  {
    id: 'snake-15-cobra-bass-4k',
    nome: 'Snake 15" Cobra Bass 4K',
    marca: 'Snake Pro Audio',
    categoria: 'subwoofer',
    foto_frontal_url: null,
    foto_traseira_url: null,
    manual_pdf_url: null,
    dimensoes_cad: {
      diametro_externo_mm: 394,
      diametro_corte_mm: 360,
      profundidade_mm: 175,
      ima_diametro_mm: 220,
      bobina_mm: 99,
      xmax_mm: 11,
    },
    parametros_ts: {
      potencia_rms: 2000,
      programa_musical: 4000,
      impedancia: '4 Ohms',
      sensibilidade_db: 94.2,
      fs_hz: 43.9,
      vas_l: 59.37,
      qts: 0.41,
      bl_tm: 19.67,
      peso_kg: 15.0,
    },
    aparencia_3d: {
      cor_carcaca: '#f4f7fb',
      acabamento_carcaca: 'epoxi_brilhante',
      cor_cone: '#15171b',
      cor_calota: '#14161b',
      qtd_hastes_duplas: 6,
      tem_furo_central_ima: true,
    },
    hotspots: [
      {
        badge: 'Conjunto Móvel',
        titulo: 'Cone Celulose Fibras Longas',
        descricao:
          'Desenvolvido com 3 anéis de rigidez estrutural e suspensão F.E.M. para suportar 11 mm de excursão linear sem deformação.',
        spec: 'Sd: 0,0855 m² • Xmax: 11 mm',
        camada: 'cone',
      },
      {
        badge: 'Bobina Móvel',
        titulo: 'Bobina 99 mm (4") CCAW / Kapton',
        descricao:
          'Enrolamento duplo em fio de alumínio cobreado (CCAW) sobre fôrma de Kapton de alta resistência térmica (Hvc 31 mm).',
        spec: 'Impedância: 4 Ω • Bobina: 99 mm',
        camada: 'coil',
      },
      {
        badge: 'Estrutura CAD',
        titulo: 'Carcaça Alumínio Epóxi Branco',
        descricao:
          'Alumínio injetado de alta rigidez com 6 pares de hastes duplas ventiladas. Diâmetro externo 394 mm e corte 360 mm.',
        spec: 'Acabamento Epóxi Branco • Bornes Pressão',
        camada: 'basket',
      },
      {
        badge: 'Motor Magnético',
        titulo: 'Ferrite de Bário 220×110×25 mm',
        descricao:
          'Conjunto magnético otimizado com duto central de refrigeração direta na bobina e fator de força BL de 19,67 Tm.',
        spec: 'Peso Total: 15,00 kg • Fs: 43,90 Hz',
        camada: 'motor',
      },
    ],
    created_at: new Date('2026-08-29T12:00:00Z').toISOString(),
  },
  {
    id: 'eros-mg-12-1600-pro',
    nome: 'Eros 12" E-1200 Médio Grave Pro',
    marca: 'Eros Alto Falantes',
    categoria: 'medio_grave',
    foto_frontal_url: null,
    foto_traseira_url: null,
    manual_pdf_url: null,
    dimensoes_cad: {
      diametro_externo_mm: 312,
      diametro_corte_mm: 282,
      profundidade_mm: 142,
      ima_diametro_mm: 200,
      bobina_mm: 100,
      xmax_mm: 7.5,
    },
    parametros_ts: {
      potencia_rms: 1200,
      programa_musical: 2400,
      impedancia: '8 Ohms',
      sensibilidade_db: 97.4,
      fs_hz: 68.5,
      vas_l: 31.2,
      qts: 0.34,
      bl_tm: 21.8,
      peso_kg: 11.4,
    },
    aparencia_3d: {
      cor_carcaca: '#dc2626',
      acabamento_carcaca: 'epoxi_brilhante',
      cor_cone: '#18181b',
      cor_calota: '#1f2937',
      qtd_hastes_duplas: 6,
      tem_furo_central_ima: true,
    },
    hotspots: [
      {
        badge: 'Médio Grave',
        titulo: 'Cone de Ataque Rápido 12"',
        descricao:
          'Perfil exponencial otimizado para resposta de médio grave seco e definição vocal em sistemas trio automotivos.',
        spec: 'Sensibilidade: 97,4 dB • Xmax: 7,5 mm',
        camada: 'cone',
      },
      {
        badge: 'Bobina 4"',
        titulo: 'Bobina 100 mm Fio Chato',
        descricao:
          'Bobina em fibra de vidro de alta temperatura com excelente dissipação para longas horas em alta potência.',
        spec: '8 Ohms • 1.200 W RMS',
        camada: 'coil',
      },
      {
        badge: 'Carcaça',
        titulo: 'Carcaça Vermelho Epóxi Injetado',
        descricao:
          'Estrutura em alumínio injetado com janelas laterais amplas para alívio de compressão sob o cone.',
        spec: 'Ø Externo 312 mm • Corte 282 mm',
        camada: 'basket',
      },
      {
        badge: 'Motor',
        titulo: 'Ferrite 200 mm Alto Fluxo',
        descricao:
          'Fator de força BL de 21,8 Tm que garante controle rigoroso do cone em ataques de percussão.',
        spec: 'Fs: 68,5 Hz • Peso: 11,4 kg',
        camada: 'motor',
      },
    ],
    created_at: new Date('2026-08-29T12:05:00Z').toISOString(),
  },
  {
    id: 'jbl-d405-trio-corneta',
    nome: 'Driver Fenólico D405 Trio + Corneta Longa',
    marca: 'JBL Selenium',
    categoria: 'corneta',
    foto_frontal_url: null,
    foto_traseira_url: null,
    manual_pdf_url: null,
    dimensoes_cad: {
      diametro_externo_mm: 240,
      diametro_corte_mm: 195,
      profundidade_mm: 230,
      ima_diametro_mm: 200,
      bobina_mm: 100,
      xmax_mm: 1.5,
    },
    parametros_ts: {
      potencia_rms: 150,
      programa_musical: 300,
      impedancia: '8 Ohms',
      sensibilidade_db: 110.0,
      fs_hz: 450,
      vas_l: 0,
      qts: 0,
      bl_tm: 14.2,
      peso_kg: 5.6,
    },
    aparencia_3d: {
      cor_carcaca: '#f59e0b',
      acabamento_carcaca: 'aluminio_escovado',
      cor_cone: '#111827',
      cor_calota: '#d97706',
      qtd_hastes_duplas: 4,
      tem_furo_central_ima: false,
    },
    hotspots: [
      {
        badge: 'Difusor',
        titulo: 'Boca Exponencial em Alumínio',
        descricao:
          'Corneta de garganta 2" com dispersão controlada para longa projeção de médios e voz aberta.',
        spec: 'Sensibilidade: 110 dB SPL',
        camada: 'cone',
      },
      {
        badge: 'Diafragma',
        titulo: 'Diafragma Fenólico 4" (100 mm)',
        descricao:
          'Reparo fenólico de alta resistência mecânica com bobina de cobre em fôrma de Kapton.',
        spec: '150 W RMS • Corte 500 Hz',
        camada: 'coil',
      },
      {
        badge: 'Garganta',
        titulo: 'Flange & Acoplamento 2"',
        descricao:
          'Flange parafusada de precisão em alumínio usinado para acoplamento rígido sem perda acústica.',
        spec: 'Ø Externo 240 mm • Prof. 230 mm',
        camada: 'basket',
      },
      {
        badge: 'Conjunto Magnético',
        titulo: 'Ímã Ferrite 200 mm Blindado',
        descricao:
          'Motor magnético de alta densidade de fluxo com tampa traseira anodizada e bornes de engate rápido.',
        spec: 'Peso: 5,6 kg • 8 Ohms',
        camada: 'motor',
      },
    ],
    created_at: new Date('2026-08-29T12:10:00Z').toISOString(),
  },
];

function isSupabaseConfigured(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  return Boolean(url && !url.includes('placeholder.supabase.co'));
}

function loadLocalPecas(): PecaCatalogo[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(SEED_PECAS_3D));
      return SEED_PECAS_3D;
    }
    const parsed = JSON.parse(raw) as PecaCatalogo[];
    return parsed.length > 0 ? parsed : SEED_PECAS_3D;
  } catch {
    return SEED_PECAS_3D;
  }
}

function saveLocalPecas(list: PecaCatalogo[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
    reader.readAsDataURL(file);
  });
}

async function uploadImageToCloudinary(file: File): Promise<string | null> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'ml_default');
    const res = await fetch('https://api.cloudinary.com/v1_1/daffg0p8g/image/upload', {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return (data.secure_url as string) || null;
  } catch {
    return null;
  }
}

export async function uploadAssetPeca3D(
  file: File,
  pasta: 'fotos' | 'manuais'
): Promise<string | null> {
  if (!isSupabaseConfigured()) {
    if (file.type.startsWith('image/') && file.size < 2_500_000) {
      return fileToDataUrl(file);
    }
    return `local://${pasta}/${file.name}`;
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
  const safeName = `${pasta}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(safeName, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });

  if (error) {
    console.warn('[pecas-3d-assets] Bucket indisponível ou erro no Storage, usando fallback:', error.message);
    if (file.type.startsWith('image/')) {
      const cloudUrl = await uploadImageToCloudinary(file);
      if (cloudUrl) return cloudUrl;
      if (file.size < 2_500_000) return fileToDataUrl(file);
    }
    // Não bloqueia o salvamento da peça caso o bucket ainda não tenha sido criado no Supabase
    return null;
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(safeName);
  return data.publicUrl;
}

export async function listarPecas3D(): Promise<{
  pecas: PecaCatalogo[];
  fonte: 'supabase' | 'local';
}> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('pecas_catalogo')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        if (data.length > 0) {
          return { pecas: data as PecaCatalogo[], fonte: 'supabase' };
        }
        // Tabela existe mas vazia -> retorna seeds para visualização imediata
        return { pecas: loadLocalPecas(), fonte: 'local' };
      }
      console.warn('[pecas_catalogo] Falha ao ler Supabase, usando catálogo local:', error?.message);
    } catch (err) {
      console.warn('[pecas_catalogo] Exceção ao ler Supabase:', err);
    }
  }

  return { pecas: loadLocalPecas(), fonte: 'local' };
}

export async function buscarPeca3DPorId(id: string): Promise<PecaCatalogo | null> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('pecas_catalogo')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (!error && data) {
        return data as PecaCatalogo;
      }
    } catch (err) {
      console.warn('[pecas_catalogo] Erro ao buscar por ID:', err);
    }
  }

  const local = loadLocalPecas();
  return local.find((p) => p.id === id) || null;
}

export async function salvarPeca3D(
  payload: NovaPecaCatalogo
): Promise<{ peca: PecaCatalogo; fonte: 'supabase' | 'local' }> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('pecas_catalogo')
        .insert([payload])
        .select('*')
        .single();

      if (!error && data) {
        return { peca: data as PecaCatalogo, fonte: 'supabase' };
      }
      console.warn('[pecas_catalogo] Falha ao inserir no Supabase, salvando localmente:', error?.message);
    } catch (err) {
      console.warn('[pecas_catalogo] Exceção ao salvar no Supabase:', err);
    }
  }

  const created: PecaCatalogo = {
    ...payload,
    id: crypto.randomUUID ? crypto.randomUUID() : `peca-${Date.now()}`,
    created_at: new Date().toISOString(),
  };
  const current = loadLocalPecas();
  saveLocalPecas([created, ...current]);
  return { peca: created, fonte: 'local' };
}

export async function deletarPeca3D(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      await supabase.from('pecas_catalogo').delete().eq('id', id);
    } catch (err) {
      console.warn('[pecas_catalogo] Erro ao deletar no Supabase:', err);
    }
  }
  const current = loadLocalPecas();
  saveLocalPecas(current.filter((p) => p.id !== id));
}
