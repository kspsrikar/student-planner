import React, { createContext, useContext, useState, useEffect } from 'react';
import { analyzeTaskPriority, processChat } from '../utils/gemini';
import confetti from 'canvas-confetti';

const AppContext = createContext();

// Pre-populated data for visual wow factor
const defaultTasks = [
  {
    id: "task-1",
    title: "Complete Deployment",
    description: "Deploy the Student Planner application onto hosting following the submission guidelines.",
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString().slice(0, 16), // Tomorrow
    category: "Work",
    priorityScore: 9,
    urgency: "High",
    impact: "High",
    completed: false,
    recommendation: "Get this deployed early to verify that DNS and HTTPS are working properly before the deadline.",
    subtasks: [
      { id: "sub-1", title: "Build production bundle using npm run build", duration: 10, completed: true },
      { id: "sub-2", title: "Verify client-side routes and API key config", duration: 15, completed: false },
      { id: "sub-3", title: "Deploy to Firebase/GCP hosting", duration: 20, completed: false }
    ]
  },
  {
    id: "task-2",
    title: "Organize Mentor Session Notes",
    description: "Write down the feedback received during the 24th June mentor session on Google AI Studio prompts.",
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 36).toISOString().slice(0, 16),
    category: "Study",
    priorityScore: 6,
    urgency: "Medium",
    impact: "Medium",
    completed: true,
    recommendation: "Good work. Reviewing these notes helps clarify requirements before final platform submission.",
    subtasks: []
  },
  {
    id: "task-3",
    title: "Weekly Habit Review & Journaling",
    description: "Reflect on productivity, habits completed, and adjust scheduling for the upcoming sprint.",
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 72).toISOString().slice(0, 16),
    category: "Personal",
    priorityScore: 4,
    urgency: "Low",
    impact: "Medium",
    completed: false,
    recommendation: "A low-urgency task. Schedule it for a Sunday evening when work demands are minimal.",
    subtasks: []
  }
];

const defaultHabits = [
  {
    id: "habit-1",
    name: "Focus Deep Work (90 mins)",
    streak: 5,
    history: {
      [new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0]]: true,
      [new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0]]: true,
      [new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0]]: true,
      [new Date(Date.now() - 86400000).toISOString().split('T')[0]]: true,
      [new Date().toISOString().split('T')[0]]: true,
    }
  },
  {
    id: "habit-2",
    name: "Morning Brain Dump & Plan",
    streak: 3,
    history: {
      [new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0]]: true,
      [new Date(Date.now() - 86400000).toISOString().split('T')[0]]: true,
      [new Date().toISOString().split('T')[0]]: true,
    }
  },
  {
    id: "habit-3",
    name: "Screen-Free Wind-Down",
    streak: 0,
    history: {
      [new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0]]: true,
      [new Date(Date.now() - 86400000).toISOString().split('T')[0]]: false,
    }
  }
];

