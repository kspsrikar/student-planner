import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, CheckCircle2, Circle, AlertCircle, Clock, Sparkles, RefreshCw } from 'lucide-react';

export default function TaskPlanner() {
  const { tasks, addTask, deleteTask, toggleTaskComplete, toggleSubtaskComplete, runAiTaskAnalysis, apiKey, aiLoading } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [category, setCategory] = useState('Work');
  const [expandedTask, setExpandedTask] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;

    addTask({ title, description, deadline, category });
    setTitle('');
    setDescription('');
    setDeadline('');
  };

  const getPriorityClass = (score) => {
    if (score >= 8) return 'high';
    if (score >= 5) return 'medium';
    return 'low';
  };

  const incompleteTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 className="glow-text" style={{ fontSize: '2.2rem', marginBottom: '1.5rem' }}>Task Shield</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem', alignItems: 'start' }}>
        {/* Task Creation Form */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={18} color="hsl(var(--primary))" />
            Protect Runway
          </h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>Task Name</label>
              <input
                type="text"
                required
                className="glass-input"
                placeholder="Submit final presentation..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>Details</label>
              <textarea
                className="glass-input"
                style={{ resize: 'vertical', minHeight: '60px' }}
                placeholder="Include key slide points and export checklist..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>Deadline Date & Time</label>
              <input
                type="datetime-local"
                required
                className="glass-input"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>Category</label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['Work', 'Study', 'Personal', 'Health'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`btn ${category === cat ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-accent" style={{ marginTop: '0.5rem' }}>
              Create Task & Analyze
            </button>
          </form>
        </div>

        {/* Task List Panels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', color: 'hsl(var(--text-secondary))', marginBottom: '0.75rem' }}>
              Active Tasks ({incompleteTasks.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {incompleteTasks.length > 0 ? (
                incompleteTasks.map((t) => {
                  const hasSubtasks = t.subtasks && t.subtasks.length > 0;
                  const completedSubCount = hasSubtasks ? t.subtasks.filter(st => st.completed).length : 0;
                  const subPct = hasSubtasks ? Math.round((completedSubCount / t.subtasks.length) * 100) : 0;
                  const isExpanded = expandedTask === t.id;

                  return (
                    <div
                      key={t.id}
                      className="glass-panel glass-panel-interactive"
                      style={{ padding: '1.25rem', borderLeft: `4px solid hsl(var(--primary) / ${t.priorityScore / 10})`, marginBottom: '0.5rem' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <button
                          onClick={() => toggleTaskComplete(t.id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))', marginTop: '2px' }}
                        >
                          <Circle size={20} />
                        </button>
                        <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => setExpandedTask(isExpanded ? null : t.id)}>
                          <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'white' }}>{t.title}</div>
                          <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Clock size={12} /> {new Date(t.deadline).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                            <span style={{ opacity: 0.6 }}>•</span>
                            <span>{t.category}</span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <span className={`priority-pill ${getPriorityClass(t.priorityScore)}`}>
                            Score: {t.priorityScore}
                          </span>
                          <button
                            onClick={() => deleteTask(t.id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--danger) / 0.7)' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Expandable Section (Subtasks & AI Coaching) */}
                      {isExpanded && (
                        <div style={{ marginTop: '1rem', padding: '1rem 0.5rem 0.5rem 0.5rem', borderTop: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          {t.description && (
                            <p style={{ fontSize: '0.9rem', color: 'hsl(var(--text-secondary))' }}>{t.description}</p>
                          )}

                          {t.recommendation && (
                            <div className="glass-panel" style={{ background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: 'hsl(var(--secondary))', fontWeight: 600, marginBottom: '0.25rem' }}>
                                <Sparkles size={14} /> AI Recommendation:
                              </div>
                              <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', lineHeight: '1.4' }}>{t.recommendation}</p>
                            </div>
                          )}

                          {/* Subtasks Block */}
                          {hasSubtasks ? (
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'hsl(var(--text-secondary))', marginBottom: '0.5rem' }}>
                                <span>AI Checklist Breakdowns</span>
                                <span>{completedSubCount}/{t.subtasks.length} ({subPct}%)</span>
                              </div>
                              <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden', marginBottom: '0.75rem' }}>
                                <div style={{ width: `${subPct}%`, height: '100%', background: 'hsl(var(--secondary))' }}></div>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {t.subtasks.map((st) => (
                                  <label key={st.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer', color: st.completed ? 'hsl(var(--text-muted))' : 'white' }}>
                                    <input
                                      type="checkbox"
                                      checked={st.completed}
                                      onChange={() => toggleSubtaskComplete(t.id, st.id)}
                                      style={{ accentColor: 'hsl(var(--secondary))' }}
                                    />
                                    <span style={{ textDecoration: st.completed ? 'line-through' : 'none' }}>
                                      {st.title} ({st.duration} mins)
                                    </span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          ) : (
                            apiKey && (
                              <button
                                className="btn btn-secondary"
                                style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem', width: 'fit-content' }}
                                onClick={() => runAiTaskAnalysis(t.id, t)}
                                disabled={aiLoading}
                              >
                                <RefreshCw size={12} className={aiLoading ? 'spinning' : ''} />
                                {aiLoading ? "Analyzing..." : "Trigger AI Breakdown"}
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
                  No active tasks. Add one to clear your runway.
                </div>
              )}
            </div>
          </div>

          {/* Completed Section */}
          {completedTasks.length > 0 && (
            <div>
              <h3 style={{ fontSize: '1.1rem', color: 'hsl(var(--text-muted))', marginBottom: '0.75rem' }}>
                Completed ({completedTasks.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {completedTasks.map((t) => (
                  <div key={t.id} className="glass-panel" style={{ padding: '0.75rem 1rem', opacity: 0.65 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <button
                          onClick={() => toggleTaskComplete(t.id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--success))' }}
                        >
                          <CheckCircle2 size={20} />
                        </button>
                        <span style={{ textDecoration: 'line-through', fontWeight: 500 }}>{t.title}</span>
                      </div>
                      <button
                        onClick={() => deleteTask(t.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--danger) / 0.5)' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
