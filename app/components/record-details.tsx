import Link from "next/link";
import { opportunityStatusLabels, rubles, type Entity } from "@/lib/entities";
import { fieldOptions, recordFields, type Choices, type Values } from "./record-fields";

export function RecordDetails({ entity, values, choices }: { entity: Entity; values: Values; choices: Choices }) {
  const options = fieldOptions(choices);
  const dealStatus = choices.stageChoices.find(({ code }) => code === values.stageCode)?.status;
  return (
    <dl className="panel details">
      {recordFields[entity].map(({ name, label }) => {
        const value = values[name];
        if (name === "lostReason" && !value) return null;
        const display = !value ? "—" : name === "amount" ? rubles(Number(value))
          : options[name]?.find((option) => option.value === value)?.label ?? value;
        const section = name === "accountId" ? "accounts" : name === "contactId" ? "contacts" : null;
        return <div key={name}><dt>{label}</dt><dd>{
          section && value ? <Link href={`/${section}/${value}`}>{display}</Link> : display
        }</dd></div>;
      })}
      {dealStatus && <div><dt>Статус</dt><dd>{opportunityStatusLabels[dealStatus]}</dd></div>}
    </dl>
  );
}
