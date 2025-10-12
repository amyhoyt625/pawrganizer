import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import Navbar from "../Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function HomePage() {
  return (
    <div className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-cream`}>
      <Navbar />
      
      <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-[calc(100vh-64px)] p-8 pb-20 gap-16 sm:p-20">
        <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
          <h1 className="text-5xl font-bold text-red">
            Welcome to Pawrganizer 🐾
          </h1>
          <p className="text-lg text-light-blue max-w-2xl">
            Consolidate your all your Northeastern events in one place.
            Get AI-powered recommendations on which events to attend based on your schedule.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <Link href="/calendar" className="border border-light-green rounded-lg p-6 hover:shadow-lg transition cursor-pointer block">
              <h3 className="text-xl font-semibold mb-2 text-blue">My Calendar</h3>
              <p className="text-light-blue">
                View all your classes, events, and deadlines in one unified google calendar.
              </p>
            </Link>
            
            <Link href="/events" className="border border-light-green rounded-lg p-6 hover:shadow-lg transition cursor-pointer block">
              <h3 className="text-xl font-semibold mb-2 text-blue"> All Events</h3>
              <p className="text-light-blue">
                Discover events from all across NEU's Boston Campus.
              </p>
            </Link>
            
            <Link href="/favorites" className="border border-light-green rounded-lg p-6 hover:shadow-lg transition cursor-pointer block">
              <h3 className="text-xl font-semibold mb-2 text-blue"> Favorite Events/Orgs</h3>
              <p className="text-light-blue">
                Centralize all your favorite NEU events and organizations.
              </p>
            </Link>

            <Link href="/chatbot" className="border border-light-green rounded-lg p-6 hover:shadow-lg transition cursor-pointer block">
              <h3 className="text-xl font-semibold mb-2 text-blue">AI Assistant</h3>
              <p className="text-light-blue">
                Get personalized recommendations about events based on your workload.
              </p>
            </Link>
          </div>
        </main>
        
        <footer className="row-start-3 flex gap-6 flex-wrap items-center justify-center text-gray-500 text-sm">
          <span>Made for Northeastern Students</span>
        </footer>
      </div>
    </div>
  );
}