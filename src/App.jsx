import React, { useEffect, useState } from 'react';
import Chat from './components/Chat.jsx';
import axios from 'axios';

const App = () => {
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);

  const startNewSession = async () => {
    setLoading(true);
    try {
      const res = await axios.post('/api/session');
      setSessionId(res.data.sessionId);
    } catch (err) {
      console.error('Failed to create session', err);
    } finally {
      setLoading(false);
    }
  };

  const resetSession = async () => {
    if (!sessionId) return;
    setLoading(true);
    try {
      await axios.delete(`/api/session/${sessionId}`);
      await startNewSession();
    } catch (err) {
      console.error('Failed to reset session', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    startNewSession();
  }, []);

  if (loading || !sessionId) {
    return (
      <div className="loader">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <h1>News RAG Chatbot</h1>
        <button onClick={resetSession} className="reset-btn">Reset</button>
      </header>
      <Chat sessionId={sessionId} />
    </div>
  );
};

export default App;