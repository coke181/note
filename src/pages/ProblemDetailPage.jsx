import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useNotebook } from "../context/NotebookContext";
import { formatTime, renderHighlightedCode } from "../lib/notebook";

function MarkdownSection({ content, title }) {
  if (!content.trim()) {
    return null;
  }

  return (
    <section className="problem-block">
      <header className="problem-block-header">
        <h3>{title}</h3>
      </header>
      <div className="markdown-body problem-markdown">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
          {content}
        </ReactMarkdown>
      </div>
    </section>
  );
}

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
      <section className="panel problem-reading-panel detail-panel">
        <header className="reading-header">
          <div>
            <p className="panel-kicker">题目详情</p>
            <h2>{problem.title}</h2>
            <div className="reading-meta-grid">
              <span>平台：{problem.platform || "未设置"}</span>
              <span>题号：{problem.source || "未设置"}</span>
              <span>语言：{problem.language || "未设置"}</span>
              <span>更新：{formatTime(problem.updatedAt)}</span>
            </div>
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
        </header>

        <div className="tag-row">
          <span className="difficulty-badge">{problem.difficulty || "未设置难度"}</span>
          {problem.tags.map((tag) => (
            <Link className="tag problem-tag-link" key={tag} to={`/?tag=${encodeURIComponent(tag)}`}>
              {tag}
            </Link>
          ))}
        </div>

        <div className="reading-sections">
          <MarkdownSection title="题目描述" content={problem.statement || ""} />
          <MarkdownSection title="输入格式" content={problem.inputFormat || ""} />
          <MarkdownSection title="输出格式" content={problem.outputFormat || ""} />
          <MarkdownSection title="样例 / 说明" content={problem.samples || ""} />
          <MarkdownSection title="提示" content={problem.hint || ""} />
          <MarkdownSection title="题解" content={problem.notes || ""} />

          <section className="problem-block">
            <header className="problem-block-header with-action">
              <h3>代码</h3>
              <button
                type="button"
                className="ghost-button"
                onClick={() => navigator.clipboard.writeText(problem.code)}
              >
                复制代码
              </button>
            </header>
            <pre className="code-block reading-code">
              <code dangerouslySetInnerHTML={renderHighlightedCode(problem.code, problem.language)} />
            </pre>
          </section>
        </div>
      </section>
    </main>
  );
}
