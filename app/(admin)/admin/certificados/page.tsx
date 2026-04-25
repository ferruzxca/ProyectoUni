import Link from "next/link";
import { DataTable } from "@/src/components/ui/data-table";
import { getAdminCertificates } from "@/src/server/queries/admin";
import { formatDate } from "@/src/lib/utils";

export default async function AdminCertificatesPage() {
  const certificates = await getAdminCertificates();

  return (
    <div className="space-y-6">
      <div className="panel-surface rounded-[30px] p-6">
        <h2 className="text-3xl font-semibold">Certificados emitidos</h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Supervisión centralizada del historial de acreditaciones.
        </p>
      </div>
      <DataTable
        headers={["Alumno", "Curso", "Profesor", "Folio", "Fecha", "PDF"]}
        rows={certificates.map((certificate) => [
          certificate.student.name,
          certificate.course.title,
          certificate.teacher.name,
          certificate.folio,
          formatDate(certificate.issuedAt),
          <Link key={`${certificate.id}-pdf`} href={`/api/certificates/${certificate.folio}`} className="font-semibold text-[var(--color-primary)]">
            Descargar
          </Link>,
        ])}
      />
    </div>
  );
}
