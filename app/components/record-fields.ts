import type { OpportunityStatus } from "@prisma/client";
import { leadStatusLabels, sourceLabels, type Entity } from "@/lib/entities";

export type Values = Record<string, string>;
export type Option = { value: string; label: string };
export type Field = { name: string; label: string; required?: boolean; kind?: "text" | "email" | "date" | "textarea" | "select" };

export const recordFields: Record<Entity, Field[]> = {
  leads: [
    { name: "title", label: "Название", required: true },
    { name: "source", label: "Источник", required: true, kind: "select" },
    { name: "status", label: "Статус", required: true, kind: "select" },
    { name: "companyName", label: "Компания по заявке" },
    { name: "contactName", label: "Контакт по заявке" },
    { name: "budget", label: "Бюджет" },
    { name: "venue", label: "Площадка" },
    { name: "timeline", label: "Сроки" },
    { name: "workFormat", label: "Формат работ", kind: "textarea" },
  ],
  accounts: [
    { name: "name", label: "Название компании", required: true },
    { name: "notes", label: "Описание", kind: "textarea" },
  ],
  contacts: [
    { name: "name", label: "Имя контакта", required: true },
    { name: "accountId", label: "Компания", required: true, kind: "select" },
    { name: "email", label: "Электронная почта", kind: "email" },
    { name: "phone", label: "Телефон" },
  ],
  opportunities: [
    { name: "title", label: "Название сделки", required: true },
    { name: "accountId", label: "Компания", required: true, kind: "select" },
    { name: "contactId", label: "Контакт", kind: "select" },
    { name: "stageCode", label: "Стадия", required: true, kind: "select" },
    { name: "amount", label: "Сумма, ₽" },
    { name: "lostReason", label: "Причина проигрыша", kind: "textarea" },
  ],
};

export type Choices = {
  accountChoices: { id: string; name: string }[];
  contactChoices: { id: string; name: string; accountId: string }[];
  stageChoices: { code: string; name: string; status: OpportunityStatus }[];
};

function options(labels: Record<string, string>): Option[] {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}

export function fieldOptions(choices: Choices): Record<string, Option[]> {
  return {
    source: options(sourceLabels),
    status: options(leadStatusLabels),
    accountId: choices.accountChoices.map(({ id, name }) => ({ value: id, label: name })),
    contactId: choices.contactChoices.map(({ id, name }) => ({ value: id, label: name })),
    stageCode: choices.stageChoices.map(({ code, name }) => ({ value: code, label: name })),
  };
}
