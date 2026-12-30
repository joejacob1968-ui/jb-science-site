/* J & B Science – animated 3D wordmark.
   Finds every "J & B Science" (also "J&B Science", "J & B Sciences") in the page
   and turns it into an extruded, gently swaying 3D wordmark with a light sweep.
   Use: <script src="assets/brand3d.js" defer></script>  (or call JB3D.apply(root)) */
(() => {
  const RX = /J\s*(?:&|&amp;)\s*B\s+Sciences?|J&B\s+Sciences?/g;
  const css = `
  .jb3d{display:inline-block;perspective:700px;vertical-align:baseline;white-space:nowrap;line-height:1.05}
  .jb3d .jb-in{display:inline-block;transform-style:preserve-3d;animation:jbSway 6s ease-in-out infinite}
  .jb3d .jb-l{position:relative;display:inline-block;font-weight:900;color:#fff4cf;transform-style:preserve-3d;
     animation:jbWave 3s ease-in-out infinite;
     text-shadow:0 0.022em 0 #f1c75b,0 0.044em 0 #e2ad3f,0 0.066em 0 #c98f2a,0 0.088em 0 #a86f22,0 0.11em 0 #84521f,0 0.132em 0 #5f3a57,
       0 .18em .14em rgba(30,0,60,.5),0 0 .4em rgba(255,214,120,.45)}
  .jb3d .jb-l::after{content:attr(data-c);position:absolute;left:0;top:0;color:transparent;text-shadow:none;pointer-events:none;
     background:linear-gradient(100deg,transparent 0 38%,rgba(255,255,255,.95) 46%,#9fe8ff 52%,transparent 60% 100%);
     background-size:300% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;animation:jbShine 6s ease-in-out infinite}
  .jb3d .jb-amp{color:#9fe8ff;text-shadow:0 0.022em 0 #6cc9ea,0 0.044em 0 #4aa6cf,0 0.066em 0 #3284b0,0 0.088em 0 #276690,0 0.11em 0 #214c72,0 0.132em 0 #3b2c63,
       0 .18em .14em rgba(30,0,60,.5),0 0 .4em rgba(120,220,255,.5)}
  .jb3d .jb-sp{display:inline-block;width:.28em}
  .jb3d.jb-light .jb-l{color:#7d3fa0;text-shadow:0 0.022em 0 #6c338d,0 0.044em 0 #5d2a7a,0 0.066em 0 #4e2268,0 0.088em 0 #3f1a55,0 .14em .12em rgba(60,20,90,.3),0 0 .35em rgba(180,120,230,.35)}
  .jb3d.jb-light .jb-amp{color:#1d8fc0;text-shadow:0 0.022em 0 #1a7fab,0 0.044em 0 #166d93,0 0.066em 0 #125a7a,0 0.088em 0 #0e4862,0 .14em .12em rgba(20,60,90,.3)}
  .jb3d.jb-light .jb-l::after{background-image:linear-gradient(100deg,transparent 0 38%,rgba(255,255,255,.9) 46%,#ffd34d 52%,transparent 60% 100%)}
  @keyframes jbSway{0%,100%{transform:rotateY(-16deg) rotateX(8deg)}50%{transform:rotateY(16deg) rotateX(-4deg)}}
  @keyframes jbWave{0%,100%{transform:translateZ(0) translateY(0)}50%{transform:translateZ(.3em) translateY(-.06em)}}
  @keyframes jbShine{0%,30%{background-position:100% 0}70%,100%{background-position:0 0}}
  @media (prefers-reduced-motion:reduce){.jb3d .jb-in,.jb3d .jb-l,.jb3d .jb-l::after{animation:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const isDark = el => { // is the text colour dark? then we are on a light background
    const m = getComputedStyle(el).color.match(/\d+(\.\d+)?/g); if (!m) return false;
    const [r, g, b] = m.map(Number); return (0.299 * r + 0.587 * g + 0.114 * b) < 140;
  };
  const build = (txt, ref) => {
    const w = document.createElement('span'); w.className = 'jb3d'; w.setAttribute('role', 'text'); w.setAttribute('aria-label', txt.replace(/\s+/g, ' '));
    if (ref && isDark(ref)) w.classList.add('jb-light');
    const inn = document.createElement('span'); inn.className = 'jb-in'; inn.setAttribute('aria-hidden', 'true'); w.appendChild(inn);
    const norm = txt.replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/^J&B/, 'J & B');
    [...norm].forEach((c, i) => {
      if (c === ' ') { const s = document.createElement('span'); s.className = 'jb-sp'; inn.appendChild(s); return; }
      const s = document.createElement('span'); s.className = 'jb-l' + (c === '&' ? ' jb-amp' : '');
      s.textContent = c; s.dataset.c = c; s.style.animationDelay = (-i * 0.18) + 's'; inn.appendChild(s);
    });
    return w;
  };
  const apply = (root = document.body) => {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (RX.lastIndex = 0, RX.test(n.nodeValue)) && !n.parentElement.closest('script,style,title,textarea,.jb3d,[data-no-jb3d]')
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
    nodes.forEach(n => {
      const f = document.createDocumentFragment(); let last = 0; const v = n.nodeValue; RX.lastIndex = 0; let m;
      while ((m = RX.exec(v))) { f.append(v.slice(last, m.index), build(m[0], n.parentElement)); last = m.index + m[0].length; }
      f.append(v.slice(last)); n.replaceWith(f);
    });
  };
  window.JB3D = { apply, build };
  const go = () => { apply(); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(a => { if (a.nodeType === 1 && !a.closest('.jb3d')) apply(a); else if (a.nodeType === 3 && a.parentElement) apply(a.parentElement); }))).observe(document.body, { childList: true, subtree: true }); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
})();
