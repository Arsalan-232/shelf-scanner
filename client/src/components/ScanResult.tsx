import type { Scan } from "../types";

export default function ScanResult({ scan }: { scan: Scan }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">
          Books found{" "}
          <span className="text-sm font-normal text-stone-500">
            ({scan.books.length})
          </span>
        </h2>
        {scan.books.length === 0 ? (
          <p className="mt-3 text-stone-500">
            No readable titles found. Try a sharper, well-lit photo.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {scan.books.map((b, i) => (
              <li key={i} className="border-b border-stone-100 pb-2 last:border-0">
                <p className="font-medium">{b.title}</p>
                {b.author && <p className="text-sm text-stone-500">{b.author}</p>}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-stone-400">
          Read via {scan.method === "gemini-vision" ? "Gemini vision" : "OCR + Gemini"}
        </p>
      </section>

      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Recommended for you</h2>
        {scan.recommendations.length === 0 ? (
          <p className="mt-3 text-stone-500">No recommendations yet.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {scan.recommendations.map((r, i) => (
              <li key={i}>
                <p className="font-medium">{r.title}</p>
                {r.author && <p className="text-sm text-stone-600">{r.author}</p>}
                {r.reason && <p className="mt-0.5 text-sm text-stone-700">{r.reason}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
