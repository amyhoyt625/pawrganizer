import { createContext, useContext, useState, useEffect } from "react";
import { useSession } from "next-auth/react";

const CalendarEventsContext = createContext();

export function CalendarEventsProvider({ children }) {
  const { data: session } = useSession();
  const [addedEvents, setAddedEvents] = useState(new Set());
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch user's calendar events when session is available
  useEffect(() => {
    if (session?.accessToken) {
      fetchUserCalendarEvents();
    }
  }, [session]);

  const fetchUserCalendarEvents = async () => {
    if (!session?.accessToken) return;

    setIsLoading(true);
    try {
      // Fetch events from the next 90 days to check for duplicates
      const response = await fetch("/api/calendar/events?days=90", {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCalendarEvents(data.items || []);

        // Create a set of event identifiers (title + start time)
        const eventIdentifiers = new Set();
        data.items?.forEach((event) => {
          if (event.summary && event.start) {
            const startTime = event.start.dateTime || event.start.date;
            const identifier = `${event.summary.toLowerCase()}_${new Date(
              startTime
            ).getTime()}`;
            eventIdentifiers.add(identifier);
          }
        });
        setAddedEvents(eventIdentifiers);
      }
    } catch (error) {
      console.error("Error fetching calendar events:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const isEventAdded = (event) => {
    if (!event.title || !event.start) return false;
    const identifier = `${event.title.toLowerCase()}_${new Date(
      event.start
    ).getTime()}`;
    return addedEvents.has(identifier);
  };

  const addEventToSet = (event) => {
    if (!event.title || !event.start) return;
    const identifier = `${event.title.toLowerCase()}_${new Date(
      event.start
    ).getTime()}`;
    setAddedEvents((prev) => new Set([...prev, identifier]));
  };

  const refreshCalendarEvents = () => {
    fetchUserCalendarEvents();
  };

  return (
    <CalendarEventsContext.Provider
      value={{
        isEventAdded,
        addEventToSet,
        refreshCalendarEvents,
        calendarEvents,
        isLoading,
      }}
    >
      {children}
    </CalendarEventsContext.Provider>
  );
}

export function useCalendarEvents() {
  const context = useContext(CalendarEventsContext);
  if (!context) {
    throw new Error(
      "useCalendarEvents must be used within CalendarEventsProvider"
    );
  }
  return context;
}
