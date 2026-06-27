import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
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

function ProblemEditor({ onClose }) {
  const { form, resetForm, saveCurrentForm, updateForm } = useNotebook();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    const saved = await saveCurrentForm();
    if (saved) {
      onClose();
      navigate("/");
    }
  }

  return (
    <section className="panel editor-panel">
      <div className="panel-header">
        <div>
          <p className="panel-kicker">编辑区</p>
          <h2>{form.id ? "编辑题目" : "新增题目"}</h2>
        </div>
        <div className="toolbar">
          {form.id ? (
            <button type="button" className="ghost-button" onClick={resetForm}>
              清空当前
            </button>
          ) : null}
          <button type="button" className="ghost-button" onClick={onClose}>
            收起编辑器
          </button>
        </div>
      </div>

      <form className="problem-form" onSubmit={handleSubmit}>
        <label>
          题目名称
          <input
            value={form.title}
            onChange={(event) => updateForm({ title: event.target.value })}
            placeholder="例如：两数之和"
            required
          />
        </label>

        <div className="form-grid">
          <label>
            平台
            <input
              value={form.platform}
              onChange={(event) => updateForm({ platform: event.target.value })}
              placeholder="LeetCode / 洛谷 / AcWing"
            />
          </label>
          <label>
            难度
            <select
              value={form.difficulty}
              onChange={(event) => updateForm({ difficulty: event.target.value })}
            >
              <option value="">未设置</option>
              <option value="简单">简单</option>
              <option value="中等">中等</option>
              <option value="困难">困难</option>
            </select>
          </label>
        </div>

        <div className="form-grid">
          <label>
            题号 / 链接
            <input
              value={form.source}
              onChange={(event) => updateForm({ source: event.target.value })}
              placeholder="1 / https://..."
            />
          </label>
          <label>
            标签
            <input
              value={form.tags}
              onChange={(event) => updateForm({ tags: event.target.value })}
              placeholder="数组, 哈希表, 双指针"
            />
          </label>
        </div>

        <div className="form-grid">
          <label>
            代码语言
            <select
              value={form.language}
              onChange={(event) => updateForm({ language: event.target.value })}
            >
              <option value="cpp">C++</option>
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="java">Java</option>
              <option value="go">Go</option>
              <option value="rust">Rust</option>
              <option value="typescript">TypeScript</option>
              <option value="plaintext">纯文本</option>
            </select>
          </label>
        </div>

        <div className="problem-structure-grid">
          <label>
            题目描述
            <textarea
              rows="8"
              value={form.statement}
              onChange={(event) => updateForm({ statement: event.target.value })}
              placeholder={"用 Markdown 记录完整题面。\n\n例如：给定一个整数数组 nums ..."}
            />
          </label>
          <label>
            输入格式
            <textarea
              rows="8"
              value={form.inputFormat}
              onChange={(event) => updateForm({ inputFormat: event.target.value })}
              placeholder="输入由什么组成，范围是什么。"
            />
          </label>
          <label>
            输出格式
            <textarea
              rows="8"
              value={form.outputFormat}
              onChange={(event) => updateForm({ outputFormat: event.target.value })}
              placeholder="输出要求。"
            />
          </label>
          <label>
            样例 / 说明
            <textarea
              rows="8"
              value={form.samples}
              onChange={(event) => updateForm({ samples: event.target.value })}
              placeholder={"```txt\n输入:\n...\n输出:\n...\n```"}
            />
          </label>
          <label>
            补充提示
            <textarea
              rows="8"
              value={form.hint}
              onChange={(event) => updateForm({ hint: event.target.value })}
              placeholder="边界条件、坑点、数据范围。"
            />
          </label>
        </div>

        <div className="editor-stack">
          <label className="editor-card">
            <span>题解 Markdown</span>
            <textarea
              rows="16"
              value={form.notes}
              onChange={(event) => updateForm({ notes: event.target.value })}
              placeholder={"# 思路\n\n- 核心做法\n- 时间复杂度\n- 容易错的点"}
            />
          </label>
          <div className="editor-card preview-card">
            <span>题解预览</span>
            <div className="markdown-body">
              {form.notes.trim() ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                  {form.notes}
                </ReactMarkdown>
              ) : (
                <p className="placeholder-text">Markdown 预览会显示在这里。</p>
              )}
            </div>
          </div>
        </div>

        <div className="editor-stack">
          <label className="editor-card">
            <span>代码</span>
            <textarea
              rows="16"
              className="code-input"
              value={form.code}
              onChange={(event) => updateForm({ code: event.target.value })}
              placeholder="贴你的代码"
            />
          </label>
          <div className="editor-card preview-card">
            <span>代码预览</span>
            <pre className="code-block">
              <code dangerouslySetInnerHTML={renderHighlightedCode(form.code, form.language)} />
            </pre>
          </div>
        </div>

        <div className="form-actions">
          <button className="primary-button" type="submit">
            保存题目
          </button>
          <button
            className="secondary-button"
            type="button"
            onClick={() => {
              resetForm();
              onClose();
            }}
          >
            取消
          </button>
        </div>
      </form>
    </section>
  );
}

