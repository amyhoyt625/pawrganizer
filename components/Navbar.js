// ===========================================
// FILE: components/Navbar.js
// ===========================================

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/router";

export default function Navbar() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  const handleSignIn = () => {
    router.push("/login");
  };

  return (
    <nav className="bg-red text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link
              href="/"
              className="text-2xl font-bold hover:text-gray-200 transition"
            >
              🐾 Pawrganizer
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-8">
            <Link
              href="/"
              className="hover:text-gray-200 transition font-medium"
            >
              Home
            </Link>

            <Link
              href="/events"
              className="hover:text-gray-200 transition font-medium"
            >
              Events
            </Link>

            {/* Protected Links - Only show when logged in */}
            {status === "authenticated" && (
              <>
                <Link
                  href="/calendar"
                  className="hover:text-gray-200 transition font-medium"
                >
                  Calendar
                </Link>

                <Link
                  href="/favorites"
                  className="hover:text-gray-200 transition font-medium"
                >
                  Favorites
                </Link>

                <Link
                  href="/chatbot"
                  className="hover:text-gray-200 transition font-medium"
                >
                  AI Assistant
                </Link>

                {/* User Profile Section */}
                <div className="flex items-center space-x-4 ml-4 pl-4 border-l border-gray-200">
                  {session.user?.image && (
                    <img
                      src={session.user.image}
                      alt="Profile"
                      className="w-8 h-8 rounded-full"
                    />
                  )}
                  <span className="text-sm font-medium">
                    {session.user?.name?.split(" ")[0]}
                  </span>
                  <button
                    onClick={handleSignOut}
                    className="px-4 py-2 bg-white text-red-600 rounded-md hover:bg-gray-100 transition font-medium text-sm"
                  >
                    Logout
                  </button>
                </div>
              </>
            )}

            {/* Login Button - Only show when not logged in */}
            {status === "unauthenticated" && (
              <button
                onClick={handleSignIn}
                className="px-4 py-2 bg-white text-red-600 rounded-md hover:bg-gray-100 transition font-medium"
              >
                Login
              </button>
            )}

            {/* Loading state */}
            {status === "loading" && (
              <div className="px-4 py-2">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
