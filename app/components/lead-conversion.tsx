import Link from "next/link";
import { db } from "@/lib/db";
import type { Values } from "./record-fields";
import { ConvertLeadForm } from "./convert-lead-form";

export async function LeadConversion({ id, values }: { id: string; values: Values }) {
  if (values.status !== "converted") {
    return <ConvertLeadForm id={id} title={values.title} companyName={values.companyName} contactName={values.contactName} />;
  }
  const [account, contact, deal] = await Promise.all([
    values.convertedAccountId && db.account.findUnique({ where: { id: values.convertedAccountId }, select: { name: true } }),
    values.convertedContactId && db.contact.findUnique({ where: { id: values.convertedContactId }, select: { name: true } }),
    values.convertedOpportunityId && db.opportunity.findUnique({ where: { id: values.convertedOpportunityId }, select: { title: true } }),
  ]);
  return <section className="panel">
    <h2>Результаты конвертации</h2>
    <ul className="related-list">
      {account && <li>Компания · <Link href={`/accounts/${values.convertedAccountId}`}>{account.name}</Link></li>}
      {contact && <li>Контакт · <Link href={`/contacts/${values.convertedContactId}`}>{contact.name}</Link></li>}
      {deal && <li>Сделка · <Link href={`/opportunities/${values.convertedOpportunityId}`}>{deal.title}</Link></li>}
    </ul>
  </section>;
}
