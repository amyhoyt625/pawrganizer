// components/chatbot/Chatbot.js
export default function Chatbot() {
    return (
      <div style={{ width: '100%', height: '100vh' }}>
        <iframe
          src="/chatbot.html"
          style={{
            width: '100%',
            height: '100%',
            border: 'none'
          }}
          title="AI Chatbot"
        />
      </div>
    );
  }