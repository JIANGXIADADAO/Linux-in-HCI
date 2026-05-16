import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getLesson, listLessons, saveProgress, getProgress } from "../api";
import ChatSidebar from "./ChatSidebar";

export default function LearnPage() {
  const { id, lessonId } = useParams();
  const navigate = useNavigate();
  const projectId = parseInt(id);

  const [lesson, setLesson] = useState(null);
  const [allLessons, setAllLessons] = useState([]);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [l, all, p] = await Promise.all([
        getLesson(parseInt(lessonId)),
        listLessons(projectId),
        getProgress(projectId),
      ]);
      setLesson(l);
      setAllLessons(all);
      setProgress(p);
    } catch (err) {
      setError(err.message);
    }
  }, [projectId, lessonId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleComplete() {
    try {
      await saveProgress(projectId, parseInt(lessonId), 1);
      const p = await getProgress(projectId);
      setProgress(p);
    } catch (err) {
      setError(err.message);
    }
  }

  function goToLesson(targetLessonId) {
    navigate(`/project/${projectId}/learn/${targetLessonId}`);
  }

  if (error) return <div className="loading error">{error}</div>;
  if (!lesson) return <div className="loading">加载中...</div>;

  const currentIdx = allLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIdx > 0 ? allLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx < allLessons.length - 1 ? allLessons[currentIdx + 1] : null;
  const isComplete =
    progress && progress.completed_lessons > currentIdx;

  return (
    <div className="learn-page">
      <div className="learn-topbar">
        <button className="btn btn-ghost" onClick={() => navigate(`/project/${projectId}`)}>
          ← 返回项目
        </button>
        <div className="progress-mini">
          <div className="progress-bar-bg small">
            <div
              className="progress-bar-fill"
              style={{ width: `${progress?.progress_pct || 0}%` }}
            />
          </div>
          <span>
            {progress?.completed_lessons || 0}/{progress?.total_lessons || allLessons.length} 课
          </span>
        </div>
      </div>

      <div className="lesson-container">
        {/* Header */}
        <div className="lesson-header">
          <span className="lesson-badge">
            第 {lesson.flow_step} 课
          </span>
          <h1>{lesson.title}</h1>
        </div>

        {/* 6 Building Blocks */}
        <div className="building-blocks">
          {/* Block 1: 要搭什么 */}
          <div className="block block-goal">
            <h3>🧱 要搭什么</h3>
            <p>{lesson.goal || "暂无"}</p>
          </div>

          {/* Block 2: 缺什么积木 */}
          <div className="block block-missing">
            <h3>🔧 缺什么积木</h3>
            <p>{lesson.missing_block || "暂无"}</p>
          </div>

          {/* Block 3: 放在哪里 */}
          <div className="block block-position">
            <h3>📍 放在哪里</h3>
            <p>{lesson.position_in_flow || "暂无"}</p>
          </div>

          {/* Block 4: 关键代码 */}
          <div className="block block-code">
            <h3>💻 关键代码</h3>
            {lesson.key_code ? (
              <pre><code>{lesson.key_code}</code></pre>
            ) : (
              <p className="muted">暂无</p>
            )}
          </div>

          {/* Block 5: 动手 */}
          <div className="block block-hands-on">
            <h3>🛠️ 动手</h3>
            <p>{lesson.hands_on || "暂无"}</p>
          </div>

          {/* Block 6: 搭上了 */}
          {isComplete && (
            <div className="block block-achievement">
              <h3>✅ 搭上了</h3>
              <p>{lesson.achievement || "你已完成此步骤！"}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="lesson-actions">
          {prevLesson && (
            <button className="btn btn-ghost" onClick={() => goToLesson(prevLesson.id)}>
              ← 上一课
            </button>
          )}
          {!isComplete && (
            <button className="btn btn-primary" onClick={handleComplete}>
              标记完成 ✓
            </button>
          )}
          {nextLesson && (
            <button className="btn btn-primary" onClick={() => goToLesson(nextLesson.id)}>
              {isComplete ? "下一课 →" : "跳过 →"}
            </button>
          )}
        </div>

        {/* Lesson Navigator */}
        <div className="lesson-nav">
          {allLessons.map((l, i) => {
            const done = progress && progress.completed_lessons > i;
            const active = l.id === lesson.id;
            return (
              <button
                key={l.id}
                className={`lesson-dot ${active ? "active" : ""} ${done ? "done" : ""}`}
                onClick={() => goToLesson(l.id)}
                title={l.title}
              >
                {l.flow_step}
              </button>
            );
          })}
        </div>
      </div>

      <ChatSidebar projectId={projectId} lessonId={parseInt(lessonId)} />
    </div>
  );
}
