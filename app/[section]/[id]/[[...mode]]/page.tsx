import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteRecord, RecordForm } from "@/app/components/record-form";
import { RecordDetails } from "@/app/components/record-details";
import { RelatedRecords } from "@/app/components/related-records";
import { LeadConversion } from "@/app/components/lead-conversion";
import { Activities } from "@/app/components/activities";
import { entities, isEntity } from "@/lib/entities";
import { findRecord, recordChoices } from "@/lib/records";

export const dynamic = "force-dynamic";

export default async function RecordPage({ params }: {
  params: Promise<{ section: string; id: string; mode?: string[] }>;
}) {
  const { section, id, mode } = await params;
  if (!isEntity(section) || (mode && (mode.length !== 1 || mode[0] !== "edit")) || (id === "new" && mode)) {
    notFound();
  }
  const [record, choices] = await Promise.all([
    id === "new" ? null : findRecord(section, id),
    recordChoices(section),
  ]);
  if (id !== "new" && !record) notFound();
  const title = record ? ("title" in record ? record.title : record.name) : entities[section].create;
  const values = record
    ? Object.fromEntries(Object.entries(record).map(([key, value]) => [key, value == null ? "" : String(value)]))
    : { status: "new", stageCode: "new" };

  const editing = id === "new" || Boolean(mode);
  const returnUrl = mode ? `/${section}/${id}` : `/${section}`;
  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <Link href={returnUrl}>{mode ? "К карточке" : entities[section].label}</Link>
          <h1>{mode ? `Редактирование · ${title}` : title}</h1>
        </div>
        {!editing && <Link className="button" href={`/${section}/${id}/edit`}>Редактировать</Link>}
      </div>
      {editing ? <RecordForm entity={section} id={record?.id} values={values} choices={choices} /> : (
        <>
          <RecordDetails entity={section} values={values} choices={choices} />
          <RelatedRecords entity={section} id={id} />
          {section === "leads" && <LeadConversion id={id} values={values} />}
          {(section === "leads" || section === "opportunities") && <Activities owner={section} id={id} />}
          <DeleteRecord entity={section} id={id} />
        </>
      )}
    </div>
  );
}
