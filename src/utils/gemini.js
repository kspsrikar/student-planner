/**
 * Utility helper to interface with Google Gemini API
 */

/**
 * Call Gemini API via local backend Express proxy
 */
async function callGemini(apiKey, systemPrompt, userPrompt, jsonMode = false) {
  const response = await fetch("/api/gemini", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ systemPrompt, userPrompt, jsonMode })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const errMsg = errData?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Gemini API Error: ${errMsg}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("No response returned from Gemini API");
  }

  if (jsonMode) {
    try {
      return JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse JSON from Gemini:", text);
      throw new Error("Invalid JSON formatting in Gemini response");
    }
  }

  return text;
}

/**
 * Analyze a task's priority and return an AI assessment with subtasks
 */
export async function analyzeTaskPriority(apiKey, task) {
  const systemPrompt = `You are Student Planner's AI Task Architect. Your role is to analyze a new task, determine its real urgency and impact, assign an AI Priority Score (1-10), write a concise productivity recommendation, and break it down into 3-5 logical, actionable subtasks with estimated durations (in minutes).
Respond ONLY with a JSON object in this format:
{
  "priorityScore": 8,
  "urgency": "High",
  "impact": "High",
  "recommendation": "Brief actionable advice for completing this task.",
  "subtasks": [
    { "title": "Subtask title", "duration": 30 },
    { "title": "Another subtask", "duration": 45 }
  ]
}`;

  const userPrompt = `Task Title: ${task.title}
Task Description: ${task.description || "None provided"}
Deadline: ${task.deadline}
Category: ${task.category}
Current Date/Time: ${new Date().toLocaleString()}`;

  return await callGemini(apiKey, systemPrompt, userPrompt, true);
}

/**
 * Process AI chat messages and extract agentic actions (like adding a task)
 */
export async function processChat(apiKey, chatHistory, userMessage, currentTaskList) {
  const systemPrompt = `You are Student Planner, a proactive productivity agent. You help the user manage tasks, answer productivity queries, and suggest improvements.
You have the ability to trigger actions inside the app by returning a JSON object.
Respond ONLY with a JSON object in this format:
{
  "reply": "Your conversational reply to the user, keeping it encouraging, direct, and helpful.",
  "action": null | {
    "type": "CREATE_TASK" | "RESCHEDULE_TASK" | "STRENGTHEN_HABIT",
    "payload": {
      // For CREATE_TASK:
      "title": "Task title",
      "description": "Optional description",
      "deadline": "YYYY-MM-DDTHH:MM", // format properly
      "category": "Work" | "Personal" | "Study" | "Health"
      // For RESCHEDULE_TASK:
      "taskId": "ID of task to reschedule",
      "newDeadline": "YYYY-MM-DDTHH:MM"
    }
  }
}

Existing tasks in user's schedule to help you reference or suggest:
${JSON.stringify(currentTaskList.map(t => ({ id: t.id, title: t.title, deadline: t.deadline, priorityScore: t.priorityScore })))}

Current Date/Time: ${new Date().toLocaleString()}`;

  const formattedHistory = chatHistory.map(h => `${h.sender === "user" ? "User" : "Student Planner"}: ${h.text}`).join("\n");
  const userPrompt = `${formattedHistory}\nUser: ${userMessage}\nStudent Planner:`;

  return await callGemini(apiKey, systemPrompt, userPrompt, true);
}

/**
 * AI Habit Streak Repair Recommendations
 */
export async function getHabitRepairStrategy(apiKey, habitName, streakCount, lastCompletedDate) {
  const systemPrompt = `You are Student Planner's Habit Coach. The user has a habit that they need help maintaining or repairing. Provide 2-3 specific, encouraging, highly actionable tips to help them maintain or build back their streak. Keep it under 100 words.`;
  const userPrompt = `Habit: ${habitName}
Current Streak: ${streakCount} days
Last Completed: ${lastCompletedDate || "Never"}
Provide recommendations.`;

  return await callGemini(apiKey, systemPrompt, userPrompt, false);
}
