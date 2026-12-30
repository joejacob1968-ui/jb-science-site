/* J & B Science learning-module engine: builds Overview, Lessons, Labs, Quiz, Flashcards, Resources */
(function(){
const M = window.MODULE;
document.documentElement.style.setProperty('--accent', M.accent);
document.documentElement.style.setProperty('--accent-soft', M.accentSoft);
const $ = (s, el=document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TABS = [['overview','Overview'],['lessons','Lessons'],['labs','Interactive labs'],['quiz','Quiz'],['cards','Flashcards'],['resources','Resources']];

document.body.innerHTML = `
<div class="app">
  <header class="topbar">
    <div class="brand">${esc(M.name)} <small>J&amp;B Science</small></div>
    <nav class="tabs" role="tablist" aria-label="Module sections">
      ${TABS.map(([id,l])=>`<button role="tab" id="t-${id}" aria-controls="p-${id}" aria-selected="false" data-tab="${id}">${l}</button>`).join('')}
    </nav>
  </header>
  <main id="main">
    ${TABS.map(([id])=>`<section role="tabpanel" id="p-${id}" aria-labelledby="t-${id}" hidden><div class="wrap"></div></section>`).join('')}
  </main>
</div>`;

const main = $('#main');
function show(id){
  TABS.forEach(([t])=>{ $('#t-'+t).setAttribute('aria-selected', t===id); $('#p-'+t).hidden = t!==id; });
  main.scrollTop = 0;
  if(id==='labs' && !show.labsReady){ show.labsReady = true; M.initLabs && M.initLabs($('#p-labs .wrap')); }
}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>show(b.dataset.tab));

/* Overview */
$('#p-overview .wrap').innerHTML = `
  <div class="hero" style="background-image:url('${M.hero.img}')"><div class="in">
    <div class="kicker" style="color:#ffd8a8">${esc(M.hero.kicker)}</div>
    <h1>${esc(M.hero.title)}</h1><p>${esc(M.hero.text)}</p>
    <div class="chips">${M.hero.chips.map(c=>`<span class="chip">${esc(c)}</span>`).join('')}</div>
    <button class="btn light" data-go="lessons">Start learning</button>
  </div></div>
  <div class="section"><div class="kicker">What you will learn</div><h2>${M.lessons.length} lessons, each with notes, a worked example and a quick check</h2>
  <div class="grid">${M.lessons.map((l,i)=>`
    <div class="card topic-card" tabindex="0" role="button" data-lesson="${i}">
      <img src="${l.img}" alt="${esc(l.alt)}" loading="lazy">
      <div class="pad"><div class="kicker">Lesson ${i+1}</div><h3>${esc(l.title)}</h3><p style="color:var(--muted);font-size:.92rem;margin:0">${esc(l.blurb)}</p></div>
    </div>`).join('')}</div></div>
  <div class="section grid">
    <div class="card"><div class="pad"><div class="kicker">How to use this module</div><h3>Learn → try → test</h3>
      <p style="margin:0">Read a lesson, try the matching interactive lab, then test yourself with the quiz and flashcards. Your quiz score shows straight away so you can see what to revise.</p></div></div>
    <div class="card"><div class="pad"><div class="kicker">Curriculum link</div><h3>${esc(M.caps.title)}</h3><p style="margin:0">${esc(M.caps.text)}</p></div></div>
  </div>
  <p class="foot">${M.footer}</p>`;
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
document.querySelectorAll('[data-lesson]').forEach(c=>{
  const go=()=>{ show('lessons'); openLesson(+c.dataset.lesson); };
  c.onclick=go; c.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();go();} };
});

/* Lessons */
const LW = $('#p-lessons .wrap');
LW.innerHTML = `<div class="lesson"><nav class="lesson-nav" aria-label="Lessons">${M.lessons.map((l,i)=>`<button data-i="${i}">${i+1}. ${esc(l.title)}</button>`).join('')}</nav><article class="lesson-body"></article></div>`;
function openLesson(i){
  const l = M.lessons[i];
  LW.querySelectorAll('.lesson-nav button').forEach(b=>b.setAttribute('aria-current', +b.dataset.i===i));
  $('.lesson-body', LW).innerHTML = `
    <img class="photo" src="${l.img}" alt="${esc(l.alt)}">
    <div class="kicker">Lesson ${i+1} of ${M.lessons.length}</div><h2>${esc(l.title)}</h2>
    <div class="box outcomes"><h4>By the end of this lesson you can:</h4><ul>${l.outcomes.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></div>
    ${l.html}
    <h3 style="margin-top:22px">Key terms</h3>
    <div class="terms">${l.terms.map(([t,d])=>`<div class="term"><b>${esc(t)}</b>${esc(d)}</div>`).join('')}</div>
    <div class="box example"><h4>Worked example</h4><p><b>${l.example.q}</b></p>${l.example.a}</div>
    <div class="box life"><h4>Science in everyday life</h4><p style="margin:0">${l.life}</p></div>
    <details class="check"><summary>Check yourself: ${l.check.q}</summary><p style="margin:.6em 0 0">${l.check.a}</p></details>
    <div style="display:flex;gap:10px;justify-content:space-between;margin-top:20px;flex-wrap:wrap">
      ${i>0?`<button class="btn ghost" data-nav="${i-1}">← ${esc(M.lessons[i-1].title)}</button>`:'<span></span>'}
      ${i<M.lessons.length-1?`<button class="btn" data-nav="${i+1}">Next: ${esc(M.lessons[i+1].title)} →</button>`:`<button class="btn" data-tabgo="quiz">Take the quiz →</button>`}
    </div>`;
  LW.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{openLesson(+b.dataset.nav); main.scrollTop=0;});
  LW.querySelectorAll('[data-tabgo]').forEach(b=>b.onclick=()=>show(b.dataset.tabgo));
}
LW.querySelectorAll('.lesson-nav button').forEach(b=>b.onclick=()=>{openLesson(+b.dataset.i); main.scrollTop=0;});
openLesson(0);

