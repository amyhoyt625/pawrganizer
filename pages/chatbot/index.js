import Navbar from "@/components/Navbar";

export default function ChatbotPage() {
  return (
    <>
      <Navbar />
      <iframe
        src="/chatbot.html"
        style={{
          position: 'fixed',
          top: '64px',  // Changed from 0 to 64px to account for navbar height
          left: 0,
          width: '100%',
          height: 'calc(100vh - 64px)',  // Subtract navbar height
          border: 'none',
          margin: 0,
          padding: 0
        }}
      />
    </>
  );
}
