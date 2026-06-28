import { Suspense, lazy, useEffect } from "react";
import { Navigate, Route, Routes, useSearchParams } from "react-router-dom";
import AppShell from "./components/AppShell";
import { NotebookProvider, useNotebook } from "./context/NotebookContext";
import { exportProblems } from "./lib/notebook";

const HomePage = lazy(() => import("./pages/HomePage"));
const ProblemDetailPage = lazy(() => import("./pages/ProblemDetailPage"));
const InsightsPage = lazy(() => import("./pages/InsightsPage"));
const EditorPage = lazy(() => import("./pages/EditorPage"));

function AppContent() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    filteredProblems,
    handleSignIn,
    handleSignOut,
    importProblemsFromFile,
    isFirebaseConfigured,
    missingFirebaseKeys,
    problems,
    setTagFilter,
    syncStatus,
    user
  } = useNotebook();

  useEffect(() => {
    setTagFilter(searchParams.get("tag") ?? "");
  }, [searchParams, setTagFilter]);

  async function handleImport(event) {
    const [file] = event.target.files ?? [];
    if (!file) {
      return;
    }

    try {
      await importProblemsFromFile(file);
    } catch {
      window.alert("导入失败，文件内容不是有效的题库 JSON。");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <AppShell
      filteredCount={filteredProblems.length}
      isFirebaseReady={isFirebaseConfigured}
      missingFirebaseKeys={missingFirebaseKeys}
      onExport={() => exportProblems(problems)}
      onImport={handleImport}
      onSignIn={handleSignIn}
      onSignOut={handleSignOut}
      problemCount={problems.length}
      syncStatus={syncStatus}
      user={user}
    >
      <Suspense fallback={<section className="panel page-loading">页面加载中...</section>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/editor/:problemId" element={<EditorPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/problems/:problemId" element={<ProblemDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}

export default function App() {
  return (
    <NotebookProvider>
      <AppContent />
    </NotebookProvider>
  );
}
