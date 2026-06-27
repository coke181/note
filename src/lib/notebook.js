import hljs from "highlight.js/lib/common";

export const STORAGE_KEY = "algorithm-notebook-local";

export const emptyForm = {
  id: "",
  title: "",
  platform: "",
  difficulty: "",
  source: "",
  tags: "",
  language: "cpp",
  statement: "",
  inputFormat: "",
  outputFormat: "",
  samples: "",
  hint: "",
  notes: "",
  code: ""
};

export function readLocalProblems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function writeLocalProblems(problems) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(problems));
}

export function normalizeTags(value) {
  return String(value)
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function normalizeProblem(problem) {
  return {
    id: problem.id,
    title: problem.title ?? "未命名题目",
    platform: problem.platform ?? "",
    difficulty: problem.difficulty ?? "",
    source: problem.source ?? "",
    tags: Array.isArray(problem.tags) ? problem.tags : [],
    language: problem.language ?? "cpp",
    statement: problem.statement ?? "",
    inputFormat: problem.inputFormat ?? "",
    outputFormat: problem.outputFormat ?? "",
    samples: problem.samples ?? "",
    hint: problem.hint ?? "",
    notes: problem.notes ?? "",
    code: problem.code ?? "",
    createdAt: Number(problem.createdAt ?? Date.now()),
    updatedAt: Number(problem.updatedAt ?? Date.now())
  };
}

export function formatTime(timestamp) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(timestamp);
}

export function formatDayKey(timestamp) {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function renderHighlightedCode(code, language) {
  if (!code.trim()) {
    return { __html: '<span class="code-placeholder">// 代码预览</span>' };
  }

  try {
    if (language && hljs.getLanguage(language)) {
      return { __html: hljs.highlight(code, { language }).value };
    }
    return { __html: hljs.highlightAuto(code).value };
  } catch {
    return { __html: hljs.highlightAuto(code).value };
  }
}

export function exportProblems(problems) {
  const blob = new Blob([JSON.stringify(problems, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `algorithm-notebook-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function groupBy(items, getKey) {
  return items.reduce((accumulator, item) => {
    const key = getKey(item);
    accumulator[key] ??= [];
    accumulator[key].push(item);
    return accumulator;
  }, {});
}
