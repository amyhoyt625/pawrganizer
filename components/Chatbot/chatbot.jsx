import Navbar from "@/components/Navbar";

export default function Chatbot() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      
      <div className="w-full" style={{ height: 'calc(100vh - 64px)' }}>
        <iframe
          src="/chatbot.html"
          className="w-full h-full border-none"
          title="AI Chatbot"
        />
      </div>
    </div>
  );
}