import { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useNotebook } from "../context/NotebookContext";
import { renderHighlightedCode } from "../lib/notebook";

export default function EditorPage() {
  const navigate = useNavigate();
  const { problemId } = useParams();
  const { form, populateForm, problems, resetForm, saveCurrentForm, updateForm } = useNotebook();

  useEffect(() => {
    if (!problemId) {
      resetForm();
      return;
    }

    const problem = problems.find((item) => item.id === problemId);
    if (!problem) {
      navigate("/");
      return;
    }

    if (form.id !== problem.id) {
      populateForm(problem);
    }
  }, [form.id, navigate, populateForm, problemId, problems, resetForm]);

  async function handleSubmit(event) {
    event.preventDefault();
    const saved = await saveCurrentForm();
    if (saved) {
      navigate("/");
    }
  }

  return (
    <main className="editor-layout">
      <section className="panel editor-panel standalone-editor-panel">
        <div className="panel-header">
          <div>
            <p className="panel-kicker">编辑页</p>
            <h2>{problemId ? "编辑题目" : "新增题目"}</h2>
          </div>
          <div className="toolbar">
            <Link className="ghost-button ghost-link" to="/">
              返回题库
            </Link>
            {problemId ? (
              <Link className="ghost-button ghost-link" to={`/problems/${problemId}`}>
                查看详情
              </Link>
            ) : null}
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
              />
            </label>
            <label>
              输入格式
              <textarea
                rows="8"
                value={form.inputFormat}
                onChange={(event) => updateForm({ inputFormat: event.target.value })}
              />
            </label>
            <label>
              输出格式
              <textarea
                rows="8"
                value={form.outputFormat}
                onChange={(event) => updateForm({ outputFormat: event.target.value })}
              />
            </label>
            <label>
              样例 / 说明
              <textarea
                rows="8"
                value={form.samples}
                onChange={(event) => updateForm({ samples: event.target.value })}
              />
            </label>
            <label>
              补充提示
              <textarea
                rows="8"
                value={form.hint}
                onChange={(event) => updateForm({ hint: event.target.value })}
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
                navigate("/");
              }}
            >
              取消
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
