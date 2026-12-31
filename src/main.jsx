import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editError, setEditError] = useState('');

  useEffect(() => {
    fetch('/api/tasks').then((response) => { if (!response.ok) throw new Error(); return response.json(); })
      .then(setTasks).catch(() => setError('Your tasks could not load. Please try again.')).finally(() => setLoading(false));
  }, []);

  async function addTask(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || cleanTitle.length > 200 || saving) { setError('Enter a task between 1 and 200 characters.'); return; }
    setSaving(true); setError('');
    try {
      const response = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: cleanTitle }) });
      if (!response.ok) throw new Error();
      const task = await response.json();
      setTasks((current) => [task, ...current]); setTitle('');
    } catch { setError('That task could not be saved. Please try again.'); }
    finally { setSaving(false); }
  }

  async function saveTitle(task) {
    const cleanTitle = editTitle.trim();
    if (!cleanTitle || cleanTitle.length > 200) { setEditError('Enter a title between 1 and 200 characters.'); return; }
    setSaving(true); setEditError('');
    try {
      const response = await fetch(`/api/tasks/${task.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: cleanTitle }) });
      if (!response.ok) throw new Error();
      const updated = await response.json();
      setTasks((current) => current.map((item) => item.id === task.id ? { ...item, ...updated } : item));
      setEditingId(null);
    } catch { setEditError('That title could not be saved. Please try again.'); }
    finally { setSaving(false); }
  }

  return <main className="page">
    <header className="topbar"><a className="brand" href="#home" aria-label="Daymark home"><span className="brand-mark">d</span> daymark</a><span className="date">A little more present.</span></header>
    <section className="hero" aria-labelledby="welcome"><p className="eyebrow">YOUR DAY, WITH INTENTION</p><h1 id="welcome">Make room<br/>for <em>today.</em></h1><p className="intro">A calmer place to gather what matters and take it one step at a time.</p>
      <form className="task-form" onSubmit={addTask}><label htmlFor="task-title">What would you like to make room for?</label><div className="input-row"><input id="task-title" value={title} maxLength={200} onChange={(event) => setTitle(event.target.value)} placeholder="Add a task to your day…"/><button disabled={saving} type="submit">{saving ? 'Adding…' : 'Add task'} <span aria-hidden="true">↗</span></button></div><div className="form-meta"><span>One small step at a time.</span><span>{title.length}/200</span></div>{error && <p className="error" role="alert">{error}</p>}</form>
      <section className="tasks" aria-label="Your tasks"><div className="section-heading"><h2>Your list</h2><span>{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span></div><div className="filters" aria-label="Task filters"><button className="active" type="button" aria-pressed="true">All tasks</button><button type="button" disabled>For today</button><button type="button" disabled>Completed</button></div>{loading ? <p className="empty">Gathering your tasks…</p> : tasks.length ? <ul>{tasks.map((task) => <li className="task-row" key={task.id}><span className="task-check" aria-hidden="true"/>{editingId === task.id ? <div className="task-editor"><input aria-label="Edit task title" maxLength={200} value={editTitle} onChange={(event) => { setEditTitle(event.target.value); setEditError(''); }}/><button type="button" disabled={saving} onClick={() => saveTitle(task)}>Save</button><button type="button" disabled={saving} onClick={() => { setEditingId(null); setEditError(''); }}>Cancel</button>{editError && <p className="error" role="alert">{editError}</p>}</div> : <><span>{task.title}</span><button type="button" onClick={() => { setEditingId(task.id); setEditTitle(task.title); setEditError(''); }}>Edit</button></>}<span className="task-date">Today</span></li>)}</ul> : <div className="empty"><span className="empty-mark">✳</span><p>Your day is open.</p><span>Add a task above when you’re ready.</span></div>}</section>
    </section>
    <footer><span>DAYMARK</span><span>Small steps count.</span></footer>
  </main>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
