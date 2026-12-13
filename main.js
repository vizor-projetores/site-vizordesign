{
  // ===== WhatsApp: número e mensagens por serviço (edite aqui) =====
  const WA_NUMBER = '5547988345170';
  const WA_MSG = {
    geral: 'Olá, Vizor Design! Vim pelo site e gostaria de um orçamento.',
    identidade: 'Olá, Vizor Design! Vim pelo site e gostaria de um orçamento de logomarca / identidade visual.',
    redes: 'Olá, Vizor Design! Vim pelo site e gostaria de um orçamento de artes para redes sociais.',
    impressos: 'Olá, Vizor Design! Vim pelo site e gostaria de um orçamento de materiais gráficos (cartão de visita, folder...).'
  };
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(WA_MSG[a.dataset.wa] || WA_MSG.geral);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  const ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ===== Revelação na rolagem: uma entrada por bloco, atraso não uniforme entre irmãos =====
  const STAGGER = [0, 70, 120, 160, 190, 215];
  const targets = document.querySelectorAll('.reveal, .clip');
  targets.forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.matches('.reveal, .clip'));
    const d = STAGGER[Math.min(sibs.indexOf(el), STAGGER.length - 1)];
    if (d) {
      el.style.setProperty('--d', d + 'ms');
      if (el.classList.contains('clip')) el.style.transitionDelay = d + 'ms';
    }
  });
  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('in'));
  } else {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        e.target.querySelectorAll(':scope > .clip').forEach(c => c.classList.add('in'));
        revealObserver.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    // .clip começa totalmente recortado e o observer não o detecta: observa o container
    const watched = new Set();
    targets.forEach(el => {
      const t = el.classList.contains('clip') ? el.parentElement : el;
      if (!watched.has(t)) { watched.add(t); revealObserver.observe(t); }
    });
  }

  // ===== Rolagem: header, botão flutuante, giro do símbolo, linha do processo =====
  const top = document.querySelector('.top');
  const fab = document.querySelector('.fab');
  const hero = document.querySelector('.hero');
  const sym = document.querySelector('.hero-sym svg');
  const steps = document.querySelector('.steps');
  const bar = document.createElement('span');
  bar.className = 'bar';
  bar.setAttribute('aria-hidden', 'true');
  steps.prepend(bar);

  let symAngle = 0, symTarget = 0, symRunning = false;
  const symLoop = () => {
    symAngle += (symTarget - symAngle) * 0.08;   // segue a rolagem com inércia
    sym.style.transform = 'rotate(' + symAngle.toFixed(2) + 'deg)';
    if (Math.abs(symTarget - symAngle) > 0.05) requestAnimationFrame(symLoop);
    else symRunning = false;
  };

  let ticking = false;
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle('scrolled', y > 8);
    fab.classList.toggle('show', y > hero.offsetHeight * 0.6);
    if (!reduce) {
      symTarget = Math.min(y, hero.offsetHeight) * 0.05;
      if (!symRunning) { symRunning = true; requestAnimationFrame(symLoop); }
    }
    const r = steps.getBoundingClientRect();
    const p = (innerHeight * 0.6 - r.top) / r.height;
    bar.style.transform = 'scaleY(' + Math.max(0, Math.min(1, p)).toFixed(3) + ')';
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // ===== Prévia que segue o cursor nas linhas de serviço (decorativa, só com mouse) =====
  const peek = document.querySelector('.peek');
  const peekImg = peek && peek.querySelector('img');
  if (peek && finePointer && !reduce) {
    let x = 0, y = 0, tx = 0, ty = 0, rot = 0, raf = 0, active = false;
    const loop = () => {
      const dx = tx - x;
      x += dx * 0.16;
      y += (ty - y) * 0.16;
      rot += (Math.max(-8, Math.min(8, dx * 0.06)) - rot) * 0.2;   // inclina conforme a velocidade
      peek.style.transform = 'translate3d(' + (x + 28) + 'px,' + (y - 110) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
      raf = active || Math.abs(dx) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    document.querySelectorAll('.row').forEach(row => {
      row.addEventListener('pointerenter', e => {
        if (innerWidth < 900) return;
        if (peekImg.getAttribute('src') !== row.dataset.img) peekImg.src = row.dataset.img;
        if (!active && !peek.classList.contains('on')) { x = tx = e.clientX; y = ty = e.clientY; }
        active = true;
        peek.classList.add('on');
        if (!raf) raf = requestAnimationFrame(loop);
      });
      row.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
      row.addEventListener('pointerleave', () => { active = false; peek.classList.remove('on'); });
    });
    addEventListener('scroll', () => { if (active) { active = false; peek.classList.remove('on'); } }, { passive: true });
  }

  // ===== Galeria de slides =====
  const rail = document.querySelector('.rail');
  const step = () => { const f = rail.querySelector('figure'); return f ? f.getBoundingClientRect().width + 16 : 300; };
  const go = dir => rail.scrollBy({ left: step() * dir, behavior: reduce ? 'auto' : 'smooth' });
  document.querySelectorAll('.arw').forEach(b => b.addEventListener('click', () => go(Number(b.dataset.dir))));
  rail.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); }
  });
}
