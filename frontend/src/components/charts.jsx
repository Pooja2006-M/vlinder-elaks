import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const tick = { fill: "var(--mute)", fontSize: 12 };
const tip = { contentStyle: { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 8, color: "var(--fg)" }, cursor: { fill: "var(--soft)" } };

export function WeeklyChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis dataKey="day" tick={tick} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} width={28} />
        <Tooltip {...tip} formatter={(v) => [v, "Tasks completed"]} />
        <Bar dataKey="completed" fill="#0e8f7e" radius={[5, 5, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function GoalBars({ data }) {
  const rows = data.map((g) => ({ ...g, name: g.title.length > 18 ? g.title.slice(0, 17) + "…" : g.title }));
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, rows.length * 44)}>
      <BarChart data={rows} layout="vertical" margin={{ left: 8 }}>
        <XAxis type="number" domain={[0, 100]} tick={tick} axisLine={false} tickLine={false} unit="%" />
        <YAxis type="category" dataKey="name" tick={tick} axisLine={false} tickLine={false} width={120} />
        <Tooltip {...tip} formatter={(v) => [`${v}%`, "Complete"]} />
        <Bar dataKey="percent" fill="#0e8f7e" radius={[0, 5, 5, 0]} barSize={16} background={{ fill: "var(--soft)", radius: 5 }} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusPie({ data }) {
  const rows = [
    { name: "To do", value: data.todo, color: "#8aa0ad" },
    { name: "In progress", value: data.in_progress, color: "#d99a2b" },
    { name: "Done", value: data.done, color: "#0e8f7e" },
  ];
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={rows} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
          {rows.map((r) => <Cell key={r.name} fill={r.color} />)}
        </Pie>
        <Tooltip {...tip} />
      </PieChart>
    </ResponsiveContainer>
  );
}
