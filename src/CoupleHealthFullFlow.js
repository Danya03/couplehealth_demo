// src/CoupleHealthFullFlow.js
// Updated: landing redesigned to match provided mockup.
// Survey/results logic preserved (minimal edits) — only landing view changed.

import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

/* Blocks definitions (unchanged) */
const blocks = [
  { id: 1, key: "communication", title: "Коммуникация", keys: [
      "Мне легко выражать свои чувства партнёру.",
      "Я чувствую, что партнёр меня слушает и понимает.",
      "Наши конфликты обычно решаются конструктивно.",
      "Мы можем обсуждать неприятные темы спокойно.",
      "Я редко чувствую себя критикуемым или обесцененным.",
      "Мы открыто говорим о своих ожиданиях в отношениях."
    ] },
  { id: 2, key: "finance_stress", title: "Финансы / стресс", keys: [
      "Я чувствую, что партнёр понимает мои стрессовые состояния.",
      "Мы умеем обсуждать финансовые вопросы спокойно.",
      "Внешние нагрузки не разрушают нашу связь.",
      "Мы действуем как команда, когда сталкиваемся с трудностями."
    ] },
  { id: 3, key: "household", title: "Быт", keys: [
      "Я считаю, что обязанности распределены справедливо.",
      "Я чувствую, что мой вклад замечают и ценят.",
      "Я понимаю, какие задачи на мне, какие — на партнёре.",
      "У меня нет чувства перегрузки."
    ] },
  { id: 4, key: "intimacy", title: "Близость", keys: [
      "Я чувствую, что партнёр эмоционально рядом со мной.",
      "У нас есть время для близких разговоров.",
      "Уровень интимности меня устраивает.",
      "Я чувствую заботу и нежность.",
      "У нас есть позитивные ритуалы."
    ] },
  { id: 5, key: "values", title: "Ценности", keys: [
      "Мне понятны ценности партнёра.",
      "Я ощущаю, что мы движемся в одном направлении.",
      "Мы поддерживаем мечты друг друга.",
      "Я вижу общее будущее с партнёром."
    ] },
  { id: 6, key: "love", title: "Любовь", keys: [
      "Я чувствую любовь к партнёру.",
      "Я чувствую любовь со стороны партнёра.",
      "Я удовлетворён(а) отношениями.",
      "Я бы снова выбрал(а) этого человека."
    ] },
  { id: 7, key: "health_metrics", title: "Метрики здоровья", keys: [
      "Доверие","Уважение","Психологическая безопасность","Поддержка","Качество времени","Количество времени","Романтика","Стабильность","Уверенность"
    ] }
];

const WEIGHTS = {
  communication: 20,
  finance_stress: 6,
  household: 6,
  intimacy: 20,
  values: 12,
  love: 10,
  health_metrics: 26
};

const toPct = r => Math.round(((r - 1) / 4) * 1000) / 10;
const avg = arr => arr.length ? Math.round((arr.reduce((s,v)=>s+v,0)/arr.length)*10)/10 : 0;
const genToken = () => Math.random().toString(36).slice(2,10) + Math.random().toString(36).slice(2,10);

const CLASSIFY = score => score < 40 ? 'low' : score < 60 ? 'medium' : score < 80 ? 'good' : 'excellent';
const COLOR_BY_CLASS = { low: '#ef4444', medium: '#f97316', good: '#fbbf24', excellent: '#10b981' };

