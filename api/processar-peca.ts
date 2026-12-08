// Vercel Serverless Function: POST /api/processar-peca
// Envia Foto(s) + Manual PDF para Gemini 2.5 Flash (ou fallback OpenAI GPT-4o)
// com Structured Outputs estritos para reconstrução 3D paramétrica.

interface IncomingBody {
  fotoFrontalBase64?: string;
  fotoFrontalMime?: string;
  fotoTraseiraBase64?: string;
  fotoTraseiraMime?: string;
  manualPdfBase64?: string;
  nomeSugerido?: string;
  categoriaSugerida?: string;
}

const SYSTEM_PROMPT = `Você é um engenheiro especialista em áudio automotivo, CAD acústico e parâmetros Thiele-Small.
Analise cuidadosamente os arquivos anexados (foto frontal, foto traseira opcional e PDF do datasheet/manual da peça).

SUAS TAREFAS:
1. Ler o PDF do manual/datasheet (quando fornecido) e extrair todas as medidas físicas reais em milímetros:
   - diametro_externo_mm (ex: 394 para 15", 312 para 12")
   - diametro_corte_mm (diâmetro de corte do baffle)
   - profundidade_mm (profundidade total de montagem)
   - ima_diametro_mm (diâmetro externo do conjunto magnético / ferrite)
   - bobina_mm (diâmetro da bobina móvel em mm, ex: 99 para 4", 76 para 3")
   - xmax_mm (excursão linear máxima em mm)
2. Extrair todos os parâmetros Thiele-Small e elétricos:
   - potencia_rms (W), programa_musical (W), impedancia (ex: "4 Ohms"), sensibilidade_db (dB), fs_hz (Hz), vas_l (Litros), qts, bl_tm (Tm), peso_kg (kg).
3. Analisar VISUALMENTE a(s) foto(s) da peça para determinar com precisão:
   - cor_carcaca em HEX exato (ex: "#f4f7fb" para epóxi branco, "#dc2626" para vermelho, "#18181b" para preto)
   - acabamento_carcaca: escolha entre "epoxi_brilhante", "epoxi_fosco", "aluminio_escovado" ou "texturizado_industrial"
   - cor_cone em HEX exato (ex: "#15171b" para celulose preta)
   - cor_calota em HEX exato (cor da calota central / dust cap)
   - qtd_hastes_duplas (inteiro de 3 a 8 conforme a foto da carcaça)
   - tem_furo_central_ima (boolean: true se o motor tiver pólo central ventilado visível ou citado no manual)
4. Gerar EXATAMENTE 4 hotspots técnicos explicativos em português (um para cada camada: "cone", "coil", "basket" e "motor"), com badge curto, titulo técnico, descricao clara (1-2 frases) e spec resumida usando os números reais extraídos.

Se algum dado não estiver visível nem no PDF nem na foto, estime um valor tecnicamente coerente com a categoria e porte da peça (nunca retorne null ou NaN).`;

const GEMINI_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: ['nome', 'marca', 'categoria', 'dimensoes_cad', 'parametros_ts', 'aparencia_3d', 'hotspots'],
  properties: {
    nome: { type: 'STRING' },
    marca: { type: 'STRING' },
    categoria: {
      type: 'STRING',
      enum: ['subwoofer', 'medio_grave', 'corneta', 'tweeter', 'modulo'],
    },
    dimensoes_cad: {
      type: 'OBJECT',
      required: [
        'diametro_externo_mm',
        'diametro_corte_mm',
        'profundidade_mm',
        'ima_diametro_mm',
        'bobina_mm',
        'xmax_mm',
      ],
      properties: {
        diametro_externo_mm: { type: 'NUMBER' },
        diametro_corte_mm: { type: 'NUMBER' },
        profundidade_mm: { type: 'NUMBER' },
        ima_diametro_mm: { type: 'NUMBER' },
        bobina_mm: { type: 'NUMBER' },
        xmax_mm: { type: 'NUMBER' },
      },
    },
    parametros_ts: {
      type: 'OBJECT',
      required: [
        'potencia_rms',
        'programa_musical',
        'impedancia',
        'sensibilidade_db',
        'fs_hz',
        'vas_l',
        'qts',
        'bl_tm',
        'peso_kg',
      ],
      properties: {
        potencia_rms: { type: 'NUMBER' },
        programa_musical: { type: 'NUMBER' },
        impedancia: { type: 'STRING' },
        sensibilidade_db: { type: 'NUMBER' },
        fs_hz: { type: 'NUMBER' },
        vas_l: { type: 'NUMBER' },
        qts: { type: 'NUMBER' },
        bl_tm: { type: 'NUMBER' },
        peso_kg: { type: 'NUMBER' },
      },
    },
    aparencia_3d: {
      type: 'OBJECT',
      required: [
        'cor_carcaca',
        'acabamento_carcaca',
        'cor_cone',
        'cor_calota',
        'qtd_hastes_duplas',
        'tem_furo_central_ima',
      ],
      properties: {
        cor_carcaca: { type: 'STRING' },
        acabamento_carcaca: {
          type: 'STRING',
          enum: ['epoxi_brilhante', 'epoxi_fosco', 'aluminio_escovado', 'texturizado_industrial'],
        },
        cor_cone: { type: 'STRING' },
        cor_calota: { type: 'STRING' },
        qtd_hastes_duplas: { type: 'INTEGER' },
        tem_furo_central_ima: { type: 'BOOLEAN' },
      },
    },
    hotspots: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['badge', 'titulo', 'descricao', 'spec', 'camada'],
        properties: {
          badge: { type: 'STRING' },
          titulo: { type: 'STRING' },
          descricao: { type: 'STRING' },
          spec: { type: 'STRING' },
          camada: { type: 'STRING', enum: ['cone', 'coil', 'basket', 'motor'] },
        },
      },
    },
  },
};

