import type { LeadSource, LeadStatus } from "@prisma/client";
import { overdueTasksWhere } from "@/lib/activities";
import { db } from "@/lib/db";
import { leadStatusLabels, sourceLabels } from "@/lib/entities";

type CountGroup = { label: string; count: number };

function completeGroups<Key extends string>(
  labels: Record<Key, string>, counts: Map<Key, number>,
): CountGroup[] {
  return (Object.keys(labels) as Key[]).map((key) => ({ label: labels[key], count: counts.get(key) ?? 0 }));
}

export async function loadDashboard() {
  const overdue = overdueTasksWhere();
  const stageGroups = db.opportunity.groupBy({ by: ["stageCode"], _count: { _all: true } });
  const statusGroups = db.lead.groupBy({ by: ["status"], _count: { _all: true } });
  const sourceGroups = db.lead.groupBy({ by: ["source"], _count: { _all: true } });
  const [totalLeads, openDeals, overdueTotal, stages, dealsByStage, leadsByStatus, leadsBySource, recentLeads, overdueTasks] =
    await db.$transaction([
      db.lead.aggregate({ _count: { _all: true } }),
      db.opportunity.aggregate({ where: { stage: { status: "open" } }, _count: { _all: true }, _sum: { amount: true } }),
      db.activity.aggregate({ where: overdue, _count: { _all: true } }),
      db.stage.findMany({ orderBy: { position: "asc" }, select: { code: true, name: true } }),
      stageGroups,
      statusGroups,
      sourceGroups,
      db.lead.findMany({
        orderBy: [{ createdAt: "desc" }, { id: "asc" }], take: 5,
        select: { id: true, title: true, source: true, status: true, createdAt: true },
      }),
      db.activity.findMany({
        where: overdue, orderBy: [{ dueDate: "asc" }, { id: "asc" }],
        select: {
          id: true, text: true, dueDate: true,
          lead: { select: { id: true, title: true } },
          opportunity: { select: { id: true, title: true } },
        },
      }),
    ], { isolationLevel: "RepeatableRead" });

  const stageCounts = new Map(dealsByStage.map(({ stageCode, _count }) => [stageCode, _count._all]));
  const statusCounts = new Map<LeadStatus, number>(leadsByStatus.map(({ status, _count }) => [status, _count._all]));
  const sourceCounts = new Map<LeadSource, number>(leadsBySource.map(({ source, _count }) => [source, _count._all]));
  return {
    kpis: {
      totalLeads: totalLeads._count._all,
      openDeals: openDeals._count._all,
      openAmount: openDeals._sum.amount?.toNumber() ?? 0,
      overdueTasks: overdueTotal._count._all,
    },
    stages: stages.map(({ code, name }) => ({ label: name, count: stageCounts.get(code) ?? 0 })),
    statuses: completeGroups(leadStatusLabels, statusCounts),
    sources: completeGroups(sourceLabels, sourceCounts),
    recentLeads,
    overdueTasks,
  };
}
