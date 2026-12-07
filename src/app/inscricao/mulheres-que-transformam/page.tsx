import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { InscricaoForm } from "@/components/InscricaoForm";
import { PageHero } from "@/components/ui";
import { mulheresInscricoes } from "@/lib/site";

export const metadata: Metadata = {
  title: "Inscrição – Mulheres que Transformam",
  description:
    "Faça sua inscrição nos cursos gratuitos do projeto Mulheres que Transformam, do Instituto Servir em parceria com o Ministério das Mulheres, em Sobradinho II, DF.",
};

export default function InscricaoMulheresPage() {
  return (
    <>
      <PageHero eyebrow="Ficha de inscrição" title="Mulheres que Transformam">
        Cursos gratuitos de qualificação profissional para mulheres. Inscrições
        de {mulheresInscricoes.periodo}. 150 vagas, com Espaço Kids para os
        filhos das participantes.
      </PageHero>

      <section className="mx-auto max-w-3xl px-5 py-16">
        <div className="toon-frame relative p-6 sm:p-10">
          <InscricaoForm />
        </div>
        <p className="mt-8 flex items-center justify-center gap-2 text-center text-muted">
          <Icon name="phone" className="h-5 w-5 text-brand" />
          Informações: {mulheresInscricoes.telefones}
        </p>
      </section>
    </>
  );
}
