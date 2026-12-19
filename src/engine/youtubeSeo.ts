import {
  AccessoryLibrary,
  MakeoverConfig,
  ProductLibrary,
  SCENES_META,
  StudioMode,
  StudioSettings,
} from './library';
import type { TimelineStep } from './faceEngine';
import { fmtTime } from './utils';

export type SeoLanguage = 'pt' | 'bilingue';
export type SeoChapterMode = 'cenas' | 'etapas';

export interface SeoChapter {
  time: string;
  seconds: number;
  label: string;
}

export interface SeoCheckItem {
  id: string;
  ok: boolean;
  label: string;
  detail: string;
}

export interface YoutubeSeoPack {
  titles: string[];
  recommendedTitle: string;
  description: string;
  chaptersText: string;
  chapters: SeoChapter[];
  tags: string[];
  tagsText: string;
  hashtags: string[];
  hashtagsText: string;
  thumbnailIdeas: string[];
  fileName: string;
  category: string;
  videoFormatLabel: string;
  checklist: SeoCheckItem[];
  fullPackText: string;
  modeName: string;
}

const MODE_LABELS: Record<StudioMode, { pt: string; en: string; emoji: string }> = {
  transformacao: { pt: 'Transformação Completa', en: 'Full Makeover', emoji: '🎭' },
  surpresa: { pt: 'Look Surpresa', en: 'Surprise Look', emoji: '🎲' },
  desafioCor: { pt: 'Desafio da Cor', en: 'Color Challenge', emoji: '🎨' },
  batalha: { pt: 'Batalha de Looks', en: 'Look Battle', emoji: '👯' },
  antesDepois: { pt: 'Antes e Depois', en: 'Before & After', emoji: '🪞' },
  desfile: { pt: 'Desfile Final', en: 'Fashion Runway', emoji: '👠' },
};

const TRAIT_KEYWORDS: Record<string, { pt: string; en: string }> = {
  tiaraPrincess: { pt: 'princesa real', en: 'princess' },
  mermaidFin: { pt: 'sereia do mar', en: 'mermaid' },
  fairyEars: { pt: 'fada mágica', en: 'fairy' },
  unicornHorn: { pt: 'unicórnio', en: 'unicorn' },
  catEars: { pt: 'gatinha fofa', en: 'kitty' },
  bunnyEars: { pt: 'coelhinha', en: 'bunny' },
  bearEars: { pt: 'ursinha', en: 'bear' },
  pandaEars: { pt: 'pandinha', en: 'panda' },
  foxEars: { pt: 'raposinha', en: 'fox' },
  witchHat: { pt: 'bruxinha', en: 'witch' },
  angelHalo: { pt: 'anjinha', en: 'angel' },
  robotAntenna: { pt: 'robôzinha', en: 'robot' },
};

function slugify(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function toHashtag(str: string): string {
  const clean = str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '');
  return clean ? '#' + clean : '';
}

function trimToMax(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > max * 0.65 ? cut.slice(0, lastSpace) : cut).trimEnd() + '…';
}

function buildTagsWithinLimit(rawTags: string[], maxChars = 485): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  let len = 0;

  for (const tag of rawTags) {
    const clean = tag.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!clean || clean.length < 2 || seen.has(clean)) continue;
    const addLen = result.length === 0 ? clean.length : clean.length + 2; // ", "
    if (len + addLen > maxChars) continue;
    seen.add(clean);
    result.push(clean);
    len += addLen;
  }
  return result;
}

function formatSceneTimestamp(sec: number): string {
  return fmtTime(Math.max(0, Math.floor(sec)));
}

