"use server";

import {
  cursosMulheres,
  escolaridades,
  estadosCivis,
  isValidCpf,
  onlyDigits,
  type InscricaoState,
} from "@/lib/inscricao";

const MAX_LEN = 200;

function text(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === "string" ? value.trim().slice(0, MAX_LEN) : "";
}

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
  if (text(data, "website")) {
    return { status: "success", message: "Inscrição enviada!", errors: {} };
  }

  const nome = text(data, "nome");
  const nascimento = text(data, "nascimento");
  const cpf = onlyDigits(text(data, "cpf"));
  const rg = text(data, "rg");
  const endereco = text(data, "endereco");
  const bairro = text(data, "bairro");
  const uf = text(data, "uf").toUpperCase().slice(0, 2);
  const cep = text(data, "cep");
  const telefone = onlyDigits(text(data, "telefone"));
  const email = text(data, "email");
  const estadoCivil = text(data, "estadoCivil");
  const escolaridade = text(data, "escolaridade");
  const escolaridadeOutro = text(data, "escolaridadeOutro");
  const profissao = text(data, "profissao");
  const filhos = text(data, "filhos");
  const quantosFilhos = text(data, "quantosFilhos");
  const idadesFilhos = text(data, "idadesFilhos");
  const espacoKids = text(data, "espacoKids");
  const cursos = data
    .getAll("cursos")
    .filter((c): c is string => typeof c === "string")
    .filter((c) => cursosMulheres.some((opt) => opt.value === c));
  const aceite = data.get("aceite") === "on";

  const errors: InscricaoState["errors"] = {};
  if (nome.length < 5 || !nome.includes(" "))
    errors.nome = "Informe o nome completo.";
  const birth = new Date(`${nascimento}T00:00:00`);
  if (!nascimento || Number.isNaN(birth.getTime()) || birth > new Date())
    errors.nascimento = "Informe uma data de nascimento válida.";
  if (!isValidCpf(cpf)) errors.cpf = "CPF inválido.";
  if (!endereco) errors.endereco = "Informe o endereço.";
  if (!bairro) errors.bairro = "Informe o bairro / cidade.";
  if (telefone.length < 10 || telefone.length > 11)
    errors.telefone = "Informe o telefone com DDD.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "E-mail inválido.";
  if (!estadosCivis.includes(estadoCivil as (typeof estadosCivis)[number]))
    errors.estadoCivil = "Selecione o estado civil.";
  if (!escolaridades.includes(escolaridade as (typeof escolaridades)[number]))
    errors.escolaridade = "Selecione a escolaridade.";
  if (filhos !== "Sim" && filhos !== "Não")
    errors.filhos = "Informe se possui filhos.";
  if (filhos === "Sim" && espacoKids !== "Sim" && espacoKids !== "Não")
    errors.espacoKids = "Informe se precisa do Espaço Kids.";
  if (cursos.length === 0) errors.cursos = "Escolha pelo menos um curso.";
  if (!aceite) errors.aceite = "É preciso aceitar o termo para se inscrever.";

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Confira os campos destacados.",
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

  const row = {
    projeto: "Mulheres que Transformam",
    nome,
    nascimento,
    cpf: formatCpf(cpf),
    rg,
    endereco,
    bairro,
    uf: uf || "DF",
    cep,
    telefone: formatPhone(telefone),
    email,
    estadoCivil,
    escolaridade:
      escolaridade === "Outro" && escolaridadeOutro
        ? `Outro: ${escolaridadeOutro}`
        : escolaridade,
    profissao,
    filhos,
    quantosFilhos: filhos === "Sim" ? quantosFilhos : "",
    idadesFilhos: filhos === "Sim" ? idadesFilhos : "",
    espacoKids: filhos === "Sim" ? espacoKids : "Não",
    cursos: cursos.join("; "),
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
        message: `Inscrição recebida, ${nome.split(" ")[0]}! A equipe entrará em contato pelo telefone informado.`,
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
