import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { moscowDate } from "@/lib/calendar";
import { db } from "@/lib/db";
import { RequestError } from "@/lib/http";

export type ActivityOwner = "leads" | "opportunities";

function ownerFilter(owner: ActivityOwner, id: string) {
  return owner === "leads" ? { leadId: id } : { opportunityId: id };
}

const text = z.string().trim().min(1, "Заполните поле.").max(2000, "Максимум 2000 символов.");
const done = z.boolean("Укажите признак выполнения.");
const activitySchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("note"), text }),
  z.object({ type: z.literal("task"), text, dueDate: z.iso.date("Укажите календарную дату."), done }),
]);

export async function createActivity(owner: ActivityOwner, id: string, input: unknown) {
  const data = activitySchema.parse(input);
  const ownerRecord = owner === "leads" ? await db.lead.findUnique({ where: { id }, select: { id: true } })
    : await db.opportunity.findUnique({ where: { id }, select: { id: true } });
  if (!ownerRecord) throw new RequestError("Владелец активности не найден.", 404);
  return db.activity.create({
    data: {
      type: data.type,
      text: data.text,
      ...ownerFilter(owner, id),
      ...(data.type === "task" && { dueDate: new Date(`${data.dueDate}T00:00:00Z`), done: data.done }),
    },
    select: { id: true },
  });
}

export async function setTaskDone(owner: ActivityOwner, id: string, activityId: string, input: unknown) {
  const data = z.object({ done }).parse(input);
  const result = await db.activity.updateMany({
    where: { id: activityId, type: "task", ...ownerFilter(owner, id) },
    data,
  });
  if (!result.count) throw new RequestError("Задача не найдена в этой карточке.", 404);
}

export function listActivities(owner: ActivityOwner, id: string) {
  return db.activity.findMany({
    where: ownerFilter(owner, id), orderBy: [{ createdAt: "desc" }, { id: "asc" }],
  });
}

export function overdueTasksWhere(today = moscowDate()): Prisma.ActivityWhereInput {
  return { type: "task", done: false, dueDate: { lt: today } };
}
