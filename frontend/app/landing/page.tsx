"use client";
import Image from "next/image";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-white font-bold">CS</div>
              <div>
                <h1 className="text-lg font-semibold leading-6">CommunitySafe</h1>
                <p className="text-sm text-gray-500">Privacy-first community safety hub</p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-6 text-sm">
              <Link href="/features" className="hover:text-indigo-600">Features</Link>
              <Link href="#how-it-works" className="hover:text-indigo-600">How it works</Link>
              <Link href="#resources" className="hover:text-indigo-600">Resources</Link>
              <Link href="/login" className="px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm text-sm">Sign in</Link>
            </nav>

            <div className="md:hidden">
              {/* Mobile menu placeholder */}
              <button aria-label="Open menu" className="p-2 rounded-md hover:bg-gray-100">☰</button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-6 lg:px-8 py-16 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-extrabold tracking-tight">Build safer communities — responsibly.</h2>
            <p className="mt-6 text-lg text-gray-600">CommunitySafe helps neighbors share reports, get verified alerts, and access safety resources — with strong privacy protections and opt-in controls. We do not perform invasive identification or automatic face-matching against local populations.</p>

            <div className="mt-8 flex gap-4">
              <Link href="/getStarted" className="inline-flex items-center justify-center px-5 py-3 bg-indigo-600 text-white rounded-md shadow hover:bg-indigo-700">Get started</Link>
              <a href="#learn-more" className="inline-flex items-center justify-center px-5 py-3 border border-gray-200 rounded-md text-gray-700">Learn more</a>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="p-4 bg-white rounded-lg shadow-sm">
                <h4 className="font-semibold">Anonymous reports</h4>
                <p className="text-sm text-gray-500">Submit tips without exposing your identity.</p>
              </div>
              <div className="p-4 bg-white rounded-lg shadow-sm">
                <h4 className="font-semibold">Verified alerts</h4>
                <p className="text-sm text-gray-500">Receive neighborhood-safe notifications.</p>
              </div>
              <div className="p-4 bg-white rounded-lg shadow-sm">
                <h4 className="font-semibold">Local resources</h4>
                <p className="text-sm text-gray-500">Access safety and legal guidance.</p>
              </div>
            </div>
          </div>

          <div className="order-first lg:order-last">
  <div className="relative p-6">

    {/* Main Card */}
    <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">
      <h4 className="font-semibold text-lg">AI Analysis Pipeline</h4>

      <div className="space-y-3 text-sm text-gray-600">
        <div className="flex justify-between">
          <span>Face Generation</span>
          <span className="text-indigo-600 font-medium">Active</span>
        </div>
        <div className="flex justify-between">
          <span>Database Filtering</span>
          <span className="text-indigo-600 font-medium">Processing</span>
        </div>
        <div className="flex justify-between">
          <span>Similarity Matching</span>
          <span className="text-green-600 font-medium">Completed</span>
        </div>
      </div>
    </div>

    {/* Floating Cards */}
    <div className="absolute -top-6 -left-6 bg-white shadow-md rounded-lg p-4 text-xs">
      <p className="font-medium">Matches Found</p>
      <p className="text-indigo-600 text-lg font-bold">12</p>
    </div>

    <div className="absolute -bottom-6 -right-6 bg-white shadow-md rounded-lg p-4 text-xs">
      <p className="font-medium">Confidence</p>
      <p className="text-green-600 text-lg font-bold">0.87</p>
    </div>

  </div>
</div>
        </section>

        {/* Features */}
        <section id="features" className="border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
            <h3 className="text-2xl font-semibold">Key features</h3>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <FeatureCard title="Community Reports" desc="Structured reporting form with optional attachments, moderated by volunteers." />
              <FeatureCard title="Event Alerts" desc="Publish time-bound alerts to verified subscribers in your chosen region." />
              <FeatureCard title="Privacy Controls" desc="Users control what they share — opt-in only, with clear retention policies." />
              <FeatureCard title="Resource Directory" desc="Contact info for local shelters, legal aid, and emergency services." />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
          <h3 className="text-2xl font-semibold">How it works</h3>
          <ol className="mt-6 space-y-4 list-decimal list-inside text-gray-700">
            <li>Community members submit reports with text, photos, and location (optional).</li>
            <li>Moderators review reports and flag verified alerts.</li>
            <li>Alerts are pushed to subscribers who opt in to the specific region.</li>
            <li>All data is stored with retention limits and clear consent records.</li>
          </ol>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="text-lg font-semibold">CommunitySafe</h4>
            <p className="mt-2 text-sm text-gray-500">A privacy-first approach to neighborhood safety. Built with care for people's rights and dignity.</p>
          </div>

          <div className="flex flex-col">
            <h5 className="font-medium">Product</h5>
            <nav className="mt-2 flex flex-col gap-2 text-sm text-gray-600">
              <Link href="#features">Features</Link>
              <Link href="#how-it-works">How it works</Link>
              <Link href="#resources">Resources</Link>
            </nav>
          </div>

          <div>
            <h5 className="font-medium">Legal</h5>
            <nav className="mt-2 flex flex-col gap-2 text-sm text-gray-600">
              <Link href="/privacy">Privacy policy</Link>
              <Link href="/terms">Terms of use</Link>
            </nav>
          </div>
        </div>

        <div className="border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 text-sm text-gray-500 flex justify-between items-center">
            <span>© {new Date().getFullYear()} CommunitySafe</span>
            <span>Designed with privacy & consent in mind</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="p-4 bg-white rounded-lg shadow-sm">
      <h4 className="font-semibold">{title}</h4>
      <p className="mt-2 text-sm text-gray-500">{desc}</p>
    </div>
  );
}

/*
  NOTE: This landing page intentionally avoids providing or suggesting any implementation
  of face recognition, automated suspect identification, or mass location-based matching.
  If your project is for academic research or law enforcement, make sure you have the
  necessary legal authorizations and consider partnering with privacy and civil-rights experts.

  If you'd like, I can now:
  - convert this into a Next.js `app/page.tsx` file with TypeScript props and metadata,
  - create additional privacy-first pages (Report form, Resources, Moderator dashboard) OR
  - help structure a secure backend that focuses on consented, anonymized reporting (without any face identification).
*/
