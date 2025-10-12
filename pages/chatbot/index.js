export default function ChatbotPage() {
  return (
    <iframe
      src="/chatbot.html"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100vh',
        border: 'none',
        margin: 0,
        padding: 0
      }}
    />
  );
}
