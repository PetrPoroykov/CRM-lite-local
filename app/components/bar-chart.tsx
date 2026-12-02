"use client";

import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

export function BarChart({ title, labels, values, color }: {
  title: string; labels: string[]; values: number[]; color: string;
}) {
  return (
    <div className="chart">
      <Bar
        aria-label={`${title}. ${labels.map((label, index) => `${label} — ${values[index]}`).join(", ")}`}
        role="img"
        data={{
          labels,
          datasets: [{ label: "Количество", data: values, backgroundColor: color, borderRadius: 4, maxBarThickness: 25 }],
        }}
        options={{
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          scales: { x: { beginAtZero: true, ticks: { precision: 0 } }, y: { grid: { display: false } } },
        }}
      />
    </div>
  );
}
