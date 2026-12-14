import { useCallback, useEffect, useState } from "react";
import UploadZone from "./components/UploadZone";
import ScanResult from "./components/ScanResult";
import History from "./components/History";
import { fetchHistory, fetchScan, removeScan, uploadScan } from "./services/api";
import type { Scan, ScanSummary } from "./types";

export default function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scan, setScan] = useState<Scan | null>(null);
  const [history, setHistory] = useState<ScanSummary[]>([]);

  const loadHistory = useCallback(async () => {
    try {
      setHistory(await fetchHistory());
    } catch {
      /* history is optional; the error banner covers real failures */
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleScan(file: File) {
    setLoading(true);
    setError(null);
    try {
      setScan(await uploadScan(file));
      loadHistory();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleOpen(id: number) {
    try {
      setScan(await fetchScan(id));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not open scan");
    }
  }

  async function handleDelete(id: number) {
    try {
      await removeScan(id);
      if (scan?.id === id) setScan(null);
      loadHistory();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete scan");
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">AI-Powered Shelf Scanner</h1>
        <p className="mt-1 text-stone-600">
          Photograph your bookshelf. We read the spines and suggest what to read next.
        </p>
      </header>

      <UploadZone loading={loading} onScan={handleScan} />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {scan && <ScanResult scan={scan} />}

      <History items={history} onOpen={handleOpen} onDelete={handleDelete} />
    </main>
  );
}
