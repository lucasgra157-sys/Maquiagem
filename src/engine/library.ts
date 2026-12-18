import { mulberry32, ell, rr, starPath, heartPath, rgba, h2, TAU } from './utils';

export type DollTrait =
  | 'none'
  | 'tiaraPrincess'
  | 'mermaidFin'
  | 'fairyEars'
  | 'unicornHorn'
  | 'catEars'
  | 'bunnyEars'
  | 'bearEars'
  | 'pandaEars'
  | 'foxEars'
  | 'witchHat'
  | 'angelHalo'
  | 'robotAntenna';

export interface DollChar {
  id: string;
  name: string;
  desc: string;
  skin: { base: string; shade: string; light: string };
  eye: { light: string; mid: string; dark: string };
  hair: string;
  freckles?: boolean;
  dimples?: boolean;
  beautyMark?: boolean;
  trait?: DollTrait;
}

export type StudioMode =
  | 'transformacao'
  | 'surpresa'
  | 'desafioCor'
  | 'batalha'
  | 'antesDepois'
  | 'desfile';

export interface MakeoverConfig {
  char: string;
  skin: string;
  freckles: 'auto' | 'on' | 'off';
  dimples: 'auto' | 'on' | 'off';
  skincare: string[];
  base: string[];
  shadow: { color: string; finish: string; tool: string };
  liner: { type: string; style: string };
  browStyle: string;
  lashes: string;
  eyeFinal: string;
  blush: string;
  cheekExtra: string;
  faceHighlight: boolean;
  faceSticker: string;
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
  mode: StudioMode;
  splitRatio: number;
}

