import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useCalendarEvents } from "@/contexts/CalendarEventsContext";

export default function AddToCalendarButton({ event }) {
  const { data: session } = useSession();
  const { isEventAdded, addEventToSet } = useCalendarEvents();
  const [isAdding, setIsAdding] = useState(false);
  const [isAlreadyAdded, setIsAlreadyAdded] = useState(false);

  // Check if event is already in calendar
  useEffect(() => {
    setIsAlreadyAdded(isEventAdded(event));
  }, [event, isEventAdded]);

  const handleAddToCalendar = async (e) => {
    e.preventDefault(); // Prevent link click if button is inside link
    e.stopPropagation(); // Stop event bubbling

    if (!session?.accessToken) {
      alert("Please sign in to add events to your calendar");
      return;
    }

    if (isAlreadyAdded) {
      alert("This event is already in your calendar");
      return;
    }

    setIsAdding(true);

    try {
      // Parse dates - handle both ISO format and regular datetime strings
      const startDate = new Date(event.start);
      const endDate = event.end
        ? new Date(event.end)
        : new Date(startDate.getTime() + 60 * 60 * 1000); // Default 1 hour if no end

      // Format dates for Google Calendar API
      const eventData = {
        summary: event.title,
        description: event.description
          ? event.description.replace(/<[^>]*>/g, "") +
            `\n\nSource: ${event.source || "Northeastern Events"}\nMore info: ${
              event.event_url
            }`
          : `Source: ${event.source || "Northeastern Events"}\nMore info: ${
              event.event_url
            }`,
        location: event.location || "Northeastern University",
        start: {
          dateTime: startDate.toISOString(),
          timeZone: "America/New_York",
        },
        end: {
          dateTime: endDate.toISOString(),
          timeZone: "America/New_York",
        },
      };

      const response = await fetch("/api/calendar/add-event", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify(eventData),
      });

      if (response.ok) {
        // Add event to the context set
        addEventToSet(event);
        setIsAlreadyAdded(true);

        // Show success message
        const result = await response.json();
        alert(
          `Event added successfully! ${
            result.event.htmlLink ? "View in Google Calendar" : ""
          }`
        );
      } else {
        const error = await response.json();
        console.error("Failed to add event:", error);
        alert(`Failed to add event: ${error.error || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error adding to calendar:", error);
      alert("Failed to add event to calendar");
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <button
      onClick={handleAddToCalendar}
      disabled={isAdding || isAlreadyAdded}
      className={`mt-3 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
        isAlreadyAdded
          ? "bg-green-500 text-white cursor-not-allowed"
          : isAdding
          ? "bg-gray-400 text-white cursor-not-allowed"
          : "bg-blue-500 text-white hover:bg-blue-600 hover:shadow-md"
      }`}
      title={
        isAlreadyAdded
          ? "This event is already in your calendar"
          : "Add this event to your Google Calendar"
      }
    >
      {isAlreadyAdded ? (
        <>✓ Already in Calendar</>
      ) : isAdding ? (
        <>Adding...</>
      ) : (
        <>📅 Add to Google Calendar</>
      )}
    </button>
  );
}
