import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldAlert, Zap, Award, Calendar, CheckSquare, Sparkles, Smile, ArrowRight, ShieldCheck } from 'lucide-react';

export default function Dashboard() {
  const { tasks, habits, triggerDestressMode, setActiveTab } = useApp();

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Find active streaks
  const bestStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;

  // Determine workload status
  const urgentTasks = tasks.filter(t => !t.completed && t.priorityScore >= 7);
  const isOverloaded = urgentTasks.length > 1;

  // Get next 3 urgent/upcoming tasks
  const upcomingTasks = [...tasks]
    .filter(t => !t.completed)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 3);

  // Generate automated quick-tips based on dashboard status
  const getProactiveTips = () => {
    const tips = [];
    if (isOverloaded) {
      tips.push({
        id: 'tip-1',
        type: 'warning',
        text: `You have ${urgentTasks.length} highly critical tasks. Consider activating "De-stress Mode" to reschedule lower-priority work.`,
        actionText: "De-stress Now",
        onClick: triggerDestressMode
      });
    } else if (pendingTasks > 0) {
      tips.push({
        id: 'tip-1',
        type: 'info',
        text: `Your runway looks clear. Focus on finishing "${upcomingTasks[0]?.title}" which is your next critical deadline.`,
        actionText: "Go to Planner",
        onClick: () => setActiveTab("planner")
      });
    }

    const brokenHabit = habits.find(h => h.streak === 0);
    if (brokenHabit) {
      tips.push({
        id: 'tip-2',
        type: 'habit',
        text: `Your streak for "${brokenHabit.name}" is reset. Use the Habit Coach to get a quick repair plan.`,
        actionText: "Fix Habits",
        onClick: () => setActiveTab("habits")
      });
    }

    if (tips.length === 0) {
      tips.push({
        id: 'tip-3',
        type: 'success',
        text: "Outstanding work! All critical tasks are planned and habits are on track.",
        actionText: "Chat with Student Planner",
        onClick: () => setActiveTab("assistant")
      });
    }

    return tips;
  };

  const getDeadlineStatus = (deadlineStr) => {
    const hoursLeft = (new Date(deadlineStr) - new Date()) / (1000 * 60 * 60);
    if (hoursLeft < 0) return { label: "Overdue", class: "high" };
    if (hoursLeft <= 24) return { label: `${Math.round(hoursLeft)}h left`, class: "high" };
    if (hoursLeft <= 48) return { label: "2 days left", class: "medium" };
    return { label: "Upcoming", class: "low" };
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Welcome Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="glow-text" style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '0.25rem' }}>Focus Control</h1>
          <p style={{ color: 'hsl(var(--text-secondary))' }}>AI-driven planning shield protecting your deadlines.</p>
        </div>

        {/* Load Status Indicator */}
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1.25rem', borderLeft: isOverloaded ? '4px solid hsl(var(--danger))' : '4px solid hsl(var(--success))' }}>
          {isOverloaded ? (
            <>
              <ShieldAlert size={24} color="hsl(var(--danger))" />
              <div>
                <div style={{ fontWeight: 600, color: 'hsl(var(--danger))' }}>Overload Detected</div>
                <button onClick={triggerDestressMode} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Zap size={12} /> Shift Workload
                </button>
              </div>
            </>
          ) : (
            <>
              <ShieldCheck size={24} color="hsl(var(--success))" />
              <div>
                <div style={{ fontWeight: 600, color: 'hsl(var(--success))' }}>Flow Stable</div>
                <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-secondary))' }}>Runway healthy & structured</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Grid Analytics Dashboard */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="glass-panel glass-panel-interactive" style={{ padding: '1.50rem', position: 'relative', overflow: 'hidden' }} onClick={() => setActiveTab("planner")}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>Task Completion</span>
            <CheckSquare size={20} color="hsl(var(--primary))" />
          </div>
          <h2 style={{ fontSize: '2.2rem', marginBottom: '0.25rem', fontWeight: 800 }}>{completionRate}%</h2>
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${completionRate}%`, height: '100%', background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--secondary)))' }}></div>
          </div>
          <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', marginTop: '0.5rem', display: 'block' }}>
            {completedTasks} of {totalTasks} tasks finished
          </span>
        </div>

        <div className="glass-panel glass-panel-interactive" style={{ padding: '1.50rem' }} onClick={() => setActiveTab("planner")}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>Active Runway</span>
            <Calendar size={20} color="hsl(var(--secondary))" />
          </div>
          <h2 style={{ fontSize: '2.2rem', marginBottom: '0.25rem', fontWeight: 800 }}>{pendingTasks}</h2>
          <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>Incomplete deliverables active</span>
        </div>

        <div className="glass-panel glass-panel-interactive" style={{ padding: '1.50rem' }} onClick={() => setActiveTab("habits")}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.9rem', color: 'hsl(var(--text-secondary))', fontWeight: 500 }}>Top Streak</span>
            <Award size={20} color="hsl(var(--accent-pink))" />
          </div>
          <h2 style={{ fontSize: '2.2rem', marginBottom: '0.25rem', fontWeight: 800 }}>{bestStreak}d</h2>
          <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>Consecutive habits ticked</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem', flexWrap: 'wrap' }}>
        {/* Proactive Recommendations */}
        <div>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', marginBottom: '1rem' }}>
            <Sparkles size={20} color="hsl(var(--secondary))" />
            AI Co-pilot Shield Recommendations
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {getProactiveTips().map((tip) => (
              <div key={tip.id} className="glass-panel" style={{
                padding: '1.25rem',
                borderLeft: tip.type === 'warning' ? '4px solid hsl(var(--danger))' : tip.type === 'habit' ? '4px solid hsl(var(--accent-pink))' : '4px solid hsl(var(--secondary))',
                background: 'rgba(255,255,255,0.01)'
              }}>
                <p style={{ fontSize: '0.95rem', lineHeight: '1.5', marginBottom: '1rem' }}>{tip.text}</p>
                <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={tip.onClick}>
                  {tip.actionText} <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Next Critical Deadlines */}
        <div>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', marginBottom: '1rem' }}>
            <Zap size={20} color="hsl(var(--primary))" />
            Next Critical Deadlines
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {upcomingTasks.length > 0 ? (
              upcomingTasks.map((t) => {
                const dlStatus = getDeadlineStatus(t.deadline);
                return (
                  <div key={t.id} className="glass-panel" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 600 }}>{t.title}</h4>
                      <span className={`priority-pill ${dlStatus.class}`}>{dlStatus.label}</span>
                    </div>
                    {t.recommendation && (
                      <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', fontStyle: 'italic', background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '4px' }}>
                        💡 {t.recommendation}
                      </p>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'hsl(var(--text-muted))' }}>
                <Smile size={32} style={{ marginBottom: '0.5rem' }} />
                <p>No pending deadlines! Great job.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
