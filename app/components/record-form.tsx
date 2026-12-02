"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { Entity } from "@/lib/entities";
import { MutationForm, type FieldErrors } from "./mutation-form";
import { fieldOptions, recordFields, type Choices, type Field, type Option, type Values } from "./record-fields";

export function FieldControl({
  field, value = "", choices = [], errors, onChange,
}: {
  field: Field; value?: string; choices?: Option[]; errors: FieldErrors;
  onChange?: (value: string) => void;
}) {
  const { name, label, required, kind } = field;
  const id = useId();
  const errorId = `${id}-error`;
  const message = Object.hasOwn(errors, name) ? errors[name] : undefined;
  const props = {
    id, name, required, "aria-invalid": message ? true : undefined,
    "aria-describedby": message ? errorId : undefined,
  };
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {kind === "select" ? (
        <select {...props} defaultValue={value} onChange={(event) => onChange?.(event.target.value)}>
          <option value="">{required ? "Выберите значение" : "—"}</option>
          {choices.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : kind === "textarea" ? (
        <textarea {...props} defaultValue={value} rows={3} maxLength={2000} />
      ) : (
        <input {...props} defaultValue={value} type={kind ?? "text"}
          inputMode={name === "amount" ? "decimal" : undefined} maxLength={200} />
      )}
      {message && <span id={errorId} className="form-error">{message}</span>}
    </div>
  );
}

export function RecordForm({ entity, id, values, choices, inline = false }: {
  entity: Entity; id?: string; values: Values; choices: Choices; inline?: boolean;
}) {
  const router = useRouter();
  const [accountId, setAccountId] = useState(values.accountId ?? "");
  const [stageCode, setStageCode] = useState(values.stageCode ?? "");
  const stage = choices.stageChoices.find((choice) => choice.code === stageCode);
  const optionMap = fieldOptions(choices);
  optionMap.contactId = choices.contactChoices.filter((choice) => choice.accountId === accountId)
    .map(({ id, name }) => ({ value: id, label: name }));
  if (values.status !== "converted") optionMap.status = optionMap.status.filter(({ value }) => value !== "converted");

  return (
    <MutationForm endpoint={id ? `/api/${entity}/${id}` : `/api/${entity}`} method={id ? "PATCH" : "POST"}
      submitLabel={id ? "Сохранить" : "Создать"} className={inline ? "form-stack" : "panel form-stack"}
      reset={inline}
      onSuccess={(result) => {
        if (inline) {
          setAccountId(values.accountId ?? "");
          setStageCode(values.stageCode ?? "");
        } else {
          router.push(`/${entity}/${result.id ?? id}`);
        }
        router.refresh();
      }}>
      {(errors) => recordFields[entity].map((field) => {
        const { name } = field;
        if (name === "status" && values.status === "converted") {
          return <input key={name} type="hidden" name={name} value="converted" />;
        }
        if (name === "lostReason" && stage?.status !== "lost") return null;
        const required = field.required || (stage?.status === "won" && ["contactId", "amount"].includes(name))
          || (stage?.status === "lost" && name === "lostReason");
        return <FieldControl
          key={name === "contactId" ? `contact-${accountId}` : name}
          field={{ ...field, required }}
          value={name === "contactId" && accountId !== values.accountId ? "" : values[name]}
          choices={optionMap[name]}
          errors={errors}
          onChange={name === "accountId" ? setAccountId : name === "stageCode" ? setStageCode : undefined}
        />;
      })}
    </MutationForm>
  );
}

export function DeleteRecord({ entity, id }: { entity: Entity; id: string }) {
  const router = useRouter();
  return (
    <MutationForm endpoint={`/api/${entity}/${id}`} method="DELETE" submitLabel="Удалить"
      confirm="Удалить эту запись?" onSuccess={() => { router.push(`/${entity}`); router.refresh(); }} />
  );
}
