import type { ScanSummary } from "../types";

interface Props {
  items: ScanSummary[];
  onOpen: (id: number) => void;
  onDelete: (id: number) => void;
}

export default function History({ items, onOpen, onDelete }: Props) {
  if (items.length === 0) return null;
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold">Past scans</h2>
      <ul className="mt-3 divide-y divide-stone-100">
        {items.map((s) => (
          <li key={s.id} className="flex items-center justify-between py-2">
            <button onClick={() => onOpen(s.id)} className="text-left hover:underline">
              <span className="font-medium">{s.image_name || `Scan #${s.id}`}</span>
              <span className="ml-2 text-sm text-stone-500">
                {s.book_count} books · {new Date(s.created_at).toLocaleString()}
              </span>
            </button>
            <button
              onClick={() => onDelete(s.id)}
              className="text-sm text-red-600 hover:underline"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
