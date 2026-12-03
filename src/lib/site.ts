export const site = {
  name: "Instituto Servir",
  url: "https://institutoservirbethel.com.br",
  tagline: "Transformando vidas com acolhimento, educação e esperança.",
  description:
    "Instituto social em Sobradinho II, Distrito Federal, que transforma vidas por meio de acolhimento, capacitação, educação e projetos sociais para famílias em situação de vulnerabilidade.",
  cnpj: "36.629.410/0001-43",
  pixKey: "36.629.410/0001-43",
  phoneDisplay: "(61) 99518-3709",
  whatsappNumber: "5561995183709",
  email: "institutoservirdf@gmail.com",
  address: "Setor Habitacional Contagem (Sobradinho II) – DF",
  cep: "73.090-165",
  instagram: "https://www.instagram.com/institutoservirr/",
  facebook: "https://www.facebook.com/InstitutoServirBSB",
} as const;

export const mulheresInscricoes = {
  periodo: "26 de novembro a 22 de dezembro",
  pontos: [
    {
      nome: "Conselho Tutelar de Sobradinho I",
      endereco: "Quadra 13, CL 28 – Sobradinho I",
    },
    {
      nome: "Conselho Tutelar de Sobradinho II",
      endereco: "AR 13, Conjunto 02, Casa 09 – Sobradinho II",
    },
    {
      nome: "Conselho Tutelar da Fercal",
      endereco: "DF-150, Km 12, Quadra 11, Casa 14 – Engenho Velho, Fercal",
    },
    {
      nome: "CRAS de Sobradinho II",
      endereco: "AR 13, Área Especial 05 – Sobradinho II",
    },
    {
      nome: "Administração Regional de Sobradinho II",
      endereco: "AR 13, Área Especial 1 (Setor Administrativo) – Sobradinho II",
    },
    {
      nome: "CEPAV",
      endereco:
        "Quadra Central, Área Administrativa, Bloco B (antiga CEB) – Sobradinho I",
    },
    {
      nome: "Casa da Mulher Brasileira",
      endereco: "AE 06 COER, Quadra 01, Setor Oeste – Sobradinho II",
    },
    {
      nome: "Instituto Servir",
      endereco: "AR 13, Conjunto 20, Lote 01 – Sobradinho II",
    },
  ],
  telefones: "(61) 99181-4545 / 99121-4182",
  whatsappNumber: "5561991814545",
} as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const nav = [
  { href: "/", label: "Início" },
  { href: "/quem-somos", label: "Quem somos" },
  { href: "/projetos", label: "Projetos" },
  { href: "/transparencia", label: "Transparência" },
  { href: "/contato", label: "Contato" },
] as const;
