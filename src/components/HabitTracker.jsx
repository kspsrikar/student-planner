import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Zap, Trophy, Smile, Sparkles, AlertTriangle } from 'lucide-react';
import { getHabitRepairStrategy } from '../utils/gemini';

export default function HabitTracker() {
  const { habits, addHabit, deleteHabit, toggleHabitDay, apiKey } = useApp();
  const [newHabitName, setNewHabitName] = useState('');
  const [repairStrategy, setRepairStrategy] = useState('');
  const [repairLoading, setRepairLoading] = useState(false);
  const [activeRepairHabit, setActiveRepairHabit] = useState(null);

  // Generate date strings for last 7 days
  const last7Days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today.getTime() - 86400000 * i);
    last7Days.push({
      dateStr: d.toISOString().split('T')[0],
      dayName: d.toLocaleDateString([], { weekday: 'short' }),
      dayNum: d.getDate()
    });
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    addHabit(newHabitName);
    setNewHabitName('');
  };

  const handleAskCoach = async (habit) => {
    setRepairLoading(true);
    setRepairStrategy('');
    setActiveRepairHabit(habit.name);
    try {
      const dates = Object.keys(habit.history).sort();
      const lastDate = dates[dates.length - 1] || null;
      const strategy = await getHabitRepairStrategy(apiKey, habit.name, habit.streak, lastDate);
      setRepairStrategy(strategy);
    } catch (e) {
      setRepairStrategy(`Error getting strategies: ${e.message}`);
    } finally {
      setRepairLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 className="glow-text" style={{ fontSize: '2.2rem', marginBottom: '1.5rem' }}>Habits & Routines</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2.5rem', alignItems: 'start' }}>
        {/* Habit Checklist Tracker */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Form New Habit</h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                required
                className="glass-input"
                style={{ flex: 1 }}
                placeholder="E.g., Read 15 mins daily..."
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Plus size={16} /> Track
              </button>
            </form>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {habits.length > 0 ? (
              habits.map((habit) => (
                <div key={habit.id} className="glass-panel" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {habit.name}
                        {habit.streak >= 3 && (
                          <span style={{ fontSize: '0.75rem', background: 'hsl(var(--accent-pink) / 0.15)', color: 'hsl(var(--accent-pink))', padding: '0.1rem 0.5rem', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '0.1rem' }}>
                            <Trophy size={10} /> Hot ({habit.streak}d)
                          </span>
                        )}
                      </h4>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <button
                        onClick={() => handleAskCoach(habit)}
                        className="btn btn-secondary"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                      >
                        <Sparkles size={12} color="hsl(var(--secondary))" /> Coach
                      </button>
                      <button
                        onClick={() => deleteHabit(habit.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--danger) / 0.7)' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* 7 Day Roll Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem' }}>
                    {last7Days.map((day) => {
                      const completed = !!habit.history[day.dateStr];
                      return (
                        <div
                          key={day.dateStr}
                          onClick={() => toggleHabitDay(habit.id, day.dateStr)}
                          className={`habit-cell ${completed ? 'completed' : ''}`}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0.5rem',
                            cursor: 'pointer',
                            borderRadius: '8px'
                          }}
                        >
                          <span style={{ fontSize: '0.7rem', color: completed ? '#030303' : 'hsl(var(--text-muted))', textTransform: 'uppercase', fontWeight: 600 }}>{day.dayName}</span>
                          <span style={{ fontSize: '0.95rem', fontWeight: 700, color: completed ? '#030303' : 'white', marginTop: '2px' }}>{day.dayNum}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            ) : (
              <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
                <Smile size={32} style={{ marginBottom: '0.5rem' }} />
                <p>No habits configured. Set up daily routines to gain momentum.</p>
              </div>
            )}
          </div>
        </div>

        {/* AI Habit Repair Strategy Panel */}
        <div className="glass-panel" style={{ padding: '1.5rem', minHeight: '300px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem', marginBottom: '1rem' }}>
            <Sparkles size={18} color="hsl(var(--primary))" />
            AI Habit Repair Strategy
          </h3>

          {activeRepairHabit ? (
            <div>
              <h4 style={{ fontSize: '0.95rem', color: 'hsl(var(--text-secondary))', marginBottom: '0.75rem' }}>
                Coaching for: <strong style={{ color: 'white' }}>{activeRepairHabit}</strong>
              </h4>

              {repairLoading ? (
                <div style={{ color: 'hsl(var(--text-muted))', fontSize: '0.9rem', padding: '1rem 0' }}>
                  Consulting Gemini Coach...
                </div>
              ) : (
                <div style={{ fontSize: '0.95rem', lineHeight: '1.6', color: 'hsl(var(--text-secondary))', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid hsl(var(--secondary))' }}>
                  {repairStrategy}
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px', color: 'hsl(var(--text-muted))', textAlign: 'center', fontSize: '0.9rem' }}>
              <Zap size={24} style={{ marginBottom: '0.5rem' }} />
              <p>Click "Coach" on any habit to analyze streak patterns and get recovery strategies.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
