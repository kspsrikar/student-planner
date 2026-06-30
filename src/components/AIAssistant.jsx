import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Mic, MicOff, Volume2, CheckCircle2, RefreshCw, Send } from 'lucide-react';

export default function AIAssistant() {
  const { chatHistory, sendChatMessage, aiLoading } = useApp();
  const [isListening, setIsListening] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, aiLoading]);

  // Speech Recognition setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        const text = event.results[0][0].transcript;
        if (text.trim()) {
          sendChatMessage(text.trim());
        }
        setIsListening(false);
      };

      rec.onerror = (e) => {
        console.error("Speech Recognition Error:", e);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, [sendChatMessage]);

  const handleToggleVoice = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Try Chrome, Edge or Safari.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const handleSpeak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-Speech is not supported in your browser.");
    }
  };

  const handleSend = (e) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || aiLoading) return;
    sendChatMessage(inputMessage.trim());
    setInputMessage('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 4rem)' }}>
      <h1 className="glow-text" style={{ fontSize: '2.2rem', marginBottom: '0.25rem' }}>AI Co-Pilot Shield</h1>
      <p style={{ color: 'hsl(var(--text-secondary))', marginBottom: '1.5rem' }}>
        Talk or type to schedule tasks, breakdown assignments, or reschedule workload dynamically.
      </p>

      {/* Chat Thread Panel */}
      <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', marginBottom: '1.5rem' }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {chatHistory.map((msg) => (
            <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
              <div className={`chat-bubble ${msg.sender === 'user' ? 'user' : 'ai'}`}>
                {msg.text}

                {/* Speak button on AI messages */}
                {msg.sender === 'ai' && (
                  <button
                    onClick={() => handleSpeak(msg.text)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.5, marginLeft: '0.5rem', verticalAlign: 'middle', color: 'white' }}
                    title="Speak Response"
                  >
                    <Volume2 size={14} />
                  </button>
                )}
              </div>

              {/* Parsed actions feedback */}
              {msg.action && (
                <div style={{
                  alignSelf: 'flex-start',
                  background: 'rgba(0, 240, 255, 0.05)',
                  border: '1px solid rgba(0, 240, 255, 0.2)',
                  borderRadius: '8px',
                  padding: '0.5rem 0.75rem',
                  marginTop: '-0.25rem',
                  marginBottom: '0.75rem',
                  fontSize: '0.8rem',
                  color: 'hsl(var(--secondary))',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}>
                  <CheckCircle2 size={12} />
                  <span>
                    <strong>AI Action Triggered:</strong> {msg.action.type === 'CREATE_TASK' ? `Created task "${msg.action.payload.title}"` : `Rescheduled task deadline`}
                  </span>
                </div>
              )}
            </div>
          ))}

          {aiLoading && (
            <div className="chat-bubble ai" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <RefreshCw size={14} className="spinning" />
              Student Planner is thinking...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input & Voice Activation Panel */}
        <form onSubmit={handleSend} style={{
          padding: '1.25rem',
          borderTop: '1px solid var(--glass-border)',
          display: 'flex',
          gap: '0.75rem',
          background: 'rgba(0,0,0,0.15)',
          alignItems: 'center',
          minHeight: '76px'
        }}>
          <button
            type="button"
            onClick={handleToggleVoice}
            className={`btn ${isListening ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.6rem', borderRadius: '50%', height: '42px', width: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
            title={isListening ? "Listening..." : "Dictate Prompt"}
          >
            {isListening ? <MicOff size={18} className="glowing-active" /> : <Mic size={18} />}
          </button>
          
          <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type="text"
              className="glass-input"
              style={{
                width: '100%',
                paddingRight: '3.5rem',
                height: '42px',
                borderRadius: '24px',
                fontSize: '0.9rem',
                border: '1px solid var(--glass-border)',
                background: 'rgba(255, 255, 255, 0.03)',
                color: 'white',
                paddingLeft: '1.25rem'
              }}
              placeholder="Ask Student Planner AI to schedule a task or break down a project..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={aiLoading}
            />
            <button
              type="submit"
              className="btn btn-primary"
              style={{
                position: 'absolute',
                right: '4px',
                height: '34px',
                width: '34px',
                borderRadius: '50%',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
                boxShadow: '0 0 10px hsl(var(--primary) / 0.3)',
                border: 'none'
              }}
              disabled={aiLoading || !inputMessage.trim()}
            >
              <Send size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
