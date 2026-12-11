'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, BadgeDollarSign, Bookmark, Check, ChevronDown, Clock3, Compass, Cpu, Flame, Lightbulb, LoaderCircle, MapPin, Plus, RefreshCw, Sparkles, Target, TrendingUp, Wallet, X } from 'lucide-react';
import type { BusinessIdea } from '@/lib/types';

const interestGroups = [
  { title: 'Tecnología', items: ['Soporte IT y tecnología', 'Computadoras y hardware', 'Inteligencia artificial', 'Programación y software', 'Ciberseguridad'] },
  { title: 'Entretenimiento', items: ['Gaming y videojuegos', 'Anime y cultura pop', 'Creación de contenido', 'Streaming y comunidades'] },
  { title: 'Negocios y estilo de vida', items: ['Café y gastronomía', 'Automóviles', 'Diseño y productos personalizados', 'Educación y tutorías', 'Comercio electrónico'] }
];
const skillOptions = ['Soporte técnico', 'Atención al cliente', 'Conocimientos de PC', 'Redes y sistemas', 'Ventas', 'Diseño', 'Programación', 'Creación de contenido', 'No estoy seguro todavía'];

export default function Home() {
  const [interests, setInterests] = useState(['Soporte IT y tecnología', 'Computadoras y hardware', 'Gaming y videojuegos', 'Café y gastronomía', 'Anime y cultura pop', 'Automóviles']);
  const [skills, setSkills] = useState(['Soporte técnico', 'Atención al cliente', 'Conocimientos de PC']);
  const [budget, setBudget] = useState('Menos de $50');
  const [time, setTime] = useState('5 horas por semana');
  const [goal, setGoal] = useState('Generar ingresos extra');
  const [extra, setExtra] = useState('Quiero empezar solo, con poco capital y validar la idea antes de invertir.');
  const [ideas, setIdeas] = useState<BusinessIdea[]>([]);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [history, setHistory] = useState<any[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(() => {
    let id = localStorage.getItem('keyinterests_session');
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('keyinterests_session', id); }
    setSessionId(id);
  }, []);

  const toggle = (value: string, list: string[], setter: (v: string[]) => void) => setter(list.includes(value) ? list.filter(x => x !== value) : [...list, value]);
  const current = ideas[active];

  async function loadHistory(id = sessionId) {
    if (!id) return;
    try { const res = await fetch(`/api/ideas?sessionId=${encodeURIComponent(id)}`); const data = await res.json(); setHistory(data.history || []); } catch { /* history is optional */ }
  }
  useEffect(() => { if (sessionId) loadHistory(sessionId); }, [sessionId]);

  async function generate() {
    setError(''); setSaved(false);
    if (!interests.length) { setError('Selecciona al menos un interés para personalizar tus oportunidades.'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/ideas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ interests, skills, budget, time, goal, extra, location: 'El Salvador', sessionId }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudieron generar las ideas.');
      setIdeas(data.ideas); setActive(0); setSaved(Boolean(data.saved));
      if (data.saved) loadHistory();
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
    } catch (e) { setError(e instanceof Error ? e.message : 'Error de conexión.'); }
    finally { setLoading(false); }
  }

  const scoreLabel = useMemo(() => current?.score >= 85 ? 'Muy prometedora para validar' : current?.score >= 70 ? 'Vale la pena explorar' : 'Requiere validación cuidadosa', [current]);

  return <main>
    <nav className="nav wrap"><a className="brand" href="#top"><span className="brand-mark"><Sparkles size={18}/></span> key<span>interests</span></a><div className="nav-right"><span className="live-dot"/> <span className="nav-note">TU LABORATORIO DE IDEAS</span><button className="history-btn" onClick={() => setHistoryOpen(!historyOpen)}>Mi historial <ChevronDown size={15}/></button></div></nav>
    {historyOpen && <div className="history-pop wrap"><div className="history-head"><b>Ideas anteriores</b><button onClick={() => setHistoryOpen(false)}><X size={16}/></button></div>{history.length ? history.map((h:any) => <button className="history-row" key={h.id} onClick={() => { setIdeas(h.ideas); setActive(0); setHistoryOpen(false); document.getElementById('results')?.scrollIntoView({behavior:'smooth'}); }}><span>{h.ideas?.[0]?.name || 'Sesión de ideas'}</span><small>{new Date(h.created_at).toLocaleDateString('es-SV')}</small></button>) : <p className="muted small">Todavía no hay ideas guardadas. Genera tu primera sesión.</p>}</div>}

    <section className="hero wrap" id="top"><div className="hero-copy"><div className="eyebrow"><span/> PERSONALIZADO PARA TI <span className="eyebrow-line"/></div><h1>Lo que te gusta<br/>puede <em>dar dinero.</em></h1><p className="hero-sub">No necesitas inventar la próxima gran startup. Necesitas encontrar una oportunidad real alrededor de lo que ya sabes, disfrutas y tienes a tu alcance.</p><div className="hero-points"><span><Check size={15}/> Ideas según tus intereses</span><span><Check size={15}/> Pensadas para empezar pequeño</span><span><Check size={15}/> Enfoque en El Salvador</span></div></div><div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="floating-card fc-top"><span className="fc-icon"><Lightbulb size={17}/></span><div><b>Una idea, muchas posibilidades</b><small>Tu siguiente oportunidad empieza aquí</small></div></div><div className="core-card"><div className="core-spark"><Sparkles size={32}/></div><div className="core-label">INTERESES <ArrowUpRight size={14}/></div><div className="core-tags"><span>Tech</span><span>Gaming</span><span>Café</span><span>+3</span></div><div className="core-divider"/><div className="core-result"><span className="live-dot"/> ENCONTRANDO OPORTUNIDADES</div></div><div className="floating-card fc-bottom"><div className="mini-chart"><i/><i/><i/><i/><i/><i/></div><div><b>Tu próxima idea</b><small>Puede estar más cerca de lo que crees.</small></div></div></div></section>

    <section className="builder wrap"><div className="section-heading"><div><div className="eyebrow">01 / TU PERFIL</div><h2>Empecemos por <em>ti.</em></h2></div><span className="step-pill">Personalización <b>01—03</b></span></div>
      <div className="builder-grid"><div className="form-main">
        <div className="field-block"><div className="field-title"><div><span className="field-number">01</span><b>¿Qué cosas te interesan?</b></div><small>Selecciona todas las que apliquen</small></div>{interestGroups.map(group => <div className="interest-group" key={group.title}><label>{group.title}</label><div className="chips">{group.items.map(item => <button key={item} className={`chip ${interests.includes(item)?'selected':''}`} onClick={() => toggle(item, interests, setInterests)}>{interests.includes(item) && <Check size={13}/>} {item}</button>)}</div></div>)}</div>
        <div className="field-block"><div className="field-title"><div><span className="field-number">02</span><b>¿Qué sabes hacer?</b></div><small>También puedes estar aprendiendo</small></div><div className="chips">{skillOptions.map(item => <button key={item} className={`chip ${skills.includes(item)?'selected':''}`} onClick={() => toggle(item, skills, setSkills)}>{skills.includes(item) && <Check size={13}/>} {item}</button>)}</div></div>
        <div className="field-block"><div className="field-title"><div><span className="field-number">03</span><b>¿Con qué recursos cuentas?</b></div></div><div className="select-grid"><label className="input-label">Presupuesto inicial<select value={budget} onChange={e=>setBudget(e.target.value)}><option>Menos de $50</option><option>$50 – $150</option><option>$150 – $500</option><option>$500 – $1,000</option><option>Más de $1,000</option></select></label><label className="input-label">Tiempo disponible<select value={time} onChange={e=>setTime(e.target.value)}><option>2 horas por semana</option><option>5 horas por semana</option><option>10 horas por semana</option><option>15+ horas por semana</option><option>Tiempo completo</option></select></label><label className="input-label full">¿Qué quieres conseguir?<select value={goal} onChange={e=>setGoal(e.target.value)}><option>Generar ingresos extra</option><option>Crear un negocio propio</option><option>Conseguir mi primer cliente</option><option>Crear un negocio digital</option><option>Convertir un hobby en dinero</option></select></label></div></div>
        <div className="field-block last"><div className="field-title"><div><span className="field-number">04</span><b>Algo más que debamos saber?</b></div><small>Opcional</small></div><textarea value={extra} onChange={e=>setExtra(e.target.value)} rows={3} placeholder="Ej. Tengo una laptop, sé reparar computadoras y quiero vender servicios los fines de semana..."/></div>
        {error && <div className="error-box"><X size={16}/>{error}</div>}
        <button className="generate-btn" onClick={generate} disabled={loading || !interests.length}>{loading ? <><LoaderCircle className="spin" size={18}/> Analizando tus oportunidades...</> : <><Sparkles size={18}/> Encontrar mis oportunidades <ArrowRight size={17}/></>}</button><p className="privacy-note">Tus intereses se usan para personalizar el análisis. No se publican.</p>
      </div><aside className="profile-aside"><div className="aside-sticky"><div className="aside-icon"><Compass size={21}/></div><div className="aside-kicker">TU PUNTO DE PARTIDA</div><h3>Una idea que encaje con tu vida.</h3><p>La IA tendrá en cuenta tus intereses, habilidades, presupuesto y tiempo para evitar ideas imposibles de ejecutar.</p><div className="aside-stat"><span>01</span><div><b>Intereses reales</b><small>No tendencias aleatorias.</small></div></div><div className="aside-stat"><span>02</span><div><b>Presupuesto aterrizado</b><small>Empezar sin arriesgar de más.</small></div></div><div className="aside-stat"><span>03</span><div><b>Primer cliente</b><small>Un paso concreto para vender.</small></div></div><div className="aside-bottom"><MapPin size={14}/> Mercado inicial: <b>El Salvador</b></div></div></aside></div>
    </section>

    {ideas.length > 0 && <section className="results wrap" id="results"><div className="section-heading"><div><div className="eyebrow">02 / TUS OPORTUNIDADES</div><h2>Hay más de una forma de <em>empezar.</em></h2></div><button className="rerun-btn" onClick={generate} disabled={loading}><RefreshCw size={15}/> Regenerar</button></div><div className="results-layout"><div className="idea-list">{ideas.map((idea,i)=><button key={i} className={`idea-option ${active===i?'active':''}`} onClick={()=>setActive(i)}><span className="idea-index">0{i+1}</span><span className="idea-option-copy"><b>{idea.name}</b><small>{idea.tagline}</small></span><span className="idea-score">{idea.score}<small>/100</small></span></button>)}</div>{current && <article className="idea-detail"><div className="idea-detail-top"><span className="result-tag"><Sparkles size={13}/> OPORTUNIDAD PERSONALIZADA</span><span className="score-label"><Flame size={14}/> {scoreLabel}</span></div><h3>{current.name}</h3><p className="idea-tagline">{current.tagline}</p><p className="idea-concept">{current.concept}</p><div className="metrics"><div><Wallet size={17}/><small>Inversión inicial</small><b>{current.startup_cost}</b></div><div><Clock3 size={17}/><small>Dificultad</small><b>{current.difficulty}</b></div><div><TrendingUp size={17}/><small>Score KeyInterests</small><b>{current.score}/100</b></div></div><div className="detail-section"><h4><Target size={16}/> ¿Por qué encaja contigo?</h4><p>{current.why_it_fits}</p></div><div className="detail-section"><h4><BadgeDollarSign size={16}/> Cómo generar ingresos</h4><ul>{current.monetization.map((x,i)=><li key={i}>{x}</li>)}</ul></div><div className="detail-section"><h4><Flame size={16}/> Tu primer cliente</h4><p>{current.first_customer}</p></div><div className="detail-section"><h4><ArrowRight size={16}/> Plan de acción: 7 días</h4><ol>{current.seven_day_plan.map((x,i)=><li key={i}>{x}</li>)}</ol></div><div className="detail-section risks"><h4><Compass size={16}/> Riesgos que debes validar</h4><ul>{current.risks.map((x,i)=><li key={i}>{x}</li>)}</ul></div><div className="score-explain">Evaluación orientativa, no garantía de rentabilidad. {current.score_reason}</div><button className="copy-btn" onClick={()=>navigator.clipboard?.writeText(`${current.name}\n${current.concept}\nPrimer cliente: ${current.first_customer}\nPlan: ${current.seven_day_plan.join('\n')}`)}><Bookmark size={15}/> Copiar plan de negocio</button></article>}</div>{saved && <p className="saved-note"><Check size={14}/> Sesión guardada en Supabase.</p>}</section>}

    <footer className="footer wrap"><a className="brand" href="#top"><span className="brand-mark"><Sparkles size={16}/></span> key<span>interests</span></a><span>Menos ideas al aire. Más ideas en acción.</span><span>BUILT TO MAKE IT REAL © 2026</span></footer>
  </main>;
}
