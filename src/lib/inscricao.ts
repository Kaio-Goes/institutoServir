// Campos da ficha de inscrição do projeto Mulheres que Transformam.
// Compartilhado entre o formulário (cliente) e a Server Action (servidor).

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
