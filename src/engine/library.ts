import { mulberry32, ell, rr, starPath, heartPath, rgba, h2, TAU } from './utils';

export interface DollChar {
  id: string;
  name: string;
  desc: string;
  skin: { base: string; shade: string; light: string };
  eye: { light: string; mid: string; dark: string };
  hair: string;
  freckles?: boolean;
  beautyMark?: boolean;
  blushNatural?: string;
}

export interface MakeoverConfig {
  char: string;
  skin: string;
  skincare: string[];
  base: string[];
  shadow: { color: string; finish: string; tool: string };
  liner: { type: string; style: string };
  lashes: string;
  eyeFinal: string;
  blush: string;
  cheekExtra: string;
  faceHighlight: boolean;
  lip: { color: string; finish: string };
  lipFinal: string;
  hair: { style: string; color: string; tool: string };
  accessories: string[];
  outfit: string;
  scene: string;
  theme?: string;
  seed?: number;
}

export interface StudioSettings {
  speed: number;
  intensity: number;
  magic: number;
  zoom: number;
  hud: boolean;
  loop: boolean;
  sound: boolean;
  fps: number;
  dur: number;
}

export const ProductLibrary = {
  chars: {
    mia: {
      id: 'mia',
      name: 'Mia',
      desc: 'Castanhos • olhos castanhos',
      skin: { base: '#f6c39a', shade: '#dfa075', light: '#ffe3c4' },
      eye: { light: '#c08a4a', mid: '#8a5426', dark: '#45280f' },
      hair: 'castanho',
      freckles: true,
    },
    luna: {
      id: 'luna',
      name: 'Luna',
      desc: 'Loira • olhos azuis',
      skin: { base: '#ffd9c2', shade: '#efb295', light: '#fff0e2' },
      eye: { light: '#8fd0f5', mid: '#3f8fd6', dark: '#1b4a86' },
      hair: 'loiro',
      freckles: false,
    },
    kira: {
      id: 'kira',
      name: 'Kira',
      desc: 'Cabelos pretos • olhos escuros',
      skin: { base: '#c9905f', shade: '#a9713f', light: '#e9b98c' },
      eye: { light: '#7a5340', mid: '#4a2f22', dark: '#20120c' },
      hair: 'preto',
      freckles: false,
    },
    sofia: {
      id: 'sofia',
      name: 'Sofia',
      desc: 'Ruiva • olhos verdes',
      skin: { base: '#ffe0cc', shade: '#ebb399', light: '#fff4ea' },
      eye: { light: '#86e3b3', mid: '#2f9e6b', dark: '#145337' },
      hair: 'ruivo',
      freckles: true,
    },
    amara: {
      id: 'amara',
      name: 'Amara',
      desc: 'Pele negra • olhos âmbar',
      skin: { base: '#8d5534', shade: '#66381e', light: '#b67a54' },
      eye: { light: '#e3a857', mid: '#a3641f', dark: '#4d2807' },
      hair: 'preto',
      freckles: false,
    },
    yuki: {
      id: 'yuki',
      name: 'Yuki',
      desc: 'Porcelana • olhos violeta',
      skin: { base: '#fde4df', shade: '#e9beba', light: '#fff7f5' },
      eye: { light: '#d0a8ff', mid: '#7d49cc', dark: '#3c1874' },
      hair: 'preto',
      freckles: false,
      beautyMark: true,
    },
    mel: {
      id: 'mel',
      name: 'Mel',
      desc: 'Pele dourada • olhos mel',
      skin: { base: '#dc9d67', shade: '#b87643', light: '#f4c190' },
      eye: { light: '#e6b85c', mid: '#b07824', dark: '#59360a' },
      hair: 'castanho',
      beautyMark: true,
    },
    flora: {
      id: 'flora',
      name: 'Flora',
      desc: 'Fada pastel • olhos turquesa',
      skin: { base: '#ffd4d8', shade: '#eaa7b0', light: '#ffeff1' },
      eye: { light: '#8af0e6', mid: '#2eb5a8', dark: '#115d57' },
      hair: 'rosa',
      freckles: false,
    },
  } as Record<string, DollChar>,

  skinTones: {
    natural: 'Natural',
    rosado: 'Rosado',
    dourado: 'Dourado',
    iluminado: 'Perolado',
  } as Record<string, string>,

  skincare: [
    { id: 'espuma', name: 'Espuma de Limpeza', tool: 'bottleFoam', sfx: 'foam' },
    { id: 'sabonete', name: 'Sabonete Facial', tool: 'soapBar', sfx: 'foam' },
    { id: 'micelar', name: 'Água Micelar', tool: 'cottonPad', sfx: 'swish' },
    { id: 'mascaraFacial', name: 'Máscara Facial', tool: 'maskBrush', sfx: 'swish' },
    { id: 'hidratante', name: 'Creme Hidratante', tool: 'creamJar', sfx: 'swish' },
    { id: 'serum', name: 'Sérum Facial', tool: 'dropper', sfx: 'pop' },
    { id: 'pepino', name: 'Máscara de Pepino', tool: 'cucumberSlice', sfx: 'pop' },
    { id: 'mist', name: 'Água Refrescante', tool: 'mistBottle', sfx: 'mist' },
  ],

  base: [
    { id: 'primer', name: 'Primer', tool: 'primerTube', sfx: 'pop' },
    { id: 'baseLiquida', name: 'Base Líquida', tool: 'foundationBottle', sfx: 'swish' },
    { id: 'corretivo', name: 'Corretivo', tool: 'concealerWand', sfx: 'swish' },
    { id: 'poCompacto', name: 'Pó Compacto', tool: 'compactPuff', sfx: 'puff' },
    { id: 'poTranslucido', name: 'Pó Translúcido', tool: 'powderBrush', sfx: 'puff' },
    { id: 'iluminadorBase', name: 'Iluminador', tool: 'highlightBrush', sfx: 'bell' },
  ],

  shadowColors: {
    rosa: { name: 'Rosa', c: '#ff6fae' },
    roxo: { name: 'Roxo', c: '#9b5de5' },
    azul: { name: 'Azul', c: '#4ea8ff' },
    turquesa: { name: 'Turquesa', c: '#38d9c0' },
    lilas: { name: 'Lilás', c: '#c79bff' },
    dourado: { name: 'Dourado', c: '#f5b83d' },
    prata: { name: 'Prata', c: '#cfd8e6' },
    verde: { name: 'Verde', c: '#58d6a3' },
    pessego: { name: 'Pêssego', c: '#ffb27a' },
    cereja: { name: 'Cereja', c: '#e6396b' },
    marrom: { name: 'Marrom', c: '#a9744f' },
    arcoiris: { name: 'Arco-íris', c: '#ff6fae', rainbow: true },
  } as Record<string, { name: string; c: string; rainbow?: boolean }>,

  shadowFinishes: {
    matte: 'Matte',
    cintilante: 'Cintilante',
    glitter: 'Glitter',
    metalico: 'Metálico',
    degrade: 'Degradê',
  } as Record<string, string>,

  shadowTools: {
    pincelEsfumar: 'Pincel de Esfumar',
    pincelPrecisao: 'Pincel de Precisão',
    aplicadorGlitter: 'Aplicador de Glitter',
  } as Record<string, string>,

  linerTypes: {
    delineador: 'Delineador',
    lapis: 'Lápis de Olho',
  } as Record<string, string>,

  linerStyles: {
    gatinho: 'Gatinho',
    natural: 'Natural',
    duplo: 'Duplo',
    colorido: 'Colorido',
    grafico: 'Gráfico',
    asaAnjo: 'Asa de Anjo',
    strass: 'Com Strass',
  } as Record<string, string>,

  lashTypes: {
    rimos: 'Máscara de Cílios',
    posticos: 'Cílios Postiços',
  } as Record<string, string>,

  eyeFinals: {
    glitterOlhos: 'Glitter nos Olhos',
    cantoInterno: 'Iluminador de Canto',
  } as Record<string, string>,

  blushColors: {
    rosa: { name: 'Blush Rosa', c: '#ff8fb3' },
    pessego: { name: 'Blush Pêssego', c: '#ffb28a' },
    coral: { name: 'Blush Coral', c: '#ff7f6e' },
    framboesa: { name: 'Blush Framboesa', c: '#eb5489' },
    terracota: { name: 'Blush Terracota', c: '#d88267' },
    lilas: { name: 'Blush Lilás', c: '#d3a6ff' },
  } as Record<string, { name: string; c: string }>,

  cheekExtras: {
    contorno: 'Contorno',
    bronzer: 'Bronzer',
  } as Record<string, string>,

  lipColors: {
    vermelho: { name: 'Batom Vermelho', c: '#e8283f' },
    rosa: { name: 'Batom Rosa', c: '#ff5f9e' },
    magenta: { name: 'Batom Magenta', c: '#d6247d' },
    coral: { name: 'Batom Coral', c: '#ff6f61' },
    pessego: { name: 'Batom Pêssego', c: '#f28d72' },
    nude: { name: 'Batom Nude', c: '#c98a76' },
    vinho: { name: 'Batom Vinho', c: '#871f42' },
    roxo: { name: 'Batom Roxo', c: '#9b3fbf' },
  } as Record<string, { name: string; c: string }>,

  lipFinishes: {
    matte: 'Matte',
    cremoso: 'Cremoso',
    brilhante: 'Brilhante',
    glitter: 'Glitter',
    translucido: 'Translúcido',
  } as Record<string, string>,

  lipFinals: {
    gloss: 'Gloss Transparente',
    glossGlitter: 'Gloss com Glitter',
    lipTint: 'Lip Tint',
    lapisLabial: 'Lápis Labial',
  } as Record<string, string>,

  hairStyles: [
    { id: 'natural', name: 'Natural' },
    { id: 'longoLiso', name: 'Longo Liso' },
    { id: 'longoOndulado', name: 'Longo Ondulado' },
    { id: 'ondasSereia', name: 'Ondas Sereia' },
    { id: 'cachos', name: 'Cachos Volumosos' },
    { id: 'afroPuff', name: 'Afro Puff Volumoso' },
    { id: 'ondasSuaves', name: 'Ondas Suaves' },
    { id: 'bobChic', name: 'Chanel Chic' },
    { id: 'franja', name: 'Cabelo com Franja' },
    { id: 'franjaCortina', name: 'Franja Cortina' },
    { id: 'rabo', name: 'Rabo de Cavalo' },
    { id: 'coque', name: 'Coque Alto' },
    { id: 'coqueLaco', name: 'Coque Laço' },
    { id: 'doisCoques', name: 'Dois Coques' },
    { id: 'trancasLaterais', name: 'Tranças Laterais' },
    { id: 'trancaUnica', name: 'Trança Única' },
    { id: 'trancaCoroa', name: 'Trança Coroa' },
    { id: 'mariaChiquinhas', name: 'Maria-chiquinhas' },
    { id: 'coqueTrancas', name: 'Coque com Tranças' },
    { id: 'meioPreso', name: 'Meio Preso' },
    { id: 'ondasFesta', name: 'Ondas de Festa' },
  ],

  hairColors: {
    castanho: { name: 'Castanho', base: '#7a4a2f', dark: '#55321d', light: '#a86b42' },
    loiro: { name: 'Loiro', base: '#f0c96a', dark: '#c4943c', light: '#ffe49a' },
    platinado: { name: 'Platinado', base: '#f3ede8', dark: '#c9bfba', light: '#ffffff' },
    preto: { name: 'Preto', base: '#372c40', dark: '#1e1626', light: '#5e4f6e' },
    ruivo: { name: 'Ruivo', base: '#c9502e', dark: '#96371c', light: '#ef7f4e' },
    cereja: { name: 'Cereja', base: '#bd264c', dark: '#7d1431', light: '#eb597b' },
    rosa: { name: 'Rosa', base: '#ff8fc0', dark: '#e05a97', light: '#ffc4de' },
    roxo: { name: 'Roxo', base: '#9b6fe0', dark: '#6f45b0', light: '#c5a5f5' },
    azul: { name: 'Azul', base: '#5f8fe8', dark: '#3a63b5', light: '#9dbcf7' },
    menta: { name: 'Verde Menta', base: '#6fe0c3', dark: '#37a68d', light: '#b3f7e5' },
    algodaoDoce: {
      name: 'Algodão Doce',
      base: '#ff9fd2',
      dark: '#75b8ff',
      light: '#ffe0f2',
      cottonCandy: true,
    },
    degrade: {
      name: 'Degradê',
      base: '#ff8fc0',
      dark: '#8f5fe8',
      light: '#ffd2e8',
      rainbow: true,
    },
  } as Record<
    string,
    { name: string; base: string; dark: string; light: string; rainbow?: boolean; cottonCandy?: boolean }
  >,

  hairTools: {
    pente: 'Pente',
    escova: 'Escova',
    secador: 'Secador',
    chapinha: 'Chapinha',
    babyliss: 'Babyliss',
    spray: 'Spray Fixador',
  } as Record<string, string>,

  scenes: [
    { id: 'rosa', name: 'Salão Rosa Pastel', icon: '🌸' },
    { id: 'princesa', name: 'Salão de Princesa', icon: '👑' },
    { id: 'estudio', name: 'Estúdio Moderno', icon: '💡' },
    { id: 'magico', name: 'Salão Mágico', icon: '✨' },
    { id: 'jardim', name: 'Jardim Encantado', icon: '🌷' },
    { id: 'passarela', name: 'Passarela VIP', icon: '📸' },
  ],

  outfits: [
    { id: 'robe', name: 'Roupão do Salão' },
    { id: 'festa', name: 'Vestido de Festa' },
    { id: 'fashion', name: 'Blusa Fashion' },
    { id: 'jaqueta', name: 'Jaqueta Estilosa' },
    { id: 'princesa', name: 'Vestido de Princesa' },
    { id: 'sereia', name: 'Vestido Sereia' },
    { id: 'ballet', name: 'Look Bailarina' },
    { id: 'gala', name: 'Gala Estrelado' },
    { id: 'kawaii', name: 'Estilo Kawaii' },
    { id: 'fada', name: 'Vestido de Fada' },
    { id: 'casual', name: 'Roupa Casual' },
    { id: 'colorida', name: 'Roupa Colorida' },
  ],

  themes: [
    {
      name: 'Princesa Rosa',
      em: '👑',
      g: ['#ff8fc7', '#e83e8c'],
      cfg: {
        char: 'luna',
        scene: 'princesa',
        shadow: { color: 'rosa', finish: 'cintilante', tool: 'pincelEsfumar' },
        blush: 'rosa',
        lip: { color: 'rosa', finish: 'cremoso' },
        lipFinal: 'gloss',
        hair: { style: 'ondasFesta', color: 'loiro', tool: 'escova' },
        accessories: ['coroa', 'brincos', 'perolas', 'colar'],
        outfit: 'princesa',
        liner: { type: 'delineador', style: 'gatinho' },
      },
    },
    {
      name: 'Sereia Encantada',
      em: '🧜‍♀️',
      g: ['#4fd8b8', '#8f5fe8'],
      cfg: {
        char: 'flora',
        scene: 'magico',
        shadow: { color: 'turquesa', finish: 'glitter', tool: 'aplicadorGlitter' },
        blush: 'pessego',
        lip: { color: 'coral', finish: 'brilhante' },
        lipFinal: 'glossGlitter',
        hair: { style: 'ondasSereia', color: 'menta', tool: 'babyliss' },
        accessories: ['perolas', 'pedrinhas', 'brincos', 'colar'],
        outfit: 'sereia',
        liner: { type: 'delineador', style: 'strass' },
      },
    },
    {
      name: 'Rainha Afro Glam',
      em: '✨',
      g: ['#ffc94d', '#b85d19'],
      cfg: {
        char: 'amara',
        scene: 'passarela',
        shadow: { color: 'dourado', finish: 'metalico', tool: 'pincelEsfumar' },
        blush: 'terracota',
        lip: { color: 'vinho', finish: 'matte' },
        lipFinal: 'lapisLabial',
        hair: { style: 'afroPuff', color: 'preto', tool: 'pente' },
        accessories: ['coroa', 'brincos', 'colar', 'pulseira'],
        outfit: 'gala',
        liner: { type: 'delineador', style: 'asaAnjo' },
      },
    },
    {
      name: 'Bailarina Sonhadora',
      em: '🩰',
      g: ['#ffb1d4', '#f7d6e0'],
      cfg: {
        char: 'sofia',
        scene: 'jardim',
        shadow: { color: 'pessego', finish: 'cintilante', tool: 'pincelEsfumar' },
        blush: 'rosa',
        lip: { color: 'rosa', finish: 'cremoso' },
        lipFinal: 'gloss',
        hair: { style: 'coqueLaco', color: 'ruivo', tool: 'escova' },
        accessories: ['tiara', 'flores', 'brincos', 'gargantilha'],
        outfit: 'ballet',
        liner: { type: 'lapis', style: 'natural' },
      },
    },
    {
      name: 'Estrela Kawaii',
      em: '🎀',
      g: ['#ff8fc0', '#75b8ff'],
      cfg: {
        char: 'yuki',
        scene: 'estudio',
        shadow: { color: 'lilas', finish: 'glitter', tool: 'aplicadorGlitter' },
        blush: 'framboesa',
        lip: { color: 'magenta', finish: 'brilhante' },
        lipFinal: 'lipTint',
        hair: { style: 'bobChic', color: 'algodaoDoce', tool: 'chapinha' },
        accessories: ['fonesGatinho', 'pedrinhas', 'presilha', 'pulseira'],
        outfit: 'kawaii',
        liner: { type: 'delineador', style: 'strass' },
      },
    },
    {
      name: 'Fada do Jardim',
      em: '🧚‍♀️',
      g: ['#58d6a3', '#ff8fc7'],
      cfg: {
        char: 'mel',
        scene: 'jardim',
        shadow: { color: 'verde', finish: 'cintilante', tool: 'pincelEsfumar' },
        blush: 'pessego',
        lip: { color: 'pessego', finish: 'cremoso' },
        lipFinal: 'glossGlitter',
        hair: { style: 'trancaCoroa', color: 'castanho', tool: 'pente' },
        accessories: ['asaFada', 'flores', 'borboletas', 'colar'],
        outfit: 'fada',
        liner: { type: 'delineador', style: 'asaAnjo' },
      },
    },
    {
      name: 'Festa Arco-íris',
      em: '🌈',
      g: ['#ff9d2e', '#ff5fa2', '#8f5fe8'],
      cfg: {
        char: 'mia',
        scene: 'estudio',
        shadow: { color: 'arcoiris', finish: 'glitter', tool: 'aplicadorGlitter' },
        blush: 'coral',
        lip: { color: 'coral', finish: 'brilhante' },
        lipFinal: 'glossGlitter',
        hair: { style: 'mariaChiquinhas', color: 'degrade', tool: 'escova' },
        accessories: ['laco', 'presilha', 'enfeites', 'pulseira'],
        outfit: 'colorida',
        liner: { type: 'delineador', style: 'colorido' },
      },
    },
    {
      name: 'Maquiagem de Borboleta',
      em: '🦋',
      g: ['#8f5fe8', '#5fc4ff'],
      cfg: {
        char: 'kira',
        scene: 'magico',
        shadow: { color: 'roxo', finish: 'metalico', tool: 'pincelPrecisao' },
        blush: 'lilas',
        lip: { color: 'roxo', finish: 'cremoso' },
        lipFinal: 'gloss',
        hair: { style: 'doisCoques', color: 'roxo', tool: 'babyliss' },
        accessories: ['borboletas', 'brincos', 'enfeites', 'gargantilha'],
        outfit: 'fashion',
        liner: { type: 'delineador', style: 'grafico' },
      },
    },
    {
      name: 'Estilo Glamour',
      em: '💎',
      g: ['#ffc94d', '#b8860b'],
      cfg: {
        char: 'mia',
        scene: 'passarela',
        shadow: { color: 'dourado', finish: 'metalico', tool: 'pincelEsfumar' },
        blush: 'pessego',
        lip: { color: 'vermelho', finish: 'matte' },
        lipFinal: 'lapisLabial',
        hair: { style: 'franjaCortina', color: 'castanho', tool: 'babyliss' },
        accessories: ['enfeites', 'brincos', 'colar', 'pulseira'],
        outfit: 'festa',
        liner: { type: 'delineador', style: 'gatinho' },
      },
    },
    {
      name: 'Festa de Unicórnio',
      em: '🦄',
      g: ['#ff8fc7', '#b98fff', '#5fc4ff'],
      cfg: {
        char: 'luna',
        scene: 'magico',
        shadow: { color: 'lilas', finish: 'glitter', tool: 'aplicadorGlitter' },
        blush: 'rosa',
        lip: { color: 'rosa', finish: 'glitter' },
        lipFinal: 'glossGlitter',
        hair: { style: 'rabo', color: 'degrade', tool: 'escova' },
        accessories: ['tiara', 'presilha', 'enfeites', 'brincos'],
        outfit: 'colorida',
        liner: { type: 'delineador', style: 'duplo' },
      },
    },
    {
      name: 'Beleza de Inverno',
      em: '❄️',
      g: ['#9fd8ff', '#5f8fe8'],
      cfg: {
        char: 'luna',
        scene: 'estudio',
        shadow: { color: 'prata', finish: 'cintilante', tool: 'pincelEsfumar' },
        blush: 'rosa',
        lip: { color: 'nude', finish: 'translucido' },
        lipFinal: 'gloss',
        hair: { style: 'longoLiso', color: 'platinado', tool: 'chapinha' },
        accessories: ['tiara', 'perolas', 'brincos', 'colar'],
        outfit: 'festa',
        liner: { type: 'lapis', style: 'natural' },
      },
    },
    {
      name: 'Estilo Pop Colorido',
      em: '🎤',
      g: ['#4fd8b8', '#3f8fd6'],
      cfg: {
        char: 'kira',
        scene: 'estudio',
        shadow: { color: 'azul', finish: 'glitter', tool: 'pincelPrecisao' },
        blush: 'coral',
        lip: { color: 'coral', finish: 'brilhante' },
        lipFinal: 'glossGlitter',
        hair: { style: 'doisCoques', color: 'azul', tool: 'escova' },
        accessories: ['presilha', 'oculos', 'enfeites', 'pulseira'],
        outfit: 'jaqueta',
        liner: { type: 'delineador', style: 'grafico' },
      },
    },
    {
      name: 'Festa das Flores',
      em: '🌷',
      g: ['#ff9d9d', '#58d6a3'],
      cfg: {
        char: 'sofia',
        scene: 'rosa',
        shadow: { color: 'pessego', finish: 'matte', tool: 'pincelEsfumar' },
        blush: 'pessego',
        lip: { color: 'coral', finish: 'cremoso' },
        lipFinal: 'lipTint',
        hair: { style: 'trancasLaterais', color: 'castanho', tool: 'pente' },
        accessories: ['flores', 'grampo', 'brincos', 'colar'],
        outfit: 'casual',
        liner: { type: 'lapis', style: 'natural' },
      },
    },
    {
      name: 'Estrela Pop',
      em: '⭐',
      g: ['#ffc94d', '#e83e8c'],
      cfg: {
        char: 'mel',
        scene: 'passarela',
        shadow: { color: 'cereja', finish: 'glitter', tool: 'aplicadorGlitter' },
        blush: 'framboesa',
        lip: { color: 'vermelho', finish: 'brilhante' },
        lipFinal: 'glossGlitter',
        hair: { style: 'rabo', color: 'cereja', tool: 'secador' },
        accessories: ['enfeites', 'oculos', 'brincos', 'pulseira'],
        outfit: 'fashion',
        liner: { type: 'delineador', style: 'duplo' },
      },
    },
  ],
};

