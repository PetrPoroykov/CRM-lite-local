import Link from "next/link";
import { MoveDealForm } from "@/app/components/move-deal-form";
import { RecordForm } from "@/app/components/record-form";
import { db } from "@/lib/db";
import { rubles } from "@/lib/entities";
import { recordChoices } from "@/lib/records";

export const dynamic = "force-dynamic";

export default async function Pipeline({ searchParams }: { searchParams: Promise<{ stage?: string | string[] }> }) {
  const [choices, deals] = await Promise.all([
    recordChoices("opportunities"),
    db.opportunity.findMany({
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      include: { account: { select: { name: true } } },
    }),
  ]);
  const requestedStage = (await searchParams).stage;
  const selectedStage = choices.stageChoices.find(({ code }) => code === requestedStage);
  const initialStageCode = selectedStage?.code ?? "new";
  return (
    <div className="page-stack">
      <div className="page-heading"><h1>Воронка</h1></div>
      <details className="panel" id="quick-create" key={initialStageCode} open={Boolean(selectedStage) || undefined}>
        <summary>Быстро создать сделку</summary>
        <RecordForm inline entity="opportunities" values={{ stageCode: initialStageCode }} choices={choices} />
      </details>
      <div className="pipeline" aria-label="Стадии воронки">
        {choices.stageChoices.map((stage) => {
          const stageDeals = deals.filter((deal) => deal.stageCode === stage.code);
          return <section className="pipeline-column" key={stage.code} aria-label={stage.name}>
            <div className="column-heading">
              <h2>{stage.name}</h2>
              <span>{stageDeals.length}</span>
              <Link href={`/pipeline?stage=${encodeURIComponent(stage.code)}#quick-create`}
                aria-label={`Создать сделку · ${stage.name}`}>+</Link>
            </div>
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
