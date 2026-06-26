import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listLinks } from "../api/client";

export default function Dashboard() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listLinks()
      .then(setLinks)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Your links</h1>
      <p className="mt-1 text-slate-500">
        Every short link you've created, with live click counts.
      </p>

      {loading ? (
        <p className="mt-8 text-slate-400">Loading…</p>
      ) : links.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
          No links yet.{" "}
          <Link to="/" className="font-medium text-indigo-600 underline">
            Create your first one →
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Short</th>
                <th className="px-4 py-3 font-medium">Destination</th>
                <th className="px-4 py-3 font-medium text-right">Clicks</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {links.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <a
                      href={l.short_url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-indigo-700"
                    >
                      /{l.short_code}
                    </a>
                    {l.title && (
                      <div className="text-xs text-slate-400">{l.title}</div>
                    )}
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-slate-600">
                    {l.original_url}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {l.click_count}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/analytics/${l.short_code}`}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100"
                    >
                      Analytics
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
