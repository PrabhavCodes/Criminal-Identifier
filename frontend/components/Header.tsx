"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex items-center justify-between py-4 px-6">
        <Link href="/" className="text-2xl font-bold text-indigo-600">
          CrimeAI
        </Link>
        <nav className="space-x-4">
          <Link href="/landing" className="text-gray-700 hover:text-indigo-600">
            Home
          </Link>
          <Link href="/crime-analysis" className="text-gray-700 hover:text-indigo-600">
            Crime Analysis
          </Link>
          
          <Button className="ml-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1 rounded-md">
            Sign In
          </Button>
        </nav>
      </div>
    </header>
  );
}
