export type CategoriaPeca =
  | 'subwoofer'
  | 'medio_grave'
  | 'corneta'
  | 'tweeter'
  | 'modulo';

export type AcabamentoCarcaca =
  | 'epoxi_brilhante'
  | 'epoxi_fosco'
  | 'aluminio_escovado'
  | 'texturizado_industrial';

export type HotspotCamada = 'cone' | 'coil' | 'basket' | 'motor';

export interface DimensoesCAD {
  diametro_externo_mm: number;
  diametro_corte_mm: number;
  profundidade_mm: number;
  ima_diametro_mm: number;
  bobina_mm: number;
  xmax_mm: number;
}

export interface ParametrosTS {
  potencia_rms: number;
  programa_musical: number;
  impedancia: string;
  sensibilidade_db: number;
  fs_hz: number;
  vas_l: number;
  qts: number;
  bl_tm: number;
  peso_kg: number;
}

export interface Aparencia3D {
  cor_carcaca: string;
  acabamento_carcaca: AcabamentoCarcaca;
  cor_cone: string;
  cor_calota: string;
  qtd_hastes_duplas: number;
  tem_furo_central_ima: boolean;
}

export interface Hotspot3D {
  badge: string;
  titulo: string;
  descricao: string;
  spec: string;
  camada: HotspotCamada;
}

export interface PecaCatalogo {
  id: string;
  nome: string;
  marca: string;
  categoria: CategoriaPeca;
  foto_frontal_url?: string | null;
  foto_traseira_url?: string | null;
  manual_pdf_url?: string | null;
  dimensoes_cad: DimensoesCAD;
  parametros_ts: ParametrosTS;
  aparencia_3d: Aparencia3D;
  hotspots: Hotspot3D[];
  created_at?: string;
}

export type NovaPecaCatalogo = Omit<PecaCatalogo, 'id' | 'created_at'>;

export const CATEGORIA_LABELS: Record<CategoriaPeca, string> = {
  subwoofer: 'Subwoofer',
  medio_grave: 'Médio Grave',
  corneta: 'Corneta / Driver',
  tweeter: 'Super Tweeter',
  modulo: 'Módulo Amplificador',
};

export const ACABAMENTO_LABELS: Record<AcabamentoCarcaca, string> = {
  epoxi_brilhante: 'Pintura Epóxi Brilhante (Clearcoat)',
  epoxi_fosco: 'Epóxi Fosco Acetinado',
  aluminio_escovado: 'Alumínio Usinado / Escovado',
  texturizado_industrial: 'Texturizado Industrial (Craquelado)',
};
