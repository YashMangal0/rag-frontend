import React, { useEffect, useState, useRef } from 'react';
import Message from './Message.jsx';
import axios from 'axios';
import '../styles/Chat.scss';

const Chat = ({ sessionId }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef(null);

  // Scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Fetch history when sessionId changes
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get(`/api/session/${sessionId}/history`);
        setMessages(res.data.history);
      } catch (err) {
        console.error('Failed to fetch history', err);
      }
    };
    if (sessionId) {
      fetchHistory();
    }
  }, [sessionId]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    // Append user message locally
    const userMsg = { role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    try {
      const res = await axios.post('/api/chat', {
        sessionId,
        message: trimmed
      });
      const answer = res.data.answer;
      const assistantMsg = { role: 'assistant', text: answer };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Failed to send message', err);
      const errorMsg = { role: 'assistant', text: 'Sorry, something went wrong.' };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map((msg, idx) => (
          <Message key={idx} role={msg.role} text={msg.text} />
        ))}
        {isLoading && (
          <div className="message assistant">
            <div className="bubble">
              <p>...</p>
            </div>
          </div>
        )}
        <div ref={bottomRef}></div>
      </div>
      <div className="input-container">
        <textarea
          rows={2}
          placeholder="Ask me about the news..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
        />
        <button onClick={sendMessage} disabled={isLoading || !input.trim()}>
          Send
        </button>
      </div>
    </div>
  );
};

export default Chat;