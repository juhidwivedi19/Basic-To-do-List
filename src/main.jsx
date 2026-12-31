import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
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
  async function toggleTask(task) {
    if (updatingTaskId !== null) return;
    setUpdatingTaskId(task.id); setError('');
    try {
      const response = await fetch(`/api/tasks/${task.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ completed: !task.completed }) });
      if (!response.ok) throw new Error();
      const updatedTask = await response.json();
      setTasks((current) => current.map((item) => item.id === updatedTask.id ? updatedTask : item));
    } catch { setError('That task could not be updated. Please try again.'); }
    finally { setUpdatingTaskId(null); }
  }
  return <main className="page">
    <header className="topbar"><a className="brand" href="#home" aria-label="Daymark home"><span className="brand-mark">d</span> daymark</a><span className="date">A little more present.</span></header>
    <section className="hero" aria-labelledby="welcome"><p className="eyebrow">YOUR DAY, WITH INTENTION</p><h1 id="welcome">Make room<br/>for <em>today.</em></h1><p className="intro">A calmer place to gather what matters and take it one step at a time.</p>
      <form className="task-form" onSubmit={addTask}><label htmlFor="task-title">What would you like to make room for?</label><div className="input-row"><input id="task-title" value={title} maxLength={200} onChange={(event) => setTitle(event.target.value)} placeholder="Add a task to your day…"/><button disabled={saving} type="submit">{saving ? 'Adding…' : 'Add task'} <span aria-hidden="true">↗</span></button></div><div className="form-meta"><span>One small step at a time.</span><span>{title.length}/200</span></div>{error && <p className="error" role="alert">{error}</p>}</form>
      <section className="tasks" aria-label="Your tasks"><div className="section-heading"><h2>Your list</h2><span>{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span></div><div className="filters" aria-label="Task filters"><button className="active" type="button" aria-pressed="true">All tasks</button><button type="button" disabled>For today</button><button type="button" disabled>Completed</button></div>{loading ? <p className="empty">Gathering your tasks…</p> : tasks.length ? <ul>{tasks.map((task) => <li className={`task-row${task.completed ? ' completed' : ''}`} key={task.id}><button className="task-check" type="button" aria-label={task.completed ? `Mark ${task.title} active` : `Mark ${task.title} complete`} aria-pressed={task.completed} disabled={updatingTaskId !== null} onClick={() => toggleTask(task)}>{task.completed ? '✓' : ''}</button><span className="task-title">{task.title}</span><span className="task-date">Today</span></li>)}</ul> : <div className="empty"><span className="empty-mark">✳</span><p>Your day is open.</p><span>Add a task above when you’re ready.</span></div>}</section>
    </section>
    <footer><span>DAYMARK</span><span>Small steps count.</span></footer>
  </main>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
