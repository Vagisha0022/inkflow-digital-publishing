
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ReaderDashboard from "./pages/ReaderDashboard";
import AuthorDashboard from "./pages/AuthorDashboard";
import EditorDashboard from "./pages/EditorDashboard";
import PublisherDashboard from "./pages/PublisherDashboard";
import AIStudio from "./pages/AIStudio";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reader-dashboard" element={<ReaderDashboard />} />
        <Route path="/author-dashboard" element={<AuthorDashboard />} />
        <Route path="/editor-dashboard" element={<EditorDashboard />} />
        <Route path="/publisher-dashboard" element={<PublisherDashboard />} />
        <Route path="/ai-studio" element={<AIStudio />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
