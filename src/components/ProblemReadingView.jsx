import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { Link } from "react-router-dom";
import { formatTime, renderHighlightedCode } from "../lib/notebook";

const sectionOrder = [
  { id: "statement", title: "题目描述", field: "statement" },
  { id: "input", title: "输入格式", field: "inputFormat" },
  { id: "output", title: "输出格式", field: "outputFormat" },
  { id: "samples", title: "样例 / 说明", field: "samples" },
  { id: "hint", title: "提示", field: "hint" },
  { id: "notes", title: "题解", field: "notes" },
  { id: "code", title: "代码", field: "code" }
];

function MarkdownSection({ content, sectionId, title }) {
  if (!content.trim()) {
    return null;
  }

  return (
    <section className="problem-block" id={sectionId}>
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

export default function ProblemReadingView({
  problem,
  actionSlot,
  emptyLabel = "还没有题目记录，先从第一道题开始。",
  panelKicker = "题面预览",
  titleFallback = "未命名题目"
}) {
  if (!problem) {
    return (
      <section className="panel problem-reading-panel">
        <div className="empty-state">{emptyLabel}</div>
      </section>
    );
  }

  const availableSections = sectionOrder.filter(({ field }) =>
    field === "code" ? true : Boolean(problem[field]?.trim())
  );

  return (
    <section className="panel problem-reading-panel">
      <header className="reading-header">
        <div>
          <p className="panel-kicker">{panelKicker}</p>
          <h2>{problem.title || titleFallback}</h2>
          <div className="reading-meta-grid">
            <span>平台：{problem.platform || "未设置"}</span>
            <span>题号：{problem.source || "未设置"}</span>
            <span>语言：{problem.language || "未设置"}</span>
            <span>更新：{formatTime(problem.updatedAt)}</span>
          </div>
        </div>
        <div className="toolbar">{actionSlot}</div>
      </header>

      <div className="reading-anchor-bar">
        {availableSections.map((section) => (
          <a className="anchor-pill" href={`#${section.id}`} key={section.id}>
            {section.title}
          </a>
        ))}
      </div>

      <div className="tag-row">
        <span className="difficulty-badge">{problem.difficulty || "未设置难度"}</span>
        {problem.tags.map((tag) => (
          <Link className="tag problem-tag-link" key={tag} to={`/?tag=${encodeURIComponent(tag)}`}>
            {tag}
          </Link>
        ))}
      </div>

      <div className="reading-sections">
        <MarkdownSection sectionId="statement" title="题目描述" content={problem.statement || ""} />
        <MarkdownSection sectionId="input" title="输入格式" content={problem.inputFormat || ""} />
        <MarkdownSection sectionId="output" title="输出格式" content={problem.outputFormat || ""} />
        <MarkdownSection sectionId="samples" title="样例 / 说明" content={problem.samples || ""} />
        <MarkdownSection sectionId="hint" title="提示" content={problem.hint || ""} />
        <MarkdownSection sectionId="notes" title="题解" content={problem.notes || ""} />

        <section className="problem-block" id="code">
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
  );
}