function stripDataUrlPrefix(b64: string): string {
  const idx = b64.indexOf(',');
  return idx >= 0 ? b64.slice(idx + 1) : b64;
}

async function callGemini(apiKey: string, body: IncomingBody) {
  const parts: Array<Record<string, unknown>> = [
    {
      text: `${SYSTEM_PROMPT}\n\nInformações auxiliares do usuário: nome sugerido="${body.nomeSugerido || ''}", categoria sugerida="${body.categoriaSugerida || ''}". Retorne somente o JSON estruturado.`,
    },
  ];

  if (body.fotoFrontalBase64) {
    parts.push({
      inlineData: {
        mimeType: body.fotoFrontalMime || 'image/jpeg',
        data: stripDataUrlPrefix(body.fotoFrontalBase64),
      },
    });
  }

  if (body.fotoTraseiraBase64) {
    parts.push({
      inlineData: {
        mimeType: body.fotoTraseiraMime || 'image/jpeg',
        data: stripDataUrlPrefix(body.fotoTraseiraBase64),
      },
    });
  }

  if (body.manualPdfBase64) {
    parts.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: stripDataUrlPrefix(body.manualPdfBase64),
      },
    });
  }

  const candidateModels = [
    process.env.GEMINI_MODEL,
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash',
  ].filter(Boolean) as string[];

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  let lastError = 'Nenhum modelo Gemini disponível no momento.';

  for (const model of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.15,
            responseMimeType: 'application/json',
            responseSchema: GEMINI_RESPONSE_SCHEMA,
          },
        }),
      });

      if (res.status === 404) {
        const errText = await res.text();
        lastError = `Gemini API (${model} - 404): ${errText.slice(0, 220)}`;
        break; // modelo indisponível para a conta -> tenta o próximo modelo
      }

      if (res.status === 503 || res.status === 429) {
        const errText = await res.text();
        lastError = `Gemini API (${model} - ${res.status}): ${errText.slice(0, 220)}`;
        if (attempt === 0) {
          await sleep(1200);
          continue; // retry rápido no mesmo modelo
        }
        break; // tenta o próximo modelo da lista
      }

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Gemini API (${model} - ${res.status}): ${errText.slice(0, 300)}`);
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error(`Gemini (${model}) não retornou conteúdo JSON.`);
      return { model, extracted: JSON.parse(rawText) };
    }
  }

  throw new Error(lastError);
}

async function callOpenAI(apiKey: string, body: IncomingBody) {
  const content: Array<Record<string, unknown>> = [
    {
      type: 'text',
      text: `${SYSTEM_PROMPT}\n\nNome sugerido: "${body.nomeSugerido || ''}". Categoria sugerida: "${body.categoriaSugerida || ''}".`,
    },
  ];

  if (body.fotoFrontalBase64) {
    const mime = body.fotoFrontalMime || 'image/jpeg';
    content.push({
      type: 'image_url',
      image_url: {
        url: `data:${mime};base64,${stripDataUrlPrefix(body.fotoFrontalBase64)}`,
      },
    });
  }

  if (body.fotoTraseiraBase64) {
    const mime = body.fotoTraseiraMime || 'image/jpeg';
    content.push({
      type: 'image_url',
      image_url: {
        url: `data:${mime};base64,${stripDataUrlPrefix(body.fotoTraseiraBase64)}`,
      },
    });
  }

  if (body.manualPdfBase64) {
    content.push({
      type: 'file',
      file: {
        filename: 'manual.pdf',
        file_data: `data:application/pdf;base64,${stripDataUrlPrefix(body.manualPdfBase64)}`,
      },
    });
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      temperature: 0.15,
      messages: [{ role: 'user', content }],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'peca_3d_extracao',
          strict: true,
          schema: {
            type: 'object',
            additionalProperties: false,
            required: ['nome', 'marca', 'categoria', 'dimensoes_cad', 'parametros_ts', 'aparencia_3d', 'hotspots'],
            properties: {
              nome: { type: 'string' },
              marca: { type: 'string' },
              categoria: {
                type: 'string',
                enum: ['subwoofer', 'medio_grave', 'corneta', 'tweeter', 'modulo'],
              },
              dimensoes_cad: {
                type: 'object',
                additionalProperties: false,
                required: [
                  'diametro_externo_mm',
                  'diametro_corte_mm',
                  'profundidade_mm',
                  'ima_diametro_mm',
                  'bobina_mm',
                  'xmax_mm',
                ],
                properties: {
                  diametro_externo_mm: { type: 'number' },
                  diametro_corte_mm: { type: 'number' },
                  profundidade_mm: { type: 'number' },
                  ima_diametro_mm: { type: 'number' },
                  bobina_mm: { type: 'number' },
                  xmax_mm: { type: 'number' },
                },
              },
              parametros_ts: {
                type: 'object',
                additionalProperties: false,
                required: [
                  'potencia_rms',
                  'programa_musical',
                  'impedancia',
                  'sensibilidade_db',
                  'fs_hz',
                  'vas_l',
                  'qts',
                  'bl_tm',
                  'peso_kg',
                ],
                properties: {
                  potencia_rms: { type: 'number' },
                  programa_musical: { type: 'number' },
                  impedancia: { type: 'string' },
                  sensibilidade_db: { type: 'number' },
                  fs_hz: { type: 'number' },
                  vas_l: { type: 'number' },
                  qts: { type: 'number' },
                  bl_tm: { type: 'number' },
                  peso_kg: { type: 'number' },
                },
              },
              aparencia_3d: {
                type: 'object',
                additionalProperties: false,
                required: [
                  'cor_carcaca',
                  'acabamento_carcaca',
                  'cor_cone',
                  'cor_calota',
                  'qtd_hastes_duplas',
                  'tem_furo_central_ima',
                ],
                properties: {
                  cor_carcaca: { type: 'string' },
                  acabamento_carcaca: {
                    type: 'string',
                    enum: ['epoxi_brilhante', 'epoxi_fosco', 'aluminio_escovado', 'texturizado_industrial'],
                  },
                  cor_cone: { type: 'string' },
                  cor_calota: { type: 'string' },
                  qtd_hastes_duplas: { type: 'integer' },
                  tem_furo_central_ima: { type: 'boolean' },
                },
              },
              hotspots: {
                type: 'array',
                items: {
                  type: 'object',
                  additionalProperties: false,
                  required: ['badge', 'titulo', 'descricao', 'spec', 'camada'],
                  properties: {
                    badge: { type: 'string' },
                    titulo: { type: 'string' },
                    descricao: { type: 'string' },
                    spec: { type: 'string' },
                    camada: { type: 'string', enum: ['cone', 'coil', 'basket', 'motor'] },
                  },
                },
              },
            },
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API (${res.status}): ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  const rawText = data?.choices?.[0]?.message?.content;
  if (!rawText) throw new Error('OpenAI não retornou conteúdo JSON.');
  return JSON.parse(rawText);
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido. Use POST.' });
  }

  try {
    const body: IncomingBody =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};

    if (!body.fotoFrontalBase64 && !body.manualPdfBase64) {
      return res.status(400).json({
        error: 'Envie pelo menos a foto frontal ou o PDF do manual/datasheet.',
      });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (!geminiKey && !openaiKey) {
      return res.status(503).json({
        error:
          'Configure GEMINI_API_KEY (recomendado: Gemini 2.5 Flash) ou OPENAI_API_KEY nas variáveis de ambiente da Vercel para extração multimodal real.',
        code: 'MISSING_AI_KEY',
      });
    }

    if (geminiKey) {
      const { model, extracted } = await callGemini(geminiKey, body);
      return res.status(200).json({
        provider: model,
        data: extracted,
      });
    }

    const extracted = await callOpenAI(openaiKey as string, body);
    return res.status(200).json({
      provider: 'gpt-4o',
      data: extracted,
    });
  } catch (err: any) {
    console.error('[/api/processar-peca] Erro:', err);
    return res.status(500).json({
      error: err?.message || 'Erro interno ao processar a peça com IA.',
    });
  }
}
