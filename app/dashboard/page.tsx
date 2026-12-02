import Link from "next/link";
import { BarChart } from "@/app/components/bar-chart";
import { dateInputValue } from "@/lib/calendar";
import { loadDashboard } from "@/lib/dashboard";
import { leadStatusLabels, rubles, sourceLabels } from "@/lib/entities";

export const dynamic = "force-dynamic";

const moscowLabel = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeZone: "Europe/Moscow" });
const calendarLabel = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeZone: "UTC" });
const integer = new Intl.NumberFormat("ru-RU");

function Summary({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  return <section className="panel">
    <h2>{title}</h2>
    <dl className="count-list">
      {rows.map(({ label, count }) => <div key={label}><dt>{label}</dt><dd>{integer.format(count)}</dd></div>)}
    </dl>
  </section>;
}

export default async function Dashboard() {
  const report = await loadDashboard();
  const metrics = [
    ["Всего лидов", integer.format(report.kpis.totalLeads)],
    ["Открытые сделки", integer.format(report.kpis.openDeals)],
    ["Сумма открытых сделок", rubles(report.kpis.openAmount)],
    ["Просроченные задачи", integer.format(report.kpis.overdueTasks)],
  ];

  return (
    <div className="page-stack">
      <div className="page-heading">
        <h1>Дашборд</h1>
        <Link href="/pipeline">Открыть воронку</Link>
      </div>
      <dl className="dashboard-metrics">
        {metrics.map(([label, value]) => <div className="panel metric" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <div className="dashboard-grid">
        <section className="panel">
          <h2>Сделки по стадиям</h2>
          <BarChart title="Сделки по стадиям" color="#16796b"
            labels={report.stages.map(({ label }) => label)} values={report.stages.map(({ count }) => count)} />
        </section>
        <section className="panel">
          <h2>Лиды по статусам</h2>
          <BarChart title="Лиды по статусам" color="#345ea6"
            labels={report.statuses.map(({ label }) => label)} values={report.statuses.map(({ count }) => count)} />
        </section>
        <Summary title="Сводка по статусам лидов" rows={report.statuses} />
        <Summary title="Сводка по источникам лидов" rows={report.sources} />
        <section className="panel">
          <h2>Последние лиды</h2>
          {report.recentLeads.length ? <ul className="dashboard-list">
            {report.recentLeads.map((lead) => (
              <li key={lead.id}>
                <Link href={`/leads/${lead.id}`}>{lead.title}</Link>
                <span>{sourceLabels[lead.source]} · {leadStatusLabels[lead.status]}</span>
                <time dateTime={lead.createdAt.toISOString()}>{moscowLabel.format(lead.createdAt)}</time>
              </li>
            ))}
          </ul> : <p className="muted">Лидов пока нет.</p>}
        </section>
        <section className="panel">
          <h2>Просроченные задачи</h2>
          {report.overdueTasks.length ? <ul className="dashboard-list">
            {report.overdueTasks.map((task) => (
              <li key={task.id}>
                <strong>{task.text}</strong>
                {task.lead && <Link href={`/leads/${task.lead.id}`}>{task.lead.title}</Link>}
                {task.opportunity && <Link href={`/opportunities/${task.opportunity.id}`}>{task.opportunity.title}</Link>}
                {task.dueDate && <time dateTime={dateInputValue(task.dueDate)}>{calendarLabel.format(task.dueDate)}</time>}
              </li>
            ))}
          </ul> : <p className="muted">Просроченных задач нет.</p>}
        </section>
      </div>
    </div>
  );
}
