import { notFound } from "next/navigation";

const sections = new Map([
  ["dashboard", "Дашборд"],
  ["leads", "Лиды"],
  ["accounts", "Компании"],
  ["contacts", "Контакты"],
  ["opportunities", "Сделки"],
  ["pipeline", "Воронка"],
]);

export default async function Section({ params }: { params: Promise<{ section: string }> }) {
  const title = sections.get((await params).section);
  if (!title) notFound();
  return <h1>{title}</h1>;
}