/* Quiz */
const QW = $('#p-quiz .wrap');
function renderQuiz(){
  QW.innerHTML = `<div class="kicker">Review quiz</div><h2>${M.quiz.length} questions</h2><p style="color:var(--muted)">Choose one answer for each question, then press <b>Check my answers</b>.</p>
  <form id="qf">${M.quiz.map((q,i)=>`
    <fieldset class="quiz-q" id="q${i}" style="border:1px solid var(--line)"><legend style="font-weight:600;padding:0 4px">${i+1}. ${q.q}</legend>
      <div class="opts">${q.o.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> <span>${o}</span></label>`).join('')}</div>
      <div class="fb" aria-live="polite"></div></fieldset>`).join('')}
    <div class="score"><span id="sc">Answered 0 of ${M.quiz.length}</span><span style="display:flex;gap:8px"><button type="button" class="btn ghost" id="qr">Start again</button><button type="submit" class="btn">Check my answers</button></span></div>
  </form>`;
  const f = $('#qf', QW);
  f.onchange = ()=>{ $('#sc',QW).textContent = `Answered ${new FormData(f).keys ? [...new FormData(f).keys()].length : 0} of ${M.quiz.length}`; };
  f.onsubmit = e=>{ e.preventDefault(); let s=0;
    M.quiz.forEach((q,i)=>{ const el=$('#q'+i,QW), v=f['q'+i].value, fb=$('.fb',el);
      el.classList.remove('right','wrong');
      if(v===''){ fb.className='fb no'; fb.textContent='Not answered. '+q.why; el.classList.add('wrong'); return; }
      if(+v===q.a){ s++; el.classList.add('right'); fb.className='fb ok'; fb.textContent='Correct. '+q.why; }
      else { el.classList.add('wrong'); fb.className='fb no'; fb.innerHTML='Not quite. Correct answer: <b>'+q.o[q.a]+'</b>. '+q.why; }
    });
    const pct=Math.round(100*s/M.quiz.length);
    $('#sc',QW).innerHTML = `<b>Score: ${s}/${M.quiz.length} (${pct}%)</b> — ${pct>=80?'Excellent work!':pct>=50?'Good effort. Revise the lessons marked red.':'Keep going. Re-read the lessons, then try again.'}`;
  };
  $('#qr',QW).onclick = ()=>{ renderQuiz(); main.scrollTop=0; };
}
renderQuiz();

/* Flashcards */
const FW = $('#p-cards .wrap'); let order = M.cards.map((_,i)=>i), ci = 0;
FW.innerHTML = `<div class="kicker">Flashcards</div><h2>Learn the key words</h2><p style="color:var(--muted)">Click the card (or press Space) to flip it. Use the arrows to move.</p>
  <div class="flash" id="fc" tabindex="0" role="button" aria-label="Flip card"><div class="inner"><div class="face front" id="ff"></div><div class="face back" id="fbk"></div></div></div>
  <div class="flash-ctrl"><button class="btn ghost" id="fp" aria-label="Previous card">←</button><span id="fn"></span><button class="btn ghost" id="fx" aria-label="Next card">→</button><button class="btn ghost" id="fs">Shuffle</button></div>`;
const fc=$('#fc',FW);
function drawCard(){ const [a,b]=M.cards[order[ci]]; $('#ff',FW).textContent=a; $('#fbk',FW).textContent=b; $('#fn',FW).textContent=`${ci+1} / ${M.cards.length}`; fc.classList.remove('flipped'); }
fc.onclick=()=>fc.classList.toggle('flipped');
fc.onkeydown=e=>{ if(e.key===' '||e.key==='Enter'){e.preventDefault();fc.classList.toggle('flipped');} if(e.key==='ArrowRight')$('#fx',FW).click(); if(e.key==='ArrowLeft')$('#fp',FW).click(); };
$('#fp',FW).onclick=()=>{ci=(ci-1+order.length)%order.length;drawCard();};
$('#fx',FW).onclick=()=>{ci=(ci+1)%order.length;drawCard();};
$('#fs',FW).onclick=()=>{ for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];} ci=0; drawCard(); };
drawCard();

/* Resources */
$('#p-resources .wrap').innerHTML = `<div class="kicker">Go further</div><h2>Trusted free resources</h2>
  <div class="grid res">${M.resources.map(r=>`<a class="card" href="${r.url}" target="_blank" rel="noopener"><div class="pad"><div class="tag">${esc(r.tag)}</div><h3>${esc(r.title)}</h3><p>${esc(r.desc)}</p></div></a>`).join('')}</div>
  <p class="foot">${M.footer}</p>`;

{ const h=(location.hash||'').slice(1); show(TABS.some(([t])=>t===h) ? h : 'overview'); }
})();
