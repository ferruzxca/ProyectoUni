import { Card } from "@/src/components/ui/card";
import { SectionHeading } from "@/src/components/layout/section-heading";
import { publicFaqs } from "@/src/server/queries/public";

export default function FaqPage() {
  return (
    <div className="container-shell space-y-8 py-10">
      <SectionHeading
        eyebrow="FAQ"
        title="Preguntas frecuentes"
        description="Respuestas rápidas para el funcionamiento académico, técnico y operativo de la plataforma."
      />
      <div className="grid gap-4">
        {publicFaqs.map((faq) => (
          <Card key={faq.question}>
            <h2 className="text-xl font-semibold">{faq.question}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--color-ink-muted)]">
              {faq.answer}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
