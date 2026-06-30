import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Dashboard from './components/Dashboard';
import TaskPlanner from './components/TaskPlanner';
import HabitTracker from './components/HabitTracker';
import AIAssistant from './components/AIAssistant';
import Settings from './components/Settings';
import { LayoutDashboard, Shield, Flame, MessageSquare, Settings as SettingsIcon, AlertCircle, Compass } from 'lucide-react';

function AppContent() {
  const { activeTab, setActiveTab, apiKey, tasks, activeAlarm, stopAlarmSound } = useApp();
  const pendingTasks = tasks.filter(t => !t.completed).length;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'planner':
        return <TaskPlanner />;
      case 'habits':
        return <HabitTracker />;
      case 'assistant':
        return <AIAssistant />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="dashboard-grid">
      {/* Alarm Modal Overlay */}
      {activeAlarm && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(10, 12, 22, 0.9)',
          backdropFilter: 'blur(20px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '2rem'
        }}>
          <div className="glass-panel glowing-active" style={{
            maxWidth: '500px',
            width: '100%',
            padding: '2.5rem',
            textAlign: 'center',
            border: '2px solid hsl(var(--danger))',
            boxShadow: '0 0 40px hsl(var(--danger) / 0.4)',
            animation: 'pulseGlow 1.5s infinite'
          }}>
            <h1 style={{ color: 'hsl(var(--danger))', fontSize: '2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              🚨 DEADLINE ALARM
            </h1>
            <p style={{ color: 'hsl(var(--text-secondary))', marginBottom: '1.5rem', fontSize: '1.1rem' }}>
              The deadline for your scheduled task has been reached!
            </p>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.25rem', borderRadius: '12px', marginBottom: '2rem', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h3 style={{ fontSize: '1.3rem', color: 'white', marginBottom: '0.5rem' }}>{activeAlarm.title}</h3>
              <p style={{ fontSize: '0.9rem', color: 'hsl(var(--text-secondary))' }}>
                Category: {activeAlarm.category} | Scheduled: {new Date(activeAlarm.deadline).toLocaleTimeString()}
              </p>
            </div>
            <button onClick={stopAlarmSound} className="btn btn-primary" style={{ background: 'linear-gradient(135deg, hsl(var(--danger)), #ff0055)', boxShadow: '0 4px 20px hsl(var(--danger) / 0.5)', width: '100%' }}>
              Dismiss & Mute Alarm
            </button>
          </div>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem', paddingLeft: '0.5rem' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 15px hsl(var(--primary) / 0.4)'
            }}>
              <Shield size={18} color="#0a0c16" />
            </div>
            <div>
              <span style={{ fontFamily: 'var(--font-title)', fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #fff 40%, hsl(var(--text-secondary)) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Student Planner
              </span>
            </div>
          </div>

          {/* Nav Items */}
          <nav>
            <div
              className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={18} />
              <span>Control Panel</span>
            </div>

            <div
              className={`nav-link ${activeTab === 'planner' ? 'active' : ''}`}
              onClick={() => setActiveTab('planner')}
            >
              <Shield size={18} />
              <span>Task Shield</span>
              {pendingTasks > 0 && (
                <span style={{ marginLeft: 'auto', fontSize: '0.7rem', background: 'hsl(var(--primary) / 0.2)', color: 'hsl(var(--border-glow))', border: '1px solid hsl(var(--primary) / 0.4)', padding: '0.1rem 0.4rem', borderRadius: '10px', fontWeight: 700 }}>
                  {pendingTasks}
                </span>
              )}
            </div>

            <div
              className={`nav-link ${activeTab === 'habits' ? 'active' : ''}`}
              onClick={() => setActiveTab('habits')}
            >
              <Flame size={18} />
              <span>Routines</span>
            </div>

            <div
              className={`nav-link ${activeTab === 'assistant' ? 'active' : ''}`}
              onClick={() => setActiveTab('assistant')}
            >
              <MessageSquare size={18} />
              <span>AI Co-Pilot</span>
            </div>
          </nav>
        </div>

        {/* Bottom Sidebar Settings */}
        <div>

          <div
            className={`nav-link ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
            style={{ margin: 0 }}
          >
            <SettingsIcon size={18} />
            <span>Config Hub</span>
          </div>
        </div>
      </aside>

      {/* Main panel content area */}
      <main style={{ overflowY: 'auto', height: '100vh', background: 'rgba(10, 12, 22, 0.2)' }}>
        {renderContent()}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
