import { Link, useNavigate, useParams } from "react-router-dom";
import ProblemReadingView from "../components/ProblemReadingView";
import { useNotebook } from "../context/NotebookContext";

export default function ProblemDetailPage() {
  const navigate = useNavigate();
  const { problemId } = useParams();
  const { problems, removeProblem } = useNotebook();
  const problem = problems.find((item) => item.id === problemId);

  if (!problem) {
    return (
      <section className="panel detail-panel">
        <div className="empty-state">
          这个题目不存在，可能已经被删除。
          <div className="inline-actions">
            <Link className="ghost-button ghost-link" to="/">
              返回题库
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <main className="detail-layout">
      <ProblemReadingView
        actionSlot={
          <>
            <button
              type="button"
              className="ghost-button"
              onClick={() => navigator.clipboard.writeText(window.location.href)}
            >
              复制链接
            </button>
            <button
              type="button"
              className="ghost-button"
              onClick={() => navigate(`/editor/${problem.id}`)}
            >
              编辑题目
            </button>
            <button
              type="button"
              className="danger-button"
              onClick={async () => {
                await removeProblem(problem.id);
                navigate("/");
              }}
            >
              删除
            </button>
          </>
        }
        emptyLabel="这个题目不存在，可能已经被删除。"
        panelKicker="题目详情"
        problem={problem}
      />
    </main>
  );
}
