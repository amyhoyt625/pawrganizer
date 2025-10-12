import { useState } from "react";
import Navbar from "@/components/Navbar";
import KhouryEvents from "./KhouryEvents";
import CareerEvents from "./CareerEvents";
import GeneralEvents from "./GeneralEvents";
import SpiritualEvents from "./SpiritualEvents";
import { useCalendarEvents } from "@/contexts/CalendarEventsContext";
import { useSession } from "next-auth/react";

export default function Events() {
  const [activeTab, setActiveTab] = useState("khoury");
  const { refreshCalendarEvents, isLoading } = useCalendarEvents();
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="max-w-7xl mx-auto px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-red">Events</h1>
          {session && (
            <button
              onClick={refreshCalendarEvents}
              disabled={isLoading}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-sm font-medium transition"
              title="Refresh calendar sync status"
            >
              {isLoading ? "Syncing..." : "🔄 Sync Calendar"}
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b border-light-green">
          <button
            onClick={() => setActiveTab("khoury")}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === "khoury"
                ? "text-red border-b-4 border-red"
                : "text-light-blue hover:text-blue"
            }`}
          >
            Khoury Events
          </button>

          <button
            onClick={() => setActiveTab("career")}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === "career"
                ? "text-red border-b-4 border-red"
                : "text-light-blue hover:text-blue"
            }`}
          >
            Career Events
          </button>

          <button
            onClick={() => setActiveTab("general")}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === "general"
                ? "text-red border-b-4 border-red"
                : "text-light-blue hover:text-blue"
            }`}
          >
            General Events
          </button>

          <button
            onClick={() => setActiveTab("spiritual")}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === "spiritual"
                ? "text-red border-b-4 border-red"
                : "text-light-blue hover:text-blue"
            }`}
          >
            Spiritual Events
          </button>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === "khoury" && <KhouryEvents />}
          {activeTab === "career" && <CareerEvents />}
          {activeTab === "general" && <GeneralEvents />}
          {activeTab === "spiritual" && <SpiritualEvents />}
        </div>
      </div>
    </div>
  );
}
