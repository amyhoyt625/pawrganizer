import { useState } from "react";
import Navbar from "@/components/Navbar";
import KhouryEvents from "./KhouryEvents";
import CareerEvents from "./CareerEvents";
import GeneralEvents from "./GeneralEvents";

export default function Events() {
  const [activeTab, setActiveTab] = useState("khoury");

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="max-w-7xl mx-auto px-8 py-12">
        <h1 className="text-4xl font-bold text-red mb-8">Events</h1>
        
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
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === "khoury" && <KhouryEvents />}
          {activeTab === "career" && <CareerEvents />}
          {activeTab === "general" && <GeneralEvents />}
        </div>
      </div>
    </div>
  );
}