function getLookSummary(cfg: MakeoverConfig) {
  const P = ProductLibrary;
  const ch = P.chars[cfg.char] || P.chars.mia;
  const skin = P.skinTones[cfg.skin] || 'Natural';
  const shadowColor = P.shadowColors[cfg.shadow.color] || P.shadowColors.rosa;
  const shadowFinish = P.shadowFinishes[cfg.shadow.finish] || 'Cintilante';
  const brow = P.browStyles[cfg.browStyle] || 'Natural';
  const linerType = P.linerTypes[cfg.liner.type] || 'Delineador';
  const linerStyle = P.linerStyles[cfg.liner.style] || 'Gatinho';
  const lashes = P.lashTypes[cfg.lashes] || 'Cílios de Boneca';
  const eyeFinal = P.eyeFinals[cfg.eyeFinal] || 'Glitter nos Olhos';
  const blush = P.blushColors[cfg.blush] || P.blushColors.rosa;
  const sticker =
    P.faceStickers.find((s) => s.id === cfg.faceSticker)?.name || 'Sem adesivo';
  const lipColor = P.lipColors[cfg.lip.color] || P.lipColors.vermelho;
  const lipFinish = P.lipFinishes[cfg.lip.finish] || 'Cremoso';
  const lipFinal = P.lipFinals[cfg.lipFinal] || 'Gloss Transparente';
  const hairStyle = P.hairStyles.find((h) => h.id === cfg.hair.style)?.name || 'Natural';
  const hairColor = P.hairColors[cfg.hair.color]?.name || 'Castanho';
  const hairTool = P.hairTools[cfg.hair.tool] || 'Escova';
  const outfit = P.outfits.find((o) => o.id === cfg.outfit)?.name || 'Vestido de Princesa';
  const scene = P.scenes.find((s) => s.id === cfg.scene) || P.scenes[0];
  const skincareNames = cfg.skincare
    .map((id) => P.skincare.find((x) => x.id === id)?.name)
    .filter(Boolean) as string[];
  const baseNames = cfg.base
    .map((id) => P.base.find((x) => x.id === id)?.name)
    .filter(Boolean) as string[];
  const accNames = cfg.accessories
    .map((id) => AccessoryLibrary.items.find((x) => x.id === id)?.name)
    .filter(Boolean) as string[];

  return {
    ch,
    skin,
    shadowColor,
    shadowFinish,
    brow,
    linerType,
    linerStyle,
    lashes,
    eyeFinal,
    blush,
    sticker,
    lipColor,
    lipFinish,
    lipFinal,
    hairStyle,
    hairColor,
    hairTool,
    outfit,
    scene,
    skincareNames,
    baseNames,
    accNames,
  };
}

function buildChapters(
  mode: StudioMode,
  steps: TimelineStep[],
  dur: number,
  chapterMode: SeoChapterMode,
  bilingue: boolean
): SeoChapter[] {
  if (mode === 'antesDepois') {
    return [
      {
        time: '00:00',
        seconds: 0,
        label: bilingue ? 'Antes e Depois (Before & After)' : 'Comparação Antes e Depois',
      },
      {
        time: formatSceneTimestamp(dur * 0.5),
        seconds: Math.floor(dur * 0.5),
        label: bilingue ? 'Detalhes do Look Final (Final Look Details)' : 'Detalhes do Look Final',
      },
    ];
  }

  if (mode === 'desfile') {
    return [
      {
        time: '00:00',
        seconds: 0,
        label: bilingue ? 'Entrada na Passarela (Runway Entrance)' : 'Entrada na Passarela',
      },
      {
        time: formatSceneTimestamp(dur * 0.5),
        seconds: Math.floor(dur * 0.5),
        label: bilingue ? 'Pose Final e Confete (Final Pose & Confetti)' : 'Pose Final e Confete',
      },
    ];
  }

  if (chapterMode === 'etapas' && steps.length > 0) {
    const out: SeoChapter[] = [];
    const usedSeconds = new Set<number>();
    for (const s of steps) {
      const sec = out.length === 0 ? 0 : Math.floor(s.start);
      if (usedSeconds.has(sec)) continue;
      usedSeconds.add(sec);
      out.push({
        time: formatSceneTimestamp(sec),
        seconds: sec,
        label: s.label,
      });
    }
    return out;
  }

  // Por cena (9 capítulos alinhados com SCENES_META)
  const out: SeoChapter[] = [];
  const usedSeconds = new Set<number>();
  SCENES_META.forEach((sc, i) => {
    const sec = i === 0 ? 0 : Math.floor((sc.t0 / 90) * dur);
    if (usedSeconds.has(sec)) return;
    usedSeconds.add(sec);
    out.push({
      time: formatSceneTimestamp(sec),
      seconds: sec,
      label: `${sc.icon} ${sc.name}`,
    });
  });
  return out;
}

