import React, { useState } from 'react';
import { ArrowLeft, Pencil, Music2, Heart, Sparkles, Flame, Gift, LockKeyhole, Check, Mail, Coffee } from 'lucide-react';

const promises = [
  ['💆‍♀️', '1× premium massage night'], ['🍜', 'Your favorite feast tonight (on me)'],
  ['🧹', 'All the chores for 7 days'], ['🤗', 'Unlimited tight, warm hugs'],
  ['🎬', 'Movie night — your pick, no complaints'], ['☕', 'Morning coffee in bed all week']
];

function App() {
  const [anger, setAnger] = useState(100);
  const [checked, setChecked] = useState([]);
  const [music, setMusic] = useState(false);
  const [locked, setLocked] = useState(false);
  const [forgiven, setForgiven] = useState(false);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });

  const togglePromise = (i) => setChecked(v => v.includes(i) ? v.filter(x => x !== i) : [...v, i]);

  const runAway = () => {
    setNoPos({ x: (Math.random() - .5) * 260, y: (Math.random() - .5) * 120 });
  };

  return <main>
    <header className="topbar">
      <button className="header-btn back"><ArrowLeft size={14} strokeWidth={2.5} /> Back</button>
      <div className="brand"><strong>To My Love</strong><span>an apology, wrapped in hearts</span></div>
      <button className="header-btn create"><Pencil size={15} /> Create</button>
    </header>

    <section className="hero">
      <button className="music" aria-label="Play music" onClick={() => setMusic(!music)}><Music2 size={18} />{music && <span className="music-dot" />}</button>
      <div className="hero-inner">
        <div className="eyebrow"><Sparkles size={15} fill="#f13d69" /> a tiny apology dashboard</div>
        <h1>I'm really, really sorry <span>🥺</span></h1>
        <p>I built this whole little world just to say it. Play, scratch, whack,<br />forgive — take your time. I'll be right here.</p>
        <button className="begin"><Heart size={16} fill="white" /> Take my hand, let's begin</button>
      </div>
    </section>

    <section className="hero angercard">
      <div className="anger-card card">
        <div className="float flower1">🌸</div><div className="float heart1">💗</div>
        <div className="anger-art"><div className="bear-face"><span className="bear-ear left" /><span className="bear-ear right" /><div className="bear-eye left-eye" /><div className="bear-eye right-eye" /><div className="bear-nose" /><div className="bear-mouth" /></div></div>
        <div className="anger-content">
          <div className="card-head"><div><Heart size={17} fill="#f5abc0" /> <span>Anger-o-Meter</span> <Flame size={16} /></div><b><Flame size={14} fill="#ffda49" /> {anger < 35 ? 'Chill' : anger < 70 ? 'Heating up' : 'Fuming'}</b></div>
          <input aria-label="Anger level" type="range" min="0" max="100" value={anger} onChange={e => setAnger(+e.target.value)} style={{ '--value': `${anger}%` }} />
          <div className="range-labels"><span>💚 Perfect love</span><span>❤️‍🔥 Fuming</span></div>
          <p>Take a deep breath… try sliding me left to calm down.</p>
        </div>
      </div>
    </section>

    <section className="hero tinysecret">

      <div className="scratch-card card">
        <div className="scratch-head"><strong>A tiny secret 🤫</strong><span><Sparkles size={13} /> scratch me</span></div>
        <div className="scratch-box"><span className="secret-heart">💌</span><p>My favorite place in the whole world is right next to you. Even when I mess up — that never changes. 💗</p></div>
        <p className="scratch-note">Preview — scratch it yourself to see what your recipient will unwrap.</p>
      </div>
    </section>


    <section className="hero tinysecret">

      <div className="scratch-card card">
        <div className="scratch-head"><strong>A tiny secret 🤫</strong><span><Sparkles size={13} /> scratch me</span></div>
        <div className="scratch-box"><span className="secret-heart">💌</span><p>My favorite place in the whole world is right next to you. Even when I mess up — that never changes. 💗</p></div>
        <p className="scratch-note">Preview — scratch it yourself to see what your recipient will unwrap.</p>
      </div>
    </section>

    <section className="hero bribecard">

      <div className="bribe card">
        <div className="bribe-icon">🎁</div>
        <div className="bribe-content">
          <div className="bribe-title"><h3>Sweet Bribery Desk 🎁</h3><p>Tick the promises — then make them official.</p></div>
          <div className="promise-grid">
            {promises.map((p, i) => <label className={checked.includes(i) ? 'promise checked' : 'promise'} key={p[1]}><input type="checkbox" checked={checked.includes(i)} onChange={() => togglePromise(i)} /><span className="emoji">{p[0]}</span><span>{p[1]}</span></label>)}
          </div>
          <button className="lock" onClick={() => { setLocked(true); setAnger(a => Math.max(0, a - 30)); }}><LockKeyhole size={15} />{locked ? 'Promises locked!' : 'Lock it in (-30% anger)'}</button>
        </div>
      </div>
    </section>

    <section className="hero lettercard">
      <article className="letter card"><span className="letter-heart">💌</span><div className="paper"><div className="stamp">💌</div><h2>From the bottom of my heart</h2><p>I know I messed up, and I've been replaying it in my head all day. You mean more to me than being right ever could. I'm sorry for hurting you — you deserve nothing but gentleness from me. Give me the chance to make it up to you, every single day.</p><strong>— Aarav 💗</strong></div><span className="letter-flower">🌸</span><span className="letter-pink">💗</span></article>

    </section>

    <section className="hero memorycard">
      <article className="memory card"><span className="mem-flower">🌸</span><span className="mem-spark">✨</span><h2>Memory Lane 🌸</h2>
        <div className="chapters">
          <div className="chapter"><b>⭐</b><div><strong>Chapter I — The Spark</strong><p>The day the universe was showing off, and it handed me you.</p></div></div>
          <div className="chapter"><b>😄</b><div><strong>Chapter II — Inside Jokes</strong><p>Half a dictionary only the two of us can read.</p></div></div>
          <div className="chapter"><b>🌱</b><div><strong>Chapter III — Growing Closer</strong><p>Roots, not just butterflies. And I'm not going anywhere.</p></div></div>
        </div>
      </article>
    </section>

    <section className="hero forgivecard">
      <span className="f-heart">💗</span><span className="f-flower">🌸</span><span className="f-spark">✨</span>
      <div className="forgive-face">🥺</div>
      {forgiven ? <><h2>Yay, thank you! 💗</h2><p>You just made everything a little better.</p></> : <><h2>So… will you forgive me?</h2><p>There's a right answer… and a running one 😌</p><div className="action-row"><button className="yes" onClick={() => setForgiven(true)}><Heart size={16} fill="white" /> Yes, I forgive you!</button><button className="no" style={{ transform: `translate(${noPos.x}px, ${noPos.y}px)` }} onMouseEnter={runAway} onClick={runAway}>No 🙃</button></div></>}
    </section>
  </main>;
}
export default App;