/* Recommendation generator (keeps existing logic) */
function generateRecommendationsForBlock(blockKey, score) {
  const level = CLASSIFY(score);
  const recs = [];
  switch(blockKey) {
    case 'communication':
      if(level==='excellent') recs.push({title:'Поддерживайте привычки', actions:['Короткие чек-ины, благодарности раз в неделю.']});
      else if(level==='good') recs.push({title:'Укрепите общение', actions:['Практика перефразирования, 10 минут активного слушания.']});
      else if(level==='medium') recs.push({title:'30-дневный план для общения', actions:['Ежедневный 5-мин чек-ин; безопасный разговор раз в неделю.']});
      else recs.push({title:'Экстренный план по коммуникации', actions:['Тайм-аут 20 мин при ссоре; 7 дней без гаджетов вечером; парная терапия при отсутствии прогресса.']});
      break;
    case 'finance_stress':
      if(level==='excellent') recs.push({title:'Финансовая прозрачность', actions:['Поддерживайте регулярные обсуждения бюджета.']});
      else if(level==='good') recs.push({title:'Устраните трения', actions:['Простой семейный бюджет; правило обсуждения трат без обвинений.']});
      else if(level==='medium') recs.push({title:'План снижения стресса', actions:['Пересмотрите бюджет, создайте подушку безопасности.']});
      else recs.push({title:'Срочные шаги', actions:['Преобразуйте обсуждения денег в факты; пригласите консультанта.']});
      break;
    case 'household':
      if(level==='excellent') recs.push({title:'Держите баланс', actions:['Благодарности, поддерживайте распределение ролей.']});
      else if(level==='good') recs.push({title:'Оптимизируйте быт', actions:['Чек-лист обязанностей, ротация ролей.']});
      else if(level==='medium') recs.push({title:'30-дней баланс', actions:['Разделите обязанности, попробуйте сменить роль на неделю.']});
      else recs.push({title:'Срочные шаги по быту', actions:['Пересмотрите роли; наймите временную помощь при необходимости.']});
      break;
    case 'intimacy':
      if(level==='excellent') recs.push({title:'Сохраните ритуалы', actions:['Регулярные свидания, поддерживайте прикосновения.']});
      else if(level==='good') recs.push({title:'Увеличьте заботу', actions:['3 маленьких жеста внимания в неделю.']});
      else if(level==='medium') recs.push({title:'30-дней восстановления', actions:['7 дней без гаджетов, ежедневные комплименты.']});
      else recs.push({title:'Экстренные шаги', actions:['2 коротких свидания на неделе; практика малых прикосновений; терапия при необходимости.']});
      break;
    case 'values':
      if(level==='excellent') recs.push({title:'Синхронизация', actions:['Поддерживайте общие цели и проверки раз в месяц.']});
      else if(level==='good') recs.push({title:'Поддерживайте согласованность', actions:['15 минут в месяц для проверки приоритетов.']});
      else if(level==='medium') recs.push({title:'Согласование ценностей', actions:['Определите 3 ключевые ценности каждого и обсудите.']});
      else recs.push({title:'Работа с различиями', actions:['Разделяйте решения по зоне ответственности, при необходимости — консультация.']});
      break;
    case 'love':
      if(level==='excellent') recs.push({title:'Поддерживайте связь', actions:['Малые ритуалы привязанности сохраняйте.']});
      else if(level==='good') recs.push({title:'Увеличьте позитив', actions:['Ежедневная благодарность и небольшие знаки внимания.']});
      else if(level==='medium') recs.push({title:'План повышения удовлетворённости', actions:['Список чего вам приятно в партнёре; выполняйте 1 пункт в неделю.']});
      else recs.push({title:'Восстановление чувства любви', actions:['Честный разговор о потребностях; ежедневные акты привязанности; терапия при необходимости.']});
      break;
    case 'health_metrics':
      if(level==='excellent') recs.push({title:'Здоровый фундамент', actions:['Поддерживайте ритуалы доверия и взаимопомощи.']});
      else if(level==='good') recs.push({title:'Укрепление метрик', actions:['Фокус на качестве времени — 1 улучшение в неделю.']});
      else if(level==='medium') recs.push({title:'План укрепления', actions:['4-недельный план: одна цель на неделю (например, больше качественного времени).']});
      else recs.push({title:'Восстановление метрик', actions:['Фокус на доверии и безопасности; профессиональная помощь при необходимости.']});
      break;
    default:
      recs.push({title:'Общие рекомендации', actions:['Начните с ежедневного чек-ина и маленьких шагов.']});
  }
  return { blockKey, level, score: Math.round(score*10)/10, recommendations: recs };
}

/* Computation helpers */
function computeBlockScoreFromResponses(responses, block) {
  const arr = responses[block.id] || [];
  const pct = arr.map(a => toPct(a));
  const score = avg(pct);
  return { score, pct, raw: arr };
}

function computeAllBlocks(responses) {
  const blocksRes = {};
  blocks.forEach(b => {
    const r = computeBlockScoreFromResponses(responses, b);
    blocksRes[b.key] = { id: b.id, title: b.title, ...r };
  });

  let total = 0;
  Object.keys(WEIGHTS).forEach(k => {
    const w = WEIGHTS[k] || 0;
    const s = blocksRes[k] ? blocksRes[k].score : 0;
    total += (w * s) / 100;
  });
  const RHI = Math.round(total * 10) / 10;
  return { blocks: blocksRes, RHI };
}

