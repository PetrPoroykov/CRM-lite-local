"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MutationForm } from "./mutation-form";
import { FieldControl } from "./record-form";
import { fieldOptions, recordFields, type Choices, type Values } from "./record-fields";

export function MoveDealForm({ id, values, choices }: { id: string; values: Values; choices: Choices }) {
  const router = useRouter();
  const [stageCode, setStageCode] = useState(values.stageCode);
  const stage = choices.stageChoices.find(({ code }) => code === stageCode);
  const options = fieldOptions(choices);

  return (
    <details className="deal-action">
      <summary>Сменить стадию</summary>
      <MutationForm endpoint={`/api/opportunities/${id}/stage`} method="PATCH" submitLabel="Переместить"
        className="form-stack" onSuccess={() => router.refresh()}
        prepare={(form) => ({ ...Object.fromEntries(form), updatedAt: values.updatedAt })}>
        {(errors) => recordFields.opportunities.filter(({ name }) => !["title", "accountId"].includes(name))
          .filter(({ name }) => name !== "lostReason" || stage?.status === "lost")
          .map((field) => <FieldControl key={field.name}
            field={{
              ...field,
              required: field.required || (stage?.status === "won" && ["contactId", "amount"].includes(field.name))
                || (stage?.status === "lost" && field.name === "lostReason"),
            }}
            value={values[field.name]} choices={options[field.name]} errors={errors}
            onChange={field.name === "stageCode" ? setStageCode : undefined} />)}
      </MutationForm>
    </details>
  );
}
