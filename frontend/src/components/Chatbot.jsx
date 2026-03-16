import React, { useState } from "react";
import api from "../api";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hi there. Ask me about tire services, wheel alignment, available services, or booking."
    }
  ]);
  const [loading, setLoading] = useState(false);

  const ask = async (event) => {
    event.preventDefault();
    if (!question.trim()) return;

    const userMessage = question.trim();
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setQuestion("");

    try {
      setLoading(true);
      const { data } = await api.post("/chat/ask/", { question: userMessage });
      setMessages((prev) => [...prev, { role: "bot", text: data.answer || "No response." }]);
    } catch (_error) {
      setMessages((prev) => [...prev, { role: "bot", text: "Chat service is unavailable right now." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {isOpen && (
        <section className="chatbot-widget">
          <div className="chatbot-header">
            <h3>TireBot Assistant</h3>
            <button type="button" className="chatbot-close" onClick={() => setIsOpen(false)}>
              x
            </button>
          </div>

          <div className="chatbot-body">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`chat-bubble ${message.role === "user" ? "chat-bubble-user" : "chat-bubble-bot"}`}
              >
                {message.text}
              </div>
            ))}
            {loading && <p className="muted">TireBot is thinking...</p>}
          </div>

          <form className="chatbot-input-wrap" onSubmit={ask}>
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your question"
            />
            <button type="submit" disabled={loading}>
              Send
            </button>
          </form>
        </section>
      )}

      <button type="button" className="chatbot-toggle" onClick={() => setIsOpen((prev) => !prev)}>
        {isOpen ? "Hide Chat" : "Chat"}
      </button>
    </>
  );
}
