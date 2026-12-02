import { LeadSource, LeadStatus, OpportunityStatus, type Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { leadStatusLabels, opportunityStatusLabels, rubles, sourceLabels, type Entity } from "@/lib/entities";
import { RequestError } from "@/lib/http";

export const idSchema = z.string().trim().min(1, "Укажите запись.").max(100);
export const titleSchema = z.string().trim().min(1, "Заполните поле.").max(200, "Максимум 200 символов.");
const optionalText = z.string().trim().max(2000, "Максимум 2000 символов.").nullish().transform((value) => value || null);
const optionalId = z.union([idSchema, z.literal("")]).nullish().transform((value) => value || null);
const optionalEmail = z.string().trim().pipe(z.union([z.email("Укажите корректный email."), z.literal("")]))
  .nullish().transform((value) => value || null);
const amountSchema = optionalText.refine(
  (value) => value === null || /^\d{1,12}([.,]\d{1,2})?$/.test(value),
  "Укажите сумму от 0 до 999 999 999 999,99.",
).transform((value) => value?.replace(",", ".") ?? null);

const leadSchema = z.object({
  title: titleSchema,
  source: z.enum(LeadSource, "Выберите источник из списка."),
  status: z.enum(LeadStatus, "Выберите статус из списка."),
  budget: optionalText, venue: optionalText, timeline: optionalText, workFormat: optionalText,
  companyName: optionalText, contactName: optionalText,
});
const accountSchema = z.object({ name: titleSchema, notes: optionalText });
const contactSchema = z.object({
  name: titleSchema, accountId: idSchema, email: optionalEmail, phone: optionalText,
});
const opportunitySchema = z.object({
  title: titleSchema, accountId: idSchema, contactId: optionalId, stageCode: idSchema,
  amount: amountSchema, lostReason: optionalText,
});
const transitionSchema = z.object({
  stageCode: idSchema,
  contactId: optionalId.optional(),
  amount: amountSchema.optional(),
  lostReason: optionalText.optional(),
  updatedAt: z.iso.datetime().optional(),
});

type DealFields = Pick<z.output<typeof opportunitySchema>, "accountId" | "contactId" | "stageCode" | "amount" | "lostReason">;

async function checkDeal(fields: DealFields) {
  const [stage, account, contact] = await Promise.all([
    db.stage.findUnique({ where: { code: fields.stageCode } }),
    db.account.findUnique({ where: { id: fields.accountId }, select: { id: true } }),
    fields.contactId ? db.contact.findUnique({ where: { id: fields.contactId } }) : null,
  ]);
  const errors: Record<string, string> = {};
  if (!stage) errors.stageCode = "Стадия не найдена.";
  if (!account) errors.accountId = "Компания не найдена.";
  if (fields.contactId && contact?.accountId !== fields.accountId) {
    errors.contactId = "Укажите контакт этой компании.";
  } else if (stage?.status === "won" && !fields.contactId) {
    errors.contactId = "Для победы нужен контакт.";
  }
  if (stage?.status === "won" && fields.amount === null) errors.amount = "Для победы нужна сумма.";
  if (stage?.status === "lost" && !fields.lostReason) errors.lostReason = "Укажите причину проигрыша.";
  if (Object.keys(errors).length) throw new RequestError("Проверьте данные сделки.", 400, errors);
  return { ...fields, lostReason: stage?.status === "lost" ? fields.lostReason : null };
}

export async function moveDeal(id: string, input: unknown) {
  const change = transitionSchema.parse(input);
  const current = await db.opportunity.findUnique({ where: { id } });
  if (!current) throw new RequestError("Сделка не найдена.", 404);
  const conflict = new RequestError("Сделка уже изменилась. Обновите воронку.", 409);
  if (change.updatedAt && change.updatedAt !== current.updatedAt.toISOString()) throw conflict;
  const data = await checkDeal({
    accountId: current.accountId,
    stageCode: change.stageCode,
    contactId: change.contactId === undefined ? current.contactId : change.contactId,
    amount: change.amount === undefined ? current.amount?.toString() ?? null : change.amount,
    lostReason: change.lostReason === undefined ? current.lostReason : change.lostReason,
  });
  const updated = await db.opportunity.updateMany({
    where: { id, updatedAt: current.updatedAt, stageCode: current.stageCode },
    data,
  });
  if (!updated.count) throw conflict;
}

export async function saveRecord(entity: Entity, input: unknown, id?: string) {
  switch (entity) {
    case "leads": {
      const data = leadSchema.parse(input);
      if (!id) {
        if (data.status === "converted") throw new RequestError("Этот статус устанавливается при конвертации.");
        return db.lead.create({ data });
      }
      const statusFilter = data.status === "converted" ? "converted" : { not: "converted" as const };
      const result = await db.lead.updateMany({ where: { id, status: statusFilter }, data });
      if (result.count) return { id };
      if (!(await db.lead.findUnique({ where: { id }, select: { id: true } }))) {
        throw new RequestError("Лид не найден.", 404);
      }
      throw new RequestError("Статус «Обработан» меняется только при конвертации. Обновите карточку.", 409);
    }
    case "accounts": {
      const data = accountSchema.parse(input);
      return id ? db.account.update({ where: { id }, data }) : db.account.create({ data });
    }
    case "contacts": {
      const data = contactSchema.parse(input);
      if (!(await db.account.findUnique({ where: { id: data.accountId }, select: { id: true } }))) {
        throw new RequestError("Проверьте компанию контакта.", 400, { accountId: "Компания не найдена." });
      }
      if (!id) return db.contact.create({ data });
      const result = await db.contact.updateMany({
        where: { id, OR: [{ accountId: data.accountId }, { convertedLeads: { none: {} } }] }, data,
      });
      if (result.count) return { id };
      if (!(await db.contact.findUnique({ where: { id }, select: { id: true } }))) {
        throw new RequestError("Контакт не найден.", 404);
      }
      throw new RequestError("Контакт связан с результатом конвертации лида.", 409);
    }
    case "opportunities": {
      const { title, ...fields } = opportunitySchema.parse(input);
      const data = { title, ...(await checkDeal(fields)) };
      return id ? db.opportunity.update({ where: { id }, data }) : db.opportunity.create({ data });
    }
  }
}

export async function deleteRecord(entity: Entity, id: string) {
  switch (entity) {
    case "leads": return db.lead.delete({ where: { id } });
    case "accounts": return db.account.delete({ where: { id } });
    case "contacts": return db.contact.delete({ where: { id } });
    case "opportunities": return db.opportunity.delete({ where: { id } });
  }
}

export async function findRecord(entity: Entity, id: string) {
  switch (entity) {
    case "leads": return db.lead.findUnique({ where: { id } });
    case "accounts": return db.account.findUnique({ where: { id } });
    case "contacts": return db.contact.findUnique({ where: { id } });
    case "opportunities": return db.opportunity.findUnique({ where: { id } });
  }
}

export type RecordRow = { id: string; title: string; description?: string };

export type SearchParams = Record<string, string | string[] | undefined>;

const searchQuery = z.string().trim().max(200);

export function listFilters(entity: Entity, params: SearchParams, stages: { code: string }[]) {
  return {
    query: entity === "leads" ? undefined : searchQuery.safeParse(params.q).data,
    source: z.enum(LeadSource).safeParse(params.source).data,
    leadStatus: z.enum(LeadStatus).safeParse(params.status).data,
    stageCode: stages.find(({ code }) => code === params.stage)?.code,
    dealStatus: z.enum(OpportunityStatus).safeParse(params.status).data,
  };
}

export async function listRecords(entity: Entity, filters: ReturnType<typeof listFilters>): Promise<RecordRow[]> {
  const query = filters.query?.replace(/[\\%_]/g, "\\$&");
  const textMatch = query ? { contains: query, mode: "insensitive" as const } : undefined;
  switch (entity) {
    case "leads": {
      const leads = await db.lead.findMany({
        where: { source: filters.source, status: filters.leadStatus },
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      });
      return leads.map(({ id, title, source, status }) => ({
        id, title, description: `${sourceLabels[source]} · ${leadStatusLabels[status]}`,
      }));
    }
    case "accounts": {
      const accounts = await db.account.findMany({
        where: { name: textMatch }, orderBy: [{ name: "asc" }, { id: "asc" }],
      });
      return accounts.map(({ id, name }) => ({ id, title: name }));
    }
    case "contacts": {
      const contacts = await db.contact.findMany({
        where: { name: textMatch },
        orderBy: [{ name: "asc" }, { id: "asc" }], include: { account: { select: { name: true } } },
      });
      return contacts.map(({ id, name, account }) => ({ id, title: name, description: account.name }));
    }
    case "opportunities": {
      const opportunities = await db.opportunity.findMany({
        where: { title: textMatch, stageCode: filters.stageCode, stage: { status: filters.dealStatus } },
        orderBy: [{ updatedAt: "desc" }, { id: "asc" }], include: { stage: true },
      });
      return opportunities.map(({ id, title, stage, amount }) => ({
        id, title, description: [stage.name, opportunityStatusLabels[stage.status], amount === null ? null : rubles(amount.toNumber())]
          .filter(Boolean).join(" · "),
      }));
    }
  }
}

export const nameSelection = { id: true, name: true } satisfies Prisma.AccountSelect;

export function getStages() {
  return db.stage.findMany({ orderBy: { position: "asc" } });
}

export async function recordChoices(entity: Entity) {
  const accountChoices = entity === "contacts" || entity === "opportunities"
    ? await db.account.findMany({ select: nameSelection, orderBy: { name: "asc" } })
    : [];
  const [contactChoices, stageChoices] = entity === "opportunities"
    ? await Promise.all([
        db.contact.findMany({ select: { id: true, name: true, accountId: true }, orderBy: { name: "asc" } }),
        getStages(),
      ])
    : [[], []];
  return { accountChoices, contactChoices, stageChoices };
}
