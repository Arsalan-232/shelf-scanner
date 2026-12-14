import { useEffect, useRef, useState } from "react";

interface Props {
  loading: boolean;
  onScan: (file: File) => void;
}

export default function UploadZone({ loading, onScan }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) setFile(f);
        }}
        className="flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 p-4 text-center transition hover:border-amber-500 hover:bg-amber-50/40"
      >
        {preview ? (
          <img
            src={preview}
            alt="Selected shelf"
            className="max-h-80 rounded-lg object-contain"
          />
        ) : (
          <>
            <p className="text-lg font-medium">Drop a photo of your bookshelf</p>
            <p className="mt-1 text-sm text-stone-500">
              or click to choose / take a photo (JPG, PNG, WebP, up to 10 MB)
            </p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </div>

      <button
        disabled={!file || loading}
        onClick={() => file && onScan(file)}
        className="mt-4 w-full rounded-xl bg-amber-600 px-4 py-3 font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Scanning… this can take up to a minute" : "Scan shelf"}
      </button>
    </div>
  );
}
