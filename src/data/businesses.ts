/**
 * Conteúdo da revista.
 * ⚠️ Dados fictícios: substitua whatsapp, instagram e address pelos reais de cada anunciante.
 */

export interface Business {
  id: string;
  name: string;
  category: string;
  tagline: string;
  /** Telefone com DDI + DDD (apenas números) */
  whatsapp: string;
  /** Usuário do Instagram, sem @ */
  instagram: string;
  /** Endereço usado na busca do Google Maps */
  address: string;
}

export interface ReelItem extends Business {
  video: string;
  poster: string;
}

export interface PhotoItem extends Business {
  /** ID da foto no Pexels */
  photoId: number;
  alt: string;
  /** Proporção do card (largura/altura) */
  ratio: string;
}

const video = (id: number, name: string) =>
  `https://videos.pexels.com/video-files/${id}/${id}-${name}.mp4`;
const poster = (id: number, slug: string) =>
  `https://images.pexels.com/videos/${id}/${slug}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=360&h=640`;

export const reels: ReelItem[] = [
  {
    id: "r1",
    name: "Doce Vidraça",
    category: "Confeitaria",
    tagline: "Doces artesanais feitos todo dia.",
    whatsapp: "5511999990001",
    instagram: "docevidraca",
    address: "Rua Augusta, 1200, São Paulo",
    video: video(13736641, "sd_540_960_24fps"),
    poster: poster(13736641, "adult-baking-business-chef-13736641"),
  },
  {
    id: "r2",
    name: "Grão Dourado",
    category: "Café especial",
    tagline: "Grãos selecionados, extração perfeita.",
    whatsapp: "5511999990002",
    instagram: "graodourado.cafe",
    address: "Rua dos Pinheiros, 450, São Paulo",
    video: video(13737108, "sd_540_960_24fps"),
    poster: poster(13737108, "adult-apron-baker-bakery-13737108"),
  },
  {
    id: "r3",
    name: "Sol & Farinha",
    category: "Padaria artesanal",
    tagline: "Pão quente saindo do forno.",
    whatsapp: "5511999990003",
    instagram: "solefarinha",
    address: "Alameda Santos, 800, São Paulo",
    video: video(6202079, "sd_540_960_24fps"),
    poster: poster(6202079, "pexels-photo-6202079"),
  },
  {
    id: "r4",
    name: "Casa Caneca",
    category: "Presentes & design",
    tagline: "Peças autorais para presentear.",
    whatsapp: "5511999990004",
    instagram: "casacaneca",
    address: "Rua Oscar Freire, 300, São Paulo",
    video: video(7308223, "sd_540_960_24fps"),
    poster: poster(7308223, "adult-advertising-art-branding-7308223"),
  },
  {
    id: "r5",
    name: "Balcão 21",
    category: "Cafeteria",
    tagline: "Seu café da manhã, sem pressa.",
    whatsapp: "5511999990005",
    instagram: "balcao21",
    address: "Rua Harmonia, 21, São Paulo",
    video: video(9046254, "sd_540_960_24fps"),
    poster: poster(9046254, "adult-apron-architecture-chair-9046254"),
  },
  {
    id: "r6",
    name: "Flor de Esquina",
    category: "Floricultura",
    tagline: "Buquês que contam histórias.",
    whatsapp: "5511999990006",
    instagram: "flordeesquina",
    address: "Rua Cardeal Arcoverde, 90, São Paulo",
    video: video(5404958, "sd_540_960_25fps"),
    poster: poster(5404958, "pexels-photo-5404958"),
  },
  {
    id: "r7",
    name: "Empório Aberto",
    category: "Empório local",
    tagline: "Do produtor para a sua mesa.",
    whatsapp: "5511999990007",
    instagram: "emporioaberto",
    address: "Rua Teodoro Sampaio, 1500, São Paulo",
    video: video(6201679, "sd_540_960_24fps"),
    poster: poster(6201679, "pexels-photo-6201679"),
  },
  {
    id: "r8",
    name: "Café Avental",
    category: "Café & brunch",
    tagline: "Brunch artesanal aos finais de semana.",
    whatsapp: "5511999990008",
    instagram: "cafeavental",
    address: "Rua Fradique Coutinho, 700, São Paulo",
    video: video(13737127, "sd_540_960_24fps"),
    poster: poster(13737127, "adult-apron-child-coffee-13737127"),
  },
];

