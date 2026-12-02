import Link from "next/link";
import { notFound } from "next/navigation";
import { Filters } from "@/app/components/filters";
import { entities, isEntity } from "@/lib/entities";
import { getStages, listFilters, listRecords, type SearchParams } from "@/lib/records";

export const dynamic = "force-dynamic";

const sections = new Map([
  ["dashboard", "Дашборд"],
  ["pipeline", "Воронка"],
]);

export default async function Section({ params, searchParams }: {
  params: Promise<{ section: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { section } = await params;
  if (!isEntity(section)) {
    const title = sections.get(section);
    if (!title) notFound();
    return <h1>{title}</h1>;
  }
  const stages = section === "opportunities" ? await getStages() : [];
  const filters = listFilters(section, await searchParams, stages);
  const rows = await listRecords(section, filters);
  return (
    <div className="page-stack">
      <div className="page-heading">
        <h1>{entities[section].label}</h1>
        <Link className="button" href={`/${section}/new`}>{entities[section].create}</Link>
      </div>
      <Filters entity={section} values={filters} stages={stages} />
      <ul className="panel record-list">
        {rows.length ? rows.map((row) => (
          <li key={row.id}>
            <Link href={`/${section}/${row.id}`}>{row.title}</Link>
            {row.description && <span>{row.description}</span>}
          </li>
        )) : <li>Подходящих записей нет.</li>}
      </ul>
    </div>
  );
}
