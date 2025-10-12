import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Try to get token from Authorization header first
    let accessToken = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      accessToken = authHeader.substring(7);
    } else {
      // Fallback to session
      const session = await getSession({ req });
      accessToken = session?.accessToken;
    }

    if (!accessToken) {
      return res.status(401).json({ error: "Unauthorized - No access token" });
    }

    // Get days parameter from query (default 30 days)
    const days = parseInt(req.query.days) || 30;

    // Set up date range for events
    const timeMin = new Date().toISOString();
    const timeMax = new Date();
    timeMax.setDate(timeMax.getDate() + days);

    // Fetch events from Google Calendar API
    const calendarResponse = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
        new URLSearchParams({
          timeMin: timeMin,
          timeMax: timeMax.toISOString(),
          singleEvents: "true",
          orderBy: "startTime",
          maxResults: "250", // Increase to get more events for duplicate checking
        }),
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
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
