import { useState, useRef, useEffect } from "react";
import { streamChatMessage } from "../api";
import Markdown from "./Markdown";

export default function ChatSidebar({ projectId, lessonId }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [width, setWidth] = useState(400);
  const endRef = useRef(null);
  const resizing = useRef(false);

  useEffect(() => {
    if (open && endRef.current) {
      endRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  // Reset when switching lessons
  useEffect(() => {
    setMessages([]);
    setError("");
    setOpen(false);
  }, [lessonId]);

  async function handleSend(e) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text };
    // Prepend an empty assistant message that will be filled by stream
    const updated = [...messages, userMsg, { role: "assistant", content: "" }];
    const assistIdx = updated.length - 1;
    setMessages(updated);
    setInput("");
    setLoading(true);
    setError("");

    await streamChatMessage(projectId, lessonId, updated.slice(0, -1), {
      onChunk: (fullText) => {
        setMessages((prev) => {
          const next = [...prev];
          next[assistIdx] = { role: "assistant", content: fullText };
          return next;
        });
      },
      onDone: () => {
        setLoading(false);
      },
      onError: (err) => {
        setError(err);
        setLoading(false);
      },
    });
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  // --- Resize drag ---
  function handleResizeDown(e) {
    e.preventDefault();
    resizing.current = true;
    document.addEventListener("mousemove", handleResizeMove);
    document.addEventListener("mouseup", handleResizeUp);
  }

  function handleResizeMove(e) {
    if (!resizing.current) return;
    const w = window.innerWidth - e.clientX;
    setWidth(Math.max(300, Math.min(w, window.innerWidth * 0.6)));
  }

  function handleResizeUp() {
    resizing.current = false;
    document.removeEventListener("mousemove", handleResizeMove);
    document.removeEventListener("mouseup", handleResizeUp);
  }

  return (
    <>
      {!open && (
        <button className="chat-fab" onClick={() => setOpen(true)} title="AI 教学助手">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Z" />
            <path d="M12 6v4" />
            <line x1="12" y1="14" x2="12.01" y2="14" />
          </svg>
        </button>
      )}

      {open && <div className="chat-backdrop" onClick={() => setOpen(false)} />}

      <aside className={`chat-sidebar ${open ? "open" : ""}`} style={{ width }}>
        <div className="chat-resize-handle" onMouseDown={handleResizeDown} />
        <div className="chat-sidebar-header">
          <h3>AI 教学助手</h3>
          <button className="chat-close" onClick={() => setOpen(false)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="5" y1="5" x2="15" y2="15" />
              <line x1="15" y1="5" x2="5" y2="15" />
            </svg>
          </button>
        </div>

        <div className="chat-messages">
          {messages.length === 0 && (
            <div className="chat-empty">
              <p>有疑问？直接问我！</p>
              <p className="chat-empty-hint">
                我可以帮你理解当前课程、解释 Linux 命令、分析项目代码结构等
              </p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`chat-msg ${msg.role}`}>
              <div className="chat-msg-content">
                <Markdown content={msg.content} />
              </div>
            </div>
          ))}
          {loading && messages[messages.length - 1]?.content === "" && (
            <div className="chat-msg assistant">
              <div className="chat-msg-content">
                <span className="chat-typing">思考中...</span>
              </div>
            </div>
          )}
          {error && <div className="chat-error">{error}</div>}
          <div ref={endRef} />
        </div>

        <form className="chat-input-area" onSubmit={handleSend}>
          <input
            type="text"
            className="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入你的问题..."
            disabled={loading}
            autoFocus={open}
          />
          <button
            type="submit"
            className="chat-send"
            disabled={loading || !input.trim()}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
              <path d="M1 1l16 8-16 8 4-8-4-8z" />
            </svg>
          </button>
        </form>
      </aside>
    </>
  );
}
