import allEventsData from "@/testing/all_events.json";
import AddToCalendarButton from "./AddToCalendarButton";

export default function GeneralEvents() {
  // Filter events for NEU Calendar only
  const eventsData = allEventsData.filter(
    (event) => event.source === "NEU Calendar"
  );

  const formatDate = (dateString) => {
    const options = { month: "short", day: "numeric", year: "numeric" };
    return new Date(dateString).toLocaleDateString("en-US", options);
  };

  const formatTime = (startString, endString) => {
    const start = new Date(startString);
    const end = endString ? new Date(endString) : null;

    const startTime = start.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    if (end) {
      const endTime = end.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      return `⏰ ${startTime} - ${endTime}`;
    }
    return `⏰ ${startTime}`;
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-7xl mx-auto px-8 py-12">
        <h1 className="text-4xl font-bold text-red mb-8">General Events</h1>

        {eventsData.length === 0 ? (
          <p className="text-gray-600">
            No general events available at this time.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {eventsData.map((event) => (
              <div
                key={event.id}
                className="bg-cream2 border border-light-green rounded-lg p-6 hover:shadow-lg transition"
              >
                <a
                  href={event.event_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xl font-bold text-blue mb-2 hover:underline block"
                >
                  {event.title}
                </a>
                <p className="text-light-blue text-sm">
                  📅 {formatDate(event.start)}
                </p>
                {event.end && (
                  <p className="text-light-blue text-sm">
                    {formatTime(event.start, event.end)}
                  </p>
                )}
                {event.location && (
                  <p className="text-light-blue text-sm mt-1">
                    📍 {event.location}
                  </p>
                )}
                <AddToCalendarButton event={event} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