export const photos: PhotoItem[] = [
  {
    id: "p1",
    name: "Forno de Lenha",
    category: "Padaria",
    tagline: "Fermentação natural desde 2012.",
    whatsapp: "5511999991001",
    instagram: "fornodelenha",
    address: "Rua Mourato Coelho, 120, São Paulo",
    photoId: 38959004,
    alt: "Vitrine de padaria artesanal com pães frescos",
    ratio: "4 / 5",
  },
  {
    id: "p2",
    name: "Ateliê Flora Viva",
    category: "Floricultura",
    tagline: "Arranjos sazonais e assinaturas.",
    whatsapp: "5511999991002",
    instagram: "floraviva.atelie",
    address: "Rua Wisard, 88, São Paulo",
    photoId: 21835295,
    alt: "Interior aconchegante de floricultura",
    ratio: "1 / 1",
  },
  {
    id: "p3",
    name: "Barro & Mão",
    category: "Cerâmica autoral",
    tagline: "Peças únicas, modeladas à mão.",
    whatsapp: "5511999991003",
    instagram: "barroemao",
    address: "Rua Aspicuelta, 410, São Paulo",
    photoId: 6611418,
    alt: "Xícaras e tigelas de cerâmica em prateleiras de madeira",
    ratio: "3 / 4",
  },
  {
    id: "p4",
    name: "Prana Pilates",
    category: "Estúdio de bem-estar",
    tagline: "Aulas reduzidas, atenção total.",
    whatsapp: "5511999991004",
    instagram: "pranapilates",
    address: "Alameda Lorena, 1050, São Paulo",
    photoId: 37573625,
    alt: "Estúdio de pilates iluminado por luz natural",
    ratio: "4 / 5",
  },
  {
    id: "p5",
    name: "Navalha Fina",
    category: "Barbearia",
    tagline: "Corte clássico, atendimento exclusivo.",
    whatsapp: "5511999991005",
    instagram: "navalhafina",
    address: "Rua Bela Cintra, 640, São Paulo",
    photoId: 4969864,
    alt: "Produtos de barbearia vintage sobre mesa de madeira",
    ratio: "3 / 4",
  },
  {
    id: "p6",
    name: "Livraria Entrelinhas",
    category: "Livraria independente",
    tagline: "Curadoria e café na mesma casa.",
    whatsapp: "5511999991006",
    instagram: "livrariaentrelinhas",
    address: "Rua Frei Caneca, 569, São Paulo",
    photoId: 34149049,
    alt: "Livraria aconchegante com prateleiras iluminadas",
    ratio: "1 / 1",
  },
  {
    id: "p7",
    name: "Noite em Flor",
    category: "Floricultura",
    tagline: "Aberto até as 22h, todos os dias.",
    whatsapp: "5511999991007",
    instagram: "noiteemflor",
    address: "Rua Joaquim Floriano, 233, São Paulo",
    photoId: 18393677,
    alt: "Vitrine de floricultura iluminada à noite",
    ratio: "3 / 4",
  },
  {
    id: "p8",
    name: "Oficina do Barro",
    category: "Ateliê & cursos",
    tagline: "Workshops de cerâmica para iniciantes.",
    whatsapp: "5511999991008",
    instagram: "oficinadobarro",
    address: "Rua Gomes de Carvalho, 77, São Paulo",
    photoId: 29286722,
    alt: "Peças de cerâmica rústica em estante",
    ratio: "4 / 5",
  },
  {
    id: "p9",
    name: "Cadeira Cinco",
    category: "Barbearia",
    tagline: "Tradição e conforto em cada detalhe.",
    whatsapp: "5511999991009",
    instagram: "cadeiracinco",
    address: "Rua Cônego Eugênio Leite, 90, São Paulo",
    photoId: 12505400,
    alt: "Cadeira de barbeiro clássica em barbearia retrô",
    ratio: "1 / 1",
  },
  {
    id: "p10",
    name: "Linha Pilates",
    category: "Estúdio de pilates",
    tagline: "Equipamentos completos e turmas pequenas.",
    whatsapp: "5511999991010",
    instagram: "linhapilates",
    address: "Rua Cerro Corá, 1200, São Paulo",
    photoId: 25599827,
    alt: "Sala branca de pilates com torre e equipamentos",
    ratio: "3 / 4",
  },
  {
    id: "p11",
    name: "Sebo Aurora",
    category: "Livros & vinil",
    tagline: "Raridades e leituras do dia a dia.",
    whatsapp: "5511999991011",
    instagram: "seboaurora",
    address: "Rua Barão de Itapetininga, 255, São Paulo",
    photoId: 32517434,
    alt: "Livraria com estantes variadas e iluminação quente",
    ratio: "4 / 5",
  },
  {
    id: "p12",
    name: "Janela de Rosas",
    category: "Floricultura",
    tagline: "Flores frescas direto do produtor.",
    whatsapp: "5511999991012",
    instagram: "janeladerosas",
    address: "Rua Amauri, 330, São Paulo",
    photoId: 31765826,
    alt: "Arranjo floral na vitrine rústica de uma loja",
    ratio: "1 / 1",
  },
];

/** Contato da própria revista (CTA "Anuncie aqui") */
export const magazine = {
  whatsapp: "5511999990000",
  instagram: "vitrinelocal",
  message: "Olá! Quero anunciar meu negócio na Vitrine Local.",
};
