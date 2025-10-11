
// ===========================================
// FILE: components/Navbar.js
// ===========================================

import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="bg-red-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-bold hover:text-gray-200 transition">
              🎓 NEU Calendar
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="flex space-x-8">
            <Link href="/" className="hover:text-gray-200 transition font-medium">
              Home
            </Link>
            <Link href="/calendar" className="hover:text-gray-200 transition font-medium">
              Calendar
            </Link>
            <Link href="/clubs" className="hover:text-gray-200 transition font-medium">
              Events
            </Link>
            <Link href="/favorites" className="hover:text-gray-200 transition font-medium">
              My Schedule
            </Link>
            <Link href="/chatbot" className="hover:text-gray-200 transition font-medium">
              AI Assistant
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
