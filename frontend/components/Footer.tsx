export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16">
      <div className="max-w-6xl mx-auto py-6 px-6 text-center text-gray-600 text-sm">
        © {new Date().getFullYear()} CrimeAI. All rights reserved.
      </div>
    </footer>
  );
}