function ProblemSidebarItem({ isActive, onSelect, problem }) {
  return (
    <button
      type="button"
      className={`problem-sidebar-item${isActive ? " active" : ""}`}
      onClick={onSelect}
    >
      <div className="problem-sidebar-row">
        <strong>{problem.title}</strong>
        <span className="difficulty-badge">{problem.difficulty || "未设"}</span>
      </div>
      <p className="problem-meta">
        {[problem.platform, problem.source].filter(Boolean).join(" · ") || "未补充平台信息"}
      </p>
      <div className="tag-row compact">
        {problem.tags.slice(0, 3).map((tag) => (
          <span className="tag" key={`${problem.id}-${tag}`}>
            {tag}
          </span>
        ))}
      </div>
    </button>
  );
}

function ProblemPreview({ onEdit, problem }) {
  if (!problem) {
    return (
      <section className="panel problem-reading-panel">
        <div className="empty-state">还没有题目记录，先从第一道题开始。</div>
      </section>
    );
  }

  return (
    <section className="panel problem-reading-panel">
      <header className="reading-header">
        <div>
          <p className="panel-kicker">题面预览</p>
          <h2>{problem.title}</h2>
          <div className="reading-meta-grid">
            <span>平台：{problem.platform || "未设置"}</span>
            <span>题号：{problem.source || "未设置"}</span>
            <span>语言：{problem.language || "未设置"}</span>
            <span>更新：{formatTime(problem.updatedAt)}</span>
          </div>
        </div>
        <div className="toolbar">
          <Link className="ghost-button ghost-link" to={`/problems/${problem.id}`}>
            独立详情页
          </Link>
          <button type="button" className="ghost-button" onClick={() => onEdit(problem)}>
            编辑当前题目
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
  );
}

export default function HomePage() {
  const {
    difficultyFilter,
    filteredProblems,
    populateForm,
    resetForm,
    search,
    setDifficultyFilter,
    setSearch,
    tagFilter
  } = useNotebook();
  const [, setSearchParams] = useSearchParams();
  const [editorOpen, setEditorOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    if (!filteredProblems.length) {
      setSelectedId("");
      return;
    }
    if (!filteredProblems.some((problem) => problem.id === selectedId)) {
      setSelectedId(filteredProblems[0].id);
    }
  }, [filteredProblems, selectedId]);

  const selectedProblem =
    filteredProblems.find((problem) => problem.id === selectedId) ?? filteredProblems[0] ?? null;

  function clearTagFilter() {
    setSearchParams(new URLSearchParams());
  }

  function openCreateEditor() {
    resetForm();
    setEditorOpen(true);
  }

  function openEditEditor(problem) {
    populateForm(problem);
    setEditorOpen(true);
  }

  return (
    <main className="luogu-layout">
      <aside className="panel problem-sidebar">
        <div className="panel-header">
          <div>
            <p className="panel-kicker">题目目录</p>
            <h2>题库</h2>
          </div>
          <button type="button" className="primary-button" onClick={openCreateEditor}>
            新建题目
          </button>
        </div>

        <div className="filters">
          <input
            type="search"
            placeholder="搜索题目、标签、题解、代码"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            value={difficultyFilter}
            onChange={(event) => setDifficultyFilter(event.target.value)}
          >
            <option value="">全部难度</option>
            <option value="简单">简单</option>
            <option value="中等">中等</option>
            <option value="困难">困难</option>
          </select>
        </div>

        {tagFilter ? (
          <div className="active-filter-bar">
            <span>当前标签筛选：{tagFilter}</span>
            <button type="button" className="ghost-button" onClick={clearTagFilter}>
              清除标签筛选
            </button>
          </div>
        ) : null}

        <div className="problem-sidebar-list">
          {filteredProblems.length ? (
            filteredProblems.map((problem) => (
              <ProblemSidebarItem
                key={problem.id}
                isActive={problem.id === selectedProblem?.id}
                onSelect={() => setSelectedId(problem.id)}
                problem={problem}
              />
            ))
          ) : (
            <div className="empty-state">没有符合当前筛选条件的题目。</div>
          )}
        </div>
      </aside>

      <div className="content-column">
        {editorOpen ? <ProblemEditor onClose={() => setEditorOpen(false)} /> : null}
        <ProblemPreview onEdit={openEditEditor} problem={selectedProblem} />
      </div>
    </main>
  );
}
