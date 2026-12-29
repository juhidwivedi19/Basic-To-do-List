import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  return <main className="page">
    <header className="topbar"><a className="brand" href="#home" aria-label="Daymark home"><span className="brand-mark">d</span> daymark</a><span className="date">A little more present.</span></header>
    <section className="hero" aria-labelledby="welcome"><p className="eyebrow">YOUR DAY, WITH INTENTION</p><h1 id="welcome">Make room<br/>for <em>today.</em></h1><p className="intro">A calmer place to gather what matters and take it one step at a time.</p><div className="foundation"><span className="status-dot"/> Your space is ready <span className="rule"/> Daymark foundation</div></section>
    <footer><span>DAYMARK</span><span>Small steps count.</span></footer>
  </main>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
