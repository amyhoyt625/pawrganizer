
import eventsData from "@/testing/khoury_events.json";

export default function Events() {
  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-7xl mx-auto px-8 py-12">
        <h1 className="text-4xl font-bold text-red mb-8">Khoury Events</h1>
        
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
              <p className="text-light-blue text-sm">
                ⏰ {new Date(event.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - {
                new Date(event.end).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}