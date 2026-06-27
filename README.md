# 算法题库笔记

一个基于 React 的刷题笔记网页，支持：

- 题目、代码、题解的新增、编辑、删除
- Markdown 题解实时预览
- 代码高亮预览
- Firebase Auth + Firestore 多设备同步
- 未配置 Firebase 时自动回退到本地 `localStorage`
- 路由懒加载，缩小首页首屏体积

## 本地开发

```bash
npm install
npm run dev
```

## Firebase 配置

1. 在 Firebase 创建 Web 应用。
2. 复制 `.env.example` 为 `.env`，填入 Firebase Web 配置。
3. 在 Firebase 控制台启用：
   - Authentication -> Google
   - Firestore Database

建议 Firestore 规则至少限制为已登录用户只能访问自己的数据：

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/problems/{problemId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 部署

最直接的是 Firebase Hosting：

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

也可以部署到 Vercel / Netlify，只要把 `.env` 里的 `VITE_FIREBASE_*` 环境变量同步到平台即可。

## GitHub Pages

项目已经包含 GitHub Pages 工作流文件：`.github/workflows/deploy-pages.yml`。

1. 把当前目录推到 GitHub 仓库，默认分支使用 `main`。
2. 如果要启用 Firebase 同步，在仓库 `Settings -> Secrets and variables -> Actions` 中添加这些仓库密钥：
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
3. 在 GitHub 仓库 `Settings -> Pages` 中把 `Source` 设为 `GitHub Actions`。
4. 推送到 `main` 后会自动部署。

部署完成后的 URL 一般是：

```txt
https://你的用户名.github.io/你的仓库名/
```

当前已经改成 `HashRouter`，所以题目详情地址会是 `/#/problems/xxx`，这对 GitHub Pages 更稳定，不需要额外处理 404 回退。
