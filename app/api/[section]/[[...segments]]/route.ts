import { convertLead } from "@/lib/conversion";
import { isEntity } from "@/lib/entities";
import { handleError, readJson, RequestError } from "@/lib/http";
import { deleteRecord, idSchema, moveDeal, saveRecord } from "@/lib/records";

type Context = { params: Promise<{ section: string; segments?: string[] }> };

export async function POST(request: Request, { params }: Context) {
  try {
    const { section, segments } = await params;
    if (section === "leads" && segments?.length === 2 && segments[1] === "convert") {
      return Response.json(await convertLead(idSchema.parse(segments[0]), await readJson(request)), { status: 201 });
    }
    if (!isEntity(section) || segments?.length) throw new RequestError("Маршрут не найден.", 404);
    return Response.json({ id: (await saveRecord(section, await readJson(request))).id }, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { section, segments } = await params;
    if (section === "opportunities" && segments?.length === 2 && segments[1] === "stage") {
      const id = idSchema.parse(segments[0]);
      await moveDeal(id, await readJson(request));
      return Response.json({ id });
    }
    if (!isEntity(section) || segments?.length !== 1) throw new RequestError("Маршрут не найден.", 404);
    const id = idSchema.parse(segments[0]);
    await saveRecord(section, await readJson(request), id);
    return Response.json({ id });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const { section, segments } = await params;
    if (!isEntity(section) || segments?.length !== 1) throw new RequestError("Маршрут не найден.", 404);
    await deleteRecord(section, idSchema.parse(segments[0]));
    return new Response(null, { status: 204 });
  } catch (error) {
    return handleError(error);
  }
}
