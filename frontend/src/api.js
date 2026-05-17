const BASE = window.location.origin + "/api";

export function getApiKey() {
  return localStorage.getItem("deepseek_api_key") || "";
}

export function setApiKey(key) {
  localStorage.setItem("deepseek_api_key", key);
}

function aiHeaders() {
  const key = getApiKey();
  const headers = { "Content-Type": "application/json" };
  if (key) headers["X-API-Key"] = key;
  return headers;
}

export async function createProject(githubUrl) {
  const res = await fetch(`${BASE}/projects/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ github_url: githubUrl }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "创建项目失败");
  }
  return res.json();
}

export async function getProject(projectId) {
  const res = await fetch(`${BASE}/projects/${projectId}`);
  if (!res.ok) throw new Error("项目不存在");
  return res.json();
}

export async function listProjects() {
  const res = await fetch(`${BASE}/projects/`);
  return res.json();
}

export async function analyzeProject(projectId) {
  const res = await fetch(`${BASE}/lessons/analyze/${projectId}`, { method: "POST", headers: aiHeaders() });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "分析失败");
  }
  return res.json();
}

export async function generateFlow(projectId) {
  const res = await fetch(`${BASE}/lessons/flow/${projectId}`, { method: "POST", headers: aiHeaders() });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "生成流程失败");
  }
  return res.json();
}

export async function getFlow(projectId) {
  const res = await fetch(`${BASE}/lessons/flow/${projectId}`);
  if (!res.ok) return null;
  return res.json();
}

export async function generateLessons(projectId) {
  const res = await fetch(`${BASE}/lessons/generate/${projectId}`, { method: "POST", headers: aiHeaders() });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "生成课程失败");
  }
  return res.json();
}

export async function listLessons(projectId) {
  const res = await fetch(`${BASE}/lessons/list/${projectId}`);
  return res.json();
}

export async function getLesson(lessonId) {
  const res = await fetch(`${BASE}/lessons/detail/${lessonId}`);
  if (!res.ok) throw new Error("课程不存在");
  return res.json();
}

export async function generateLinuxSummary(projectId) {
  const res = await fetch(`${BASE}/lessons/linux-summary/${projectId}`, { method: "POST", headers: aiHeaders() });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "生成失败");
  }
  return res.json();
}

export async function getLinuxSummary(projectId) {
  const res = await fetch(`${BASE}/lessons/linux-summary/${projectId}`);
  if (!res.ok) return null;
  return res.json();
}

export async function saveProgress(projectId, lessonId, completed) {
  const res = await fetch(`${BASE}/learning/progress`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_id: projectId, lesson_id: lessonId, completed }),
  });
  return res.json();
}

export async function getProgress(projectId) {
  const res = await fetch(`${BASE}/learning/progress/${projectId}`);
  return res.json();
}

export async function getDashboard() {
  const res = await fetch(`${BASE}/learning/dashboard`);
  return res.json();
}

export async function resetProgress(projectId) {
  const res = await fetch(`${BASE}/learning/reset/${projectId}`, { method: "POST" });
  return res.json();
}

export async function streamChatMessage(projectId, lessonId, messages, { onChunk, onDone, onError }) {
  const key = getApiKey();
  const headers = { "Content-Type": "application/json" };
  if (key) headers["X-API-Key"] = key;

  let fullText = "";

  try {
    const res = await fetch(`${BASE}/chat/${projectId}/stream`, {
      method: "POST",
      headers,
      body: JSON.stringify({ lesson_id: lessonId, messages }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "发送消息失败");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const payload = line.slice(6);
          if (payload === "[DONE]") continue;
          try {
            const data = JSON.parse(payload);
            fullText += data.content;
            onChunk(fullText);
          } catch {}
        }
      }
    }

    onDone(fullText);
  } catch (err) {
    onError(err.message);
  }
}
