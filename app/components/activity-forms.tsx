"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ActivityOwner } from "@/lib/activities";
import { MutationForm } from "./mutation-form";
import { FieldControl } from "./record-form";

const types = [{ value: "note", label: "Заметка" }, { value: "task", label: "Задача" }];

export function AddActivity({ owner, id }: { owner: ActivityOwner; id: string }) {
  const router = useRouter();
  const [type, setType] = useState("note");
  return (
    <details>
      <summary>Добавить заметку или задачу</summary>
      <MutationForm endpoint={`/api/${owner}/${id}/activities`} submitLabel="Добавить" className="form-stack" reset
        prepare={(form) => type === "task" ? { ...Object.fromEntries(form), done: false } : Object.fromEntries(form)}
        onSuccess={() => { setType("note"); router.refresh(); }}>
        {(errors) => <>
          <FieldControl field={{ name: "type", label: "Тип", kind: "select", required: true }}
            value="note" choices={types} onChange={setType} errors={errors} />
          <FieldControl field={{ name: "text", label: type === "task" ? "Задача" : "Заметка", kind: "textarea", required: true }}
            errors={errors} />
          {type === "task" && <FieldControl field={{ name: "dueDate", label: "Срок", kind: "date", required: true }} errors={errors} />}
        </>}
      </MutationForm>
    </details>
  );
}

export function TaskStatusButton({ owner, id, activityId, done }: {
  owner: ActivityOwner; id: string; activityId: string; done: boolean;
}) {
  const router = useRouter();
  return <MutationForm endpoint={`/api/${owner}/${id}/activities/${activityId}`} method="PATCH"
    submitLabel={done ? "Открыть снова" : "Завершить"}
    prepare={() => ({ done: !done })} onSuccess={() => router.refresh()} />;
}
