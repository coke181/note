import { createContext, useContext, useDeferredValue, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { collection, deleteDoc, doc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db, isFirebaseConfigured, missingFirebaseKeys, provider } from "../firebase";
import {
  emptyForm,
  normalizeProblem,
  normalizeTags,
  readLocalProblems,
  writeLocalProblems
} from "../lib/notebook";

const NotebookContext = createContext(null);

export function NotebookProvider({ children }) {
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const deferredSearch = useDeferredValue(search);
  const deferredTagFilter = useDeferredValue(tagFilter);
  const [problems, setProblems] = useState(() => readLocalProblems());
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState(isFirebaseConfigured ? "等待登录" : "本地模式");

  useEffect(() => {
    if (!isFirebaseConfigured) {
      return undefined;
    }

    let unsubscribeSnapshot = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setSyncStatus("未登录，当前显示本地数据");
        setProblems(readLocalProblems());
        if (unsubscribeSnapshot) {
          unsubscribeSnapshot();
          unsubscribeSnapshot = null;
        }
        return;
      }

      setSyncStatus("云端已连接");
      const problemsRef = collection(db, "users", nextUser.uid, "problems");
      unsubscribeSnapshot = onSnapshot(
        problemsRef,
        (snapshot) => {
          const nextProblems = snapshot.docs
            .map((item) => normalizeProblem({ id: item.id, ...item.data() }))
            .sort((a, b) => b.updatedAt - a.updatedAt);
          setProblems(nextProblems);
        },
        () => {
          setSyncStatus("云端同步失败，已回退本地模式");
          setProblems(readLocalProblems());
        }
      );
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
      }
    };
  }, []);

  useEffect(() => {
    if (!user) {
      writeLocalProblems(problems);
    }
  }, [problems, user]);

  const filteredProblems = useMemo(() => {
    const keyword = deferredSearch.trim().toLowerCase();
    const tagKeyword = deferredTagFilter.trim().toLowerCase();

    return [...problems]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .filter((problem) => {
        const haystack = [
          problem.title,
          problem.platform,
          problem.source,
          problem.statement,
          problem.inputFormat,
          problem.outputFormat,
          problem.samples,
          problem.hint,
          problem.notes,
          problem.code,
          problem.language,
          problem.tags.join(" ")
        ]
          .join(" ")
          .toLowerCase();

        const matchesDifficulty = !difficultyFilter || problem.difficulty === difficultyFilter;
        const matchesKeyword = !keyword || haystack.includes(keyword);
        const matchesTag =
          !tagKeyword ||
          problem.tags.some((tag) => tag.toLowerCase() === tagKeyword) ||
          haystack.includes(tagKeyword);
        return matchesDifficulty && matchesKeyword && matchesTag;
      });
  }, [deferredSearch, deferredTagFilter, difficultyFilter, problems]);

  function updateForm(partial) {
    setForm((current) => ({ ...current, ...partial }));
  }

  function resetForm() {
    setForm(emptyForm);
  }

  async function persistProblem(problem) {
    const normalized = normalizeProblem(problem);
    if (!user || !isFirebaseConfigured) {
      setProblems((current) => {
        const index = current.findIndex((item) => item.id === normalized.id);
        if (index === -1) {
          return [normalized, ...current];
        }
        const next = [...current];
        next[index] = normalized;
        return next;
      });
      setSyncStatus(isFirebaseConfigured ? "未登录，已保存到本地" : "本地模式");
      return;
    }

    await setDoc(doc(db, "users", user.uid, "problems", normalized.id), normalized);
  }

  async function removeProblem(problemId) {
    if (!user || !isFirebaseConfigured) {
      setProblems((current) => current.filter((item) => item.id !== problemId));
      return;
    }

    await deleteDoc(doc(db, "users", user.uid, "problems", problemId));
  }

  function populateForm(problem) {
    setForm({
      id: problem.id,
      title: problem.title,
      platform: problem.platform,
      difficulty: problem.difficulty,
      source: problem.source,
      tags: problem.tags.join(", "),
      language: problem.language,
      statement: problem.statement,
      inputFormat: problem.inputFormat,
      outputFormat: problem.outputFormat,
      samples: problem.samples,
      hint: problem.hint,
      notes: problem.notes,
      code: problem.code
    });
  }

  async function saveCurrentForm() {
    if (!form.title.trim()) {
      return false;
    }

    const now = Date.now();
    const nextProblem = {
      id: form.id || crypto.randomUUID(),
      title: form.title.trim(),
      platform: form.platform.trim(),
      difficulty: form.difficulty,
      source: form.source.trim(),
      tags: normalizeTags(form.tags),
      language: form.language,
      statement: form.statement.trim(),
      inputFormat: form.inputFormat.trim(),
      outputFormat: form.outputFormat.trim(),
      samples: form.samples.trim(),
      hint: form.hint.trim(),
      notes: form.notes.trim(),
      code: form.code,
      createdAt: problems.find((item) => item.id === form.id)?.createdAt ?? now,
      updatedAt: now
    };

    await persistProblem(nextProblem);
    resetForm();
    return true;
  }

  async function importProblemsFromFile(file) {
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onload = async () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!Array.isArray(parsed)) {
            throw new Error("Invalid JSON format");
          }

          const normalized = parsed.map((item) =>
            normalizeProblem({
              ...item,
              id: item.id || crypto.randomUUID(),
              tags: Array.isArray(item.tags) ? item.tags : normalizeTags(item.tags ?? "")
            })
          );

          if (!user || !isFirebaseConfigured) {
            setProblems(normalized);
            writeLocalProblems(normalized);
          } else {
            await Promise.all(
              normalized.map((item) => setDoc(doc(db, "users", user.uid, "problems", item.id), item))
            );
          }
          resolve();
        } catch (error) {
          reject(error);
        }
      };

      reader.readAsText(file, "utf-8");
    });
  }

  async function handleSignIn() {
    if (!auth || !provider) {
      return;
    }
    await signInWithPopup(auth, provider);
  }

  async function handleSignOut() {
    if (!auth) {
      return;
    }
    await signOut(auth);
  }

  return (
    <NotebookContext.Provider
      value={{
        difficultyFilter,
        filteredProblems,
        form,
        handleSignIn,
        handleSignOut,
        importProblemsFromFile,
        isFirebaseConfigured,
        missingFirebaseKeys,
        persistProblem,
        problems,
        populateForm,
        removeProblem,
        resetForm,
        saveCurrentForm,
        search,
        setDifficultyFilter,
        setSearch,
        setTagFilter,
        syncStatus,
        tagFilter,
        updateForm,
        user
      }}
    >
      {children}
    </NotebookContext.Provider>
  );
}

export function useNotebook() {
  const context = useContext(NotebookContext);
  if (!context) {
    throw new Error("useNotebook must be used within NotebookProvider");
  }
  return context;
}