const defaultChat = [
  {
    id: "chat-1",
    sender: "ai",
    text: "Hello! I am Student Planner, your proactive productivity partner. I can help prioritize your tasks, break down projects, or recommend schedule adjustments to beat deadlines. How can I help you today?",
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
];

export function AppProvider({ children }) {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("focusflow_api_key") || "");
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("focusflow_tasks");
    return saved ? JSON.parse(saved) : defaultTasks;
  });
  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem("focusflow_habits");
    return saved ? JSON.parse(saved) : defaultHabits;
  });
  const [chatHistory, setChatHistory] = useState(() => {
    const saved = localStorage.getItem("focusflow_chat");
    return saved ? JSON.parse(saved) : defaultChat;
  });

  const [aiLoading, setAiLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [buzzDuration, setBuzzDuration] = useState(() => {
    const saved = localStorage.getItem("focusflow_buzz_duration");
    return saved ? parseInt(saved, 10) : 10; // default 10 seconds
  });
  const [activeAlarm, setActiveAlarm] = useState(null);
  const [audioCtxState, setAudioCtxState] = useState(null);
  const [alarmIntervalId, setAlarmIntervalId] = useState(null);

  useEffect(() => {
    localStorage.setItem("focusflow_api_key", apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem("focusflow_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("focusflow_habits", JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem("focusflow_chat", JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem("focusflow_buzz_duration", buzzDuration.toString());
  }, [buzzDuration]);

  // Web Audio synthesizer alarm sound
  const startAlarmSound = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      setAudioCtxState(ctx);

      const interval = setInterval(() => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle'; // pleasant synth buzz
        osc.frequency.setValueAtTime(650, ctx.currentTime); // High pitch alarm note
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      }, 600);

      setAlarmIntervalId(interval);
    } catch (e) {
      console.error("Failed to initialize Web Audio:", e);
    }
  };

  const stopAlarmSound = () => {
    if (alarmIntervalId) {
      clearInterval(alarmIntervalId);
      setAlarmIntervalId(null);
    }
    if (audioCtxState) {
      try {
        audioCtxState.close();
      } catch (e) {}
      setAudioCtxState(null);
    }
    setActiveAlarm(null);
  };

  // Check deadlines every second
  useEffect(() => {
    const timer = setInterval(() => {
      if (activeAlarm) return; // alarm is already buzzing

      const now = new Date();
      // Format now to YYYY-MM-DDTHH:MM to compare with task deadlines
      const currentMinStr = now.toISOString().slice(0, 16);

      tasks.forEach(task => {
        if (!task.completed && !task.buzzed && task.deadline) {
          const taskTime = new Date(task.deadline);
          // If deadline is reached or passed (within a 5 min window to prevent old historical tasks triggering alarms)
          const diffMs = now - taskTime;
          if (diffMs >= 0 && diffMs < 1000 * 60 * 5) {
            // Trigger alarm!
            setTasks(prev => prev.map(t => t.id === task.id ? { ...t, buzzed: true } : t));
            setActiveAlarm(task);
            startAlarmSound();

            // Auto-stop alarm after configured duration
            setTimeout(() => {
              stopAlarmSound();
            }, buzzDuration * 1000);
          }
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [tasks, activeAlarm, buzzDuration, alarmIntervalId, audioCtxState]);

  const addTask = async (taskData) => {
    const newId = `task-${Date.now()}`;
    const newTask = {
      id: newId,
      title: taskData.title,
      description: taskData.description || "",
      deadline: taskData.deadline,
      category: taskData.category || "Work",
      priorityScore: 5,
      urgency: "Medium",
      impact: "Medium",
      completed: false,
      buzzed: false,
      recommendation: "AI Analysis pending...",
      subtasks: []
    };

    setTasks(prev => [newTask, ...prev]);

    // Async run AI analysis
    runAiTaskAnalysis(newId, newTask);
  };

  const runAiTaskAnalysis = async (taskId, taskObj) => {
    setAiLoading(true);
    try {
      const analysis = await analyzeTaskPriority(apiKey, taskObj);
      setTasks(prev => prev.map(t => {
        if (t.id === taskId) {
          return {
            ...t,
            priorityScore: analysis.priorityScore,
            urgency: analysis.urgency,
            impact: analysis.impact,
            recommendation: analysis.recommendation,
            subtasks: analysis.subtasks ? analysis.subtasks.map((st, i) => ({
              id: `sub-${taskId}-${i}`,
              title: st.title,
              duration: st.duration,
              completed: false
            })) : []
          };
        }
        return t;
      }));
    } catch (e) {
      console.error("AI Analysis failed:", e);
    } finally {
      setAiLoading(false);
    }
  };

  const deleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const toggleTaskComplete = (id) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const nextState = !t.completed;
        if (nextState) {
          // Play confetti
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.8 }
          });
        }
        return { ...t, completed: nextState };
      }
      return t;
    }));
  };

  const toggleSubtaskComplete = (taskId, subtaskId) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const updatedSubtasks = t.subtasks.map(st => 
          st.id === subtaskId ? { ...st, completed: !st.completed } : st
        );
        return { ...t, subtasks: updatedSubtasks };
      }
      return t;
    }));
  };

  const updateTask = (taskId, updatedFields) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updatedFields } : t));
  };

  const addHabit = (name) => {
    const newHabit = {
      id: `habit-${Date.now()}`,
      name,
      streak: 0,
      history: {}
    };
    setHabits(prev => [...prev, newHabit]);
  };

  const deleteHabit = (id) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  const toggleHabitDay = (habitId, dateStr) => {
    setHabits(prev => prev.map(h => {
      if (h.id === habitId) {
        const wasCompleted = !!h.history[dateStr];
        const updatedHistory = { ...h.history, [dateStr]: !wasCompleted };
        
        // Simple streak recalculation based on consecutive last days
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < 30; i++) {
          const checkDate = new Date(today.getTime() - 86400000 * i).toISOString().split('T')[0];
          if (updatedHistory[checkDate]) {
            streak++;
          } else {
            break;
          }
        }

        if (!wasCompleted) {
          confetti({
            particleCount: 30,
            spread: 40,
            origin: { y: 0.8 }
          });
        }

        return {
          ...h,
          history: updatedHistory,
          streak
        };
      }
      return h;
    }));
  };

  const sendChatMessage = async (text) => {
    if (!text.trim()) return;

    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, userMsg]);
    setAiLoading(true);

    try {
      const res = await processChat(apiKey, chatHistory, text, tasks);
      
      const aiMsg = {
        id: `msg-${Date.now() + 1}`,
        sender: "ai",
        text: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: res.action
      };

      setChatHistory(prev => [...prev, aiMsg]);

      // Execute AI Agentic actions dynamically
      if (res.action) {
        if (res.action.type === "CREATE_TASK") {
          const payload = res.action.payload;
          addTask({
            title: payload.title,
            description: payload.description || "Created autonomously by FocusFlow Assistant.",
            deadline: payload.deadline,
            category: payload.category || "Work"
          });
        } else if (res.action.type === "RESCHEDULE_TASK") {
          const { taskId, newDeadline } = res.action.payload;
          updateTask(taskId, { deadline: newDeadline });
        }
      }

    } catch (e) {
      const errMsg = {
        id: `msg-${Date.now() + 1}`,
        sender: "ai",
        text: `Error: ${e.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, errMsg]);
    } finally {
      setAiLoading(false);
    }
  };

  // AI-driven "De-stress Mode" to reschedule non-critical tasks to avoid burn-out
  const triggerDestressMode = () => {
    // Collect all incomplete tasks
    const incomplete = tasks.filter(t => !t.completed);
    const urgentCount = incomplete.filter(t => t.priorityScore >= 7).length;

    if (urgentCount <= 1) {
      alert("Flow is looking good! You only have 1 or fewer highly urgent tasks. No de-stressing needed.");
      return;
    }

    // Proactively delay tasks with priorityScore <= 5 by 2 days
    setTasks(prev => prev.map(t => {
      if (!t.completed && t.priorityScore <= 5) {
        const oldDate = new Date(t.deadline);
        const newDate = new Date(oldDate.getTime() + 86400000 * 2); // delay 2 days
        return {
          ...t,
          deadline: newDate.toISOString().slice(0, 16),
          recommendation: `[AI Rescheduled] Task pushed out to mitigate workload strain from high-urgency tasks.`
        };
      }
      return t;
    }));

    confetti({
      particleCount: 50,
      colors: ['#00f0ff', '#8a2be2'],
      origin: { y: 0.8 }
    });

    alert("De-stress Mode Activated: Non-urgent tasks have been shifted out by 2 days to clear your runway!");
  };

  return (
    <AppContext.Provider value={{
      apiKey,
      setApiKey,
      tasks,
      setTasks,
      habits,
      setHabits,
      chatHistory,
      setChatHistory,
      aiLoading,
      activeTab,
      setActiveTab,
      buzzDuration,
      setBuzzDuration,
      activeAlarm,
      stopAlarmSound,
      addTask,
      deleteTask,
      toggleTaskComplete,
      toggleSubtaskComplete,
      updateTask,
      runAiTaskAnalysis,
      addHabit,
      deleteHabit,
      toggleHabitDay,
      sendChatMessage,
      triggerDestressMode
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
