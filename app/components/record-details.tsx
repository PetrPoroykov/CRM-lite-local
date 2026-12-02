import { rubles, type Entity } from "@/lib/entities";
import { fieldOptions, recordFields, type Choices, type Values } from "./record-fields";

export function RecordDetails({ entity, values, choices }: { entity: Entity; values: Values; choices: Choices }) {
  const options = fieldOptions(choices);
  return (
    <dl className="panel details">
      {recordFields[entity].map(({ name, label }) => {
        const value = values[name];
        if (name === "lostReason" && !value) return null;
        const display = !value ? "—" : name === "amount" ? rubles(Number(value))
          : options[name]?.find((option) => option.value === value)?.label ?? value;
        return <div key={name}><dt>{label}</dt><dd>{display}</dd></div>;
      })}
    </dl>
  );
}
