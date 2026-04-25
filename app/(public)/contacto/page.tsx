import { ContactForm } from "@/src/components/forms/contact-form";
import { SectionHeading } from "@/src/components/layout/section-heading";
import { Card } from "@/src/components/ui/card";
import { submitContactAction } from "@/src/modules/site/actions";

export default function ContactPage() {
  return (
    <div className="container-shell grid gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="space-y-5">
        <SectionHeading
          eyebrow="Contacto"
          title="Habla con el equipo operativo"
          description="Usa este formulario para dudas académicas, despliegue, soporte o gestión institucional."
        />
        <Card>
          <p className="text-sm leading-7 text-[var(--color-ink-muted)]">
            La administración puede revisar los mensajes desde su panel y convertirlos en seguimiento operativo dentro de la plataforma.
          </p>
        </Card>
      </div>
      <Card>
        <ContactForm action={submitContactAction} />
      </Card>
    </div>
  );
}
