import { useCallback, useEffect, useState, type FormEvent } from "react";
import UploadZone from "./components/UploadZone";
import ScanResult from "./components/ScanResult";
import History from "./components/History";
import {
  fetchCurrentUser, fetchHistory, fetchScan, loginAccount, logoutAccount,
  registerAccount, removeScan, uploadScan,
} from "./services/api";
import type { Scan, ScanSummary, User } from "./types";
import { motion } from "framer-motion";
import FloatingBooks from "./components/FloatingBooks";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scan, setScan] = useState<Scan | null>(null);
  const [history, setHistory] = useState<ScanSummary[]>([]);

  const loadHistory = useCallback(async () => {
    try { setHistory(await fetchHistory()); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load scan history."); }
  }, []);

  useEffect(() => {
    fetchCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  useEffect(() => {
    if (user) loadHistory();
  }, [user, loadHistory]);

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const signedIn = authMode === "register"
        ? await registerAccount({ name, email, password })
        : await loginAccount({ email, password });
      setUser(signedIn);
      setPassword("");
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : "Could not sign in.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    try { await logoutAccount(); }
    finally {
      setUser(null);
      setHistory([]);
      setScan(null);
      setError(null);
    }
  }

  async function handleScan(file: File) {
    setLoading(true);
    setError(null);
    try {
      setScan(await uploadScan(file));
      loadHistory();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally { setLoading(false); }
  }

  async function handleOpen(id: number) {
    try {
      setScan(await fetchScan(id));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) { setError(e instanceof Error ? e.message : "Could not open scan"); }
  }

  async function handleDelete(id: number) {
    try {
      await removeScan(id);
      if (scan?.id === id) setScan(null);
      loadHistory();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not delete scan"); }
  }

  if (checkingSession) {
    return <main className="grid min-h-screen place-items-center px-4"><p className="text-stone-600">Checking your session…</p></main>;
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#f5f3ed] p-4 md:p-8">
        <div className="mx-auto grid min-h-[90vh] max-w-7xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">

          {/* LEFT SIDE */}
          <section className="relative flex flex-col justify-between overflow-hidden bg-[#102d28] p-8 text-white md:p-12">

            <div className="relative z-10">
              <p className="text-xl font-bold tracking-wide">
                📚 AI POWERED SHELF SCANNER
              </p>
              <p className="mt-2 text-sm text-emerald-200">
                YOUR PERSONAL AI LIBRARY
              </p>
            </div>

            <div className="relative z-10">
              <motion.h1
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="text-4xl font-bold leading-tight md:text-5xl"
              >
                Every book has
                <br />
                a story.
                <br />
                <span className="text-emerald-300">
                  Discover yours.
                </span>
              </motion.h1>

              <p className="mt-5 max-w-md text-base leading-7 text-emerald-100/80">
                Scan your bookshelf with AI, discover hidden titles,
                and build your personal digital library.
              </p>
            </div>

            <FloatingBooks />

            <p className="relative z-10 text-xs tracking-wider text-emerald-200/60">
              READ MORE. DISCOVER MORE.
            </p>
          </section>

          {/* RIGHT SIDE */}
          <section className="flex items-center justify-center px-6 py-12 md:px-12">
            <div className="w-full max-w-md">

              <motion.div
                initial={{ opacity: 0, x: 25 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">
                  Welcome to AI Powered Shelf Scanner
                </p>

                <h2 className="mt-3 text-3xl font-bold tracking-tight text-stone-900">
                  {authMode === "login"
                    ? "Welcome back"
                    : "Create your account"}
                </h2>

                <p className="mt-3 text-stone-500">
                  {authMode === "login"
                    ? "Sign in to continue your reading journey."
                    : "Create an account and start exploring your library."}
                </p>

                <form className="mt-8 space-y-5" onSubmit={handleAuth}>

                  {authMode === "register" && (
                    <label className="block text-sm font-medium text-stone-700">
                      Full name
                      <input
                        required
                        minLength={2}
                        maxLength={80}
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-emerald-600 focus:bg-white"
                      />
                    </label>
                  )}

                  <label className="block text-sm font-medium text-stone-700">
                    Email address
                    <input
                      required
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-emerald-600 focus:bg-white"
                    />
                  </label>

                  <label className="block text-sm font-medium text-stone-700">
                    Password
                    <input
                      required
                      type="password"
                      minLength={8}
                      maxLength={72}
                      autoComplete={authMode === "register" ? "new-password" : "current-password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-emerald-600 focus:bg-white"
                    />

                    {authMode === "register" && (
                      <span className="mt-1 block text-xs text-stone-500">
                        Use at least 8 characters.
                      </span>
                    )}
                  </label>

                  {authError && (
                    <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                      {authError}
                    </p>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={authLoading}
                    className="w-full rounded-xl bg-[#174d40] px-4 py-3.5 font-semibold text-white shadow-lg transition hover:bg-[#103b32] disabled:opacity-60"
                  >
                    {authLoading
                      ? "Please wait..."
                      : authMode === "login"
                        ? "Sign in →"
                        : "Create account →"}
                  </motion.button>

                </form>

                <p className="mt-7 text-center text-sm text-stone-500">
                  {authMode === "login"
                    ? "New to AI Powered Shelf Scanner?"
                    : "Already have an account?"}{" "}

                  <button
                    className="font-semibold text-emerald-700 hover:underline"
                    onClick={() => {
                      setAuthMode(authMode === "login" ? "register" : "login");
                      setAuthError(null);
                    }}
                  >
                    {authMode === "login"
                      ? "Create an account"
                      : "Sign in"}
                  </button>
                </p>

              </motion.div>
            </div>
          </section>

        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI-Powered Shelf Scanner</h1>
          <p className="mt-1 text-stone-600">Photograph your bookshelf. We read the spines and suggest what to read next.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-stone-600">Signed in as <strong>{user.name}</strong></span>
          <button onClick={handleLogout} className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium hover:bg-stone-50">Sign out</button>
        </div>
      </header>
      <UploadZone loading={loading} onScan={handleScan} />
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}
      {scan && <ScanResult scan={scan} />}
      <History items={history} onOpen={handleOpen} onDelete={handleDelete} />
    </main>
  );
}
