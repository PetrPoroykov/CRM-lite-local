import Link from "next/link";
import { notFound } from "next/navigation";
import { entities, isEntity } from "@/lib/entities";
import { listRecords } from "@/lib/records";

export const dynamic = "force-dynamic";

const sections = new Map([
  ["dashboard", "Дашборд"],
  ["pipeline", "Воронка"],
]);

export default async function Section({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!isEntity(section)) {
    const title = sections.get(section);
    if (!title) notFound();
    return <h1>{title}</h1>;
  }
  const rows = await listRecords(section);
  return (
    <div className="page-stack">
      <div className="page-heading">
        <h1>{entities[section].label}</h1>
        <Link className="button" href={`/${section}/new`}>{entities[section].create}</Link>
      </div>
      <ul className="panel record-list">
        {rows.length ? rows.map((row) => (
          <li key={row.id}>
            <Link href={`/${section}/${row.id}`}>{row.title}</Link>
            {row.description && <span>{row.description}</span>}
          </li>
        )) : <li>Записей пока нет.</li>}
      </ul>
    </div>
  );
}
