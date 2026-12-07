// Campos e regras da ficha de inscrição do projeto Mulheres que Transformam.
// Compartilhado entre o formulário (cliente) e a Server Action (servidor),
// para que as duas pontas validem exatamente do mesmo jeito.

export const cursosMulheres = [
  { value: "Design de Sobrancelhas e Lash Lifting", horas: "24h" },
  { value: "Manicure e Nail Designer", horas: "32h" },
  { value: "Maquiagem Profissional", horas: "28h" },
  { value: "Massoterapia e Depilação Profissional", horas: "24h" },
  { value: "Pilates Solo e Ergonomia Postural", horas: "12h" },
] as const;

export const estadosCivis = [
  "Solteira",
  "Casada",
  "União estável",
  "Divorciada",
  "Viúva",
] as const;

export const escolaridades = ["Fundamental", "Médio", "Superior", "Outro"] as const;

export const ufs = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

export const IDADE_MINIMA = 16;

export type InscricaoState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Partial<Record<string, string>>;
};

export const initialInscricaoState: InscricaoState = {
  status: "idle",
  message: "",
  errors: {},
};

export type InscricaoValues = {
  nome: string;
  nascimento: string;
  cpf: string;
  rg: string;
  endereco: string;
  bairro: string;
  uf: string;
  cep: string;
  telefone: string;
  email: string;
  estadoCivil: string;
  escolaridade: string;
  escolaridadeOutro: string;
  profissao: string;
  filhos: string;
  quantosFilhos: string;
  idadesFilhos: string;
  espacoKids: string;
  cursos: string[];
  aceite: boolean;
};

const MAX_LEN = 200;

export function readInscricao(data: FormData): InscricaoValues {
  const text = (key: string) => {
    const value = data.get(key);
    return typeof value === "string" ? value.trim().slice(0, MAX_LEN) : "";
  };
  return {
    nome: text("nome").replace(/\s+/g, " "),
    nascimento: text("nascimento"),
    cpf: text("cpf"),
    rg: text("rg"),
    endereco: text("endereco"),
    bairro: text("bairro"),
    uf: text("uf").toUpperCase(),
    cep: text("cep"),
    telefone: text("telefone"),
    email: text("email"),
    estadoCivil: text("estadoCivil"),
    escolaridade: text("escolaridade"),
    escolaridadeOutro: text("escolaridadeOutro"),
    profissao: text("profissao"),
    filhos: text("filhos"),
    quantosFilhos: text("quantosFilhos"),
    idadesFilhos: text("idadesFilhos"),
    espacoKids: text("espacoKids"),
    cursos: data
      .getAll("cursos")
      .filter((c): c is string => typeof c === "string")
      .filter((c) => cursosMulheres.some((opt) => opt.value === c)),
    aceite: data.get("aceite") === "on",
  };
}

export function onlyDigits(value: string) {
  return value.replace(/\D/g, "");
}

export function isValidCpf(value: string) {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  for (const len of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(cpf[i]) * (len + 1 - i);
    const digit = ((sum * 10) % 11) % 10;
    if (digit !== Number(cpf[len])) return false;
  }
  return true;
}

// Celular: 11 dígitos com 9 depois do DDD. Fixo: 10 dígitos começando de 2 a 5.
export function isValidPhone(value: string) {
  const d = onlyDigits(value);
  if (!/^[1-9][1-9]/.test(d)) return false;
  if (d.length === 11) return d[2] === "9";
  if (d.length === 10) return /[2-5]/.test(d[2]);
  return false;
}

