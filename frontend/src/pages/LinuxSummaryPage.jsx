import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getLinuxSummary, generateLinuxSummary, getProject } from "../api";

export default function LinuxSummaryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const projectId = parseInt(id);

  const [project, setProject] = useState(null);
  const [commands, setCommands] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [p, s] = await Promise.all([
        getProject(projectId),
        getLinuxSummary(projectId),
      ]);
      setProject(p);
      if (s) {
        if (Array.isArray(s)) {
          setCommands(s);
        } else if (s.content) {
          setCommands(JSON.parse(s.content));
        }
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleGenerate() {
    setLoading(true);
    setError("");
    try {
      const result = await generateLinuxSummary(projectId);
      setCommands(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="linux-summary-page">
      <button className="btn btn-ghost" onClick={() => navigate(`/project/${projectId}`)}>
        ← 返回项目
      </button>

      <h1>{project?.name || "项目"} 的 Linux 命令总结</h1>

      {error && <p className="error-msg">{error}</p>}

      {commands.length > 0 ? (
        <div className="linux-commands">
          <p className="subtitle">
            以下是这个项目中涉及的所有 Linux / 命令行操作，每个命令都结合了项目实际场景来解释。
          </p>
          <table>
            <thead>
              <tr>
                <th>命令</th>
                <th>在项目里的作用</th>
              </tr>
            </thead>
            <tbody>
              {commands.map((cmd, i) => (
                <tr key={i}>
                  <td><code>{cmd.command}</code></td>
                  <td>{cmd.usage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <p>还没有生成 Linux 命令总结</p>
          <button
            className="btn btn-primary"
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? "生成中..." : "生成 Linux 命令总结"}
          </button>
        </div>
      )}
    </div>
  );
}
