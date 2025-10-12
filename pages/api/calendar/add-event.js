import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Try to get token from Authorization header first
    let accessToken = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      accessToken = authHeader.substring(7);
      console.log("Got token from header");
    } else {
      // Fallback to session
      const session = await getSession({ req });
      accessToken = session?.accessToken;
      console.log("Got token from session:", !!accessToken);
    }

    if (!accessToken) {
      console.log("No access token found");
      return res.status(401).json({ error: "Unauthorized - No access token" });
    }

    const { summary, description, location, start, end } = req.body;

    // Validate required fields
    if (!summary || !start || !end) {
      return res.status(400).json({
        error: "Missing required fields: summary, start, and end are required",
      });
    }

    // Create event object for Google Calendar API
    const event = {
      summary: summary,
      description: description || "",
      location: location || "",
      start: start,
      end: end,
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 24 * 60 }, // 1 day before
          { method: "popup", minutes: 10 }, // 10 minutes before
        ],
      },
    };

    console.log("Sending event to Google Calendar:", event);

    // Send request to Google Calendar API to create event
    const response = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(event),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Google Calendar API error:", errorData);

      if (response.status === 401) {
        return res.status(401).json({
          error: "Token expired or invalid, please re-authenticate",
        });
      }

      return res.status(response.status).json({
        error: "Failed to create event",
        details: errorData,
      });
    }

    const createdEvent = await response.json();
    console.log("Event created successfully:", createdEvent.id);

    // Return the created event
    res.status(200).json({
      success: true,
      event: {
        id: createdEvent.id,
        htmlLink: createdEvent.htmlLink,
        summary: createdEvent.summary,
        start: createdEvent.start,
        end: createdEvent.end,
        created: createdEvent.created,
      },
    });
  } catch (error) {
    console.error("Error creating calendar event:", error);
    res.status(500).json({
      error: "Internal server error",
      message: error.message,
    });
  }
}
