// ===========================================
// FILE: components/LoadingIndicator.js
// ===========================================

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import styles from "./LoadingIndicator.module.css";

export default function LoadingIndicator() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Function to handle route change start
    const handleStart = (url) => {
      if (url !== router.asPath) {
        setLoading(true);
      }
    };

    // Function to handle route change complete
    const handleComplete = (url) => {
      setLoading(false);
    };

    // Function to handle route change error
    const handleError = (err, url) => {
      if (err.cancelled) {
        console.log(`Route to ${url} was cancelled!`);
      }
      setLoading(false);
    };

    // Subscribe to router events
    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleComplete);
    router.events.on("routeChangeError", handleError);

    // Cleanup function to remove listeners
    return () => {
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleComplete);
      router.events.off("routeChangeError", handleError);
    };
  }, [router]);

  // Don't render anything if not loading
  if (!loading) return null;

  return (
    <div className={styles.loadingOverlay}>
      <div className={styles.loadingContent}>
        {/* Paw spinner for Pawganizer theme */}
        <div className={styles.pawSpinner}>
          <span className={styles.paw}>🐾</span>
        </div>
        <div className={styles.loadingText}>Loading...</div>
      </div>
    </div>
  );
}
