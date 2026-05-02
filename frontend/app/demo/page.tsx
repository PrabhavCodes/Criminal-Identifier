"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [imgSrc, setImgSrc] = useState<string | null>("/hc.png");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!prompt.trim()) {
      setMessage("Please enter a description.");
      return;
    }

    setLoading(true);

    // Simulated backend
    setTimeout(() => {
      setImgSrc("/sample-face.png");
      setMessage("Sample image generated.");
      setLoading(false);
    }, 1200);
  }

  return (
    <>
      <Header />

      <main className="min-h-[calc(100vh-140px)] bg-gray-50 py-10 px-4 flex justify-center items-center">
        <div className="w-full max-w-6xl bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            AI Face Generator
          </h1>

          <p className="text-gray-600 text-sm mb-6">
            Enter a detailed face description — hair, skin tone, age, gender,
            facial features — and an AI-generated face will appear on the right.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            
            {/* LEFT SIDE */}
            <form onSubmit={handleGenerate} className="space-y-4">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={`Example:\nYoung South Indian male, light brown skin, short black hair, neutral expression, studio lighting, face only.`}
                rows={7}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none"
              />

              <button
                type="submit"
                disabled={loading}
                className={`w-full rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-md transition
                  ${
                    loading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
              >
                {loading ? "Generating..." : "Generate Face"}
              </button>

              {message && (
                <p
                  className={`text-sm ${
                    message.toLowerCase().includes("error")
                      ? "text-red-600"
                      : "text-green-600"
                  }`}
                >
                  {message}
                </p>
              )}
            </form>

            {/* RIGHT SIDE — CENTERED IMAGE */}
            <div className="flex items-center justify-center border border-gray-200 rounded-lg bg-gray-100 h-[400px] w-full overflow-hidden">
              {imgSrc ? (
                <img
                  src={imgSrc}
                  alt="Generated face"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="text-gray-400 text-sm text-center px-4">
                  Your generated face will appear here
                </span>
              )}
            </div>
          </div>

          {/* NEXT BUTTON */}
          {imgSrc && (
            <div className="text-right mt-6">
              <a
                href="/crime_details"
                className="inline-block bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 py-2 rounded-full shadow-md transition"
              >
                Continue ➜ Crime Details
              </a>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}