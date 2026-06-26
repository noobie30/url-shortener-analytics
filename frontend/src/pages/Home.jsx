import { useState } from "react";
import { Link } from "react-router-dom";
import { shortenUrl } from "../api/client";

export default function Home() {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const data = await shortenUrl(url, title);
      setResult(data);
      setUrl("");
      setTitle("");
    } catch (err) {
      setError(
        err.response?.data?.original_url?.[0] ||
          err.response?.data?.detail ||
          "Could not shorten that URL. Check it and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(result.short_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">Shorten any link</h1>
        <p className="mt-2 text-slate-500">
          Paste a long URL, get a short one, and track every click.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <label className="block text-sm font-medium text-slate-700">
          Long URL
        </label>
        <input
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/very/long/path"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <label className="mt-4 block text-sm font-medium text-slate-700">
          Title <span className="text-slate-400">(optional)</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="My campaign link"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <button
          type="submit"
          disabled={loading}
          className="mt-5 w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Shortening…" : "Shorten URL"}
        </button>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </form>

      {result && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <p className="text-sm font-medium text-emerald-700">Your short link</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <a
              href={result.short_url}
              target="_blank"
              rel="noreferrer"
              className="text-lg font-semibold text-indigo-700 underline"
            >
              {result.short_url}
            </a>
            <button
              onClick={copy}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
            <Link
              to={`/analytics/${result.short_code}`}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white"
            >
              View analytics
            </Link>
          </div>
          <p className="mt-2 truncate text-xs text-slate-500">
            → {result.original_url}
          </p>
        </div>
      )}
    </div>
  );
}
