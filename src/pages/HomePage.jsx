import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import ProblemReadingView from "../components/ProblemReadingView";
import { useNotebook } from "../context/NotebookContext";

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

export default function HomePage() {
  const { difficultyFilter, filteredProblems, search, setDifficultyFilter, setSearch, tagFilter } =
    useNotebook();
  const navigate = useNavigate();
  const [, setSearchParams] = useSearchParams();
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

  return (
    <main className="luogu-layout">
      <aside className="panel problem-sidebar">
        <div className="panel-header">
          <div>
            <p className="panel-kicker">题目目录</p>
            <h2>题库</h2>
          </div>
          <button type="button" className="primary-button" onClick={() => navigate("/editor")}>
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
        <ProblemReadingView
          actionSlot={
            selectedProblem ? (
              <>
                <Link className="ghost-button ghost-link" to={`/problems/${selectedProblem.id}`}>
                  独立详情页
                </Link>
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => navigate(`/editor/${selectedProblem.id}`)}
                >
                  编辑当前题目
                </button>
              </>
            ) : null
          }
          problem={selectedProblem}
        />
      </div>
    </main>
  );
}
