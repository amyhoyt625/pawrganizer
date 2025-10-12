import { SessionProvider } from "next-auth/react";
import LoadingIndicator from "@/components/LoadingIndicator";
import { CalendarEventsProvider } from "@/contexts/CalendarEventsContext";
import "@/styles/globals.css"; // Adjust this path to your global CSS file

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}) {
  return (
    <SessionProvider session={session}>
      <CalendarEventsProvider>
        <LoadingIndicator />
        <Component {...pageProps} />
      </CalendarEventsProvider>
    </SessionProvider>
  );
}
