"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FieldControl } from "./record-form";
import { MutationForm } from "./mutation-form";

export function ConvertLeadForm({ id, companyName, contactName, title }: {
  id: string; companyName: string; contactName: string; title: string;
}) {
  const router = useRouter();
  const [withDeal, setWithDeal] = useState(false);
  return (
    <details className="panel">
      <summary>Конвертировать лид</summary>
      <MutationForm endpoint={`/api/leads/${id}/convert`} submitLabel="Конвертировать" className="form-stack"
        onSuccess={() => router.refresh()}
        prepare={(values) => ({ ...Object.fromEntries(values), createOpportunity: withDeal })}>
        {(errors) => <>
          <FieldControl field={{ name: "companyName", label: "Название компании", required: true }}
            value={companyName} errors={errors} />
          <FieldControl field={{ name: "contactName", label: "Имя контактного лица", required: true }}
            value={contactName} errors={errors} />
          <label className="check-field">
            <input type="checkbox" checked={withDeal} onChange={(event) => setWithDeal(event.target.checked)} />
            Создать сделку
          </label>
          {withDeal && <FieldControl field={{ name: "opportunityTitle", label: "Название сделки", required: true }}
            value={title} errors={errors} />}
        </>}
      </MutationForm>
    </details>
  );
}
