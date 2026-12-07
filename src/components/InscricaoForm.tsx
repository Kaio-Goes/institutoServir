"use client";

import { startTransition, useActionState, useState } from "react";
import { enviarInscricaoMulheres } from "@/app/inscricao/actions";
import { Icon } from "@/components/Icon";
import {
  cursosMulheres,
  escolaridades,
  estadosCivis,
  initialInscricaoState,
} from "@/lib/inscricao";
import { mulheresInscricoes } from "@/lib/site";

const field =
  "mt-2 w-full rounded-xl border-[3px] border-outline bg-bg-2 px-4 py-3 text-ink placeholder:text-muted/60 focus:border-brand focus:outline-none aria-[invalid=true]:border-sky-soft";
const label = "font-display text-lg font-medium text-ink";
const legend = "font-display text-lg font-medium text-ink";
const choice =
  "flex cursor-pointer items-center gap-2 rounded-xl border-[3px] border-outline bg-bg-2 px-4 py-2.5 font-semibold text-ink transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand/15";

function maskCpf(v: string) {
  return v
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function maskPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function maskCep(v: string) {
  return v
    .replace(/\D/g, "")
    .slice(0, 8)
    .replace(/(\d{5})(\d)/, "$1-$2");
}

function Section({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-5">
      <h2 className="flex items-center gap-3 font-display text-2xl font-semibold text-ink">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[3px] border-outline bg-brand text-base text-outline">
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={`${id}-erro`} className="mt-1.5 text-sm font-bold text-sky-soft">
      {msg}
    </p>
  );
}

export function InscricaoForm() {
  const [state, formAction, pending] = useActionState(
    enviarInscricaoMulheres,
    initialInscricaoState,
  );
  const [filhos, setFilhos] = useState("");
  const [escolaridade, setEscolaridade] = useState("");
  const e = state.errors;

  function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    // Envia sem o reset automático do formulário, para não apagar o que a
    // participante digitou caso algum campo precise de correção.
    ev.preventDefault();
    const data = new FormData(ev.currentTarget);
    startTransition(() => formAction(data));
  }

  function invalid(name: string) {
    return e[name]
      ? { "aria-invalid": true as const, "aria-describedby": `${name}-erro` }
      : {};
  }

  if (state.status === "success") {
    return (
      <div role="status" className="text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-outline bg-brand text-outline">
          <Icon name="check" className="h-10 w-10" />
        </span>
        <h2 className="mt-6 font-display text-3xl font-semibold text-ink">
          Inscrição enviada!
        </h2>
        <p className="mx-auto mt-3 max-w-md text-lg text-muted">
          {state.message}
        </p>
        <p className="mt-6 text-muted">
          Dúvidas? {mulheresInscricoes.telefones}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-12">
      {/* Armadilha para robôs: escondida de pessoas e leitores de tela. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Não preencha
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Section n={1} title="Dados pessoais da participante">
        <div>
          <label htmlFor="nome" className={label}>
            Nome completo *
          </label>
          <input id="nome" name="nome" required autoComplete="name" className={field} {...invalid("nome")} />
          <FieldError id="nome" msg={e.nome} />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="nascimento" className={label}>
              Data de nascimento *
            </label>
            <input id="nascimento" name="nascimento" type="date" required autoComplete="bday" className={field} {...invalid("nascimento")} />
            <FieldError id="nascimento" msg={e.nascimento} />
          </div>
          <div>
            <label htmlFor="cpf" className={label}>
              CPF *
            </label>
            <input
              id="cpf"
              name="cpf"
              required
              inputMode="numeric"
              placeholder="000.000.000-00"
              className={field}
              onChange={(ev) => (ev.currentTarget.value = maskCpf(ev.currentTarget.value))}
              {...invalid("cpf")}
            />
            <FieldError id="cpf" msg={e.cpf} />
          </div>
          <div>
            <label htmlFor="rg" className={label}>
              RG
            </label>
            <input id="rg" name="rg" className={field} />
          </div>
        </div>
        <div>
          <label htmlFor="endereco" className={label}>
            Endereço *
          </label>
          <input id="endereco" name="endereco" required autoComplete="street-address" className={field} {...invalid("endereco")} />
          <FieldError id="endereco" msg={e.endereco} />
        </div>
        <div className="grid gap-5 sm:grid-cols-[1fr_90px_160px]">
          <div>
            <label htmlFor="bairro" className={label}>
              Bairro / Cidade *
            </label>
            <input id="bairro" name="bairro" required className={field} {...invalid("bairro")} />
            <FieldError id="bairro" msg={e.bairro} />
          </div>
          <div>
            <label htmlFor="uf" className={label}>
              UF
            </label>
            <input id="uf" name="uf" defaultValue="DF" maxLength={2} className={`${field} uppercase`} />
          </div>
          <div>
            <label htmlFor="cep" className={label}>
              CEP
            </label>
            <input
              id="cep"
              name="cep"
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="00000-000"
              className={field}
              onChange={(ev) => (ev.currentTarget.value = maskCep(ev.currentTarget.value))}
            />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="telefone" className={label}>
              Telefone / WhatsApp *
            </label>
            <input
              id="telefone"
              name="telefone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="(61) 99999-9999"
              className={field}
              onChange={(ev) => (ev.currentTarget.value = maskPhone(ev.currentTarget.value))}
              {...invalid("telefone")}
            />
            <FieldError id="telefone" msg={e.telefone} />
          </div>
          <div>
            <label htmlFor="email" className={label}>
              E-mail
            </label>
            <input id="email" name="email" type="email" autoComplete="email" className={field} {...invalid("email")} />
            <FieldError id="email" msg={e.email} />
          </div>
        </div>
      </Section>

      <Section n={2} title="Perfil socioeconômico">
        <p className="-mt-2 text-muted">Usado apenas para fins estatísticos.</p>
        <fieldset>
          <legend className={legend}>Estado civil *</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {estadosCivis.map((op) => (
              <label key={op} className={choice}>
                <input type="radio" name="estadoCivil" value={op} required className="accent-brand" />
                {op}
              </label>
            ))}
          </div>
          <FieldError id="estadoCivil" msg={e.estadoCivil} />
        </fieldset>
        <fieldset>
          <legend className={legend}>Escolaridade *</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {escolaridades.map((op) => (
              <label key={op} className={choice}>
                <input
                  type="radio"
                  name="escolaridade"
                  value={op}
                  required
                  className="accent-brand"
                  onChange={() => setEscolaridade(op)}
                />
                {op}
              </label>
            ))}
          </div>
          {escolaridade === "Outro" && (
            <input
              name="escolaridadeOutro"
              aria-label="Qual escolaridade?"
              placeholder="Qual?"
              className={field}
            />
          )}
          <FieldError id="escolaridade" msg={e.escolaridade} />
        </fieldset>
        <div>
          <label htmlFor="profissao" className={label}>
            Profissão / Ocupação
          </label>
          <input id="profissao" name="profissao" className={field} />
        </div>
        <fieldset>
          <legend className={legend}>Possui filhos? *</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {["Sim", "Não"].map((op) => (
              <label key={op} className={choice}>
                <input
                  type="radio"
                  name="filhos"
                  value={op}
                  required
                  className="accent-brand"
                  onChange={() => setFilhos(op)}
                />
                {op}
              </label>
            ))}
          </div>
          <FieldError id="filhos" msg={e.filhos} />
        </fieldset>
        {filhos === "Sim" && (
          <>
            <div className="grid gap-5 sm:grid-cols-[140px_1fr]">
              <div>
                <label htmlFor="quantosFilhos" className={label}>
                  Quantos?
                </label>
                <input id="quantosFilhos" name="quantosFilhos" type="number" min={1} max={20} className={field} />
              </div>
              <div>
                <label htmlFor="idadesFilhos" className={label}>
                  Idades
                </label>
                <input id="idadesFilhos" name="idadesFilhos" placeholder="Ex.: 3, 7 e 10 anos" className={field} />
              </div>
            </div>
            <fieldset>
              <legend className={legend}>Precisa do Espaço Kids? *</legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {["Sim", "Não"].map((op) => (
                  <label key={op} className={choice}>
                    <input type="radio" name="espacoKids" value={op} required className="accent-brand" />
                    {op}
                  </label>
                ))}
              </div>
              <FieldError id="espacoKids" msg={e.espacoKids} />
            </fieldset>
          </>
        )}
      </Section>

      <Section n={3} title="Cursos de interesse">
        <fieldset>
          <legend className="text-muted">
            Marque um ou mais cursos. *
          </legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {cursosMulheres.map((c) => (
              <label key={c.value} className={`${choice} justify-between`}>
                <span className="flex items-center gap-2">
                  <input type="checkbox" name="cursos" value={c.value} className="accent-brand" />
                  {c.value}
                </span>
                <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-extrabold text-outline">
                  {c.horas}
                </span>
              </label>
            ))}
          </div>
          <FieldError id="cursos" msg={e.cursos} />
        </fieldset>
        <div className="rounded-2xl border-[3px] border-line bg-bg-2 p-5 text-sm leading-relaxed text-muted">
          <strong className="block font-display text-base text-ink">
            Oficinas de gestão para todas as alunas (16 h)
          </strong>
          Educação Financeira e Precificação (4h) · Empreendedorismo Feminino e
          Formalização (4h) · Marketing Digital e Captação de Clientes (5h) ·
          Apoio Pedagógico e Motivacional (3h)
        </div>
        <p className="font-semibold text-ink">
          Aulas às segundas, terças e sextas, a partir das 19h · Abertura: 26
          de dezembro
          <span className="block font-normal text-muted">
            Local: AR 13, Conjunto 20, Lote 01 – Sobradinho II/DF
          </span>
        </p>
      </Section>

      <Section n={4} title="Termo de responsabilidade e uso de imagem">
        <p className="leading-relaxed text-muted">
          Declaro estar ciente de que as atividades do Projeto Mulheres que
          Transformam são gratuitas e destinadas à qualificação profissional, à
          formação empreendedora e à autonomia econômica feminina. Autorizo o
          Instituto Servir e o Ministério das Mulheres a utilizarem minha
          imagem em fotos e vídeos exclusivamente para fins de prestação de
          contas e divulgação institucional do projeto. Meus dados serão usados
          apenas para a organização do projeto.
        </p>
        <label className={`${choice} items-start`}>
          <input type="checkbox" name="aceite" required className="mt-1 accent-brand" {...invalid("aceite")} />
          Li e concordo com o termo de responsabilidade e uso de imagem. *
        </label>
        <FieldError id="aceite" msg={e.aceite} />
      </Section>

      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-xl border-[3px] border-sky-soft bg-bg-2 p-4 font-bold text-sky-soft">
          {state.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="toon-btn toon-btn-primary disabled:opacity-60">
          {pending ? "Enviando..." : "Enviar inscrição"}
        </button>
        <p className="text-sm text-muted">* Campos obrigatórios</p>
      </div>
    </form>
  );
}
