import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getProject,
  analyzeProject,
  generateFlow,
  getFlow,
  generateLessons,
  listLessons,
  getProgress,
  generateLinuxSummary,
  getLinuxSummary,
  resetProgress,
} from "../api";

export default function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const projectId = parseInt(id);

  const [project, setProject] = useState(null);
  const [techStack, setTechStack] = useState(null);
  const [features, setFeatures] = useState(null);
  const [flow, setFlow] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [progress, setProgress] = useState(null);
  const [linuxSummary, setLinuxSummaryState] = useState(null);

  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const loadProject = useCallback(async () => {
    try {
      const p = await getProject(projectId);
      setProject(p);
      if (p.tech_stack) setTechStack(JSON.parse(p.tech_stack));
      if (p.features) setFeatures(JSON.parse(p.features));
    } catch (err) {
      setError(err.message);
    }
  }, [projectId]);

  const loadFlow = useCallback(async () => {
    const f = await getFlow(projectId);
    if (f) setFlow(f);
  }, [projectId]);

  const loadLessons = useCallback(async () => {
    const l = await listLessons(projectId);
    if (l?.length) setLessons(l);
  }, [projectId]);

  const loadProgress = useCallback(async () => {
    const p = await getProgress(projectId);
    setProgress(p);
  }, [projectId]);

  const loadLinuxSummary = useCallback(async () => {
    const s = await getLinuxSummary(projectId);
    if (s) setLinuxSummaryState(s);
  }, [projectId]);

  useEffect(() => {
    loadProject();
    loadFlow();
    loadLessons();
    loadProgress();
    loadLinuxSummary();
  }, [loadProject, loadFlow, loadLessons, loadProgress, loadLinuxSummary]);

  async function handleAnalyze() {
    setLoading("analyze");
    setError("");
    try {
      const result = await analyzeProject(projectId);
      setTechStack(result.tech_stack);
      setFeatures(result.core_features);
      setProject((p) => ({ ...p, name: result.project_name || p.name }));
      setActiveTab("analysis");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading("");
    }
  }

  async function handleGenerateFlow() {
    setLoading("flow");
    setError("");
    try {
      const result = await generateFlow(projectId);
      setFlow(result);
      setActiveTab("flow");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading("");
    }
  }

  async function handleGenerateLessons() {
    setLoading("lessons");
    setError("");
    try {
      const result = await generateLessons(projectId);
      setLessons(result.lessons);
      loadProgress();
      setActiveTab("lessons");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading("");
    }
  }

  async function handleGenerateLinuxSummary() {
    setLoading("linux");
    setError("");
    try {
      const result = await generateLinuxSummary(projectId);
      setLinuxSummaryState(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading("");
    }
  }

  async function handleReset() {
    await resetProgress(projectId);
    loadProgress();
  }

  if (!project) {
    return <div className="loading">加载中...</div>;
  }

  // Parse directory tree for display
  let dirTree = [];
  try {
    dirTree = JSON.parse(project.directory_structure || "[]");
  } catch {}

  // Parse flow content
  let flowSteps = [];
  try {
    if (flow?.content) flowSteps = JSON.parse(flow.content).steps || [];
  } catch {}

  // Parse linux summary
  let linuxCommands = [];
  if (typeof linuxSummary === "object" && Array.isArray(linuxSummary)) {
    linuxCommands = linuxSummary;
  } else if (linuxSummary?.content) {
    try {
      linuxCommands = JSON.parse(linuxSummary.content);
    } catch {}
  }

  const pct = progress?.progress_pct || 0;

  const tabs = [
    { key: "overview", label: "概览" },
    { key: "analysis", label: "分析", show: techStack || features },
    { key: "flow", label: "实现流", show: flow },
    { key: "lessons", label: "课程", show: lessons.length > 0 },
    { key: "linux", label: "Linux 总结", show: linuxCommands.length > 0 },
  ];

  return (
    <div className="project-page">
      <div className="project-header">
        <button className="btn btn-ghost" onClick={() => navigate("/")}>
          ← 返回
        </button>
        <h1>{project.name || project.github_url}</h1>
        {pct > 0 && (
          <div className="progress-mini">
            <div className="progress-bar-bg small">
              <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
            </div>
            <span>{pct}%</span>
          </div>
        )}
      </div>

      {error && <p className="error-msg">{error}</p>}

      {/* Step-by-step workflow */}
      <div className="workflow-steps">
        {/* Step 1: README + Directory */}
        <section className="wf-section">
          <h2>1. 项目概览</h2>
          {project.readme ? (
            <details>
              <summary>README.md</summary>
              <pre className="readme-content">{project.readme.substring(0, 5000)}</pre>
            </details>
          ) : (
            <p className="muted">未找到 README</p>
          )}
          <details>
            <summary>目录结构</summary>
            <div className="dir-tree">
              {dirTree.slice(0, 200).map((item, i) => (
                <div key={i} className={`dir-item ${item.type}`}>
                  {item.type === "tree" ? "📁" : "📄"} {item.path}
                </div>
              ))}
            </div>
          </details>
        </section>

        {/* Step 2: AI Analysis */}
        <section className="wf-section">
          <h2>2. AI 分析</h2>
          {techStack ? (
            <div className="analysis-result">
              <div className="tech-tags">
                {Object.entries(techStack).map(([k, v]) => {
                  if (!v) return null;
                  if (Array.isArray(v)) {
                    return v.map((t, i) => (
                      <span key={`${k}-${i}`} className="tag">{t}</span>
                    ));
                  }
                  return (
                    <span key={k} className="tag tag-cat">
                      {k}: {v}
                    </span>
                  );
                })}
              </div>
              {features && (
                <div className="features-list">
                  <h3>核心功能</h3>
                  {features.map((f, i) => (
                    <div key={i} className="feature-item">
                      <span className="feature-order">{f.order || i + 1}</span>
                      <div>
                        <strong>{f.name}</strong>
                        <p>{f.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <button
              className="btn btn-primary"
              onClick={handleAnalyze}
              disabled={loading === "analyze"}
            >
              {loading === "analyze" ? "分析中..." : "AI 分析项目"}
            </button>
          )}
        </section>

        {/* Step 3: Flow */}
        <section className="wf-section">
          <h2>3. 功能实现流</h2>
          {flowSteps.length > 0 ? (
            <div className="flow-chart">
              {flowSteps.map((step, i) => (
                <div key={i} className="flow-node-wrapper">
                  <div className="flow-node">
                    <span className="flow-step-num">{step.step}</span>
                    <div className="flow-node-body">
                      <strong>{step.feature_name}</strong>
                      <p>{step.description}</p>
                      {step.depends_on?.length > 0 && (
                        <span className="flow-dep">
                          依赖: 步骤 {step.depends_on.join(", ")}
                        </span>
                      )}
                    </div>
                  </div>
                  {i < flowSteps.length - 1 && <div className="flow-arrow">↓</div>}
                </div>
              ))}
            </div>
          ) : features ? (
            <button
              className="btn btn-primary"
              onClick={handleGenerateFlow}
              disabled={loading === "flow"}
            >
              {loading === "flow" ? "生成中..." : "生成功能实现流"}
            </button>
          ) : (
            <p className="muted">请先完成 AI 分析</p>
          )}
        </section>

        {/* Step 4: Lessons */}
        <section className="wf-section">
          <h2>4. 微课程</h2>
          {lessons.length > 0 ? (
            <div className="lessons-list">
              {lessons.map((l) => {
                const isComplete =
                  progress &&
                  progress.completed_lessons >=
                    lessons.findIndex((x) => x.id === l.id) + 1;
                return (
                  <div
                    key={l.id}
                    className={`lesson-card ${isComplete ? "completed" : ""}`}
                    onClick={() => navigate(`/project/${projectId}/learn/${l.id}`)}
                  >
                    <div className="lesson-num">{l.flow_step}</div>
                    <div className="lesson-info">
                      <strong>{l.title}</strong>
                    </div>
                    <span className="lesson-status">
                      {isComplete ? "✓" : "→"}
                    </span>
                  </div>
                );
              })}
              {pct === 100 && (
                <div className="lessons-actions">
                  <button className="btn btn-ghost" onClick={handleReset}>
                    重新学习
                  </button>
                </div>
              )}
            </div>
          ) : flow ? (
            <button
              className="btn btn-primary"
              onClick={handleGenerateLessons}
              disabled={loading === "lessons"}
            >
              {loading === "lessons" ? "生成中..." : "生成微课程"}
            </button>
          ) : (
            <p className="muted">请先生成功能实现流</p>
          )}
        </section>

        {/* Step 5: Linux Summary */}
        <section className="wf-section">
          <h2>5. Linux 总结</h2>
          {linuxCommands.length > 0 ? (
            <div className="linux-commands">
              <table>
                <thead>
                  <tr>
                    <th>命令</th>
                    <th>在这个项目里的作用</th>
                  </tr>
                </thead>
                <tbody>
                  {linuxCommands.map((cmd, i) => (
                    <tr key={i}>
                      <td>
                        <code>{cmd.command}</code>
                      </td>
                      <td>{cmd.usage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : lessons.length > 0 ? (
            <button
              className="btn btn-primary"
              onClick={handleGenerateLinuxSummary}
              disabled={loading === "linux"}
            >
              {loading === "linux" ? "生成中..." : "生成 Linux 命令总结"}
            </button>
          ) : (
            <p className="muted">请先生成课程</p>
          )}
        </section>
      </div>
    </div>
  );
}
