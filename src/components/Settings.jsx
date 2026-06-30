import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Key, Eye, EyeOff, Info, RefreshCw, Trash2, CheckCircle } from 'lucide-react';

export default function Settings() {
  const { apiKey, setApiKey, setTasks, setHabits, setChatHistory, buzzDuration, setBuzzDuration } = useApp();
  const [showKey, setShowKey] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveKey = (val) => {
    setApiKey(val);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handlePerformReset = () => {
    localStorage.setItem("focusflow_tasks", JSON.stringify([]));
    localStorage.setItem("focusflow_habits", JSON.stringify([]));
    localStorage.setItem("focusflow_chat", JSON.stringify([]));
    localStorage.removeItem("focusflow_api_key");
    setApiKey("");
    setTasks([]);
    setHabits([]);
    setChatHistory([]);
    setConfirmReset(false);
    alert("Application data successfully reset!");
  };
  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="glow-text" style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Configuration Hub</h1>
      <p style={{ color: 'hsl(var(--text-secondary))', marginBottom: '2rem' }}>
        Set up your Google Gemini API key to activate priority auditing, autonomous subtask breakdown, and proactive scheduling.
      </p>

      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.25rem', marginBottom: '1.25rem' }}>
          <Key size={20} color="hsl(var(--primary))" />
          Google Gemini API Integration
        </h3>

        <div className="glass-panel" style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderLeft: '3px solid hsl(var(--success))', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <CheckCircle size={24} style={{ flexShrink: 0, color: 'hsl(var(--success))' }} />
          <div style={{ fontSize: '0.9rem', lineHeight: '1.5', color: 'hsl(var(--text-secondary))' }}>
            <strong>Secure Backend Authentication Active</strong>
            <p style={{ marginTop: '0.25rem', marginBottom: 0 }}>
              The Gemini API Key is loaded securely from the server backend environment configuration (`.env`). No manual copy-pasting of API keys is required on the frontend!
            </p>
          </div>
        </div>
      </div>

      {/* Alarm Sound Settings Section */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.25rem', marginBottom: '1.25rem' }}>
          <span style={{ color: 'hsl(var(--primary))', display: 'inline-flex' }}>🔊</span>
          Buzzer & Alarm Preferences
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ fontSize: '0.95rem', color: 'hsl(var(--text-secondary))', fontWeight: '500' }}>
              Alarm Ring Duration: <strong style={{ color: 'white' }}>{buzzDuration} seconds</strong>
            </label>
            <button
              onClick={() => {
                try {
                  const ctx = new (window.AudioContext || window.webkitAudioContext)();
                  const osc = ctx.createOscillator();
                  const gain = ctx.createGain();
                  osc.connect(gain);
                  gain.connect(ctx.destination);
                  osc.type = 'triangle';
                  osc.frequency.setValueAtTime(650, ctx.currentTime);
                  gain.gain.setValueAtTime(0.25, ctx.currentTime);
                  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
                  osc.start();
                  osc.stop(ctx.currentTime + 0.6);
                } catch(e){}
              }}
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
            >
              Test Sound
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>10s</span>
            <input
              type="range"
              min="10"
              max="30"
              step="1"
              value={buzzDuration}
              onChange={(e) => setBuzzDuration(parseInt(e.target.value, 10))}
              style={{
                flex: 1,
                accentColor: 'hsl(var(--primary))',
                cursor: 'pointer',
                background: 'rgba(255, 255, 255, 0.1)',
                height: '6px',
                borderRadius: '3px'
              }}
            />
            <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>30s</span>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', lineHeight: '1.4' }}>
            When a task's scheduled deadline is reached, the browser will sound a buzzer alarm. The alarm automatically stops ringing after the configured seconds or when dismissed.
          </p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'hsl(var(--danger))' }}>Danger Zone</h3>
        <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          Resetting will clear your custom tasks, checklist completions, habit histories, and Gemini chat threads.
        </p>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {!confirmReset ? (
            <button onClick={() => setConfirmReset(true)} className="btn btn-secondary" style={{ borderColor: 'hsl(var(--danger) / 0.3)', color: 'hsl(var(--danger))' }}>
              <Trash2 size={16} /> Reset All Storage Data
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button onClick={handlePerformReset} className="btn btn-primary" style={{ background: 'hsl(var(--danger))', boxShadow: '0 4px 15px hsl(var(--danger) / 0.3)' }}>
                Confirm Reset
              </button>
              <button onClick={() => setConfirmReset(false)} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
