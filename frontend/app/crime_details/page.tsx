"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type Match = {
  filename: string;
  full_path: string;
  similarity: number;
};  

export default function CrimeDetailsPage() {
  const [stateValue, setStateValue] = useState("");
  const [region, setRegion] = useState("");
  const [pincode, setPincode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setMatches([]);

    if (!stateValue.trim() || !region.trim() || !pincode.trim()) {
      setMessage("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:8001/match_by_area", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          state: stateValue,
          region,
          pincode,
          query_image_path:
            "C:\\Users\\prabh\\code\\CrimeSuspect\\generation\\image1.png",
          threshold: 0.5,
        }),
      });

      const data = await res.json().catch(() => ({} as any));

      if (!res.ok) {
        console.error("Backend error:", res.status, data);
        setMessage(data.error || `Server error (${res.status})`);
        return;
      }

      if (data.error) {
        setMessage(data.error);
        setMatches([]);
        return;
      }

      setMatches(data.matches || []);
      // Removed the success message that showed directory path
    } catch (err: any) {
      console.error("Fetch failed:", err);
      setMessage("Failed to reach backend. Is the server running on port 8001?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />

      <main className="min-h-[calc(100vh-140px)] bg-gradient-to-br from-blue-50/40 to-slate-900/5 py-10 px-4 flex justify-center items-center">
        <div className="w-full max-w-6xl bg-white rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-200/70 p-6 md:p-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Crime Area Details
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Enter the area where the crime occurred. This will be used to filter
            suspects by location and run face similarity against{" "}
            <span className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">
              image1.png
            </span>
            .
          </p>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* State */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">
                State
              </label>
              <input
                type="text"
                placeholder="e.g. West Virginia"
                value={stateValue}
                onChange={(e) => setStateValue(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>

            {/* Region */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">
                Region / City / Locality
              </label>
              <input
                type="text"
                placeholder="e.g. Ericview"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>

            {/* Pincode */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">
                Pincode
              </label>
              <input
                type="text"
                placeholder="e.g. 500123"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                maxLength={6}
                className="w-full max-w-xs rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>

            {/* Actions */}
            <div className="mt-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <button
                type="submit"
                disabled={loading}
                className={`inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-md transition 
                  ${
                    loading
                      ? "bg-slate-400 cursor-not-allowed shadow-none"
                      : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/30"
                  }`}
              >
                {loading ? "Running similarity..." : "Run Similarity Search"}
              </button>

              <p className="text-xs text-slate-500">
                Uses this area + generated face to find suspects with similarity{" "}
                <span className="font-semibold">≥ 0.5</span>.
              </p>
            </div>

            {/* Only show error messages, not success messages */}
            {message && (
              <p className="mt-2 text-sm text-red-600">
                {message}
              </p>
            )}
          </form>

          {/* Results - Image Grid */}
          {matches.length > 0 && (
            <div className="mt-6 border-t border-slate-200 pt-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">
                Matching Suspects ({matches.length})
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {matches.map((m, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    {/* Image */}
                    <div className="relative w-full h-48 bg-slate-100">
                      <img
                        src={`http://localhost:8001/get_image?path=${encodeURIComponent(
                          m.full_path
                        )}`}
                        alt={`Suspect ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          if (target.src.includes('data:image/svg')) return;
                          target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect fill='%23e2e8f0' width='200' height='200'/%3E%3Ctext fill='%23475569' font-family='sans-serif' font-size='14' x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle'%3EImage Error%3C/text%3E%3C/svg%3E";
                          target.onerror = null;
                        }}
                      />
                      
                      {/* Similarity Badge */}
                      <div className="absolute top-2 right-2 bg-blue-600 text-white text-xs font-mono px-2 py-1 rounded-full shadow-lg">
                        {(m.similarity * 100).toFixed(1)}%
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-3">
                      <p className="text-sm font-medium text-slate-900">
                        Suspect {idx + 1}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Similarity: {m.similarity.toFixed(3)}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400 truncate" title={m.filename}>
                        {m.filename}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
