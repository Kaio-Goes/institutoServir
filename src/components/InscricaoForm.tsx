"use client";

import {
  startTransition,
  useActionState,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { enviarInscricaoMulheres } from "@/app/inscricao/actions";
import { Icon } from "@/components/Icon";
import {
  cursosMulheres,
  escolaridades,
  estadosCivis,
  initialInscricaoState,
  maskCep,
  maskCpf,
  maskPhone,
  maskRg,
  readInscricao,
  rules,
  ufs,
  validateInscricao,
} from "@/lib/inscricao";
import { mulheresInscricoes } from "@/lib/site";

const field =
  "mt-2 w-full rounded-xl border-[3px] border-outline bg-bg-2 px-4 py-3 text-ink placeholder:text-muted/60 focus:border-brand focus:outline-none aria-[invalid=true]:border-red-400 aria-[invalid=true]:bg-red-500/10";
const label = "font-display text-lg font-medium text-ink";
const choice =
  "flex cursor-pointer items-center gap-2 rounded-xl border-[3px] border-outline bg-bg-2 px-4 py-2.5 font-semibold text-ink transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand/15";
const choiceInvalid = "!border-red-400 bg-red-500/10";

// Campo do formulário -> regra de validação correspondente.
const ruleFor: Record<string, string> = { escolaridadeOutro: "escolaridade" };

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
    <p
      id={`${id}-erro`}
      className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-red-400"
    >
      <span aria-hidden="true">⚠</span>
      {msg}
    </p>
  );
}

// Com cacheComponents, o Next esconde a página ao navegar (React Activity) em
// vez de desmontá-la, preservando o estado. Depois de uma inscrição enviada,
// trocamos a key para que a ficha volte em branco quando a pessoa retornar.
export function InscricaoForm() {
  const [key, setKey] = useState(0);
  return <Ficha key={key} setKey={setKey} />;
}

