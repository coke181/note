import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useNotebook } from "../context/NotebookContext";
import { formatTime, renderHighlightedCode } from "../lib/notebook";

export default function ProblemDetailPage() {
  const navigate = useNavigate();
  const { problemId } = useParams();
  const { populateForm, problems, removeProblem } = useNotebook();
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
      <section className="panel detail-panel">
        <div className="detail-header">
          <div>
            <p className="panel-kicker">题目详情</p>
            <h2>{problem.title}</h2>
            <p className="problem-meta">
              {[problem.platform, problem.source, problem.language, `更新于 ${formatTime(problem.updatedAt)}`]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <div className="toolbar">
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
              onClick={() => {
                populateForm(problem);
                navigate("/");
              }}
            >
              返回并编辑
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
          </div>
        </div>

        <div className="tag-row">
          <span className="difficulty-badge">{problem.difficulty || "未设置"}</span>
          {problem.tags.map((tag) => (
            <Link className="tag problem-tag-link" key={tag} to={`/?tag=${encodeURIComponent(tag)}`}>
              {tag}
            </Link>
          ))}
        </div>

        <div className="detail-sections">
          <section className="card-section">
            <h3>题解</h3>
            <div className="markdown-body detail-markdown">
              {problem.notes.trim() ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                  {problem.notes}
                </ReactMarkdown>
              ) : (
                <p className="placeholder-text">暂无题解</p>
              )}
            </div>
          </section>
          <section className="card-section">
            <div className="code-header">
              <h3>代码</h3>
              <button
                type="button"
                className="ghost-button"
                onClick={() => navigator.clipboard.writeText(problem.code)}
              >
                复制代码
              </button>
            </div>
            <pre className="code-block detail-code">
              <code dangerouslySetInnerHTML={renderHighlightedCode(problem.code, problem.language)} />
            </pre>
          </section>
        </div>
      </section>
    </main>
  );
}
