import { SessionProvider } from "next-auth/react";
import LoadingIndicator from "@/components/LoadingIndicator";
import "@/styles/globals.css"; // Adjust this path to your global CSS file

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}) {
  return (
    <SessionProvider session={session}>
      <LoadingIndicator />
      <Component {...pageProps} />
    </SessionProvider>
  );
}
