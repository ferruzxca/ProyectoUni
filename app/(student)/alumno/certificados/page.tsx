import Link from "next/link";
import { Download, FileBadge2 } from "lucide-react";
import { Card } from "@/src/components/ui/card";
import { requireSession } from "@/src/modules/auth/session";
import { getStudentCertificates } from "@/src/server/queries/courses";
import { formatDate } from "@/src/lib/utils";

export default async function StudentCertificatesPage() {
  const session = await requireSession(["STUDENT"]);
  const certificates = await getStudentCertificates(session.user.id);

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-3xl font-semibold">Certificados emitidos</h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Descarga tus certificados oficiales en PDF con folio único.
        </p>
      </Card>
      <div className="grid gap-4">
        {certificates.map((certificate) => (
          <Card key={certificate.id}>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <FileBadge2 className="mt-1 size-6 text-[var(--color-primary)]" />
                <div>
                  <h3 className="text-xl font-semibold">{certificate.course.title}</h3>
                  <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                    Profesor: {certificate.teacher.name}
                  </p>
                  <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                    Emitido el {formatDate(certificate.issuedAt)} · Folio {certificate.folio}
                  </p>
                </div>
              </div>
              <Link href={`/api/certificates/${certificate.folio}`}>
                <button className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white">
                  <Download className="size-4" />
                  Descargar PDF
                </button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