function ageOn(birth: Date, today: Date) {
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

// Regras de cada campo. Retorna a mensagem de erro, ou "" se estiver ok.
export const rules: Record<string, (v: InscricaoValues) => string> = {
  nome: (v) => {
    if (!v.nome) return "Informe o nome completo.";
    if (!/^[\p{L}' -]+$/u.test(v.nome)) return "Use apenas letras no nome.";
    const parts = v.nome.split(" ").filter((p) => p.length >= 2);
    return parts.length >= 2 ? "" : "Informe nome e sobrenome.";
  },
  nascimento: (v) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.nascimento))
      return "Informe a data de nascimento.";
    const birth = new Date(`${v.nascimento}T00:00:00`);
    if (Number.isNaN(birth.getTime())) return "Data inválida.";
    const age = ageOn(birth, new Date());
    if (age < 0) return "A data não pode estar no futuro.";
    if (age > 110) return "Confira o ano de nascimento.";
    if (age < IDADE_MINIMA) return `É preciso ter pelo menos ${IDADE_MINIMA} anos.`;
    return "";
  },
  cpf: (v) => {
    if (!v.cpf) return "Informe o CPF.";
    return isValidCpf(v.cpf) ? "" : "CPF inválido. Confira os números.";
  },
  rg: (v) => {
    if (!v.rg) return "";
    const n = v.rg.replace(/[^0-9Xx]/g, "");
    return n.length >= 5 && n.length <= 14 ? "" : "RG inválido.";
  },
  endereco: (v) =>
    v.endereco.length >= 5 ? "" : "Informe o endereço (quadra, conjunto, casa).",
  bairro: (v) => (v.bairro.length >= 3 ? "" : "Informe o bairro / cidade."),
  uf: (v) =>
    (ufs as readonly string[]).includes(v.uf) ? "" : "UF inválida (ex.: DF).",
  cep: (v) => {
    if (!v.cep) return "";
    return onlyDigits(v.cep).length === 8 ? "" : "CEP deve ter 8 números.";
  },
  telefone: (v) => {
    if (!v.telefone) return "Informe o telefone com DDD.";
    return isValidPhone(v.telefone)
      ? ""
      : "Telefone inválido. Use DDD + número, ex.: (61) 99999-9999.";
  },
  email: (v) => {
    if (!v.email) return "";
    return EMAIL_RE.test(v.email) ? "" : "E-mail inválido.";
  },
  estadoCivil: (v) =>
    (estadosCivis as readonly string[]).includes(v.estadoCivil)
      ? ""
      : "Selecione o estado civil.",
  escolaridade: (v) => {
    if (!(escolaridades as readonly string[]).includes(v.escolaridade))
      return "Selecione a escolaridade.";
    if (v.escolaridade === "Outro" && !v.escolaridadeOutro)
      return "Informe qual é a escolaridade.";
    return "";
  },
  filhos: (v) =>
    v.filhos === "Sim" || v.filhos === "Não" ? "" : "Informe se possui filhos.",
  quantosFilhos: (v) => {
    if (v.filhos !== "Sim") return "";
    const n = Number(v.quantosFilhos);
    return Number.isInteger(n) && n >= 1 && n <= 20
      ? ""
      : "Informe quantos filhos (1 a 20).";
  },
  espacoKids: (v) =>
    v.filhos !== "Sim" || v.espacoKids === "Sim" || v.espacoKids === "Não"
      ? ""
      : "Informe se precisa do Espaço Kids.",
  cursos: (v) => (v.cursos.length > 0 ? "" : "Escolha pelo menos um curso."),
  aceite: (v) => (v.aceite ? "" : "É preciso aceitar o termo para se inscrever."),
};

export function validateInscricao(v: InscricaoValues) {
  const errors: Record<string, string> = {};
  for (const [field, rule] of Object.entries(rules)) {
    const msg = rule(v);
    if (msg) errors[field] = msg;
  }
  return errors;
}

// ---------- Máscaras (usadas no formulário) ----------

export function maskCpf(v: string) {
  return onlyDigits(v)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function maskPhone(v: string) {
  let d = onlyDigits(v);
  // Remove o código do país (+55) quando a pessoa cola o número completo.
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function maskCep(v: string) {
  return onlyDigits(v)
    .slice(0, 8)
    .replace(/(\d{5})(\d)/, "$1-$2");
}

// RG: aceita números e o dígito X no final. Ex.: 4.892.438 ou 12.345.678-9.
export function maskRg(v: string) {
  const raw = v.toUpperCase().replace(/[^0-9X]/g, "");
  const digits = raw.replace(/X/g, "");
  const hasX = raw.endsWith("X") && digits.length >= 8;
  const d = digits.slice(0, hasX ? 8 : 9);
  let out: string;
  if (d.length <= 7) {
    out = d.replace(/(\d)(\d{3})(\d{0,3})$/, (_, a, b, c) =>
      c ? `${a}.${b}.${c}` : `${a}.${b}`,
    );
    if (d.length < 4) out = d;
  } else if (d.length === 8) {
    out = hasX
      ? `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}-X`
      : `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  } else {
    out = `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}-${d.slice(8)}`;
  }
  return out;
}