/* LocalStorage key */
const LS_SURVEY = 'ch_demo_survey_fixed';

/* Main component: keep survey/results behavior unchanged; replace landing view */
export default function CoupleHealthFullFlow() {
  const [view, setView] = useState('landing'); // landing, survey, email_gate, email_sent, results
  const [currentBlock, setCurrentBlock] = useState(0);
  const [responses, setResponses] = useState(() => {
    const init = {};
    blocks.forEach(b => init[b.id] = Array(b.keys.length).fill(null));
    return init;
  });

  const [email, setEmail] = useState('');
  const [sentToken, setSentToken] = useState(null);
  const [typedToken, setTypedToken] = useState('');

  useEffect(() => {
    const s = localStorage.getItem(LS_SURVEY);
    if (s) {
      try {
        const parsed = JSON.parse(s);
        if (parsed.responses) setResponses(parsed.responses);
        if (parsed.view) setView(parsed.view);
        if (typeof parsed.currentBlock === 'number') setCurrentBlock(parsed.currentBlock);
      } catch(e) {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_SURVEY, JSON.stringify({ responses, view, currentBlock }));
  }, [responses, view, currentBlock]);

  function handleAnswer(blockId, idx, val) {
    setResponses(prev => {
      const copy = { ...prev };
      copy[blockId] = [...copy[blockId]];
      copy[blockId][idx] = val;
      return copy;
    });
  }

  function blockComplete(bid) {
    const arr = responses[bid] || [];
    return arr.length > 0 && arr.every(v => v !== null);
  }

  function nextBlock() {
    const bid = blocks[currentBlock].id;
    if (!blockComplete(bid)) {
      alert('Пожалуйста, ответьте на все вопросы этого блока перед продолжением.');
      return;
    }
    if (currentBlock < blocks.length - 1) {
      setCurrentBlock(currentBlock + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setView('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function prevBlock() {
    if (currentBlock > 0) {
      setCurrentBlock(currentBlock - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function sendEmail() {
    if (!email || !email.includes('@')) {
      alert('Введите корректный e-mail (demo).');
      return;
    }
    const t = genToken();
    setSentToken(t);
    setView('email_sent');
    const surveyId = 'demo-' + Date.now();
    const payload = { surveyId, email, token: t, responses, createdAt: Date.now() };
    localStorage.setItem('ch_demo_pending_' + surveyId, JSON.stringify(payload));
    const ptoken = genToken();
    const link = location.origin + location.pathname + '?partner=' + ptoken + '&survey=' + surveyId;
    localStorage.setItem('ch_demo_invite_' + ptoken, JSON.stringify({ surveyId, from: email, expires: Date.now() + 48*3600*1000 }));
  }

  function confirmToken() {
    if (typedToken === sentToken) setView('results');
    else alert('Токен неверный (demo).');
  }

  /* report */
  const report = computeAllBlocks(responses);
  const radarData = (report.blocks.health_metrics && report.blocks.health_metrics.pct.map((v,i)=> ({metric: blocks[6].keys[i], value: v}))) || blocks[6].keys.map((k)=>({metric:k,value:0}));
  const order = ['communication','finance_stress','household','intimacy','values','love','health_metrics'];

  /* inline styles for the app (kept and extended) */
  const style = (
    <style>{`
      *,*::before,*::after{box-sizing:border-box}
      html,body,#root{height:100%}
      body{margin:0;font-family:Inter, system-ui, -apple-system, 'Segoe UI', Roboto, Arial;background: linear-gradient(180deg,#071026 0%, #04121a 60%); color:#e6eef8; overflow-x:hidden}
      .container{max-width:1100px;margin:0 auto;padding:28px}
      .card{background:linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01)); padding:18px; border-radius:12px; box-shadow:0 10px 40px rgba(2,6,23,0.6)}
      .logo{width:48px;height:48px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#6c6cff,#9b5bff)}
      .btn{background:linear-gradient(90deg,#FF6A6A,#F15A50);padding:10px 16px;border-radius:10px;color:white;border:none;font-weight:700;cursor:pointer}
      .btn-ghost{background:#fff;border:none;padding:8px 12px;border-radius:12px;color:#071026;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.25)}
      .muted{color:#97a3b3}
      .small{font-size:13px}
      .two-col{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start}
      .benefit-item{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}
      .testimonial-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
      .what-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
      .hero{display:flex;gap:24px;align-items:center;padding:28px 0}
      .hero-title{font-size:48px;line-height:1.02;margin:0 0 12px;font-weight:800}
      .hero-lead{color:#97a3b3;max-width:560px}
      .cta-row{display:flex;gap:12px;margin-top:18px}
      .progress-bar{height:12px;border-radius:8px;background:rgba(255,255,255,0.06);overflow:hidden;flex:1}
      @media(max-width:1100px){ .container{padding:20px} .hero{flex-direction:column-reverse} .testimonial-grid{grid-template-columns:1fr} .what-grid{grid-template-columns:1fr} .hero-title{font-size:36px} }
      @media(max-width:420px){ .logo{width:44px;height:44px} .btn{padding:8px 12px} .hero-title{font-size:28px} }
    `}</style>
  );

  /* NEW landing view — replaced to match mockup */
  if (view === 'landing') {
    return (
      <div>
        {style}
        <div style={{background:'linear-gradient(180deg,#07142a 0%, #071026 60%)',paddingBottom:40}}>
          <div className="container">
            <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',paddingTop:8}}>
              <div style={{display:'flex',alignItems:'center',gap:12}}>
                {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
                <img src={process.env.PUBLIC_URL + "/logo_couplehealth.svg"} alt="CoupleHealth" style={{height:40}} />
                <div style={{fontWeight:700,fontSize:16}}>CoupleHealth</div>
              </div>
              <div>
                <button className="btn-ghost" onClick={()=>{ setView('survey'); setCurrentBlock(0); }}>Пройти опрос</button>
              </div>
            </header>

            {/* HERO */}
            <section className="hero" style={{marginTop:22}}>
              <div style={{flex:'1 1 55%'}}>
                <h1 className="hero-title">Укрепите<br/>отношения</h1>
                <p className="hero-lead">
                  Пройдите научно-подтверждённый опрос о взаимоотношениях и получите индивидуальные советы по укреплению отношений
                </p>
                <div className="cta-row">
                  <button className="btn" onClick={()=>{ setView('survey'); setCurrentBlock(0); }}>Пройти опрос</button>
                  <button onClick={()=>window.scrollBy({top:700,behavior:'smooth'})} style={{background:'transparent',border:'1px solid rgba(255,255,255,0.04)',color:'#97a3b3',padding:'10px 16px',borderRadius:12}}>Как это работает</button>
                </div>
              </div>
              <div style={{flex:'1 1 45%',textAlign:'right'}}>
                {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
                <img src={process.env.PUBLIC_URL + "/assets/hero_couple_optimized.png"} alt="couple" style={{maxWidth:420,width:'100%',height:'auto'}} />
              </div>
            </section>

            {/* Benefits */}
            <section style={{marginTop:36}}>
              <h2 style={{fontSize:24,marginBottom:12}}>Что даст прохождение опроса?</h2>
              <div className="two-col">
                <div>
                  {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
                  <div className="benefit-item"><img src={process.env.PUBLIC_URL + "/assets/check_orange.svg"} style={{width:18,height:18,marginTop:6}} alt="ok"/><div className="muted">Повышенное понимание ваших и партнёра эмоциональных нужд</div></div>
                  {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
                  <div className="benefit-item"><img src={process.env.PUBLIC_URL + "/assets/check_orange.svg"} style={{width:18,height:18,marginTop:6}} alt="ok"/><div className="muted">Конкретные советы по решению существующих разногласий</div></div>
                  {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
                  <div className="benefit-item"><img src={process.env.PUBLIC_URL + "/assets/check_orange.svg"} style={{width:18,height:18,marginTop:6}} alt="ok"/><div className="muted">Индивидуальные планы взаимодействия</div></div>
                </div>

                <div>
                  {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
                  <div className="benefit-item"><img src={process.env.PUBLIC_URL + "/assets/check_orange.svg"} style={{width:18,height:18,marginTop:6}} alt="ok"/><div className="muted">Повышение уровня эмоциональной близости</div></div>
                  {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
                  <div className="benefit-item"><img src={process.env.PUBLIC_URL + "/assets/check_orange.svg"} style={{width:18,height:18,marginTop:6}} alt="ok"/><div className="muted">Помощь в выравнивании семейных ценностей</div></div>
                </div>
              </div>
            </section>

            {/* Testimonials */}
            <section style={{marginTop:28}}>
              <div style={{background:'rgba(0,0,0,0.04)',padding:18,borderRadius:12}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
                  <h3 style={{margin:0}}>Отзывы</h3>
                  <div className="muted small">Реальные пользователи</div>
                </div>
                <div className="testimonial-grid" style={{marginTop:12}}>
                  {[
                    {name:'Иван Нисхоров', avatar:'/assets/avatar1_optimized.png', text:'Тест помог нам понять, где недопонимания и как с ними работать.'},
                    {name:'Екатерина Миронова', avatar:'/assets/avatar2_optimized.png', text:'Удобный и действенный. Рекомендации дали конкретные шаги.'},
                    {name:'Евгений Петруцов', avatar:'/assets/avatar3_optimized.png', text:'Нам понравился фокус на практиках, которые легко применять.'}
                  ].map((t,i)=>(
                    <div key={i} style={{background:'rgba(255,255,255,0.02)',padding:18,borderRadius:10,minHeight:220,display:'flex',flexDirection:'column',alignItems:'center'}}>
                      {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL + t.avatar */}
                      <img src={process.env.PUBLIC_URL + t.avatar} alt={t.name} style={{width:72,height:72,borderRadius:'50%',border:'4px solid rgba(255,255,255,0.06)'}}/>
                      <div style={{fontWeight:700,marginTop:8}}>{t.name}</div>
                      <div style={{color:'#FFB84D',marginTop:6}}>★★★★★</div>
                      <p style={{color:'#97a3b3',fontSize:13,textAlign:'center',marginTop:8}}>{t.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* What you get */}
            <section style={{marginTop:28,marginBottom:40}}>
              <h3 style={{marginBottom:12}}>Что получите после теста?</h3>
              <div className="what-grid">
                <div style={{background:'rgba(255,255,255,0.02)',padding:20,borderRadius:8,textAlign:'center'}}>
                  {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
                  <img src={process.env.PUBLIC_URL + "/assets/icon_recommendations.svg"} alt="" style={{width:64,height:64}}/>
                  <p style={{color:'#97a3b3',marginTop:12}}>Персональные рекомендации на основе ваших ответов</p>
                </div>
                <div style={{background:'rgba(255,255,255,0.02)',padding:20,borderRadius:8,textAlign:'center'}}>
                  {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
                  <img src={process.env.PUBLIC_URL + "/assets/icon_pdf.svg"} alt="" style={{width:64,height:64}}/>
                  <p style={{color:'#97a3b3',marginTop:12}}>PDF-отчёт, который включает подробные рекомендации</p>
                </div>
                <div style={{background:'rgba(255,255,255,0.02)',padding:20,borderRadius:8,textAlign:'center'}}>
                  {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
                  <img src={process.env.PUBLIC_URL + "/assets/icon_dialogue.svg"} alt="" style={{width:64,height:64}}/>
                  <p style={{color:'#97a3b3',marginTop:12}}>Ответы от обоих партнёров для всестороннего анализа</p>
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
    );
  }

  /* Survey and related views — kept from original */
  if (view === 'survey' || view === 'email_gate' || view === 'email_sent') {
    const block = blocks[currentBlock];
    return (
      <div>
        {style}
        <div className="container">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
            <div style={{display:'flex',gap:12,alignItems:'center'}}>
              {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
              <img src={process.env.PUBLIC_URL + "/logo_couplehealth.svg"} alt="logo" style={{width:40,height:40,borderRadius:8}} />
              <div><div style={{fontWeight:700}}>CoupleHealth</div><div className="muted small">Тест здоровья отношений</div></div>
            </div>
            <div className="muted small">Шаг {currentBlock+1} из {blocks.length}</div>
          </div>

          <div className="grid-2">
            <section>
              <div className="card">
                <h2 style={{marginTop:0}}>{block.title}</h2>
                <p className="muted small">{block.keys.length} вопрос(а/ов)</p>
                <div style={{marginTop:14}}>
                  {block.keys.map((q, idx) => (
                    <div key={idx} style={{marginBottom:12}} className="card">
                      <div style={{fontSize:15, marginBottom:8}}>{idx+1}. {q}</div>
                      <div style={{display:'flex', gap:8}}>
                        {[1,2,3,4,5].map(n => (
                          <button key={n} onClick={() => handleAnswer(block.id, idx, n)} style={{
                            background: responses[block.id][idx] === n ? 'linear-gradient(90deg,#6c6cff,#9b5bff)' : 'transparent',
                            color: responses[block.id][idx] === n ? '#fff' : '#e6eef8',
                            border: responses[block.id][idx] === n ? 'none' : '1px solid rgba(255,255,255,0.04)',
                            padding:'8px 12px', borderRadius:8, cursor:'pointer'
                          }}>{n}</button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:12}}>
                  <div className="muted small">Заполнено: {responses[block.id].filter(v=>v!==null).length}/{block.keys.length}</div>
                  <div>
                    <button className="btn-ghost" onClick={prevBlock} disabled={currentBlock===0}>Назад</button>
                    <button className="btn" style={{marginLeft:8}} onClick={nextBlock}>{currentBlock === blocks.length -1 ? 'Завершить' : 'Далее'}</button>
                  </div>
                </div>
              </div>
            </section>

            <aside>
              <div className="card">
                <div className="muted small">Краткая сводка</div>
                <div style={{marginTop:10}}>
                  <div style={{fontSize:20,fontWeight:800}}>
                    {(() => {
                      const hb = responses[7] || [];
                      const hAnswers = hb.filter(v=>v!==null);
                      if(hAnswers.length > 0){
                        const pct = Math.round(hAnswers.reduce((s,a)=>s+toPct(a),0)/hAnswers.length*10)/10;
                        return pct + '%';
                      }
                      return '—';
                    })()}
                  </div>
                  <div className="muted small" style={{marginTop:6}}>Примерный RHI</div>
                </div>

                <div style={{marginTop:14}} className="muted small">Советы</div>
                <ul style={{marginTop:8}}>
                  <li className="muted small">Отвечайте честно — это конфиденциально.</li>
                  <li className="muted small">Если хотите — проходите вместе с партнёром.</li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  /* Email gate views (kept) */
  if (view === 'email_gate' || view === 'email_sent') {
    return (
      <div>
        {style}
        <div className="container">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div style={{display:'flex',gap:12,alignItems:'center'}}>
              {/* ИСПРАВЛЕНИЕ: ИСПОЛЬЗУЕМ PUBLIC_URL */}
              <img src={process.env.PUBLIC_URL + "/logo_couplehealth.svg"} alt="logo" style={{width:40,height:40,borderRadius:8}} />
              <div><div style={{fontWeight:700}}>CoupleHealth</div><div className="muted small">Введите e-mail для получения PDF (demo)</div></div>
            </div>
          </div>

          <div style={{marginTop:18}} className="card">
            <h3 style={{marginTop:0}}>Введите ваш e-mail</h3>
            <p className="muted small">Мы отправим ссылку для подтверждения (в demo токен покажем на странице).</p>
            <input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com" style={{padding:10,borderRadius:8,width:'100%',marginTop:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'#e6eef8'}} />
            <div style={{marginTop:12,display:'flex',gap:8}}>
              <button className="btn" onClick={sendEmail}>Отправить PDF (симуляция)</button>
              <button className="btn-ghost" onClick={()=>{ setView('survey'); setCurrentBlock(0); }}>Вернуться к вопросам</button>
            </div>
          </div>

          {view === 'email_sent' && (
            <div style={{marginTop:14}} className="card">
              <h4>Письмо отправлено (demo)</h4>
              <p className="muted small">DEMO: ваш одноразовый токен:</p>
              <div style={{marginTop:8,padding:10,background:'#071026',borderRadius:8,fontFamily:'monospace'}}>{sentToken}</div>
              <p className="muted small" style={{marginTop:8}}>Введите токен ниже, чтобы открыть отчёт (в реальном приложении — ссылка в почте).</p>
              <input value={typedToken} onChange={(e)=>setTypedToken(e.target.value)} placeholder="введите токен" style={{padding:10,borderRadius:8,width:'100%',marginTop:8,border:'1px solid rgba(255,255,255,0.04)',background:'transparent',color:'#e6eef8'}} />
              <div style={{marginTop:10,display:'flex',gap:8}}>
                <button className="btn" onClick={confirmToken}>Подтвердить токен и показать отчёт</button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* Results view (kept) */
  if (view === 'results') {
    const orderTitles = order.map(k => ({ key:k, title: report.blocks[k] ? report.blocks[k].title : k, score: report.blocks[k] ? report.blocks[k].score : 0 }));
    const radar = radarData;
    const strong = orderTitles.filter(b=>b.score>=70).map(b=>b.title);
    const weak = orderTitles.filter(b=>b.score<40).map(b=>b.title);

    return (
      <div>
        {style}
        <div className="container">
          <div className="card">
            <h2 style={{marginTop:0}}>Ваш расширенный отчёт</h2>
            <div className="muted small">Индекс здоровья отношений (RHI): <strong>{report.RHI}%</strong></div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 420px',gap:16,marginTop:14}}>
              <div>
                <h3 style={{marginBottom:8}}>Прогресс по областям</h3>
                <div style={{marginTop:8}}>
                  {order.map(k=>{
                    const b = report.blocks[k];
                    const val = b ? b.score : 0;
                    const cls = CLASSIFY(val);
                    const color = COLOR_BY_CLASS[cls] || '#9aa4bf';
                    return (
                      <div key={k} className="card" style={{marginBottom:10}}>
                        <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                          <div style={{fontWeight:700}}>{b ? b.title : k}</div>
                          <div className="muted small">{val}%</div>
                        </div>
                        <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:10}}>
                          <div style={{height:12,borderRadius:8,background:'rgba(255,255,255,0.06)',flex:1,overflow:'hidden'}}>
                            <div style={{height:'100%',width:`${val}%`,background:color,borderRadius:8}} />
                          </div>
                        </div>
                        <div style={{marginTop:8}} className="muted small">
                          {CLASSIFY(val) === 'low' && 'Требуется срочная работа в этой области.'}
                          {CLASSIFY(val) === 'medium' && 'Есть проблемы — можно улучшить с планом.'}
                          {CLASSIFY(val) === 'good' && 'Хороший результат — можно усилить.'}
                          {CLASSIFY(val) === 'excellent' && 'Сильная зона — сохраняйте практики.'}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <aside>
                <div className="card">
                  <h3 style={{marginTop:0}}>Детализация: базовые метрики</h3>
                  <div style={{width:'100%',height:320,marginTop:6}}>
                    <ResponsiveContainer width="100%" height={320}>
                      <RadarChart data={radar} cx="50%" cy="50%" outerRadius="80%">
                        <PolarGrid />
                        <PolarAngleAxis dataKey="metric" tick={{fontSize:12}} />
                        <PolarRadiusAxis domain={[0,100]} />
                        <Radar dataKey="value" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.2} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </aside>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginTop:12}}>
              <div className="card">
                <strong>Сильные стороны</strong>
                <div className="muted small" style={{marginTop:6}}>{strong.length ? strong.join(', ') : 'Пока не обнаружено'}</div>
              </div>
              <div className="card">
                <strong>Зоны для работы</strong>
                <div className="muted small" style={{marginTop:6}}>{weak.length ? weak.join(', ') : 'Нет явных просадок'}</div>
              </div>
            </div>

            <div style={{marginTop:12}}>
              <h3>Рекомендации</h3>
              <div style={{marginTop:8,display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:12}}>
                {order.map(k=>{
                  const b = report.blocks[k];
                  const sc = b ? b.score : 0;
                  const rec = generateRecommendationsForBlock(k, sc);
                  return (
                    <div key={k} className="card">
                      <div style={{fontWeight:700}}>{b ? b.title : k} — {sc}%</div>
                      <div className="muted small" style={{marginTop:8}}>{rec.recommendations[0].title}</div>
                      <ul style={{marginTop:8}}>
                        {rec.recommendations[0].actions.map((a,i)=>(<li key={i} className="muted small">{a}</li>))}
                      </ul>
                    </div>
                  )
                })}
              </div>
            </div>

            <div style={{marginTop:12,display:'flex',gap:8}}>
              <button className="btn" onClick={()=>{ setView('landing'); localStorage.removeItem(LS_SURVEY); }}>Готово</button>
              <button className="btn-ghost" onClick={()=>{ setView('email_gate'); }}>Отправить PDF на e-mail</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}