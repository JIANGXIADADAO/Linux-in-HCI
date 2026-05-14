import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createProject, getDashboard, getApiKey, setApiKey } from "../api";

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [projects, setProjects] = useState([]);
  const [apiKeyInput, setApiKeyInput] = useState(getApiKey());
  const [showSettings, setShowSettings] = useState(false);
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const data = await getDashboard();
      setProjects(data);
    } catch {}
  }

  function handleSaveKey() {
    setApiKey(apiKeyInput.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!url.trim()) return;
    setError("");
    setLoading(true);
    try {
      const project = await createProject(url.trim());
      setUrl("");
      navigate(`/project/${project.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="home-page">
      <section className="hero-section">
        <h1>从 GitHub 项目学 Linux</h1>
        <p className="subtitle">
          粘贴一个 Linux/HCI 相关的 GitHub 仓库链接，AI 帮你拆解成一步一步的微课程
        </p>
        <form onSubmit={handleSubmit} className="url-form">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://github.com/xxx/example"
            className="url-input"
          />
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? "分析中..." : "开始学习"}
          </button>
        </form>
        {error && <p className="error-msg">{error}</p>}

        <div className="settings-area">
          <button
            className="btn btn-ghost settings-toggle"
            onClick={() => setShowSettings(!showSettings)}
          >
            ⚙ {showSettings ? "隐藏设置" : "设置 API Key"}
          </button>
          {showSettings && (
            <div className="settings-panel">
              <label className="settings-label">
                DeepSeek API Key
                <span className="settings-hint">
                  用于 AI 分析项目、生成课程等功能。
                  <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener">
                    获取 Key →
                  </a>
                </span>
              </label>
              <div className="settings-row">
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="sk-..."
                  className="url-input"
                />
                <button className="btn btn-primary" onClick={handleSaveKey}>
                  {saved ? "已保存 ✓" : "保存"}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="dashboard-section">
        <h2>我的项目</h2>
        {projects.length === 0 ? (
          <p className="empty-hint">还没有学习项目，粘贴一个 GitHub 链接开始吧</p>
        ) : (
          <div className="project-grid">
            {projects.map((p) => (
              <div
                key={p.project_id}
                className="project-card"
                onClick={() => navigate(`/project/${p.project_id}`)}
              >
                <h3>{p.project_name || p.github_url}</h3>
                <div className="progress-wrapper">
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${p.progress_pct}%` }}
                    />
                  </div>
                  <span className="progress-text">{p.progress_pct}%</span>
                </div>
                <p className="card-meta">
                  {p.completed_lessons}/{p.total_lessons} 课已完成
                </p>
                {p.next_lesson_id ? (
                  <span className="badge badge-active">继续学习</span>
                ) : p.total_lessons > 0 ? (
                  <span className="badge badge-done">已完成</span>
                ) : (
                  <span className="badge badge-new">新项目</span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
