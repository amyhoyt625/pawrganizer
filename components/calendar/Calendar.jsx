import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";

export default function Calendar() {
  const { data: session, status } = useSession();
  const [calendarUrl, setCalendarUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [eventForm, setEventForm] = useState({
    summary: "",
    description: "",
    location: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
  });
  const [addingEvent, setAddingEvent] = useState(false);

  useEffect(() => {
    // Debug: Check what's in the session
    console.log("Session data:", session);
    console.log("Access token present:", !!session?.accessToken);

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
      const response = await fetch("/api/calendar/events", {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`, // Add auth header
        },
      });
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

  const handleAddEvent = async (e) => {
    e.preventDefault();
    setAddingEvent(true);

    try {
      const eventData = {
        summary: eventForm.summary,
        description: eventForm.description,
        location: eventForm.location,
        start: {
          dateTime: `${eventForm.startDate}T${eventForm.startTime}:00`,
          timeZone: "America/New_York",
        },
        end: {
          dateTime: `${eventForm.endDate}T${eventForm.endTime}:00`,
          timeZone: "America/New_York",
        },
      };

      const response = await fetch("/api/calendar/add-event", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`, // Pass token in header
        },
        body: JSON.stringify(eventData),
      });

      if (response.ok) {
        // Reset form and close modal
        setEventForm({
          summary: "",
          description: "",
          location: "",
          startDate: "",
          startTime: "",
          endDate: "",
          endTime: "",
        });
        setShowAddEvent(false);

        // Refresh calendar and events
        fetchCalendarEvents();

        // Reload the embedded calendar
        const iframe = document.querySelector(
          'iframe[title="Google Calendar"]'
        );
        if (iframe) {
          iframe.src = iframe.src;
        }

        alert("Event added successfully!");
      } else {
        const error = await response.json();
        alert(`Failed to add event: ${error.error}`);
      }
    } catch (error) {
      console.error("Error adding event:", error);
      alert("Failed to add event");
    } finally {
      setAddingEvent(false);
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
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-3xl font-bold text-blue">My Calendar</h1>
            <button
              onClick={() => setShowAddEvent(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
            >
              + Add Event
            </button>
          </div>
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

        {/* Add Event Modal */}
        {showAddEvent && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">
                  Add New Event
                </h3>
                <button
                  onClick={() => setShowAddEvent(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <span className="text-2xl">&times;</span>
                </button>
              </div>

              <form onSubmit={handleAddEvent}>
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={eventForm.summary}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, summary: e.target.value })
                    }
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    placeholder="e.g., Team Meeting"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Description
                  </label>
                  <textarea
                    value={eventForm.description}
                    onChange={(e) =>
                      setEventForm({
                        ...eventForm,
                        description: e.target.value,
                      })
                    }
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    rows="3"
                    placeholder="Event details..."
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    value={eventForm.location}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, location: e.target.value })
                    }
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    placeholder="e.g., Room 101 or Online"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={eventForm.startDate}
                      onChange={(e) =>
                        setEventForm({
                          ...eventForm,
                          startDate: e.target.value,
                          endDate: e.target.value, // Auto-set end date
                        })
                      }
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      Start Time *
                    </label>
                    <input
                      type="time"
                      required
                      value={eventForm.startTime}
                      onChange={(e) =>
                        setEventForm({
                          ...eventForm,
                          startTime: e.target.value,
                        })
                      }
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      End Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={eventForm.endDate}
                      onChange={(e) =>
                        setEventForm({ ...eventForm, endDate: e.target.value })
                      }
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      End Time *
                    </label>
                    <input
                      type="time"
                      required
                      value={eventForm.endTime}
                      onChange={(e) =>
                        setEventForm({ ...eventForm, endTime: e.target.value })
                      }
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddEvent(false)}
                    className="bg-gray-300 hover:bg-gray-400 text-black font-bold py-2 px-4 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={addingEvent}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
                  >
                    {addingEvent ? "Adding..." : "Add Event"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
