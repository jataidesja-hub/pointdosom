-- ============================================================================
-- SISTEMA DE CADASTRO INTELIGENTE DE PEÇAS 3D PARAMÉTRICAS (POINT DO SOM)
-- Execute este script no SQL Editor do Supabase
-- ============================================================================

-- 1. Criar Bucket Público de Storage: pecas-3d-assets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pecas-3d-assets',
  'pecas-3d-assets',
  true,
  20971520, -- 20MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Políticas de acesso ao bucket pecas-3d-assets
DROP POLICY IF EXISTS "pecas_3d_assets_public_read" ON storage.objects;
CREATE POLICY "pecas_3d_assets_public_read"
ON storage.objects FOR SELECT
USING (bucket_id = 'pecas-3d-assets');

DROP POLICY IF EXISTS "pecas_3d_assets_public_insert" ON storage.objects;
CREATE POLICY "pecas_3d_assets_public_insert"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'pecas-3d-assets');

DROP POLICY IF EXISTS "pecas_3d_assets_public_update" ON storage.objects;
CREATE POLICY "pecas_3d_assets_public_update"
ON storage.objects FOR UPDATE
USING (bucket_id = 'pecas-3d-assets');

DROP POLICY IF EXISTS "pecas_3d_assets_public_delete" ON storage.objects;
CREATE POLICY "pecas_3d_assets_public_delete"
ON storage.objects FOR DELETE
USING (bucket_id = 'pecas-3d-assets');

-- 2. Criar Tabela pecas_catalogo
CREATE TABLE IF NOT EXISTS public.pecas_catalogo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  marca text NOT NULL DEFAULT '',
  categoria text NOT NULL CHECK (categoria IN ('subwoofer', 'medio_grave', 'corneta', 'tweeter', 'modulo')),
  foto_frontal_url text,
  foto_traseira_url text,
  manual_pdf_url text,
  dimensoes_cad jsonb NOT NULL DEFAULT '{
    "diametro_externo_mm": 394,
    "diametro_corte_mm": 360,
    "profundidade_mm": 175,
    "ima_diametro_mm": 220,
    "bobina_mm": 99,
    "xmax_mm": 11
  }'::jsonb,
  parametros_ts jsonb NOT NULL DEFAULT '{
    "potencia_rms": 2000,
    "programa_musical": 4000,
    "impedancia": "4 Ohms",
    "sensibilidade_db": 94.2,
    "fs_hz": 43.9,
    "vas_l": 59.37,
    "qts": 0.41,
    "bl_tm": 19.67,
    "peso_kg": 15.0
  }'::jsonb,
  aparencia_3d jsonb NOT NULL DEFAULT '{
    "cor_carcaca": "#f4f7fb",
    "acabamento_carcaca": "epoxi_brilhante",
    "cor_cone": "#15171b",
    "cor_calota": "#14161b",
    "qtd_hastes_duplas": 6,
    "tem_furo_central_ima": true
  }'::jsonb,
  hotspots jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Índices úteis
CREATE INDEX IF NOT EXISTS idx_pecas_catalogo_categoria ON public.pecas_catalogo (categoria);
CREATE INDEX IF NOT EXISTS idx_pecas_catalogo_created_at ON public.pecas_catalogo (created_at DESC);

-- 3. Habilitar RLS e liberar leitura/escrita para o app (mesmo padrão do projeto)
ALTER TABLE public.pecas_catalogo ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all on pecas_catalogo" ON public.pecas_catalogo;
CREATE POLICY "Allow all on pecas_catalogo"
ON public.pecas_catalogo
FOR ALL
USING (true)
WITH CHECK (true);

-- 4. Seed inicial com a peça oficial Snake 15" Cobra Bass 4K (se tabela estiver vazia)
INSERT INTO public.pecas_catalogo (
  nome,
  marca,
  categoria,
  dimensoes_cad,
  parametros_ts,
  aparencia_3d,
  hotspots
)
SELECT
  'Snake 15" Cobra Bass 4K',
  'Snake Pro Audio',
  'subwoofer',
  '{
    "diametro_externo_mm": 394,
    "diametro_corte_mm": 360,
    "profundidade_mm": 175,
    "ima_diametro_mm": 220,
    "bobina_mm": 99,
    "xmax_mm": 11
  }'::jsonb,
  '{
    "potencia_rms": 2000,
    "programa_musical": 4000,
    "impedancia": "4 Ohms",
    "sensibilidade_db": 94.2,
    "fs_hz": 43.9,
    "vas_l": 59.37,
    "qts": 0.41,
    "bl_tm": 19.67,
    "peso_kg": 15.0
  }'::jsonb,
  '{
    "cor_carcaca": "#f4f7fb",
    "acabamento_carcaca": "epoxi_brilhante",
    "cor_cone": "#15171b",
    "cor_calota": "#14161b",
    "qtd_hastes_duplas": 6,
    "tem_furo_central_ima": true
  }'::jsonb,
  '[
    {
      "badge": "Conjunto Móvel",
      "titulo": "Cone Celulose Fibras Longas",
      "descricao": "Desenvolvido com 3 anéis de rigidez estrutural e suspensão F.E.M. para suportar 11 mm de excursão linear sem deformação.",
      "spec": "Sd: 0,0855 m² • Xmax: 11 mm",
      "camada": "cone"
    },
    {
      "badge": "Bobina Móvel",
      "titulo": "Bobina 99 mm (4\") CCAW / Kapton",
      "descricao": "Enrolamento duplo em fio de alumínio cobreado (CCAW) sobre fôrma de Kapton de alta resistência térmica.",
      "spec": "Impedância: 4 Ω • Bobina: 99 mm",
      "camada": "coil"
    },
    {
      "badge": "Estrutura CAD",
      "titulo": "Carcaça Alumínio Epóxi Branco",
      "descricao": "Alumínio injetado de alta rigidez com 6 pares de hastes duplas ventiladas. Diâmetro externo 394 mm e corte 360 mm.",
      "spec": "Acabamento Epóxi Branco • Bornes Pressão",
      "camada": "basket"
    },
    {
      "badge": "Motor Magnético",
      "titulo": "Ferrite de Bário Ø 220 mm",
      "descricao": "Conjunto magnético otimizado com duto central de refrigeração direta na bobina e fator de força BL de 19,67 Tm.",
      "spec": "Peso Total: 15,00 kg • Fs: 43,90 Hz",
      "camada": "motor"
    }
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM public.pecas_catalogo LIMIT 1);
