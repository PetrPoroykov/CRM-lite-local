import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./styles.css";

export const metadata: Metadata = {
  title: "CRM-lite",
  description: "CRM для агентства выставочных проектов",
};

const navigation = [
  ["Дашборд", "/dashboard"],
  ["Лиды", "/leads"],
  ["Компании", "/accounts"],
  ["Контакты", "/contacts"],
  ["Сделки", "/opportunities"],
  ["Воронка", "/pipeline"],
];

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">CRM-lite</Link>
          <nav aria-label="Разделы CRM">
            {navigation.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
