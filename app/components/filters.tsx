import Link from "next/link";
import type { Stage } from "@prisma/client";
import { leadStatusLabels, opportunityStatusLabels, sourceLabels, type Entity } from "@/lib/entities";
import type { listFilters } from "@/lib/records";

const searchLabels = {
  accounts: "Название компании",
  contacts: "Имя контакта",
  opportunities: "Название сделки",
};

function SelectFilter({ name, label, options, value }: {
  name: string; label: string; options: Record<string, string>; value?: string;
}) {
  return <div className="form-field">
    <label htmlFor={`filter-${name}`}>{label}</label>
    <select id={`filter-${name}`} name={name} defaultValue={value ?? ""}>
      <option value="">Все</option>
      {Object.entries(options).map(([key, text]) => <option value={key} key={key}>{text}</option>)}
    </select>
  </div>;
}

export function Filters({ entity, values, stages }: {
  entity: Entity; values: ReturnType<typeof listFilters>; stages: Stage[];
}) {
  return (
    <form className="panel filters" action={`/${entity}`}>
      {entity !== "leads" && <label className="form-field">
        <span>{searchLabels[entity]}</span>
        <input name="q" type="search" maxLength={200} defaultValue={values.query} />
      </label>}
      {entity === "leads" && <>
        <SelectFilter name="source" label="Источник" options={sourceLabels} value={values.source} />
        <SelectFilter name="status" label="Статус" options={leadStatusLabels} value={values.leadStatus} />
      </>}
      {entity === "opportunities" && <>
        <SelectFilter name="stage" label="Стадия" options={Object.fromEntries(stages.map(({ code, name }) => [code, name]))}
          value={values.stageCode} />
        <SelectFilter name="status" label="Статус" options={opportunityStatusLabels} value={values.dealStatus} />
      </>}
      <button className="button" type="submit">Найти</button>
      <Link href={`/${entity}`}>Сбросить</Link>
    </form>
  );
}
