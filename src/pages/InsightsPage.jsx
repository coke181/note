import { Link } from "react-router-dom";
import { useNotebook } from "../context/NotebookContext";
import { formatDayKey, groupBy } from "../lib/notebook";

function StatBar({ count, label, max }) {
  const width = max ? `${Math.max((count / max) * 100, 8)}%` : "0%";
  return (
    <div className="stat-row">
      <div className="stat-row-top">
        <span>{label}</span>
        <strong>{count}</strong>
      </div>
      <div className="stat-track">
        <div className="stat-fill" style={{ width }} />
      </div>
    </div>
  );
}

function ActivityCalendar({ problems }) {
  const today = new Date();
  const days = [];
  for (let offset = 41; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    days.push(date);
  }

  const counts = problems.reduce((accumulator, problem) => {
    const key = formatDayKey(problem.updatedAt);
    accumulator[key] = (accumulator[key] ?? 0) + 1;
    return accumulator;
  }, {});

  const maxCount = Math.max(...Object.values(counts), 0);

  return (
    <div className="calendar-grid">
      {days.map((day) => {
        const key = formatDayKey(day.getTime());
        const count = counts[key] ?? 0;
        const level =
          count === 0
            ? "level-0"
            : count >= Math.max(maxCount - 1, 3)
              ? "level-4"
              : count >= 3
                ? "level-3"
                : count >= 2
                  ? "level-2"
                  : "level-1";

        return (
          <div key={key} className={`calendar-cell ${level}`} title={`${key}: ${count} 道记录`}>
            <span>{day.getDate()}</span>
          </div>
        );
      })}
    </div>
  );
}

function GroupedProblems({ groups, title, emptyLabel }) {
  const entries = Object.entries(groups).sort((a, b) => b[1].length - a[1].length);
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-kicker">分组视图</p>
          <h2>{title}</h2>
        </div>
      </div>
      <div className="group-list">
        {entries.length ? (
          entries.map(([groupName, items]) => (
            <div className="group-card" key={groupName}>
              <div className="group-card-header">
                <h3>{groupName}</h3>
                <span className="difficulty-badge">{items.length} 题</span>
              </div>
              <div className="group-links">
                {items.map((problem) => (
                  <Link className="group-link" key={problem.id} to={`/problems/${problem.id}`}>
                    {problem.title}
                  </Link>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">{emptyLabel}</div>
        )}
      </div>
    </section>
  );
}

export default function InsightsPage() {
  const { problems } = useNotebook();

  const tagCounts = problems.reduce((counts, problem) => {
    problem.tags.forEach((tag) => {
      counts[tag] = (counts[tag] ?? 0) + 1;
    });
    return counts;
  }, {});

  const platformCounts = problems.reduce((counts, problem) => {
    const key = problem.platform || "未分类平台";
    counts[key] = (counts[key] ?? 0) + 1;
    return counts;
  }, {});

  const sortedTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);
  const sortedPlatforms = Object.entries(platformCounts).sort((a, b) => b[1] - a[1]);
  const platformGroups = groupBy(problems, (problem) => problem.platform || "未分类平台");
  const tagGroups = problems.reduce((groups, problem) => {
    if (!problem.tags.length) {
      groups["未打标签"] ??= [];
      groups["未打标签"].push(problem);
      return groups;
    }
    problem.tags.forEach((tag) => {
      groups[tag] ??= [];
      groups[tag].push(problem);
    });
    return groups;
  }, {});

  const maxTagCount = sortedTags[0]?.[1] ?? 0;
  const maxPlatformCount = sortedPlatforms[0]?.[1] ?? 0;

  return (
    <main className="insights-layout">
      <section className="panel insights-hero">
        <div className="panel-header">
          <div>
            <p className="panel-kicker">统计</p>
            <h2>标签与活跃度</h2>
          </div>
        </div>
        <div className="insights-grid">
          <div className="insight-card">
            <h3>标签统计</h3>
            <div className="stat-list">
              {sortedTags.length ? (
                sortedTags.slice(0, 12).map(([tag, count]) => (
                  <StatBar key={tag} label={tag} count={count} max={maxTagCount} />
                ))
              ) : (
                <p className="placeholder-text">还没有标签数据。</p>
              )}
            </div>
          </div>
          <div className="insight-card">
            <h3>平台统计</h3>
            <div className="stat-list">
              {sortedPlatforms.length ? (
                sortedPlatforms.map(([platform, count]) => (
                  <StatBar key={platform} label={platform} count={count} max={maxPlatformCount} />
                ))
              ) : (
                <p className="placeholder-text">还没有平台数据。</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="panel-kicker">做题日历</p>
            <h2>最近 42 天记录热力图</h2>
          </div>
        </div>
        <ActivityCalendar problems={problems} />
      </section>

      <GroupedProblems groups={platformGroups} title="按平台分组" emptyLabel="还没有平台分组数据。" />
      <GroupedProblems groups={tagGroups} title="按标签分组" emptyLabel="还没有标签分组数据。" />
    </main>
  );
}
