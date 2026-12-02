export const entities = {
  leads: { label: "Лиды", create: "Создать лид" },
  accounts: { label: "Компании", create: "Создать компанию" },
  contacts: { label: "Контакты", create: "Создать контакт" },
  opportunities: { label: "Сделки", create: "Создать сделку" },
};

export type Entity = keyof typeof entities;

export function isEntity(value: string): value is Entity {
  return Object.hasOwn(entities, value);
}

export const sourceLabels = {
  site: "Сайт",
  email: "Почта",
  phone: "Телефон",
  referral: "Рекомендация",
  manual: "Вручную",
};

export const leadStatusLabels = {
  new: "Новый",
  qualified: "Квалифицирован",
  converted: "Обработан",
  rejected: "Отклонён",
};

export const opportunityStatusLabels = {
  open: "Открыта",
  won: "Выиграна",
  lost: "Проиграна",
};

const currency = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 2, minimumFractionDigits: 0 });

export function rubles(amount: number) {
  return currency.format(amount);
}
