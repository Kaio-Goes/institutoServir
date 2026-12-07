"use server";

import {
  maskCep,
  maskRg,
  onlyDigits,
  readInscricao,
  validateInscricao,
  type InscricaoState,
} from "@/lib/inscricao";

// Evita que um valor digitado seja interpretado como fórmula na planilha.
function safeCell(value: string) {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

function formatCpf(digits: string) {
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

function formatPhone(digits: string) {
  return digits.length === 11
    ? digits.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
    : digits.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
}

export async function enviarInscricaoMulheres(
  _prev: InscricaoState,
  data: FormData,
): Promise<InscricaoState> {
  // Campo invisível: robôs costumam preenchê-lo, pessoas não.
  if (data.get("website")) {
    return { status: "success", message: "Inscrição enviada!", errors: {} };
  }

  const v = readInscricao(data);
  const errors = validateInscricao(v);
  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Confira os campos destacados em vermelho.",
      errors,
    };
  }

  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  const secret = process.env.GOOGLE_SHEETS_WEBHOOK_SECRET;
  if (!url || !secret) {
    console.error("Inscrição: GOOGLE_SHEETS_WEBHOOK_URL/SECRET não configurados.");
    return {
      status: "error",
      message:
        "As inscrições pelo site estão indisponíveis no momento. Fale com a equipe pelo WhatsApp.",
      errors: {},
    };
  }

  const comFilhos = v.filhos === "Sim";
  const row = {
    projeto: "Mulheres que Transformam",
    nome: v.nome,
    nascimento: v.nascimento.split("-").reverse().join("/"),
    cpf: formatCpf(onlyDigits(v.cpf)),
    rg: v.rg ? maskRg(v.rg) : "",
    endereco: v.endereco,
    bairro: v.bairro,
    uf: v.uf,
    cep: v.cep ? maskCep(v.cep) : "",
    telefone: formatPhone(onlyDigits(v.telefone)),
    email: v.email.toLowerCase(),
    estadoCivil: v.estadoCivil,
    escolaridade:
      v.escolaridade === "Outro"
        ? `Outro: ${v.escolaridadeOutro}`
        : v.escolaridade,
    profissao: v.profissao,
    filhos: v.filhos,
    quantosFilhos: comFilhos ? v.quantosFilhos : "",
    idadesFilhos: comFilhos ? v.idadesFilhos : "",
    espacoKids: comFilhos ? v.espacoKids : "Não",
    cursos: v.cursos.join("; "),
    aceiteTermo: "Sim",
  };
  const payload = Object.fromEntries(
    Object.entries(row).map(([k, v]) => [k, safeCell(v)]),
  );

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, data: payload }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const result = (await res.json().catch(() => null)) as {
      ok?: boolean;
      code?: string;
    } | null;

    if (result?.ok) {
      return {
        status: "success",
        message: `Inscrição recebida, ${v.nome.split(" ")[0]}! A equipe entrará em contato pelo telefone informado.`,
        errors: {},
      };
    }
    if (result?.code === "duplicado") {
      return {
        status: "error",
        message: "Já existe uma inscrição com este CPF.",
        errors: { cpf: "Este CPF já está inscrito." },
      };
    }
    console.error("Inscrição: resposta inesperada da planilha", res.status, result);
  } catch (err) {
    console.error("Inscrição: falha ao enviar para a planilha", err);
  }

  return {
    status: "error",
    message:
      "Não foi possível enviar agora. Tente de novo em instantes ou fale com a equipe pelo WhatsApp.",
    errors: {},
  };
}
