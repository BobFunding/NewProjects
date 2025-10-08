// ===== Config =====
const WEBHOOK_URL = 'https://hook.eu2.make.com/wk8t7xi29kn957fq3ih41tbbqi9w4qfw';
const SECTIONS = ['home','about','services','trust','contact'];

// ===== Helpers =====
const qs = s => document.querySelector(s);
const qsa = s => Array.from(document.querySelectorAll(s));

// ===== App =====
document.addEventListener('DOMContentLoaded', () => {
  // Theme
  const root = document.documentElement;
  const themeBtn = qs('#themeToggle');
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') root.classList.add('dark');
  else if (saved === 'light') root.classList.remove('dark');
  setThemeIcon();
  themeBtn.addEventListener('click', () => {
    root.classList.toggle('dark');
    localStorage.setItem('theme', root.classList.contains('dark') ? 'dark' : 'light');
    setThemeIcon();
  });
  function setThemeIcon(){
    themeBtn.innerHTML = `<span class="material-icons-outlined">${root.classList.contains('dark') ? 'light_mode' : 'dark_mode'}</span>`;
  }

  // Mobile nav
  const menuBtn = qs('#menuToggle'), mobileNav = qs('#mobileNav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => mobileNav.classList.toggle('hidden'));
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileNav.classList.add('hidden')));
  }

  // Header shadow
  const header = qs('#siteHeader');
  window.addEventListener('scroll', () => {
    header.style.boxShadow = (window.scrollY > 4) ? '0 6px 24px rgba(2,6,23,0.25)' : 'none';
  }, { passive:true });

  // Typing
  const typeEl = qs('#typeLine');
  const headline = '데이터로 사람을 이해하고, 성장을 자동화하다.';
  let i=0; (function type(){ if(i<=headline.length){ typeEl.textContent=headline.slice(0,i++); setTimeout(type, 28);} })();

  // Reveal (모든 섹션 동일 모션)
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
    });
  },{ threshold:.18 });
  qsa('.reveal').forEach(el=> io.observe(el));

  // Smooth Section Scroll (Up/Down 포함, 버벅임 제거)
  const targets = SECTIONS.map(id => qs('#'+id));
  const easeInOut = t => t<0.5 ? 2*t*t : -1+(4-2*t)*t;
  let rafId = 0;
  function scrollToEl(el){
    if(!el) return;
    const start = window.scrollY;
    const end = el.getBoundingClientRect().top + window.scrollY;
    if (Math.abs(end - start) < 1) return;
    const duration = 1500;
    const t0 = performance.now();
    cancelAnimationFrame(rafId);
    (function frame(now){
      const p = Math.min(1, (now - t0)/duration);
      const e = easeInOut(p);
      window.scrollTo(0, start + (end - start)*e);
      if (p < 1) rafId = requestAnimationFrame(frame);
    })(t0);
  }
  const currentIndex = () => {
    const y = window.scrollY + window.innerHeight/2; let idx=0;
    targets.forEach((el,i)=>{ if(el.offsetTop <= y) idx=i; });
    return idx;
  };
  qsa('.nav-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const dir = btn.dataset.dir === 'down' ? 1 : -1;
      const idx = currentIndex();
      scrollToEl(targets[Math.max(0, Math.min(targets.length-1, idx+dir))]);
    });
  });
  qs('#backToTop')?.addEventListener('click', ()=> scrollToEl(targets[0]));

  // Video autoplay 보조 (브라우저 정책 대응)
const vid = document.querySelector('#dashboardVideo');
if (vid) {
  const tryPlay = () => vid.play().catch(()=>{});
  tryPlay();
  document.body.addEventListener('click', tryPlay, { once: true });
  setTimeout(tryPlay, 800);
}


  // Webhook (상담)
  const form = qs('#contactForm'), status = qs('#formStatus');
  if (form) {
    form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      status.textContent = '전송 중입니다…';
      const payload = {
        "성함": form.name.value.trim(),
        "연락처": form.phone.value.trim(),
        "예산": Number(form.budget.value),
        "문의내용": form.message.value.trim()
      };
      if (!payload['성함'] || !payload['연락처'] || !payload['문의내용'] || Number.isNaN(payload['예산'])) {
        status.textContent = '필수 항목을 확인해 주세요.'; return;
      }
      try{
        const res = await fetch(WEBHOOK_URL, {
          method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)
        });
        if(!res.ok) throw 0;
        form.reset();
        status.textContent = '접수되었습니다. 곧 연락드리겠습니다!';
        status.style.color = 'var(--secondary)';
        setTimeout(()=> scrollToEl(qs('#trust')), 1400);
      }catch{
        status.textContent = '전송 실패. 잠시 후 다시 시도해주세요.';
        status.style.color = '#ef4444';
      }
    });
  }
});
