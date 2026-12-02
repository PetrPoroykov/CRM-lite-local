import Link from "next/link";

export default function Home() {
  return (
    <section className="panel">
      <h1>CRM-lite</h1>
      <p>Управление продажами выставочных проектов.</p>
      <Link className="button" href="/leads">Открыть лиды</Link>
    </section>
  );
}