export const ProductLibrary = {
  chars: {
    mia: {
      id: 'mia',
      name: 'Mia',
      desc: 'Castanhos • sardas',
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
    },
    kira: {
      id: 'kira',
      name: 'Kira',
      desc: 'Cabelos pretos • escuros',
      skin: { base: '#c9905f', shade: '#a9713f', light: '#e9b98c' },
      eye: { light: '#7a5340', mid: '#4a2f22', dark: '#20120c' },
      hair: 'preto',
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
      desc: 'Pele negra • covinhas',
      skin: { base: '#8d5534', shade: '#66381e', light: '#b67a54' },
      eye: { light: '#e3a857', mid: '#a3641f', dark: '#4d2807' },
      hair: 'preto',
      dimples: true,
    },
    yuki: {
      id: 'yuki',
      name: 'Yuki',
      desc: 'Porcelana • violeta',
      skin: { base: '#fde4df', shade: '#e9beba', light: '#fff7f5' },
      eye: { light: '#d0a8ff', mid: '#7d49cc', dark: '#3c1874' },
      hair: 'preto',
      beautyMark: true,
    },
    mel: {
      id: 'mel',
      name: 'Mel',
      desc: 'Dourada • olhos mel',
      skin: { base: '#dc9d67', shade: '#b87643', light: '#f4c190' },
      eye: { light: '#e6b85c', mid: '#b07824', dark: '#59360a' },
      hair: 'castanho',
      beautyMark: true,
      dimples: true,
    },
    flora: {
      id: 'flora',
      name: 'Flora',
      desc: 'Pastel • olhos turquesa',
      skin: { base: '#ffd4d8', shade: '#eaa7b0', light: '#ffeff1' },
      eye: { light: '#8af0e6', mid: '#2eb5a8', dark: '#115d57' },
      hair: 'rosa',
    },
    // +12 NOVAS BONECAS TEMÁTICAS
    princesa: {
      id: 'princesa',
      name: 'Princesa',
      desc: 'Real • covinhas',
      skin: { base: '#fce0c8', shade: '#e6b38f', light: '#fff5ec' },
      eye: { light: '#99d5ff', mid: '#2b7fd9', dark: '#133e7a' },
      hair: 'dourado',
      dimples: true,
      trait: 'tiaraPrincess',
    },
    sereia: {
      id: 'sereia',
      name: 'Sereia',
      desc: 'Oceano • sardas',
      skin: { base: '#e8b496', shade: '#c48666', light: '#fbd8c2' },
      eye: { light: '#7ef5e3', mid: '#17b5a8', dark: '#0a5e5c' },
      hair: 'menta',
      freckles: true,
      trait: 'mermaidFin',
    },
    fada: {
      id: 'fada',
      name: 'Fada',
      desc: 'Orelhas élficas • sardas',
      skin: { base: '#ffe6dc', shade: '#edb8aa', light: '#fff6f2' },
      eye: { light: '#9effb8', mid: '#32b866', dark: '#11592c' },
      hair: 'algodaoDoce',
      freckles: true,
      dimples: true,
      trait: 'fairyEars',
    },
    unicornio: {
      id: 'unicornio',
      name: 'Unicórnio',
      desc: 'Chifre mágico • lilás',
      skin: { base: '#fde9f6', shade: '#e6bee0', light: '#fff8fd' },
      eye: { light: '#e2b5ff', mid: '#984be6', dark: '#4c188a' },
      hair: 'degrade',
      dimples: true,
      trait: 'unicornHorn',
    },
    gatinha: {
      id: 'gatinha',
      name: 'Gatinha',
      desc: 'Orelhinhas • bigodes',
      skin: { base: '#f0bc96', shade: '#cf8e63', light: '#ffe2c9' },
      eye: { light: '#ffe07d', mid: '#d6921d', dark: '#6b3e05' },
      hair: 'rosa',
      trait: 'catEars',
    },
    coelhinha: {
      id: 'coelhinha',
      name: 'Coelhinha',
      desc: 'Orelhas longas • covinhas',
      skin: { base: '#ffdfd8', shade: '#ebb1a6', light: '#fff4f2' },
      eye: { light: '#ff9ec2', mid: '#e04f88', dark: '#7a1942' },
      hair: 'platinado',
      dimples: true,
      trait: 'bunnyEars',
    },
    ursinha: {
      id: 'ursinha',
      name: 'Ursinha',
      desc: 'Pele caramelo • fofa',
      skin: { base: '#a86b42', shade: '#7d4927', light: '#cf9166' },
      eye: { light: '#c9884f', mid: '#804a1e', dark: '#3d1e07' },
      hair: 'castanho',
      dimples: true,
      trait: 'bearEars',
    },
    pandinha: {
      id: 'pandinha',
      name: 'Pandinha',
      desc: 'Orelhas panda • fofa',
      skin: { base: '#fff1ed', shade: '#e8c9c2', light: '#ffffff' },
      eye: { light: '#7a7288', mid: '#3a3245', dark: '#17121f' },
      hair: 'preto',
      dimples: true,
      trait: 'pandaEars',
    },
    raposinha: {
      id: 'raposinha',
      name: 'Raposinha',
      desc: 'Orelhas raposa • sardas',
      skin: { base: '#f4bd8c', shade: '#d48d55', light: '#ffdfc2' },
      eye: { light: '#ffb866', mid: '#cf6f17', dark: '#692d05' },
      hair: 'fogo',
      freckles: true,
      trait: 'foxEars',
    },
    bruxinha: {
      id: 'bruxinha',
      name: 'Bruxinha',
      desc: 'Chapéu mágico • violeta',
      skin: { base: '#efe0f5', shade: '#ccb0db', light: '#fbf5ff' },
      eye: { light: '#c88cff', mid: '#7b2cbf', dark: '#3c096c' },
      hair: 'roxo',
      beautyMark: true,
      trait: 'witchHat',
    },
    anjinha: {
      id: 'anjinha',
      name: 'Anjinha',
      desc: 'Auréola dourada • covinhas',
      skin: { base: '#ffe7d9', shade: '#ecc0aa', light: '#fff8f3' },
      eye: { light: '#a6e1ff', mid: '#48a9e6', dark: '#1a5a8a' },
      hair: 'loiro',
      dimples: true,
      trait: 'angelHalo',
    },
    robozinha: {
      id: 'robozinha',
      name: 'Robôzinha',
      desc: 'Antena tech • olhos ciano',
      skin: { base: '#e4ecf7', shade: '#b7c7de', light: '#f7fbff' },
      eye: { light: '#8af7ff', mid: '#00bcd4', dark: '#006073' },
      hair: 'azul',
      trait: 'robotAntenna',
    },
  } as Record<string, DollChar>,

  skinTones: {
    natural: 'Natural',
    rosado: 'Rosado',
    dourado: 'Dourado',
    iluminado: 'Perolado',
    bronze: 'Bronzeado',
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
    arcoiris: { name: 'Arco-íris', c: '#ff6fae', rainbow: true },
    galaxia: { name: 'Galáxia', c: '#4b2991', galaxy: true },
    porDoSol: { name: 'Pôr do Sol', c: '#ff7b54', sunset: true },
    algodaoDoce: { name: 'Algodão-doce', c: '#ff9fd2', cottonCandy: true },
    menta: { name: 'Menta', c: '#4fd8b8' },
    dourado: { name: 'Dourada', c: '#f5b83d' },
    prata: { name: 'Prateada', c: '#cfd8e6' },
    neon: { name: 'Neon', c: '#ff2ef5', neon: true },
    borboleta: { name: 'Borboleta', c: '#9b5de5', butterfly: true },
    coracao: { name: 'Coração', c: '#ff4d8d', heart: true },
    rosa: { name: 'Rosa', c: '#ff6fae' },
    roxo: { name: 'Roxo', c: '#9b5de5' },
    azul: { name: 'Azul', c: '#4ea8ff' },
    pessego: { name: 'Pêssego', c: '#ffb27a' },
    cereja: { name: 'Cereja', c: '#e6396b' },
  } as Record<
    string,
    {
      name: string;
      c: string;
      rainbow?: boolean;
      galaxy?: boolean;
      sunset?: boolean;
      cottonCandy?: boolean;
      neon?: boolean;
      butterfly?: boolean;
      heart?: boolean;
    }
  >,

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

  browStyles: {
    natural: 'Natural',
    arqueada: 'Arqueada',
    cheia: 'Marcada',
    fina: 'Delicada',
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
    naturais: 'Cílios Naturais',
    boneca: 'Cílios de Boneca',
    coloridos: 'Cílios Coloridos',
    strass: 'Cílios com Strass',
  } as Record<string, string>,

  eyeFinals: {
    glitterOlhos: 'Glitter nos Olhos',
    cantoInterno: 'Iluminador de Canto',
  } as Record<string, string>,

  blushColors: {
    rosa: { name: 'Blush Rosa', c: '#ff8fb3' },
    pessego: { name: 'Blush Pêssego', c: '#ffb28a' },
    coral: { name: 'Blush Coral', c: '#ff7f6e' },
    comBrilho: { name: 'Blush com Brilho', c: '#ff7fb8', shimmer: true },
    coracao: { name: 'Blush Coração', c: '#ff4f8b', heartShape: true },
    framboesa: { name: 'Blush Framboesa', c: '#eb5489' },
    terracota: { name: 'Blush Terracota', c: '#d88267' },
    lilas: { name: 'Blush Lilás', c: '#d3a6ff' },
  } as Record<string, { name: string; c: string; shimmer?: boolean; heartShape?: boolean }>,

  cheekExtras: {
    contorno: 'Contorno',
    bronzer: 'Bronzer',
  } as Record<string, string>,

  faceStickers: [
    { id: 'nenhum', name: 'Sem adesivo' },
    { id: 'estrela', name: 'Estrela' },
    { id: 'coracao', name: 'Coração' },
    { id: 'flor', name: 'Flor' },
    { id: 'borboleta', name: 'Borboleta' },
    { id: 'lua', name: 'Lua' },
    { id: 'arcoiris', name: 'Arco-íris' },
    { id: 'patinha', name: 'Patinha' },
  ],

  lipColors: {
    vermelho: { name: 'Vermelho', c: '#e8283f' },
    rosaChiclete: { name: 'Rosa Chiclete', c: '#ff4da6' },
    roxo: { name: 'Roxo', c: '#9b3fbf' },
    azul: { name: 'Azul', c: '#2e86ff' },
    dourado: { name: 'Dourado', c: '#f5b83d' },
    arcoiris: { name: 'Arco-íris', c: '#ff5f9e', rainbow: true },
    comGlitter: { name: 'Com Glitter', c: '#ff5fa2', glitterLip: true },
    coral: { name: 'Coral', c: '#ff6f61' },
    nude: { name: 'Nude', c: '#c98a76' },
    vinho: { name: 'Vinho', c: '#871f42' },
  } as Record<string, { name: string; c: string; rainbow?: boolean; glitterLip?: boolean }>,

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
    { id: 'trancaLateral', name: 'Trança Lateral' },
    { id: 'coque', name: 'Coque Alto' },
    { id: 'rabo', name: 'Rabo de Cavalo' },
    { id: 'ondasSereia', name: 'Ondas de Sereia' },
    { id: 'cachos', name: 'Cacheado Volumoso' },
    { id: 'franja', name: 'Liso com Franja' },
    { id: 'moicanoFofo', name: 'Moicano Fofo' },
    { id: 'trancinhasColoridas', name: 'Trancinhas Coloridas' },
    { id: 'cabeloArcoiris', name: 'Cabelo Arco-íris' },
    { id: 'cabeloGalaxia', name: 'Cabelo Galáxia' },
    { id: 'cabeloAlgodaoDoce', name: 'Cabelo Algodão-doce' },
    { id: 'cabeloFogo', name: 'Cabelo Fogo' },
    { id: 'cabeloGelo', name: 'Cabelo Gelo' },
    { id: 'cabeloFlores', name: 'Cabelo com Flores' },
    { id: 'cabeloEstrelas', name: 'Cabelo com Estrelas' },
    { id: 'trancaCoroa', name: 'Coroa de Trança' },
    { id: 'afroPuff', name: 'Afro Puff Volumoso' },
    { id: 'bobChic', name: 'Chanel Chic' },
    { id: 'coqueLaco', name: 'Coque Laço' },
    { id: 'doisCoques', name: 'Dois Coques' },
    { id: 'mariaChiquinhas', name: 'Maria-chiquinhas' },
    { id: 'franjaCortina', name: 'Franja Cortina' },
    { id: 'ondasFesta', name: 'Ondas de Festa' },
  ],

  hairColors: {
    rosa: { name: 'Rosa', base: '#ff8fc0', dark: '#e05a97', light: '#ffc4de' },
    roxo: { name: 'Roxo', base: '#9b6fe0', dark: '#6f45b0', light: '#c5a5f5' },
    azul: { name: 'Azul', base: '#5f8fe8', dark: '#3a63b5', light: '#9dbcf7' },
    menta: { name: 'Verde Menta', base: '#6fe0c3', dark: '#37a68d', light: '#b3f7e5' },
    degrade: {
      name: 'Arco-íris',
      base: '#ff8fc0',
      dark: '#8f5fe8',
      light: '#ffd2e8',
      rainbow: true,
    },
    dourado: { name: 'Dourado', base: '#f7c948', dark: '#c78c18', light: '#fff0a8' },
    castanho: { name: 'Castanho', base: '#7a4a2f', dark: '#55321d', light: '#a86b42' },
    loiro: { name: 'Loiro', base: '#f0c96a', dark: '#c4943c', light: '#ffe49a' },
    platinado: { name: 'Platinado', base: '#f3ede8', dark: '#c9bfba', light: '#ffffff' },
    preto: { name: 'Preto', base: '#372c40', dark: '#1e1626', light: '#5e4f6e' },
    ruivo: { name: 'Ruivo', base: '#c9502e', dark: '#96371c', light: '#ef7f4e' },
    algodaoDoce: {
      name: 'Algodão Doce',
      base: '#ff9fd2',
      dark: '#75b8ff',
      light: '#ffe0f2',
      cottonCandy: true,
    },
    fogo: {
      name: 'Fogo',
      base: '#ff5e3a',
      dark: '#b31b1b',
      light: '#ffcb47',
      fire: true,
    },
    gelo: {
      name: 'Gelo',
      base: '#a8e8ff',
      dark: '#5b9cd6',
      light: '#f2fcff',
      ice: true,
    },
    galaxia: {
      name: 'Galáxia',
      base: '#4b2991',
      dark: '#1c0f3d',
      light: '#a46eff',
      galaxy: true,
    },
  } as Record<
    string,
    {
      name: string;
      base: string;
      dark: string;
      light: string;
      rainbow?: boolean;
      cottonCandy?: boolean;
      fire?: boolean;
      ice?: boolean;
      galaxy?: boolean;
    }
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
    { id: 'rosa', name: 'Salão Rosa', icon: '🌸' },
    { id: 'castelo', name: 'Castelo', icon: '🏰' },
    { id: 'fundoDoMar', name: 'Fundo do Mar', icon: '🐚' },
    { id: 'jardim', name: 'Jardim de Fadas', icon: '🧚' },
    { id: 'espaco', name: 'Espaço', icon: '🪐' },
    { id: 'natal', name: 'Natal', icon: '🎄' },
    { id: 'festaDoCha', name: 'Festa do Chá', icon: '🫖' },
    { id: 'praia', name: 'Praia', icon: '🏖️' },
    { id: 'arcoiris', name: 'Arco-íris', icon: '🌈' },
    { id: 'passarela', name: 'Passarela VIP', icon: '📸' },
  ],

  outfits: [
    { id: 'robe', name: 'Roupão do Salão' },
    { id: 'princesa', name: 'Vestido de Princesa' },
    { id: 'sereia', name: 'Vestido Sereia' },
    { id: 'fada', name: 'Vestido de Fada' },
    { id: 'festa', name: 'Vestido de Festa' },
    { id: 'pijama', name: 'Pijama Fofo' },
    { id: 'praia', name: 'Look de Praia' },
    { id: 'escolaMagia', name: 'Escola de Magia' },
    { id: 'natal', name: 'Vestido de Natal' },
    { id: 'arcoiris', name: 'Vestido Arco-íris' },
    { id: 'galaxia', name: 'Vestido Galáxia' },
    { id: 'ballet', name: 'Look Bailarina' },
    { id: 'kawaii', name: 'Estilo Kawaii' },
    { id: 'jaqueta', name: 'Jaqueta Estilosa' },
  ],

  colorChallenges: [
    {
      id: 'tudoRosa',
      name: 'Tudo Rosa',
      swatch: '#ff5fa2',
      patch: {
        shadow: { color: 'rosa', finish: 'glitter', tool: 'aplicadorGlitter' },
        blush: 'coracao',
        lip: { color: 'rosaChiclete', finish: 'brilhante' },
        hairColor: 'rosa',
        outfit: 'princesa',
        scene: 'rosa',
        faceSticker: 'coracao',
      },
    },
    {
      id: 'tudoAzul',
      name: 'Tudo Azul',
      swatch: '#4ea8ff',
      patch: {
        shadow: { color: 'azul', finish: 'cintilante', tool: 'pincelEsfumar' },
        blush: 'comBrilho',
        lip: { color: 'azul', finish: 'brilhante' },
        hairColor: 'azul',
        outfit: 'sereia',
        scene: 'fundoDoMar',
        faceSticker: 'lua',
      },
    },
    {
      id: 'tudoRoxo',
      name: 'Tudo Roxo',
      swatch: '#9b5de5',
      patch: {
        shadow: { color: 'galaxia', finish: 'metalico', tool: 'pincelPrecisao' },
        blush: 'lilas',
        lip: { color: 'roxo', finish: 'cremoso' },
        hairColor: 'roxo',
        outfit: 'galaxia',
        scene: 'espaco',
        faceSticker: 'borboleta',
      },
    },
    {
      id: 'tudoDourado',
      name: 'Tudo Dourado',
      swatch: '#f5b83d',
      patch: {
        shadow: { color: 'dourado', finish: 'metalico', tool: 'pincelEsfumar' },
        blush: 'pessego',
        lip: { color: 'dourado', finish: 'glitter' },
        hairColor: 'dourado',
        outfit: 'festa',
        scene: 'castelo',
        faceSticker: 'estrela',
      },
    },
    {
      id: 'tudoMenta',
      name: 'Tudo Menta',
      swatch: '#4fd8b8',
      patch: {
        shadow: { color: 'menta', finish: 'cintilante', tool: 'pincelEsfumar' },
        blush: 'pessego',
        lip: { color: 'coral', finish: 'cremoso' },
        hairColor: 'menta',
        outfit: 'fada',
        scene: 'jardim',
        faceSticker: 'flor',
      },
    },
    {
      id: 'tudoArcoiris',
      name: 'Tudo Arco-íris',
      swatch: 'conic-gradient(#ff6fae,#f5b83d,#58d6a3,#4ea8ff,#9b5de5,#ff6fae)',
      patch: {
        shadow: { color: 'arcoiris', finish: 'glitter', tool: 'aplicadorGlitter' },
        blush: 'comBrilho',
        lip: { color: 'arcoiris', finish: 'glitter' },
        hairColor: 'degrade',
        outfit: 'arcoiris',
        scene: 'arcoiris',
        faceSticker: 'arcoiris',
      },
    },
  ],

  themes: [
    {
      name: 'Princesa do Castelo',
      em: '👑',
      g: ['#ff8fc7', '#e83e8c'],
      cfg: {
        char: 'princesa',
        scene: 'castelo',
        shadow: { color: 'rosa', finish: 'cintilante', tool: 'pincelEsfumar' },
        blush: 'coracao',
        lip: { color: 'rosaChiclete', finish: 'cremoso' },
        lipFinal: 'gloss',
        hair: { style: 'ondasFesta', color: 'dourado', tool: 'escova' },
        accessories: ['coroa', 'brincos', 'colarPerolas', 'sapatosCristal'],
        outfit: 'princesa',
        liner: { type: 'delineador', style: 'gatinho' },
        lashes: 'boneca',
        faceSticker: 'estrela',
      },
    },
    {
      name: 'Sereia do Mar',
      em: '🧜‍♀️',
      g: ['#4fd8b8', '#3f8fd6'],
      cfg: {
        char: 'sereia',
        scene: 'fundoDoMar',
        shadow: { color: 'menta', finish: 'glitter', tool: 'aplicadorGlitter' },
        blush: 'comBrilho',
        lip: { color: 'azul', finish: 'brilhante' },
        lipFinal: 'glossGlitter',
        hair: { style: 'ondasSereia', color: 'menta', tool: 'babyliss' },
        accessories: ['tiara', 'colarPerolas', 'brincos', 'sapatosCristal'],
        outfit: 'sereia',
        liner: { type: 'delineador', style: 'strass' },
        lashes: 'strass',
        faceSticker: 'lua',
      },
    },
    {
      name: 'Fada do Jardim',
      em: '🧚‍♀️',
      g: ['#58d6a3', '#ff8fc7'],
      cfg: {
        char: 'fada',
        scene: 'jardim',
        shadow: { color: 'borboleta', finish: 'cintilante', tool: 'pincelEsfumar' },
        blush: 'pessego',
        lip: { color: 'comGlitter', finish: 'cremoso' },
        lipFinal: 'glossGlitter',
        hair: { style: 'cabeloFlores', color: 'algodaoDoce', tool: 'pente' },
        accessories: ['asaFada', 'tiara', 'bolsa', 'brincos'],
        outfit: 'fada',
        liner: { type: 'delineador', style: 'asaAnjo' },
        lashes: 'coloridos',
        faceSticker: 'borboleta',
      },
    },
    {
      name: 'Viagem Espacial',
      em: '🪐',
      g: ['#4b2991', '#5fc4ff'],
      cfg: {
        char: 'robozinha',
        scene: 'espaco',
        shadow: { color: 'galaxia', finish: 'metalico', tool: 'pincelPrecisao' },
        blush: 'comBrilho',
        lip: { color: 'roxo', finish: 'glitter' },
        lipFinal: 'glossGlitter',
        hair: { style: 'cabeloGalaxia', color: 'galaxia', tool: 'chapinha' },
        accessories: ['oculos', 'bolsa', 'brincos', 'sapatosCristal'],
        outfit: 'galaxia',
        liner: { type: 'delineador', style: 'grafico' },
        lashes: 'strass',
        faceSticker: 'estrela',
      },
    },
    {
      name: 'Noite de Natal',
      em: '🎄',
      g: ['#e8283f', '#2fbf8f'],
      cfg: {
        char: 'anjinha',
        scene: 'natal',
        shadow: { color: 'dourado', finish: 'glitter', tool: 'aplicadorGlitter' },
        blush: 'rosa',
        lip: { color: 'vermelho', finish: 'brilhante' },
        lipFinal: 'gloss',
        hair: { style: 'cabeloEstrelas', color: 'loiro', tool: 'babyliss' },
        accessories: ['lacoGigante', 'colarPerolas', 'brincos', 'sapatosCristal'],
        outfit: 'natal',
        liner: { type: 'delineador', style: 'gatinho' },
        lashes: 'boneca',
        faceSticker: 'estrela',
      },
    },
    {
      name: 'Festa Arco-íris',
      em: '🌈',
      g: ['#ff9d2e', '#ff5fa2', '#8f5fe8'],
      cfg: {
        char: 'unicornio',
        scene: 'arcoiris',
        shadow: { color: 'arcoiris', finish: 'glitter', tool: 'aplicadorGlitter' },
        blush: 'coracao',
        lip: { color: 'arcoiris', finish: 'glitter' },
        lipFinal: 'glossGlitter',
        hair: { style: 'cabeloArcoiris', color: 'degrade', tool: 'escova' },
        accessories: ['lacoGigante', 'oculos', 'bolsa', 'sapatosCristal'],
        outfit: 'arcoiris',
        liner: { type: 'delineador', style: 'colorido' },
        lashes: 'coloridos',
        faceSticker: 'arcoiris',
      },
    },
    {
      name: 'Escola de Magia',
      em: '🪄',
      g: ['#7b2cbf', '#ffc94d'],
      cfg: {
        char: 'bruxinha',
        scene: 'castelo',
        shadow: { color: 'porDoSol', finish: 'metalico', tool: 'pincelPrecisao' },
        blush: 'lilas',
        lip: { color: 'vinho', finish: 'matte' },
        lipFinal: 'lapisLabial',
        hair: { style: 'trancaCoroa', color: 'roxo', tool: 'pente' },
        accessories: ['bolsa', 'brincos', 'colarPerolas', 'pulseira'],
        outfit: 'escolaMagia',
        liner: { type: 'delineador', style: 'duplo' },
        lashes: 'boneca',
        faceSticker: 'lua',
      },
    },
    {
      name: 'Verão na Praia',
      em: '🏖️',
      g: ['#5fc4ff', '#ffc94d'],
      cfg: {
        char: 'raposinha',
        scene: 'praia',
        shadow: { color: 'porDoSol', finish: 'cintilante', tool: 'pincelEsfumar' },
        blush: 'coral',
        lip: { color: 'coral', finish: 'brilhante' },
        lipFinal: 'lipTint',
        hair: { style: 'trancinhasColoridas', color: 'fogo', tool: 'pente' },
        accessories: ['oculos', 'flores', 'bolsa', 'pulseira'],
        outfit: 'praia',
        liner: { type: 'lapis', style: 'natural' },
        lashes: 'naturais',
        faceSticker: 'flor',
      },
    },
    {
      name: 'Chá da Tarde',
      em: '🫖',
      g: ['#ffb1d4', '#a8e6cf'],
      cfg: {
        char: 'coelhinha',
        scene: 'festaDoCha',
        shadow: { color: 'algodaoDoce', finish: 'cintilante', tool: 'pincelEsfumar' },
        blush: 'coracao',
        lip: { color: 'rosaChiclete', finish: 'cremoso' },
        lipFinal: 'gloss',
        hair: { style: 'coqueLaco', color: 'platinado', tool: 'escova' },
        accessories: ['lacoGigante', 'colarPerolas', 'bolsa', 'sapatosCristal'],
        outfit: 'ballet',
        liner: { type: 'delineador', style: 'gatinho' },
        lashes: 'boneca',
        faceSticker: 'coracao',
      },
    },
    {
      name: 'Noite do Pijama',
      em: '🌙',
      g: ['#b98fff', '#ff8fc7'],
      cfg: {
        char: 'gatinha',
        scene: 'rosa',
        shadow: { color: 'neon', finish: 'glitter', tool: 'aplicadorGlitter' },
        blush: 'rosa',
        lip: { color: 'comGlitter', finish: 'translucido' },
        lipFinal: 'gloss',
        hair: { style: 'moicanoFofo', color: 'rosa', tool: 'secador' },
        accessories: ['fonesGatinho', 'pedrinhas', 'pulseira', 'brincos'],
        outfit: 'pijama',
        liner: { type: 'lapis', style: 'natural' },
        lashes: 'naturais',
        faceSticker: 'patinha',
      },
    },
  ],
};

