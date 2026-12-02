import { z } from "zod";
import { db } from "@/lib/db";
import { RequestError } from "@/lib/http";
import { titleSchema } from "@/lib/records";

const baseFields = { companyName: titleSchema, contactName: titleSchema };
const conversionSchema = z.discriminatedUnion("createOpportunity", [
  z.object({ ...baseFields, createOpportunity: z.literal(false) }),
  z.object({ ...baseFields, createOpportunity: z.literal(true), opportunityTitle: titleSchema }),
]);

export async function convertLead(id: string, input: unknown) {
  const data = conversionSchema.parse(input);
  return db.$transaction(async (tx) => {
    // UPDATE takes a row lock and rechecks the predicate after a concurrent conversion commits.
    const claimed = await tx.lead.updateMany({
      where: { id, status: { not: "converted" } },
      data: { status: "converted", companyName: data.companyName, contactName: data.contactName },
    });
    if (!claimed.count) {
      const exists = await tx.lead.findUnique({ where: { id }, select: { id: true } });
      if (!exists) throw new RequestError("Лид не найден.", 404);
      throw new RequestError("Лид уже обработан. Обновите карточку.", 409);
    }

    const account = await tx.account.create({ data: { name: data.companyName } });
    const contact = await tx.contact.create({ data: { name: data.contactName, accountId: account.id } });
    const opportunity = data.createOpportunity ? await tx.opportunity.create({
      data: { title: data.opportunityTitle, accountId: account.id, contactId: contact.id, stageCode: "new" },
    }) : null;

    return tx.lead.update({
      where: { id },
      data: {
        convertedAccountId: account.id,
        convertedContactId: contact.id,
        convertedOpportunityId: opportunity?.id,
      },
      select: { id: true, convertedAccountId: true, convertedContactId: true, convertedOpportunityId: true },
    });
  });
}
