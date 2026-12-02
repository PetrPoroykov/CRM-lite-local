import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

export class RequestError extends Error {
  constructor(message: string, readonly status = 400, readonly fields?: Record<string, string>) {
    super(message);
  }
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new RequestError("Ожидается запрос в формате JSON.");
  }
}

export function handleError(error: unknown) {
  if (error instanceof RequestError) {
    return Response.json({ error: error.message, fields: error.fields }, { status: error.status });
  }
  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) {
      const name = issue.path[0];
      if (typeof name === "string" && !Object.hasOwn(fields, name)) fields[name] = issue.message;
    }
    return Response.json({ error: "Проверьте данные формы.", fields }, { status: 400 });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      return Response.json({ error: "Запись не найдена." }, { status: 404 });
    }
    if (error.code === "P2003") {
      return Response.json({ error: "Операция нарушает связь с другими записями." }, { status: 409 });
    }
  }
  console.error(error);
  return Response.json({ error: "Не удалось выполнить операцию." }, { status: 500 });
}
