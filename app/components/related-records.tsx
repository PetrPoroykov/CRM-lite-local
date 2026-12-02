import Link from "next/link";
import { db } from "@/lib/db";
import type { Entity } from "@/lib/entities";
import { nameSelection } from "@/lib/records";

function RelatedList({ title, entity, records }: {
  title: string; entity: Entity; records: { id: string; name: string }[];
}) {
  return <section className="panel">
    <h2>{title}</h2>
    {records.length ? <ul className="related-list">
      {records.map(({ id, name }) => <li key={id}><Link href={`/${entity}/${id}`}>{name}</Link></li>)}
    </ul> : <p className="muted">Записей пока нет.</p>}
  </section>;
}

export async function RelatedRecords({ entity, id }: { entity: Entity; id: string }) {
  if (entity !== "accounts" && entity !== "contacts") return null;
  const [contacts, deals] = await Promise.all([
    entity === "accounts" ? db.contact.findMany({
      where: { accountId: id }, select: nameSelection, orderBy: { name: "asc" },
    }) : [],
    db.opportunity.findMany({
      where: entity === "accounts" ? { accountId: id } : { contactId: id },
      select: { id: true, title: true }, orderBy: { title: "asc" },
    }),
  ]);
  return <div className="related-grid">
    {entity === "accounts" && <RelatedList title="Контакты компании" entity="contacts" records={contacts} />}
    <RelatedList title="Связанные сделки" entity="opportunities"
      records={deals.map(({ id, title }) => ({ id, name: title }))} />
  </div>;
}
