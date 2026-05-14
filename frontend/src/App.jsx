import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ProjectPage from "./pages/ProjectPage";
import LearnPage from "./pages/LearnPage";
import LinuxSummaryPage from "./pages/LinuxSummaryPage";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="app-header">
          <a href="/" className="logo">Linux_in_HCI</a>
          <nav>
            <a href="/">首页</a>
          </nav>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/project/:id" element={<ProjectPage />} />
            <Route path="/project/:id/learn/:lessonId" element={<LearnPage />} />
            <Route path="/project/:id/linux" element={<LinuxSummaryPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
