import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { getStats } from "../api/client";

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-3xl font-bold">{value}</div>
    </div>
  );
}

export default function Analytics() {
  const { code } = useParams();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getStats(code)
      .then(setStats)
      .catch(() => setError("Link not found."));
  }, [code]);

  if (error)
    return (
      <p className="text-slate-500">
        {error}{" "}
        <Link to="/dashboard" className="text-indigo-600 underline">
          Back to dashboard
        </Link>
      </p>
    );
  if (!stats) return <p className="text-slate-400">Loading…</p>;

  return (
    <div>
      <Link to="/dashboard" className="text-sm text-indigo-600">
        ← All links
      </Link>
      <h1 className="mt-2 text-2xl font-bold">/{code}</h1>
      <a
        href={stats.link.short_url}
        target="_blank"
        rel="noreferrer"
        className="text-sm text-slate-500 underline"
      >
        → {stats.link.original_url}
      </a>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Stat label="Total clicks" value={stats.total_clicks} />
        <Stat label="Active days" value={stats.clicks_by_day.length} />
        <Stat label="Referrers" value={stats.top_referrers.length} />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 font-semibold">Clicks over time</h2>
        {stats.clicks_by_day.length === 0 ? (
          <p className="text-sm text-slate-400">No clicks yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={stats.clicks_by_day}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
              <XAxis dataKey="day" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#4f46e5"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 font-semibold">Top referrers</h2>
        {stats.top_referrers.length === 0 ? (
          <p className="text-sm text-slate-400">No referrers yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {stats.top_referrers.map((r, i) => (
              <li key={i} className="flex justify-between py-2 text-sm">
                <span className="truncate text-slate-600">{r.referrer}</span>
                <span className="font-semibold">{r.count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
