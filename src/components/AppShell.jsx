import { NavLink } from "react-router-dom";

export default function AppShell({
  children,
  filteredCount,
  isFirebaseReady,
  missingFirebaseKeys,
  onExport,
  onImport,
  onSignIn,
  onSignOut,
  problemCount,
  syncStatus,
  user
}) {
  return (
    <div className="page-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Algorithm Notebook</p>
          <h1>把刷题记录整理成一个可检索、可跳转、可同步的知识库。</h1>
          <p className="hero-copy">
            按路由懒加载，首页更轻；支持题目详情 URL、Markdown 题解预览、代码高亮、标签统计和做题日历。
          </p>
        </div>
        <div className="hero-stats">
          <div className="stat-card">
            <span>总题数</span>
            <strong>{problemCount}</strong>
          </div>
          <div className="stat-card">
            <span>当前结果</span>
            <strong>{filteredCount}</strong>
          </div>
          <div className="stat-card">
            <span>同步状态</span>
            <strong className="stat-status">{syncStatus}</strong>
          </div>
        </div>
      </header>

      <section className="auth-banner panel">
        <div>
          <p className="panel-kicker">导航与同步</p>
          <h2>应用导航</h2>
          <p className="auth-copy">
            {isFirebaseReady
              ? user
                ? `当前登录：${user.displayName || user.email}`
                : "已检测到 Firebase 配置，登录后即可跨设备同步。"
              : "尚未配置 Firebase，当前以本地模式运行。补齐 Firebase Web 配置后即可启用云端同步。"}
          </p>
          {!isFirebaseReady ? (
            <div className="firebase-help-box">
              <strong>缺少配置项</strong>
              <div className="firebase-key-list">
                {missingFirebaseKeys.map((key) => (
                  <code key={key}>{key}</code>
                ))}
              </div>
              <p className="auth-copy compact">
                本地开发：复制 <code>.env.example</code> 为 <code>.env</code> 并填入这些值。GitHub
                Pages：把同名值加到仓库 <code>Settings -&gt; Secrets and variables -&gt; Actions</code>。
              </p>
            </div>
          ) : null}
          <nav className="nav-tabs">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-pill${isActive ? " active" : ""}`}
            >
              题库
            </NavLink>
            <NavLink
              to="/insights"
              className={({ isActive }) => `nav-pill${isActive ? " active" : ""}`}
            >
              统计
            </NavLink>
          </nav>
        </div>
        <div className="toolbar">
          {isFirebaseReady && !user ? (
            <button className="primary-button" type="button" onClick={onSignIn}>
              使用 Google 登录
            </button>
          ) : null}
          {isFirebaseReady && user ? (
            <button className="secondary-button" type="button" onClick={onSignOut}>
              退出登录
            </button>
          ) : null}
          <button className="ghost-button" type="button" onClick={onExport}>
            导出 JSON
          </button>
          <label className="import-button">
            导入 JSON
            <input type="file" accept="application/json" onChange={onImport} />
          </label>
        </div>
      </section>

      {children}
    </div>
  );
}
