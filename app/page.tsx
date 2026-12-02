 "use client";

import { useRef, useState } from "react";

const subjects = ["Автоопределение", "Математика", "Русский язык", "Физика", "Химия", "История", "Биология", "География", "Английский"];

export default function Home() {
  const [task, setTask] = useState("");
  const [grade, setGrade] = useState("7");
  const [subject, setSubject] = useState(subjects[0]);
  const [file, setFile] = useState<File | null>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const picker = useRef<HTMLInputElement>(null);

  async function solve() {
    if (!task.trim() && !file) { setError("Напиши задание или прикрепи фотографию."); return; }
    setLoading(true); setError(""); setAnswer("");
    try {
      let image;
      if (file) {
        if (!file.type.startsWith("image/")) throw new Error("Пожалуйста, выбери файл-изображение.");
        if (file.size > 8 * 1024 * 1024) throw new Error("Изображение должно быть не больше 8 МБ.");
        image = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Не удалось прочитать изображение."));
          reader.readAsDataURL(file);
        });
      }
      const response = await fetch("/api/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, grade, subject, image }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось получить решение.");
      setAnswer(data.answer);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Произошла неизвестная ошибка.");
    } finally { setLoading(false); }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brandIcon">✦</span> EduAI</a>
        <span className="topTag"><i /> ИИ-помощник для учёбы</span>
      </header>

      <section className="hero">
        <div className="eyebrow"><span>✦</span> ТВОЙ УМНЫЙ ПОМОЩНИК</div>
        <h1>Понять тему —<br /><span>проще простого.</span></h1>
        <p className="sub">Пришли задание текстом или фотографией. EduAI разберёт его и объяснит решение по шагам.</p>

        <div className="solver">
          <div className="solverHead">
            <div><span className="spark">✦</span><strong>Новое задание</strong></div>
            <span className="safe">5–11 классы</span>
          </div>
          <textarea value={task} onChange={e => setTask(e.target.value)} placeholder="Например: Реши уравнение 3x + 5 = 20 и объясни каждый шаг..." />
          {file && <div className="fileChip">📎 {file.name}<button onClick={() => setFile(null)} aria-label="Убрать файл">×</button></div>}
          <div className="controls">
            <div className="selectors">
              <label>Класс <select value={grade} onChange={e => setGrade(e.target.value)}>{Array.from({length:7},(_,i)=><option key={i+5} value={i+5}>{i+5}</option>)}</select></label>
              <label>Предмет <select value={subject} onChange={e => setSubject(e.target.value)}>{subjects.map(s=><option key={s}>{s}</option>)}</select></label>
            </div>
            <div className="actions">
              <input ref={picker} type="file" accept="image/*" hidden onChange={e => setFile(e.target.files?.[0] || null)} />
              <button className="upload" onClick={() => picker.current?.click()}>＋ Фото</button>
              <button className="solve" onClick={solve} disabled={loading}>{loading ? <><span className="spinner"/> Решаю...</> : <>Решить <span>↗</span></>}</button>
            </div>
          </div>
          {error && <p className="error">{error}</p>}
        </div>

        {answer && <section className="answer">
          <div className="answerTitle"><span>✦</span><div><strong>Решение EduAI</strong><small>Проверь ход решения и убедись, что понял каждый шаг</small></div></div>
          <div className="answerBody">{answer}</div>
          <button className="again" onClick={() => {setAnswer(""); setTask(""); setFile(null);}}>＋ Новое задание</button>
        </section>}

        <div className="features">
          <div><span>📷</span><b>Решение по фото</b><small>Загрузи снимок задания</small></div>
          <div><span>🧠</span><b>Пошаговое объяснение</b><small>Пойми, как получен ответ</small></div>
          <div><span>📚</span><b>Разные предметы</b><small>От математики до истории</small></div>
        </div>
      </section>
      <footer>EduAI · Учись понимать, а не просто списывать</footer>
    </main>
  );
}