export const AccessoryLibrary = {
  items: [
    { id: 'tiara', name: 'Tiara', cat: 'cabelo' },
    { id: 'laco', name: 'Laço', cat: 'cabelo' },
    { id: 'presilha', name: 'Presilhas', cat: 'cabelo' },
    { id: 'flores', name: 'Flores', cat: 'cabelo' },
    { id: 'grampo', name: 'Grampos', cat: 'cabelo' },
    { id: 'coroa', name: 'Coroa', cat: 'cabelo' },
    { id: 'perolas', name: 'Pérolas', cat: 'cabelo' },
    { id: 'borboletas', name: 'Borboletas', cat: 'cabelo' },
    { id: 'enfeites', name: 'Enfeites Brilhantes', cat: 'cabelo' },
    { id: 'fonesGatinho', name: 'Fone Gatinho', cat: 'cabelo' },
    { id: 'pedrinhas', name: 'Pedrinhas no Rosto', cat: 'beleza' },
    { id: 'brincos', name: 'Brincos', cat: 'beleza' },
    { id: 'colar', name: 'Colar', cat: 'beleza' },
    { id: 'gargantilha', name: 'Gargantilha', cat: 'beleza' },
    { id: 'pulseira', name: 'Pulseira', cat: 'beleza' },
    { id: 'oculos', name: 'Óculos', cat: 'beleza' },
    { id: 'asaFada', name: 'Asas de Fada', cat: 'corpo' },
  ],
  anchor(id: string) {
    switch (id) {
      case 'tiara':
      case 'coroa':
        return { x: 540, y: 470 };
      case 'laco':
        return { x: 716, y: 520 };
      case 'presilha':
        return { x: 690, y: 640 };
      case 'flores':
        return { x: 330, y: 580 };
      case 'grampo':
        return { x: 380, y: 648 };
      case 'perolas':
        return { x: 540, y: 640 };
      case 'borboletas':
        return { x: 760, y: 470 };
      case 'enfeites':
        return { x: 540, y: 560 };
      case 'fonesGatinho':
        return { x: 540, y: 510 };
      case 'pedrinhas':
        return { x: 540, y: 855 };
      case 'brincos':
        return { x: 540, y: 880 };
      case 'colar':
        return { x: 540, y: 1160 };
      case 'pulseira':
        return { x: 688, y: 1408 };
      case 'oculos':
        return { x: 540, y: 806 };
      case 'gargantilha':
        return { x: 540, y: 1082 };
      case 'asaFada':
        return { x: 540, y: 1250 };
      default:
        return { x: 540, y: 600 };
    }
  },
  draw(c: CanvasRenderingContext2D, id: string, t: number, alpha: number) {
    c.save();
    c.globalAlpha *= alpha;
    const gem = (x: number, y: number, r: number, col: string) => {
      c.fillStyle = col;
      ell(c, x, y, r, r);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.85)';
      ell(c, x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3);
      c.fill();
    };
    switch (id) {
      case 'tiara':
        c.strokeStyle = '#ffc94d';
        c.lineWidth = 15;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(348, 566);
        c.quadraticCurveTo(540, 408, 732, 566);
        c.stroke();
        gem(540, 452, 24, '#ff5fa2');
        gem(462, 486, 14, '#5fc4ff');
        gem(618, 486, 14, '#5fc4ff');
        gem(398, 530, 10, '#b98fff');
        gem(682, 530, 10, '#b98fff');
        c.fillStyle = '#ff8fc7';
        heartPath(c, 540, 438, 20);
        c.fill();
        break;
      case 'coroa':
        c.fillStyle = '#ffc94d';
        c.beginPath();
        c.moveTo(420, 540);
        c.lineTo(430, 440);
        c.lineTo(478, 505);
        c.lineTo(540, 408);
        c.lineTo(602, 505);
        c.lineTo(650, 440);
        c.lineTo(660, 540);
        c.closePath();
        c.fill();
        c.strokeStyle = '#e8a020';
        c.lineWidth = 5;
        c.stroke();
        gem(540, 420, 12, '#ff5fa2');
        gem(432, 446, 9, '#5fc4ff');
        gem(648, 446, 9, '#5fc4ff');
        gem(540, 510, 15, '#e83e8c');
        rr(c, 414, 532, 252, 22, 10);
        c.fillStyle = '#ffc94d';
        c.fill();
        break;
      case 'laco': {
        const bx = 716;
        const by = 520;
        c.fillStyle = '#ff5fa2';
        c.beginPath();
        c.moveTo(bx, by);
        c.bezierCurveTo(bx - 86, by - 56, bx - 96, by + 40, bx - 8, by + 14);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(bx, by);
        c.bezierCurveTo(bx + 86, by - 56, bx + 96, by + 40, bx + 8, by + 14);
        c.closePath();
        c.fill();
        c.fillStyle = '#e83e8c';
        ell(c, bx, by + 4, 17, 15);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.4)';
        ell(c, bx - 46, by - 16, 16, 9);
        c.fill();
        ell(c, bx + 46, by - 16, 16, 9);
        c.fill();
        break;
      }
      case 'presilha':
        [
          [688, 634, '#5fc4ff'],
          [726, 662, '#ffc94d'],
        ].forEach(([x, y, col]) => {
          c.fillStyle = col as string;
          starPath(c, x as number, y as number, 17);
          c.fill();
          c.fillStyle = 'rgba(255,255,255,.7)';
          starPath(c, (x as number) - 4, (y as number) - 4, 6);
          c.fill();
        });
        c.fillStyle = '#ff5fa2';
        heartPath(c, 662, 676, 13);
        c.fill();
        break;
      case 'flores':
        [
          [330, 580, 30, '#ff8fc7'],
          [376, 614, 22, '#ffc94d'],
          [300, 626, 20, '#b98fff'],
        ].forEach(([x, y, r, col]) => {
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * TAU - Math.PI / 2;
            c.fillStyle = col as string;
            ell(
              c,
              (x as number) + Math.cos(a) * (r as number) * 0.8,
              (y as number) + Math.sin(a) * (r as number) * 0.8,
              (r as number) * 0.55,
              (r as number) * 0.55
            );
            c.fill();
          }
          c.fillStyle = '#fff3c4';
          ell(c, x as number, y as number, (r as number) * 0.4, (r as number) * 0.4);
          c.fill();
        });
        break;
      case 'grampo':
        [
          [368, 640],
          [398, 652],
          [428, 660],
        ].forEach(([x, y], i) => {
          gem(x, y, 8, ['#ff5fa2', '#5fc4ff', '#ffc94d'][i]);
        });
        break;
      case 'perolas':
        for (let i = 0; i < 9; i++) {
          const f = i / 8;
          const x = 330 + (750 - 330) * f;
          const y = 640 + Math.sin(f * Math.PI) * 46;
          c.fillStyle = '#fdf6ee';
          ell(c, x, y, 10, 10);
          c.fill();
          c.fillStyle = 'rgba(255,255,255,.9)';
          ell(c, x - 3, y - 3, 3.5, 3.5);
          c.fill();
          c.strokeStyle = 'rgba(180,160,150,.5)';
          c.lineWidth = 1.5;
          ell(c, x, y, 10, 10);
          c.stroke();
        }
        break;
      case 'borboletas':
        [
          [760, 470, 1],
          [318, 520, -1],
        ].forEach(([x, y, s], bi) => {
          const flap = 0.55 + 0.45 * Math.abs(Math.sin(t * 6 + bi * 2));
          c.save();
          c.translate(x, y);
          c.scale(s, 1);
          (
            [
              ['#b98fff', -1],
              ['#5fc4ff', 1],
            ] as const
          ).forEach(([col, ws]) => {
            c.save();
            c.scale(flap, 1);
            c.fillStyle = col;
            c.beginPath();
            c.moveTo(0, 0);
            c.bezierCurveTo(ws * 44, -38, ws * 52, -2, ws * 8, 6);
            c.closePath();
            c.fill();
            c.beginPath();
            c.moveTo(0, 4);
            c.bezierCurveTo(ws * 40, 10, ws * 34, 38, ws * 4, 16);
            c.closePath();
            c.fill();
            c.restore();
          });
          c.fillStyle = '#4a2340';
          ell(c, 0, 4, 4, 14);
          c.fill();
          c.restore();
        });
        break;
      case 'enfeites':
        for (let i = 0; i < 8; i++) {
          const x = 330 + h2(i, 17) * 420;
          const y = 470 + h2(i, 23) * 180;
          const tw = 0.5 + 0.5 * Math.sin(t * 3.5 + i * 2.1);
          c.fillStyle = rgba(i % 2 ? '#ffc94d' : '#ffffff', 0.5 + 0.5 * tw);
          starPath(c, x, y, 7 + tw * 4, 4, 0.42);
          c.fill();
        }
        break;
      case 'fonesGatinho':
        c.strokeStyle = '#ff8fc7';
        c.lineWidth = 22;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(540, 740, 304, Math.PI * 1.12, Math.PI * 1.88);
        c.stroke();
        // orelhinhas de gato
        [
          [320, 466, -0.38],
          [760, 466, 0.38],
        ].forEach(([ex, ey, rot]) => {
          c.save();
          c.translate(ex, ey);
          c.rotate(rot);
          c.fillStyle = '#ff5fa2';
          c.beginPath();
          c.moveTo(-42, 34);
          c.lineTo(0, -48);
          c.lineTo(42, 34);
          c.closePath();
          c.fill();
          c.fillStyle = '#fff0f7';
          c.beginPath();
          c.moveTo(-22, 24);
          c.lineTo(0, -24);
          c.lineTo(22, 24);
          c.closePath();
          c.fill();
          c.restore();
        });
        // conchas do fone
        [
          [242, 792],
          [838, 792],
        ].forEach(([cx, cy]) => {
          c.fillStyle = '#ffffff';
          ell(c, cx, cy, 34, 52);
          c.fill();
          c.strokeStyle = '#ff5fa2';
          c.lineWidth = 8;
          ell(c, cx, cy, 34, 52);
          c.stroke();
          c.fillStyle = '#5fc4ff';
          heartPath(c, cx, cy - 12, 16);
          c.fill();
        });
        break;
      case 'pedrinhas':
        [
          [348, 862, 6, '#ffffff'],
          [364, 874, 5, '#5fc4ff'],
          [382, 868, 4.5, '#ff8fc7'],
          [732, 862, 6, '#ffffff'],
          [716, 874, 5, '#5fc4ff'],
          [698, 868, 4.5, '#ff8fc7'],
        ].forEach(([px, py, pr, pcol], idx) => {
          const tw = 0.65 + 0.35 * Math.sin(t * 4 + idx);
          c.fillStyle = rgba(pcol as string, tw);
          starPath(c, px as number, py as number, (pr as number) * 1.3, 4, 0.45);
          c.fill();
        });
        c.fillStyle = '#ffc94d';
        starPath(c, 540, 628, 12, 4, 0.42);
        c.fill();
        break;
      case 'brincos':
        [
          [250, 866],
          [830, 866],
        ].forEach(([x, y]) => {
          c.strokeStyle = '#ffc94d';
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, y + 22);
          c.stroke();
          c.fillStyle = '#ff5fa2';
          heartPath(c, x, y + 34, 13);
          c.fill();
          c.fillStyle = 'rgba(255,255,255,.8)';
          ell(c, x - 4, y + 32, 3.5, 3.5);
          c.fill();
        });
        break;
      case 'colar':
        c.strokeStyle = '#ffc94d';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(466, 1134);
        c.quadraticCurveTo(540, 1198, 614, 1134);
        c.stroke();
        c.fillStyle = '#ff5fa2';
        heartPath(c, 540, 1176, 17);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.85)';
        ell(c, 535, 1174, 4, 4);
        c.fill();
        break;
      case 'pulseira': {
        const x = 688;
        const y = 1408;
        for (let i = 0; i < 6; i++) {
          const a = Math.PI * 0.15 + (i / 5) * Math.PI * 0.7;
          c.fillStyle = ['#ff5fa2', '#ffc94d', '#5fc4ff', '#b98fff', '#4fd8b8', '#ff9d2e'][i];
          ell(c, x + Math.cos(a) * 26, y + Math.sin(a) * 10, 6.5, 6.5);
          c.fill();
        }
        break;
      }
      case 'oculos':
        c.strokeStyle = '#ff2e88';
        c.lineWidth = 7;
        [
          [424, -1],
          [656, 1],
        ].forEach(([ex]) => {
          heartPath(c, ex, 776, 74);
          c.stroke();
          c.fillStyle = 'rgba(255,255,255,.12)';
          heartPath(c, ex, 776, 74);
          c.fill();
        });
        c.beginPath();
        c.moveTo(474, 800);
        c.quadraticCurveTo(540, 786, 606, 800);
        c.stroke();
        c.beginPath();
        c.moveTo(352, 796);
        c.lineTo(268, 780);
        c.stroke();
        c.beginPath();
        c.moveTo(728, 796);
        c.lineTo(812, 780);
        c.stroke();
        break;
      case 'gargantilha':
        c.fillStyle = '#8f5fe8';
        rr(c, 496, 1072, 88, 17, 8.5);
        c.fill();
        gem(540, 1089, 10, '#5fc4ff');
        break;
      case 'asaFada': {
        const flutter = 1 + Math.sin(t * 4.5) * 0.05;
        [-1, 1].forEach((s) => {
          c.save();
          c.translate(540, 1230);
          c.scale(s * flutter, 1);
          const wg = c.createLinearGradient(0, -180, 320, 160);
          wg.addColorStop(0, 'rgba(185,143,255,.55)');
          wg.addColorStop(0.5, 'rgba(95,196,255,.45)');
          wg.addColorStop(1, 'rgba(255,143,199,.5)');
          c.fillStyle = wg;
          c.strokeStyle = 'rgba(255,255,255,.78)';
          c.lineWidth = 5;
          // asa superior
          c.beginPath();
          c.moveTo(20, -20);
          c.bezierCurveTo(180, -220, 360, -160, 320, -10);
          c.bezierCurveTo(280, 80, 130, 50, 20, 10);
          c.closePath();
          c.fill();
          c.stroke();
          // asa inferior
          c.beginPath();
          c.moveTo(20, 20);
          c.bezierCurveTo(160, 40, 290, 140, 210, 240);
          c.bezierCurveTo(130, 260, 60, 150, 20, 40);
          c.closePath();
          c.fill();
          c.stroke();
          c.restore();
        });
        break;
      }
    }
    c.restore();
  },
};

