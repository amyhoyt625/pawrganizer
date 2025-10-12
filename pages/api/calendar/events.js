import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Get the session with the access token
    const session = await getSession({ req });

    if (!session || !session.accessToken) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Set up date range for events (next 30 days)
    const timeMin = new Date().toISOString();
    const timeMax = new Date();
    timeMax.setDate(timeMax.getDate() + 30);

    // Fetch events from Google Calendar API
    const calendarResponse = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
        new URLSearchParams({
          timeMin: timeMin,
          timeMax: timeMax.toISOString(),
          singleEvents: "true",
          orderBy: "startTime",
          maxResults: "20",
        }),
      {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!calendarResponse.ok) {
      const errorData = await calendarResponse.json();
      console.error("Google Calendar API error:", errorData);

      // If token is expired, return 401
      if (calendarResponse.status === 401) {
        return res
          .status(401)
          .json({ error: "Token expired, please re-authenticate" });
      }

      return res.status(calendarResponse.status).json({
        error: "Failed to fetch calendar events",
        details: errorData,
      });
    }

    const calendarData = await calendarResponse.json();

    // Return the events
    res.status(200).json({
      items: calendarData.items || [],
      summary: calendarData.summary,
      updated: calendarData.updated,
    });
  } catch (error) {
    console.error("Error in calendar API:", error);
    res.status(500).json({
      error: "Internal server error",
      message: error.message,
    });
  }
}
