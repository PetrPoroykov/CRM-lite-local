import { PrismaClient, type Prisma } from "@prisma/client";
import { moscowDate } from "../lib/calendar";

const prisma = new PrismaClient();
const today = moscowDate();

function day(offset: number) {
  const date = new Date(today);
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
}

const stages = [
  { code: "new", name: "Новая", position: 1, status: "open" },
  { code: "qualification", name: "Квалификация", position: 2, status: "open" },
  { code: "proposal", name: "Предложение", position: 3, status: "open" },
  { code: "won", name: "Выиграна", position: 4, status: "won" },
  { code: "lost", name: "Проиграна", position: 5, status: "lost" },
] satisfies Prisma.StageCreateInput[];

const accounts = [
  { id: "demo-alpha", name: "Альфа Технологии", notes: "Выставки промышленного оборудования" },
  { id: "demo-vector", name: "Вектор", notes: "Розничные бренд-зоны" },
  { id: "demo-forum", name: "Форум Групп", notes: "Деловые мероприятия" },
  { id: "demo-north", name: "Север", notes: "Городские пространства" },
];

const contacts = [
  { id: "demo-maria", name: "Мария Орлова", accountId: "demo-alpha", email: "maria@example.test" },
  { id: "demo-pavel", name: "Павел Юдин", accountId: "demo-alpha", email: "pavel@example.test" },
  { id: "demo-anna", name: "Анна Ким", accountId: "demo-vector", email: "anna@example.test" },
  { id: "demo-oleg", name: "Олег Волков", accountId: "demo-forum", email: "oleg@example.test" },
  { id: "demo-elena", name: "Елена Соколова", accountId: "demo-north", email: "elena@example.test" },
];

const opportunities: Prisma.OpportunityUncheckedCreateInput[] = [
  { id: "demo-alpha-stand", title: "Стенд Альфа", accountId: "demo-alpha", stageCode: "new", contactId: null, amount: null, lostReason: null },
  { id: "demo-vector-zone", title: "Бренд-зона Вектор", accountId: "demo-vector", stageCode: "new", contactId: "demo-anna", amount: 120000, lostReason: null },
  { id: "demo-forum-space", title: "Пространство делового форума", accountId: "demo-forum", stageCode: "qualification", contactId: "demo-oleg", amount: 180000, lostReason: null },
  { id: "demo-north-concept", title: "Концепция павильона Север", accountId: "demo-north", stageCode: "proposal", contactId: "demo-elena", amount: 300000, lostReason: null },
  { id: "demo-alpha-technology", title: "Альфа на Техноэкспо", accountId: "demo-alpha", stageCode: "won", contactId: "demo-maria", amount: 450000, lostReason: null },
  { id: "demo-vector-weekend", title: "Выездная экспозиция Вектор", accountId: "demo-vector", stageCode: "lost", contactId: "demo-anna", amount: 90000, lostReason: "Клиент отменил участие" },
];

const leads: Prisma.LeadUncheckedCreateInput[] = [
  { id: "demo-lead-stand", title: "Стенд для Промвыставки", source: "site", status: "new", companyName: "Промэкс", contactName: "Ирина Зайцева", venue: "Экспоцентр", workFormat: "Проектирование и застройка", createdAt: day(-1) },
  { id: "demo-lead-zone", title: "Летняя бренд-зона", source: "site", status: "new", companyName: "Спектр", contactName: "Кирилл Рудин", createdAt: day(-2) },
  { id: "demo-lead-email", title: "Дизайн стенда для фестиваля", source: "email", status: "qualified", budget: "До 250 000 ₽", timeline: "К концу месяца", createdAt: day(-3) },
  { id: "demo-lead-phone", title: "Демонтаж временного павильона", source: "phone", status: "rejected", workFormat: "Демонтаж", createdAt: day(-4) },
  { id: "demo-lead-referral", title: "Альфа на Техноэкспо", source: "referral", status: "converted", companyName: "Альфа Технологии", contactName: "Мария Орлова", convertedAccountId: "demo-alpha", convertedContactId: "demo-maria", convertedOpportunityId: "demo-alpha-technology", createdAt: day(-5) },
  { id: "demo-lead-manual", title: "Пространство для презентации", source: "manual", status: "new", companyName: "Маяк", contactName: "Никита Миронов", createdAt: day(-6) },
];

const activities: Prisma.ActivityUncheckedCreateInput[] = [
  { id: "demo-note-brief", type: "note", text: "Получили техническое задание", leadId: "demo-lead-stand" },
  { id: "demo-note-plan", type: "note", text: "Согласовали планировку", opportunityId: "demo-north-concept" },
  { id: "demo-task-call", type: "task", text: "Позвонить по заявке", leadId: "demo-lead-stand", dueDate: day(-2), done: false },
  { id: "demo-task-estimate", type: "task", text: "Отправить предварительную смету", opportunityId: "demo-alpha-stand", dueDate: day(-1), done: false },
  { id: "demo-task-layout", type: "task", text: "Запросить план площадки", leadId: "demo-lead-zone", dueDate: day(0), done: false },
  { id: "demo-task-approval", type: "task", text: "Подтвердить состав работ", opportunityId: "demo-forum-space", dueDate: day(0), done: false },
  { id: "demo-task-meeting", type: "task", text: "Назначить встречу по концепции", opportunityId: "demo-north-concept", dueDate: day(1), done: false },
  { id: "demo-task-receive", type: "task", text: "Получить референсы", leadId: "demo-lead-email", dueDate: day(-1), done: true },
];

async function seed() {
  await prisma.$transaction(async (tx) => {
    for (const stage of stages) {
      await tx.stage.upsert({ where: { code: stage.code }, create: stage, update: stage });
    }
    for (const account of accounts) {
      await tx.account.upsert({ where: { id: account.id }, create: account, update: account });
    }
    for (const contact of contacts) {
      await tx.contact.upsert({ where: { id: contact.id }, create: contact, update: { phone: null, ...contact } });
    }
    for (const opportunity of opportunities) {
      await tx.opportunity.upsert({ where: { id: opportunity.id }, create: opportunity, update: opportunity });
    }
    for (const lead of leads) {
      const data = {
        budget: null, venue: null, timeline: null, workFormat: null, companyName: null, contactName: null,
        convertedAccountId: null, convertedContactId: null, convertedOpportunityId: null, ...lead,
      };
      await tx.lead.upsert({ where: { id: data.id }, create: data, update: data });
    }
    for (const activity of activities) {
      const data = { leadId: null, opportunityId: null, dueDate: null, done: null, ...activity };
      await tx.activity.upsert({ where: { id: data.id }, create: data, update: data });
    }
  }, { timeout: 20000 });
}

seed()
  .then(() => console.log("Учебные данные CRM загружены."))
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