export const AccessoryLibrary = {
  items: [
    { id: 'tiara', name: 'Tiara', cat: 'cabelo' },
    { id: 'coroa', name: 'Coroa', cat: 'cabelo' },
    { id: 'lacoGigante', name: 'Laço Gigante', cat: 'cabelo' },
    { id: 'oculos', name: 'Óculos de Coração', cat: 'beleza' },
    { id: 'brincos', name: 'Brincos', cat: 'beleza' },
    { id: 'colarPerolas', name: 'Colar de Pérolas', cat: 'beleza' },
    { id: 'bolsa', name: 'Bolsa Fashion', cat: 'corpo' },
    { id: 'sapatosCristal', name: 'Sapatos de Cristal', cat: 'corpo' },
    { id: 'flores', name: 'Flores', cat: 'cabelo' },
    { id: 'presilha', name: 'Presilhas', cat: 'cabelo' },
    { id: 'borboletas', name: 'Borboletas', cat: 'cabelo' },
    { id: 'fonesGatinho', name: 'Fone Gatinho', cat: 'cabelo' },
    { id: 'pedrinhas', name: 'Pedrinhas no Rosto', cat: 'beleza' },
    { id: 'pulseira', name: 'Pulseira', cat: 'beleza' },
    { id: 'gargantilha', name: 'Gargantilha', cat: 'beleza' },
    { id: 'asaFada', name: 'Asas de Fada', cat: 'corpo' },
  ],
  anchor(id: string) {
    switch (id) {
      case 'tiara':
      case 'coroa':
        return { x: 540, y: 470 };
      case 'lacoGigante':
        return { x: 540, y: 446 };
      case 'presilha':
        return { x: 690, y: 640 };
      case 'flores':
        return { x: 330, y: 580 };
      case 'borboletas':
        return { x: 760, y: 470 };
      case 'fonesGatinho':
        return { x: 540, y: 510 };
      case 'pedrinhas':
        return { x: 540, y: 855 };
      case 'brincos':
        return { x: 540, y: 880 };
      case 'colarPerolas':
        return { x: 540, y: 1152 };
      case 'pulseira':
        return { x: 688, y: 1408 };
      case 'bolsa':
        return { x: 344, y: 1480 };
      case 'sapatosCristal':
        return { x: 540, y: 1790 };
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
      case 'lacoGigante': {
        const bx = 540;
        const by = 434;
        c.fillStyle = '#ff4da6';
        c.strokeStyle = '#ffffff';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(bx, by);
        c.bezierCurveTo(bx - 168, by - 96, bx - 196, by + 68, bx - 18, by + 26);
        c.closePath();
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(bx, by);
        c.bezierCurveTo(bx + 168, by - 96, bx + 196, by + 68, bx + 18, by + 26);
        c.closePath();
        c.fill();
        c.stroke();
        // fitas caindo
        c.fillStyle = '#ff2e88';
        c.beginPath();
        c.moveTo(bx - 18, by + 20);
        c.lineTo(bx - 76, by + 114);
        c.lineTo(bx - 36, by + 102);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(bx + 18, by + 20);
        c.lineTo(bx + 76, by + 114);
        c.lineTo(bx + 36, by + 102);
        c.closePath();
        c.fill();
        c.fillStyle = '#e83e8c';
        ell(c, bx, by + 6, 26, 24);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.45)';
        ell(c, bx - 84, by - 22, 26, 12);
        c.fill();
        ell(c, bx + 84, by - 22, 26, 12);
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
      case 'fonesGatinho':
        c.strokeStyle = '#ff8fc7';
        c.lineWidth = 22;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(540, 740, 304, Math.PI * 1.12, Math.PI * 1.88);
        c.stroke();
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
      case 'colarPerolas': {
        for (let i = 0; i < 11; i++) {
          const f = i / 10;
          const x = 468 + (612 - 468) * f;
          const y = 1126 + Math.sin(f * Math.PI) * 52;
          c.fillStyle = '#fff9f2';
          ell(c, x, y, 8.5, 8.5);
          c.fill();
          c.strokeStyle = 'rgba(180,150,160,.45)';
          c.lineWidth = 1.5;
          ell(c, x, y, 8.5, 8.5);
          c.stroke();
          c.fillStyle = 'rgba(255,255,255,.95)';
          ell(c, x - 2.5, y - 2.5, 3, 3);
          c.fill();
        }
        break;
      }
      case 'bolsa': {
        const bx = 344;
        const by = 1480;
        // alça pendurada no braço esquerdo
        c.strokeStyle = '#ffc94d';
        c.lineWidth = 7;
        c.beginPath();
        c.arc(bx + 24, by - 28, 38, Math.PI * 1.05, Math.PI * 1.95);
        c.stroke();
        // corpo da bolsa
        c.fillStyle = '#ff5fa2';
        rr(c, bx - 44, by - 22, 88, 72, 18);
        c.fill();
        c.fillStyle = '#ff8fc7';
        c.beginPath();
        c.moveTo(bx - 44, by - 12);
        c.lineTo(bx + 44, by - 12);
        c.lineTo(bx + 36, by + 18);
        c.quadraticCurveTo(bx, by + 32, bx - 36, by + 18);
        c.closePath();
        c.fill();
        c.fillStyle = '#ffc94d';
        heartPath(c, bx, by + 10, 14);
        c.fill();
        break;
      }
      case 'sapatosCristal': {
        [
          [462, -1],
          [618, 1],
        ].forEach(([sx, dir]) => {
          const sy = 1796;
          c.save();
          c.translate(sx, sy);
          c.scale(dir, 1);
          const sg = c.createLinearGradient(-40, -30, 50, 30);
          sg.addColorStop(0, 'rgba(210,244,255,.94)');
          sg.addColorStop(0.5, 'rgba(135,210,255,.88)');
          sg.addColorStop(1, 'rgba(230,190,255,.92)');
          c.fillStyle = sg;
          c.strokeStyle = '#ffffff';
          c.lineWidth = 3.5;
          // sapatinho de cristal com saltinho
          c.beginPath();
          c.moveTo(-42, -18);
          c.quadraticCurveTo(-18, -8, 14, 14);
          c.quadraticCurveTo(46, 18, 48, 32);
          c.lineTo(-42, 32);
          c.lineTo(-42, 10);
          c.lineTo(-30, 10);
          c.lineTo(-30, 32);
          c.closePath();
          c.fill();
          c.stroke();
          c.fillStyle = '#ffc94d';
          heartPath(c, 22, 6, 10);
          c.fill();
          c.fillStyle = '#ffffff';
          starPath(c, 34, -2, 6, 4, 0.4);
          c.fill();
          c.restore();
        });
        break;
      }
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
          c.fillStyle = 'rgba(255,255,255,.14)';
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
          c.beginPath();
          c.moveTo(20, -20);
          c.bezierCurveTo(180, -220, 360, -160, 320, -10);
          c.bezierCurveTo(280, 80, 130, 50, 20, 10);
          c.closePath();
          c.fill();
          c.stroke();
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
  { id: 'blush', name: 'Blush & Adesivo', icon: '🌸', t0: 42, t1: 52 },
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
    const stickers = P.faceStickers.filter((s) => s.id !== 'nenhum').map((s) => s.id);
    return {
      char: pick(chars),
      skin: pick(Object.keys(P.skinTones)),
      freckles: 'auto',
      dimples: 'auto',
      skincare: sk,
      base: bs,
      shadow: {
        color: pick(shadowKeys),
        finish: pick(Object.keys(P.shadowFinishes)),
        tool: pick(Object.keys(P.shadowTools)),
      },
      liner: { type: pick(Object.keys(P.linerTypes)), style: pick(Object.keys(P.linerStyles)) },
      browStyle: pick(Object.keys(P.browStyles)),
      lashes: pick(Object.keys(P.lashTypes)),
      eyeFinal: pick(Object.keys(P.eyeFinals)),
      blush: pick(blushKeys),
      cheekExtra: pick(Object.keys(P.cheekExtras)),
      faceHighlight: true,
      faceSticker: pick(stickers),
      lip: { color: pick(lipKeys), finish: pick(Object.keys(P.lipFinishes)) },
      lipFinal: pick(Object.keys(P.lipFinals)),
      hair: { style: pick(hairStyles), color: pick(hairCols), tool: pick(Object.keys(P.hairTools)) },
      accessories: accs,
      outfit: pick(P.outfits.filter((o) => o.id !== 'robe').map((o) => o.id)),
      scene: pick(P.scenes.map((s) => s.id)),
      theme: 'Look Surpresa',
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
