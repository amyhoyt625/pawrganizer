// ===========================================
// FILE: pages/index.js (UPDATED)
// ===========================================

import Image from "next/image";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "../components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function Home() {
  return (
    <div className={`${geistSans.variable} ${geistMono.variable} min-h-screen`}>
      <Navbar />
      
      <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-[calc(100vh-64px)] p-8 pb-20 gap-16 sm:p-20">
        <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
          <h1 className="text-4xl font-bold text-red-600">
            Welcome to Pawganizer
          </h1>
          <p className="text-lg text-gray-700 max-w-2xl">
            Consolidate your all your Northeastern events in one place.
            Get AI-powered recommendations on which events to attend based on your schedule.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
              <h3 className="text-xl font-semibold mb-2">Smart Calendar</h3>
              <p className="text-gray-600">
                View all your classes, events, and deadlines in one unified google calendar.
              </p>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
              <h3 className="text-xl font-semibold mb-2"> All Events</h3>
              <p className="text-gray-600">
                Discover events from all across NEU's Boston Campus.
              </p>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
              <h3 className="text-xl font-semibold mb-2"> Favorite Events/Orgs</h3>
              <p className="text-gray-600">
                Centralize all your NEU favorite events and organizations.
              </p>
            </div>

            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
              <h3 className="text-xl font-semibold mb-2">AI Assistant</h3>
              <p className="text-gray-600">
                Get personalized recommendations about events based on your workload.
              </p>
            </div>

          </div>
        </main>
        
        <footer className="row-start-3 flex gap-6 flex-wrap items-center justify-center text-gray-500 text-sm">
          <span>Made for Northeastern Students</span>
          <span>•</span>
          <span>Hackathon 2025</span>
        </footer>
      </div>
    </div>
  );
}