import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useNotebook } from "../context/NotebookContext";
import { renderHighlightedCode } from "../lib/notebook";

function ProblemEditor() {
  const { form, resetForm, saveCurrentForm, updateForm } = useNotebook();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    const saved = await saveCurrentForm();
    if (saved) {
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
        {form.id ? (
          <button type="button" className="ghost-button" onClick={resetForm}>
            取消编辑
          </button>
        ) : null}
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
          <button className="secondary-button" type="button" onClick={resetForm}>
            清空表单
          </button>
        </div>
      </form>
    </section>
  );
}

function ProblemCard({ problem }) {
  const { populateForm, removeProblem } = useNotebook();

  return (
    <article className="problem-card">
      <div className="card-topline">
        <div>
          <div className="card-title-row">
            <h3 className="problem-title">
              <Link className="problem-link" to={`/problems/${problem.id}`}>
                {problem.title}
              </Link>
            </h3>
            <span className="difficulty-badge">{problem.difficulty || "未设置"}</span>
          </div>
          <p className="problem-meta">
            {[problem.platform, problem.source].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="card-actions">
          <button type="button" className="ghost-button" onClick={() => populateForm(problem)}>
            编辑
          </button>
          <button type="button" className="danger-button" onClick={() => removeProblem(problem.id)}>
            删除
          </button>
        </div>
      </div>

      <div className="tag-row">
        {problem.tags.length ? (
          problem.tags.map((tag) => (
            <Link className="tag problem-tag-link" key={`${problem.id}-${tag}`} to={`/?tag=${encodeURIComponent(tag)}`}>
              {tag}
            </Link>
          ))
        ) : (
          <span className="problem-meta">暂无标签</span>
        )}
      </div>

      <section className="card-section">
        <h4>题解</h4>
        <div className="markdown-body compact">
          {problem.notes.trim() ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
              {problem.notes}
            </ReactMarkdown>
          ) : (
            <p className="placeholder-text">暂无题解</p>
          )}
        </div>
      </section>
    </article>
  );
}

export default function HomePage() {
  const {
    difficultyFilter,
    filteredProblems,
    search,
    setDifficultyFilter,
    setSearch,
    tagFilter
  } = useNotebook();
  const [, setSearchParams] = useSearchParams();

  function clearTagFilter() {
    const nextParams = new URLSearchParams();
    setSearchParams(nextParams);
  }

  return (
    <main className="layout">
      <ProblemEditor />
      <section className="panel list-panel">
        <div className="panel-header">
          <div>
            <p className="panel-kicker">检索区</p>
            <h2>题目列表</h2>
          </div>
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

        <div className="problem-list">
          {filteredProblems.length ? (
            filteredProblems.map((problem) => <ProblemCard key={problem.id} problem={problem} />)
          ) : (
            <div className="empty-state">没有符合当前筛选条件的题目。</div>
          )}
        </div>
      </section>
    </main>
  );
}