export const SCENES_META = [
  { id: 'apresentacao', name: 'Apresentação', icon: '🎀', t0: 0, t1: 7 },
  { id: 'skincare', name: 'Skincare', icon: '🫧', t0: 7, t1: 17 },
  { id: 'base', name: 'Base Perfeita', icon: '🧴', t0: 17, t1: 27 },
  { id: 'olhos', name: 'Olhos Mágicos', icon: '👁️', t0: 27, t1: 42 },
  { id: 'blush', name: 'Blush & Brilho', icon: '🌸', t0: 42, t1: 52 },
  { id: 'labios', name: 'Lábios', icon: '💋', t0: 52, t1: 60 },
  { id: 'cabelo', name: 'Penteado', icon: '💇‍♀️', t0: 60, t1: 75 },
  { id: 'acessorios', name: 'Acessórios', icon: '👑', t0: 75, t1: 83 },
  { id: 'revelacao', name: 'Revelação', icon: '✨', t0: 83, t1: 90 },
];

export const RandomGenerator = {
  pick<T>(rng: () => number, arr: T[]): T {
    return arr[Math.floor(rng() * arr.length)];
  },
  generate(seed: number): MakeoverConfig {
    const rng = mulberry32(seed);
    const P = ProductLibrary;
    const pick = <T,>(arr: T[]) => this.pick(rng, arr);
    const chars = Object.keys(P.chars);
    const shadowKeys = Object.keys(P.shadowColors);
    const blushKeys = Object.keys(P.blushColors);
    const lipKeys = Object.keys(P.lipColors);
    const hairStyles = P.hairStyles.filter((h) => h.id !== 'natural').map((h) => h.id);
    const hairCols = Object.keys(P.hairColors);
    const accPool = AccessoryLibrary.items.map((a) => a.id);
    const accs: string[] = [];
    while (accs.length < 4) {
      const a = pick(accPool);
      if (!accs.includes(a)) accs.push(a);
    }
    const skPool = P.skincare.map((x) => x.id);
    const sk: string[] = [];
    while (sk.length < 4) {
      const a = pick(skPool);
      if (!sk.includes(a)) sk.push(a);
    }
    const bPool = P.base.map((x) => x.id);
    const bs: string[] = [];
    while (bs.length < 4) {
      const a = pick(bPool);
      if (!bs.includes(a)) bs.push(a);
    }
    return {
      char: pick(chars),
      skin: pick(Object.keys(P.skinTones)),
      skincare: sk,
      base: bs,
      shadow: {
        color: pick(shadowKeys),
        finish: pick(Object.keys(P.shadowFinishes)),
        tool: pick(Object.keys(P.shadowTools)),
      },
      liner: { type: pick(Object.keys(P.linerTypes)), style: pick(Object.keys(P.linerStyles)) },
      lashes: pick(Object.keys(P.lashTypes)),
      eyeFinal: pick(Object.keys(P.eyeFinals)),
      blush: pick(blushKeys),
      cheekExtra: pick(Object.keys(P.cheekExtras)),
      faceHighlight: true,
      lip: { color: pick(lipKeys), finish: pick(Object.keys(P.lipFinishes)) },
      lipFinal: pick(Object.keys(P.lipFinals)),
      hair: { style: pick(hairStyles), color: pick(hairCols), tool: pick(Object.keys(P.hairTools)) },
      accessories: accs,
      outfit: pick(P.outfits.filter((o) => o.id !== 'robe').map((o) => o.id)),
      scene: pick(P.scenes.map((s) => s.id)),
      theme: 'Surpresa Mágica',
      seed,
    };
  },
  applyTheme(theme: (typeof ProductLibrary.themes)[number]): MakeoverConfig {
    const base = this.generate(theme.name.length * 7919 + 13);
    const tCfg = theme.cfg;
    return {
      ...base,
      ...JSON.parse(JSON.stringify(tCfg)),
      theme: theme.name,
      shadow: { ...base.shadow, ...(tCfg.shadow || {}) },
      lip: { ...base.lip, ...(tCfg.lip || {}) },
      hair: { ...base.hair, ...(tCfg.hair || {}) },
      liner: { ...base.liner, ...(tCfg.liner || {}) },
    };
  },
};