export function generateYoutubeKidsSeo(opts: {
  cfg: MakeoverConfig;
  cfgB: MakeoverConfig;
  settings: StudioSettings;
  steps: TimelineStep[];
  language: SeoLanguage;
  chapterMode: SeoChapterMode;
  importedAudioName?: string;
}): YoutubeSeoPack {
  const { cfg, cfgB, settings, steps, language, chapterMode, importedAudioName } = opts;
  const bilingue = language === 'bilingue';
  const mode = settings.mode || 'transformacao';
  const modeMeta = MODE_LABELS[mode] || MODE_LABELS.transformacao;
  const A = getLookSummary(cfg);
  const B = getLookSummary(cfgB);
  const dur = settings.dur;
  const isShort = dur <= 180;
  const shortTag = isShort ? '#Shorts' : '';
  const themeLabel = cfg.theme || modeMeta.pt;
  const traitInfo = A.ch.trait ? TRAIT_KEYWORDS[A.ch.trait] : undefined;

  // Títulos procedurais seguros para YouTube Kids (sem pedir voto/like/inscrição)
  let rawTitles: string[] = [];
  if (mode === 'batalha') {
    rawTitles = [
      `Batalha de Looks: ${A.ch.name} vs ${B.ch.name} ✨ ${A.scene.name} ${shortTag}`.trim(),
      `${A.ch.name} e ${B.ch.name} no Salão Mágico 👯 Dois Looks Incríveis! ${shortTag}`.trim(),
      `Desfile de Moda: Look ${A.outfit.replace('Vestido de ', '')} vs ${B.outfit.replace('Vestido de ', '')} 💖`,
      `Maquiagem e Penteado: ${A.ch.name} (${A.hairStyle}) e ${B.ch.name} (${B.hairStyle})`,
      bilingue
        ? `Doll Look Battle: ${A.ch.name} vs ${B.ch.name} ✨ Transformação Infantil`
        : `Transformação Dupla com ${A.ch.name} e ${B.ch.name} no Salão Mágico`,
    ];
  } else if (mode === 'desafioCor') {
    rawTitles = [
      `Desafio da Cor: ${themeLabel}! Boneca ${A.ch.name} no Salão Mágico 🎨 ${shortTag}`.trim(),
      `${themeLabel} ✨ Maquiagem, Cabelo ${A.hairColor} e ${A.outfit} ${shortTag}`.trim(),
      `Transformação ${themeLabel} da ${A.ch.name} 💖 ${A.scene.name}`,
      `Tudo Combinando! ${A.ch.name} com Look ${themeLabel} no Salão`,
      bilingue
        ? `Color Challenge: ${themeLabel} ✨ ${A.ch.name} Doll Makeover for Kids`
        : `Brincando de Salão: ${A.ch.name} no Desafio ${themeLabel}!`,
    ];
  } else if (mode === 'antesDepois') {
    rawTitles = [
      `Antes e Depois: Boneca ${A.ch.name} (${A.outfit}) 🪞✨ ${shortTag}`.trim(),
      `Olha Essa Transformação! ${A.ch.name} com ${A.hairStyle} ${A.hairColor} ${shortTag}`.trim(),
      `Antes e Depois Mágico da ${A.ch.name} no ${A.scene.name} 💖`,
      `Do Skincare ao Look Final: ${A.ch.name} • ${themeLabel}`,
      bilingue
        ? `Before & After Doll Makeover: ${A.ch.name} ✨ Salão Mágico Kids`
        : `Comparando o Antes e Depois da Boneca ${A.ch.name} no Salão Mágico`,
    ];
  } else if (mode === 'desfile') {
    rawTitles = [
      `Desfile Final da ${A.ch.name} na Passarela! 👠✨ ${themeLabel} ${shortTag}`.trim(),
      `${A.ch.name} Brilha no Desfile com ${A.outfit} 💖 ${shortTag}`.trim(),
      `Passarela Mágica com Confete: Look ${A.hairStyle} da ${A.ch.name}`,
      `Show de Moda Infantil: ${A.ch.name} • ${A.scene.name} ✨`,
      bilingue
        ? `Doll Fashion Runway: ${A.ch.name} ✨ Desfile Infantil com Confete`
        : `Desfile de Boneca: ${A.ch.name} com Penteado ${A.hairStyle}`,
    ];
  } else if (mode === 'surpresa') {
    rawTitles = [
      `Look Surpresa da ${A.ch.name}! 🎲 ${A.hairStyle} e ${A.outfit} ${shortTag}`.trim(),
      `Sorteio Mágico de Maquiagem: ${A.ch.name} no ${A.scene.name} ✨ ${shortTag}`.trim(),
      `Que Look Saiu? Transformação Surpresa da Boneca ${A.ch.name} 💖`,
      `Salão Mágico: Sombra ${A.shadowColor.name} + Batom ${A.lipColor.name}`,
      bilingue
        ? `Surprise Doll Makeover: ${A.ch.name} 🎲 Look Surpresa Kids`
        : `Brincadeira de Salão: Look Surpresa com ${A.ch.name}`,
    ];
  } else {
    rawTitles = [
      `Transformação da Boneca ${A.ch.name} ✨ ${themeLabel} ${shortTag}`.trim(),
      `Maquiagem ${A.shadowColor.name} e ${A.hairStyle} na ${A.ch.name} 💖 ${shortTag}`.trim(),
      `Salão Mágico: ${A.ch.name} em ${A.scene.name} • Antes e Depois ${shortTag}`.trim(),
      `Do Skincare ao ${A.outfit}! Look Completo da ${A.ch.name} ✨`,
      bilingue
        ? `Full Doll Makeover: ${A.ch.name} (${themeLabel}) ✨ Salão Mágico Kids`
        : `Transformação Completa com Cortina: Boneca ${A.ch.name}`,
    ];
  }

  const titles = rawTitles.map((t) => trimToMax(t, 100));
  const recommendedTitle = titles[0];

  // Capítulos automáticos alinhados ao tempo real do vídeo
  const chapters = buildChapters(mode, steps, dur, chapterMode, bilingue);
  const chaptersText = chapters.map((ch) => `${ch.time} ${ch.label}`).join('\n');

  // Hashtags contextuais seguras (máx 7 para boas práticas do YouTube)
  const rawHashtags = [
    isShort ? '#Shorts' : '#VideoInfantil',
    '#YouTubeKids',
    '#SalaoMagico',
    toHashtag(A.ch.name),
    mode === 'batalha' ? toHashtag(B.ch.name) : '',
    toHashtag(A.scene.name),
    toHashtag(modeMeta.pt),
    '#TransformacaoDeBoneca',
    '#MaquiagemInfantil',
    '#BrincadeiraDeMenina',
  ].filter(Boolean);
  const hashtags = Array.from(new Set(rawHashtags)).slice(0, 7);
  const hashtagsText = hashtags.join(' ');

  // Montar descrição procedural completa (100% compatível com YouTube Kids)
  const introLine =
    mode === 'batalha'
      ? `✨ Hoje no Salão Mágico temos uma ${modeMeta.pt} entre ${A.ch.name} e ${B.ch.name} no cenário ${A.scene.name}! Dois estilos criativos e cheios de brilho para se divertir.`
      : `✨ Hoje no Salão Mágico a boneca ${A.ch.name} (${A.ch.desc}) passa por uma ${modeMeta.pt.toLowerCase()} no cenário ${A.scene.name}!`;

  const lookLines = [
    `👧 Boneca: ${A.ch.name} (pele ${A.skin.toLowerCase()})`,
    `🫧 Skincare: ${A.skincareNames.join(', ') || 'Espuma de Limpeza'}`,
    `🧴 Base: ${A.baseNames.join(', ') || 'Primer'}`,
    `👁️ Olhos: Sombra ${A.shadowColor.name} (${A.shadowFinish}), ${A.linerType} ${A.linerStyle}, Sobrancelha ${A.brow}, ${A.lashes} e ${A.eyeFinal}`,
    `🌸 Blush & Adesivo: ${A.blush.name}${A.sticker !== 'Sem adesivo' ? ` + adesivo de ${A.sticker}` : ''}${cfg.faceHighlight ? ' + Iluminador facial' : ''}`,
    `💋 Lábios: Batom ${A.lipColor.name} (${A.lipFinish}) + ${A.lipFinal}`,
    `💇‍♀️ Cabelo: ${A.hairStyle} cor ${A.hairColor} (feito com ${A.hairTool})`,
    `👑 Acessórios: ${A.accNames.join(', ') || 'Brilhos mágicos'}`,
    `👗 Roupa final: ${A.outfit}`,
    `${A.scene.icon} Cenário: ${A.scene.name}`,
  ];

  const lookBLine =
    mode === 'batalha'
      ? `\n👯 Segundo look — ${B.ch.name}:\n• Olhos: ${B.shadowColor.name} (${B.shadowFinish}) | Batom: ${B.lipColor.name}\n• Cabelo: ${B.hairStyle} (${B.hairColor}) | Roupa: ${B.outfit}`
      : '';

  const enBlock = bilingue
    ? `\n\n🌈 English Summary (YouTube Kids):\nWatch ${A.ch.name} get a playful ${modeMeta.en.toLowerCase()} in the ${A.scene.name} scene! Includes skincare, ${A.shadowColor.name} eyeshadow, ${A.hairStyle} hair, accessories, and a sparkling ${A.outfit} reveal.`
    : '';

  const kidSafeFooter = `\n\n🛡️ Vídeo feito para crianças (conteúdo seguro para toda a família • Made for Kids).\n${hashtagsText}`;

  const description = `${introLine}\n\n🎨 Passo a passo da cena:\n${lookLines.join('\n')}${lookBLine}\n\n⏱️ Capítulos do vídeo:\n${chaptersText}${enBlock}${kidSafeFooter}`;

  // Tags procedurais dedupadas e limitadas a <= 485 chars (limite Studio: 500)
  const rawTags = [
    'salão mágico',
    'transformação de boneca',
    'maquiagem de boneca',
    'youtube kids',
    'vídeo infantil',
    'brincadeira infantil',
    `boneca ${A.ch.name}`,
    mode === 'batalha' ? `boneca ${B.ch.name}` : '',
    traitInfo?.pt || '',
    modeMeta.pt,
    themeLabel,
    A.scene.name,
    `sombra ${A.shadowColor.name}`,
    `batom ${A.lipColor.name}`,
    A.blush.name,
    A.sticker !== 'Sem adesivo' ? `adesivo de ${A.sticker}` : '',
    A.hairStyle,
    `cabelo ${A.hairColor}`,
    A.outfit,
    ...A.accNames.slice(0, 3),
    'skincare boneca',
    'antes e depois boneca',
    'vestir boneca',
    'penteados fofos',
    isShort ? 'shorts infantil' : 'vídeo de boneca',
    bilingue ? 'doll makeover' : '',
    bilingue ? 'makeup game for kids' : '',
    bilingue && traitInfo ? `${traitInfo.en} doll` : '',
    bilingue ? modeMeta.en : '',
    bilingue ? 'princess dress up' : '',
  ];

  const tags = buildTagsWithinLimit(rawTags, 485);
  const tagsText = tags.join(', ');

  // Ideias de texto curto para capa / thumbnail
  const thumbnailIdeas =
    mode === 'batalha'
      ? [`${A.ch.name} × ${B.ch.name}`, 'BATALHA DE LOOKS', 'DUAS BONECAS!']
      : mode === 'desafioCor'
        ? [themeLabel.toUpperCase(), 'TUDO COMBINANDO!', `${A.ch.name.toUpperCase()} ✨`]
        : mode === 'antesDepois'
          ? ['ANTES / DEPOIS', 'OLHA A MUDANÇA!', `${A.ch.name.toUpperCase()} GLOW`]
          : mode === 'desfile'
            ? ['DESFILE VIP', 'PASSARELA!', 'LOOK DE FESTA']
            : mode === 'surpresa'
              ? ['LOOK SURPRESA', 'QUE LOOK SAIU?', 'SORTEIO MÁGICO']
              : ['ANTES → DEPOIS', 'TRANSFORMAÇÃO!', `${A.ch.name.toUpperCase()} ✨`];

  const fileSlug = slugify(
    `salao-magico-${mode}-${A.ch.name}-${mode === 'batalha' ? B.ch.name : A.scene.name}-${dur}s${isShort ? '-shorts' : ''}`
  );
  const fileName = `${fileSlug}.mp4`;

  const videoFormatLabel = isShort
    ? `YouTube Shorts (9:16 · ${dur}s)`
    : `Vídeo Vertical (9:16 · ${fmtTime(dur)})`;

  // Checklist automático COPPA / YouTube Kids
  const checklist: SeoCheckItem[] = [
    {
      id: 'title-len',
      ok: recommendedTitle.length <= 100,
      label: 'Título no tamanho ideal',
      detail: `${recommendedTitle.length} / 100 caracteres`,
    },
    {
      id: 'tags-len',
      ok: tagsText.length <= 500,
      label: 'Tags dentro do limite do YouTube Studio',
      detail: `${tagsText.length} / 500 caracteres (${tags.length} tags)`,
    },
    {
      id: 'chapters-zero',
      ok: chapters.length > 0 && chapters[0].seconds === 0,
      label: 'Capítulos sincronizados com a cena',
      detail: `${chapters.length} marcações começando em 00:00`,
    },
    {
      id: 'no-cta-kids',
      ok: !/(vote|vote aqui|inscreva|like|comente|clique no link)/i.test(
        `${recommendedTitle} ${description}`
      ),
      label: 'Seguro para YouTube Kids (sem pedido de voto/link)',
      detail: 'Em conformidade com boas práticas infantis',
    },
    {
      id: 'made-for-kids',
      ok: true,
      label: 'Configuração de público recomendada',
      detail: 'Marcar "Sim, é conteúdo para crianças" no YouTube Studio',
    },
    {
      id: 'audio-check',
      ok: !importedAudioName,
      label: importedAudioName ? 'Atenção à música importada' : 'Áudio original do salão',
      detail: importedAudioName
        ? `Confirme direitos de uso de "${importedAudioName}"`
        : 'Trilha instrumental gerada sem copyright externo',
    },
  ];

  const fullPackText = [
    '=== PACOTE SEO YOUTUBE KIDS — SALÃO MÁGICO ===',
    `Modo: ${modeMeta.emoji} ${modeMeta.pt}`,
    `Formato: ${videoFormatLabel}`,
    `Categoria sugerida: Entretenimento / Animação Infantil`,
    `Público (COPPA): Sim, é conteúdo para crianças`,
    `Nome de arquivo sugerido: ${fileName}`,
    '',
    '--- TÍTULO RECOMENDADO ---',
    recommendedTitle,
    '',
    '--- OUTRAS OPÇÕES DE TÍTULO ---',
    ...titles.slice(1).map((t, i) => `${i + 2}. ${t}`),
    '',
    '--- DESCRIÇÃO + CAPÍTULOS ---',
    description,
    '',
    '--- TAGS (COLAR NO YOUTUBE STUDIO) ---',
    tagsText,
    '',
    '--- HASHTAGS ---',
    hashtagsText,
    '',
    '--- IDEIAS DE TEXTO PARA CAPA ---',
    thumbnailIdeas.join('  |  '),
  ].join('\n');

  return {
    titles,
    recommendedTitle,
    description,
    chaptersText,
    chapters,
    tags,
    tagsText,
    hashtags,
    hashtagsText,
    thumbnailIdeas,
    fileName,
    category: 'Entretenimento (Conteúdo Infantil)',
    videoFormatLabel,
    checklist,
    fullPackText,
    modeName: `${modeMeta.emoji} ${modeMeta.pt}`,
  };
}

export async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