function Ficha({
  setKey,
}: Readonly<{
  setKey: React.Dispatch<React.SetStateAction<number>>;
}>) {
  const [state, formAction, pending] = useActionState(
    enviarInscricaoMulheres,
    initialInscricaoState,
  );
  const enviada = state.status === "success";
  const onReset = () => setKey((k) => k + 1);

  // Ao sair da página após o envio, limpa a ficha para a próxima visita.
  useLayoutEffect(() => {
    if (!enviada) return;
    return () => setKey((k) => k + 1);
  }, [enviada, setKey]);
  const formRef = useRef<HTMLFormElement>(null);
  const [filhos, setFilhos] = useState("");
  const [escolaridade, setEscolaridade] = useState("");
  // Erros calculados no navegador. "" = campo conferido e ok.
  const [local, setLocal] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");

  const errorOf = (name: string) =>
    name in local ? local[name] : state.errors[name];

  function check(name: string) {
    const key = ruleFor[name] ?? name;
    const rule = rules[key];
    if (!rule || !formRef.current) return;
    const msg = rule(readInscricao(new FormData(formRef.current)));
    setLocal((prev) => ({ ...prev, [key]: msg }));
  }

  function onBlur(ev: React.FocusEvent<HTMLFormElement>) {
    const t = ev.target as unknown as HTMLInputElement;
    if (t.name && t.type !== "radio" && t.type !== "checkbox") check(t.name);
  }

  function onChange(ev: React.ChangeEvent<HTMLFormElement>) {
    const t = ev.target as unknown as HTMLInputElement;
    if (!t.name) return;
    const key = ruleFor[t.name] ?? t.name;
    // Escolhas validam na hora; campos de texto só reavaliam se já tinham erro.
    if (t.type === "radio" || t.type === "checkbox" || t.tagName === "SELECT" || errorOf(key))
      check(t.name);
  }

  function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    // Envia sem o reset automático do formulário, para não apagar o que a
    // participante digitou caso algum campo precise de correção.
    ev.preventDefault();
    const data = new FormData(ev.currentTarget);
    const errors = validateInscricao(readInscricao(data));
    const keys = Object.keys(errors);
    if (keys.length > 0) {
      const all: Record<string, string> = {};
      for (const k of Object.keys(rules)) all[k] = errors[k] ?? "";
      setLocal(all);
      setSubmitError(
        keys.length === 1
          ? "Falta corrigir 1 campo, destacado em vermelho."
          : `Falta corrigir ${keys.length} campos, destacados em vermelho.`,
      );
      const first = ev.currentTarget.querySelector<HTMLElement>(
        `[name="${keys[0]}"]`,
      );
      first?.focus();
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setLocal({});
    setSubmitError("");
    startTransition(() => formAction(data));
  }

  function invalid(name: string) {
    return errorOf(name)
      ? { "aria-invalid": true as const, "aria-describedby": `${name}-erro` }
      : {};
  }

  function masked(mask: (v: string) => string) {
    return (ev: React.ChangeEvent<HTMLInputElement>) => {
      ev.currentTarget.value = mask(ev.currentTarget.value);
    };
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
        <button
          type="button"
          onClick={() => {
            onReset();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="toon-btn mt-8"
        >
          Fazer nova inscrição
        </button>
      </div>
    );
  }

  const banner =
    submitError || (state.status === "error" ? state.message : "");

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      onBlur={onBlur}
      onChange={onChange}
      noValidate
      className="space-y-12"
    >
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
          <input id="nome" name="nome" autoComplete="name" maxLength={120} className={field} {...invalid("nome")} />
          <FieldError id="nome" msg={errorOf("nome")} />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="nascimento" className={label}>
              Data de nascimento *
            </label>
            <input
              id="nascimento"
              name="nascimento"
              type="date"
              min="1915-01-01"
              autoComplete="bday"
              className={field}
              {...invalid("nascimento")}
            />
            <FieldError id="nascimento" msg={errorOf("nascimento")} />
          </div>
          <div>
            <label htmlFor="cpf" className={label}>
              CPF *
            </label>
            <input
              id="cpf"
              name="cpf"
              inputMode="numeric"
              placeholder="000.000.000-00"
              maxLength={14}
              className={field}
              onChange={masked(maskCpf)}
              {...invalid("cpf")}
            />
            <FieldError id="cpf" msg={errorOf("cpf")} />
          </div>
          <div>
            <label htmlFor="rg" className={label}>
              RG
            </label>
            <input
              id="rg"
              name="rg"
              inputMode="numeric"
              placeholder="0.000.000"
              maxLength={12}
              className={field}
              onChange={masked(maskRg)}
              {...invalid("rg")}
            />
            <FieldError id="rg" msg={errorOf("rg")} />
          </div>
        </div>
        <div>
          <label htmlFor="endereco" className={label}>
            Endereço *
          </label>
          <input
            id="endereco"
            name="endereco"
            autoComplete="street-address"
            placeholder="Quadra, conjunto, casa"
            maxLength={150}
            className={field}
            {...invalid("endereco")}
          />
          <FieldError id="endereco" msg={errorOf("endereco")} />
        </div>
        <div className="grid gap-5 sm:grid-cols-[1fr_100px_160px]">
          <div>
            <label htmlFor="bairro" className={label}>
              Bairro / Cidade *
            </label>
            <input id="bairro" name="bairro" maxLength={100} className={field} {...invalid("bairro")} />
            <FieldError id="bairro" msg={errorOf("bairro")} />
          </div>
          <div>
            <label htmlFor="uf" className={label}>
              UF *
            </label>
            <select id="uf" name="uf" defaultValue="DF" className={field} {...invalid("uf")}>
              {ufs.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
            <FieldError id="uf" msg={errorOf("uf")} />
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
              maxLength={9}
              className={field}
              onChange={masked(maskCep)}
              {...invalid("cep")}
            />
            <FieldError id="cep" msg={errorOf("cep")} />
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
              autoComplete="tel-national"
              placeholder="(61) 99999-9999"
              className={field}
              onChange={masked(maskPhone)}
              {...invalid("telefone")}
            />
            <FieldError id="telefone" msg={errorOf("telefone")} />
          </div>
          <div>
            <label htmlFor="email" className={label}>
              E-mail
            </label>
            <input id="email" name="email" type="email" autoComplete="email" maxLength={120} className={field} {...invalid("email")} />
            <FieldError id="email" msg={errorOf("email")} />
          </div>
        </div>
      </Section>

      <Section n={2} title="Perfil socioeconômico">
        <p className="-mt-2 text-muted">Usado apenas para fins estatísticos.</p>
        <fieldset>
          <legend className={label}>Estado civil *</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {estadosCivis.map((op) => (
              <label key={op} className={`${choice} ${errorOf("estadoCivil") ? choiceInvalid : ""}`}>
                <input type="radio" name="estadoCivil" value={op} className="accent-brand" />
                {op}
              </label>
            ))}
          </div>
          <FieldError id="estadoCivil" msg={errorOf("estadoCivil")} />
        </fieldset>
        <fieldset>
          <legend className={label}>Escolaridade *</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {escolaridades.map((op) => (
              <label key={op} className={`${choice} ${errorOf("escolaridade") && !escolaridade ? choiceInvalid : ""}`}>
                <input
                  type="radio"
                  name="escolaridade"
                  value={op}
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
              placeholder="Qual? Ex.: Técnico, EJA..."
              maxLength={80}
              className={field}
              {...invalid("escolaridade")}
            />
          )}
          <FieldError id="escolaridade" msg={errorOf("escolaridade")} />
        </fieldset>
        <div>
          <label htmlFor="profissao" className={label}>
            Profissão / Ocupação
          </label>
          <input id="profissao" name="profissao" maxLength={80} className={field} />
        </div>
        <fieldset>
          <legend className={label}>Possui filhos? *</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {["Sim", "Não"].map((op) => (
              <label key={op} className={`${choice} ${errorOf("filhos") ? choiceInvalid : ""}`}>
                <input
                  type="radio"
                  name="filhos"
                  value={op}
                  className="accent-brand"
                  onChange={() => setFilhos(op)}
                />
                {op}
              </label>
            ))}
          </div>
          <FieldError id="filhos" msg={errorOf("filhos")} />
        </fieldset>
        {filhos === "Sim" && (
          <>
            <div className="grid gap-5 sm:grid-cols-[140px_1fr]">
              <div>
                <label htmlFor="quantosFilhos" className={label}>
                  Quantos? *
                </label>
                <input
                  id="quantosFilhos"
                  name="quantosFilhos"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={20}
                  className={field}
                  {...invalid("quantosFilhos")}
                />
                <FieldError id="quantosFilhos" msg={errorOf("quantosFilhos")} />
              </div>
              <div>
                <label htmlFor="idadesFilhos" className={label}>
                  Idades
                </label>
                <input id="idadesFilhos" name="idadesFilhos" placeholder="Ex.: 3, 7 e 10 anos" maxLength={80} className={field} />
              </div>
            </div>
            <fieldset>
              <legend className={label}>Precisa do Espaço Kids? *</legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {["Sim", "Não"].map((op) => (
                  <label key={op} className={`${choice} ${errorOf("espacoKids") ? choiceInvalid : ""}`}>
                    <input type="radio" name="espacoKids" value={op} className="accent-brand" />
                    {op}
                  </label>
                ))}
              </div>
              <FieldError id="espacoKids" msg={errorOf("espacoKids")} />
            </fieldset>
          </>
        )}
      </Section>

      <Section n={3} title="Cursos de interesse">
        <fieldset>
          <legend className="text-muted">Marque um ou mais cursos. *</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {cursosMulheres.map((c) => (
              <label key={c.value} className={`${choice} justify-between ${errorOf("cursos") ? choiceInvalid : ""}`}>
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
          <FieldError id="cursos" msg={errorOf("cursos")} />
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
        <label className={`${choice} items-start ${errorOf("aceite") ? choiceInvalid : ""}`}>
          <input type="checkbox" name="aceite" className="mt-1 accent-brand" {...invalid("aceite")} />
          Li e concordo com o termo de responsabilidade e uso de imagem. *
        </label>
        <FieldError id="aceite" msg={errorOf("aceite")} />
      </Section>

      {banner && (
        <p
          role="alert"
          className="rounded-xl border-[3px] border-red-400 bg-red-500/10 p-4 font-bold text-red-300"
        >
          {banner}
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
