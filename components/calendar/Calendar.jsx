import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";

export default function Calendar() {
  const { data: session, status } = useSession();
  const [calendarUrl, setCalendarUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    if (session?.accessToken) {
      // Set up the embedded calendar URL
      // Using the user's email from session to create the embed URL
      const email = session.user?.email;
      if (email) {
        // Create Google Calendar embed URL with parameters
        const baseUrl = "https://calendar.google.com/calendar/embed";
        const params = new URLSearchParams({
          src: email,
          ctz: "America/New_York", // Set to Boston timezone
          mode: "MONTH", // Month view
          showTitle: "0", // Hide the title
          showNav: "1", // Show navigation
          showDate: "1", // Show date
          showPrint: "0", // Hide print icon
          showTabs: "1", // Show tabs
          showCalendars: "0", // Hide calendar list
          showTz: "1", // Show timezone
          bgcolor: "%23ffffff", // White background
          wkst: "1", // Week starts on Sunday
        });
        setCalendarUrl(`${baseUrl}?${params.toString()}`);
      }

      // Fetch calendar events using Google Calendar API
      fetchCalendarEvents();
    }
  }, [session]);

  const fetchCalendarEvents = async () => {
    try {
      const response = await fetch("/api/calendar/events");
      if (response.ok) {
        const data = await response.json();
        setEvents(data.items || []);
      }
    } catch (error) {
      console.error("Error fetching calendar events:", error);
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Please sign in to view your calendar
            </h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-blue mb-2">My Calendar</h1>
          <p className="text-gray-600">
            View and manage your Google Calendar events
          </p>
        </div>

        {/* Google Calendar Embed */}
        <div className="bg-white rounded-lg shadow-lg p-4">
          {calendarUrl ? (
            <iframe
              src={calendarUrl}
              className="w-full rounded-lg"
              style={{ height: "600px", border: 0 }}
              frameBorder="0"
              scrolling="no"
              title="Google Calendar"
            ></iframe>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600">Unable to load calendar</p>
            </div>
          )}
        </div>

        {/* Optional: Upcoming Events Section */}
        {events.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Upcoming Events
            </h2>
            <div className="space-y-3">
              {events.slice(0, 5).map((event, index) => (
                <div
                  key={index}
                  className="border-l-4 border-blue-500 pl-4 py-2"
                >
                  <h3 className="font-semibold text-gray-800">
                    {event.summary || "No title"}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {event.start?.dateTime
                      ? new Date(event.start.dateTime).toLocaleString()
                      : event.start?.date || "No date"}
                  </p>
                  {event.location && (
                    <p className="text-sm text-gray-500">{event.location}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
