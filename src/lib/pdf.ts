import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatDate } from "@/src/lib/utils";

export async function buildCertificatePdf(input: {
  studentName: string;
  courseName: string;
  teacherName: string;
  accreditationDate: Date;
  folio: string;
  score: number;
  institutionName: string;
}) {
  const document = await PDFDocument.create();
  const page = document.addPage([842, 595]);
  const { width, height } = page.getSize();
  const titleFont = await document.embedFont(StandardFonts.HelveticaBold);
  const bodyFont = await document.embedFont(StandardFonts.Helvetica);

  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    borderColor: rgb(0.01, 0.35, 0.29),
    borderWidth: 2,
  });

  page.drawRectangle({
    x: 40,
    y: 40,
    width: width - 80,
    height: height - 80,
    borderColor: rgb(0.94, 0.56, 0.21),
    borderWidth: 1,
  });

  page.drawText(input.institutionName, {
    x: 60,
    y: 520,
    size: 14,
    font: titleFont,
    color: rgb(0.01, 0.35, 0.29),
  });

  page.drawText("CERTIFICADO DE ACREDITACION", {
    x: 160,
    y: 450,
    size: 28,
    font: titleFont,
    color: rgb(0.09, 0.13, 0.2),
  });

  page.drawText("Se otorga a", {
    x: 350,
    y: 390,
    size: 18,
    font: bodyFont,
    color: rgb(0.34, 0.38, 0.48),
  });

  page.drawText(input.studentName, {
    x: 200,
    y: 345,
    size: 30,
    font: titleFont,
    color: rgb(0.01, 0.35, 0.29),
  });

  page.drawText(`por acreditar satisfactoriamente el curso "${input.courseName}"`, {
    x: 125,
    y: 295,
    size: 18,
    font: bodyFont,
    color: rgb(0.09, 0.13, 0.2),
  });

  page.drawText(`Profesor responsable: ${input.teacherName}`, {
    x: 120,
    y: 240,
    size: 15,
    font: bodyFont,
    color: rgb(0.34, 0.38, 0.48),
  });

  page.drawText(`Fecha de acreditacion: ${formatDate(input.accreditationDate)}`, {
    x: 120,
    y: 214,
    size: 15,
    font: bodyFont,
    color: rgb(0.34, 0.38, 0.48),
  });

  page.drawText(`Calificacion final: ${input.score}/100`, {
    x: 120,
    y: 188,
    size: 15,
    font: bodyFont,
    color: rgb(0.34, 0.38, 0.48),
  });

  page.drawText(`Folio: ${input.folio}`, {
    x: 120,
    y: 162,
    size: 15,
    font: titleFont,
    color: rgb(0.94, 0.56, 0.21),
  });

  page.drawLine({
    start: { x: 560, y: 130 },
    end: { x: 760, y: 130 },
    thickness: 1,
    color: rgb(0.34, 0.38, 0.48),
  });

  page.drawText("Firma institucional", {
    x: 610,
    y: 110,
    size: 12,
    font: bodyFont,
    color: rgb(0.34, 0.38, 0.48),
  });

  const bytes = await document.save();
  return Buffer.from(bytes);
}
