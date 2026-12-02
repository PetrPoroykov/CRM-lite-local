import Link from "next/link";
import { MoveDealForm } from "@/app/components/move-deal-form";
import { RecordForm } from "@/app/components/record-form";
import { db } from "@/lib/db";
import { rubles } from "@/lib/entities";
import { recordChoices } from "@/lib/records";

export const dynamic = "force-dynamic";

export default async function Pipeline() {
  const [choices, deals] = await Promise.all([
    recordChoices("opportunities"),
    db.opportunity.findMany({
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      include: { account: { select: { name: true } } },
    }),
  ]);
  return (
    <div className="page-stack">
      <div className="page-heading"><h1>Воронка</h1></div>
      <details className="panel">
        <summary>Быстро создать сделку</summary>
        <RecordForm key="pipeline-create" inline entity="opportunities" values={{ stageCode: "new" }} choices={choices} />
      </details>
      <div className="pipeline" aria-label="Стадии воронки">
        {choices.stageChoices.map((stage) => {
          const stageDeals = deals.filter((deal) => deal.stageCode === stage.code);
          return <section className="pipeline-column" key={stage.code} aria-label={stage.name}>
            <div className="column-heading"><h2>{stage.name}</h2><span>{stageDeals.length}</span></div>
            {stageDeals.length ? stageDeals.map((deal) => (
              <article className="deal-card" key={deal.id}>
                <h3><Link href={`/opportunities/${deal.id}`}>{deal.title}</Link></h3>
                <p className="muted">{deal.account.name}</p>
                {deal.amount !== null && <p>{rubles(deal.amount.toNumber())}</p>}
                <MoveDealForm key={deal.updatedAt.toISOString()} id={deal.id} values={{
                  stageCode: deal.stageCode, contactId: deal.contactId ?? "",
                  amount: deal.amount?.toString() ?? "", lostReason: deal.lostReason ?? "",
                  updatedAt: deal.updatedAt.toISOString(),
                }} choices={{ ...choices, contactChoices: choices.contactChoices.filter((contact) => contact.accountId === deal.accountId) }} />
              </article>
            )) : <p className="muted">Сделок нет.</p>}
          </section>;
        })}
      </div>
    </div>
  );
}
