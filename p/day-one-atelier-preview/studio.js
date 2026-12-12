/* Day One private review. All state is ephemeral. No trackers, network API or storage. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const small = matchMedia('(max-width: 680px)');
  const toggle = $('toggle'), nav = $('nav');
  function menu(open) {
    toggle.hidden = !small.matches;
    nav.hidden = small.matches && !open;
    toggle.setAttribute('aria-expanded', String(!nav.hidden && small.matches));
  }
  menu(false);
  small.addEventListener('change', () => menu(false));
  toggle.addEventListener('click', () => menu(nav.hidden));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && small.matches && !nav.hidden) {
      menu(false);
      toggle.focus();
    }
  });
  document.querySelector('.mast').addEventListener('focusout', e => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) menu(false);
  });

  if ($('film')) {
    const video = $('film'), poster = $('poster'), control = $('motion');
    const label = control.querySelector('span'), icon = control.querySelector('path');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    const start = {src:poster.getAttribute('src'),alt:poster.alt};
    const end = {src:'media/poppy-pickup.webp',alt:'The miniature bakery beside a phone showing a loaf and a pickup time'};
    let pickup = false, broken = false, pending = false;
    const stillOnly = () => !video.hasAttribute('data-source') || broken || reduced.matches || connection?.saveData ||
      ['slow-2g','2g','3g'].includes(connection?.effectiveType) || !video.canPlayType('video/mp4');
    function text(s, pause=false) {
      label.textContent = s;
      icon.setAttribute('d', stillOnly() ? 'M3 5h18v14H3zm2 2v10h14V7zM7 15l3-4 2 2 2-3 3 5z' : pause ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M6 3.5 21 12 6 20.5Z');
    }
    function still(final) {
      pending = false;
      pickup = final;
      const state = final ? end : start;
      poster.src = state.src;
      poster.alt = state.alt;
      video.hidden = true;
      video.parentElement.classList.remove('playing');
      if (stillOnly()) text(final ? 'Show storefront' : 'See pickup screen');
      else text(final ? 'Play again' : 'Watch the 3D demo');
    }
    function switchMode() {
      video.pause();
      still(pickup);
    }
    function fallback() {
      if (broken) return;
      broken = true;
      video.pause();
      still(true);
      $('mediaStatus').textContent = 'The film could not play. Showing the pickup screen instead.';
    }
    icon.setAttribute('fill-rule','evenodd');
    control.hidden = false;
    switchMode();
    reduced.addEventListener('change', switchMode);
    connection?.addEventListener?.('change', switchMode);
    control.addEventListener('click', () => {
      if (stillOnly()) {
        still(!pickup);
        $('mediaStatus').textContent = poster.alt;
        return;
      }
      if (!video.paused || pending) {
        video.pause();
        pending = false;
        text('Resume film');
        return;
      }
      $('mediaStatus').textContent = '';
      if (video.hidden) {
        if (!pickup) {
          const lastFrame = new Image();
          lastFrame.src = end.src;
        }
        if (!video.hasAttribute('src')) video.src = video.dataset.source;
        else video.currentTime = 0;
      }
      video.muted = true;
      pending = true;
      text('Pause film', true);
      video.play().catch(e => { if (e.name !== 'AbortError') fallback(); });
    });
    video.addEventListener('playing', () => {
      pending = false;
      if (stillOnly()) { switchMode(); return; }
      video.hidden = false;
      video.parentElement.classList.add('playing');
      pickup = false;
      text('Pause film', true);
    });
    video.addEventListener('pause', () => {
      pending = false;
      if (!video.ended && !video.hidden) text('Resume film');
    });
    video.addEventListener('ended', () => {
      still(true);
      $('mediaStatus').textContent = end.alt;
    });
    video.addEventListener('error', fallback);
    document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !video.paused) video.pause();
    }).observe(poster.parentElement);
  }

  if ($('options')) {
    const box = $('options'), result = $('result'), personal = document.querySelector('.personal');
    const art = document.querySelector('.demoArt'), variants = art.querySelectorAll('.variant');
    const brand = document.querySelector('[data-shop]').textContent;
    const checked = name => box.querySelector('input[name="' + name + '"]:checked');
    const displayName = () => {
      const v = $('businessTry').value.trim().replace(/\s+/g,' ') || brand;
      for (const el of document.querySelectorAll('[data-shop]')) {
        el.textContent = v;
        el.classList.toggle('long',v.length > 18);
      }
    };
    function showSelection() {
      const first = checked('first'), n = first.dataset.index;
      art.dataset.variant = n;
      variants.forEach((el,i) => { el.hidden = i !== Number(n); });
      $('resultLabel').textContent = first.value + (document.body.dataset.page === 'bakery' ? ' · ' + checked('second').value : '');
      $('resultFirst').textContent = first.value;
      $('resultSecond').textContent = checked('second').value;
    }
    box.hidden = personal.hidden = false;
    $('businessTry').addEventListener('input', displayName);
    $('resetName').addEventListener('click', () => {
      $('businessTry').value = '';
      displayName();
      $('businessTry').focus();
    });
    box.addEventListener('change',showSelection);
    $('reviewPick').addEventListener('click', () => {
      showSelection();
      personal.open = false;
      box.hidden = true;
      result.hidden = false;
      result.append($('nextStep'));
      result.querySelector('h2').focus();
      if (small.matches) result.scrollIntoView({block:'start',behavior:'instant'});
    });
    $('editPick').addEventListener('click', () => {
      document.querySelector('.why').append($('nextStep'));
      result.hidden = true;
      box.hidden = false;
      checked('first').focus();
    });
    window.addEventListener('pageshow', () => { displayName(); showSelection(); });
    window.addEventListener('pagehide', () => { $('businessTry').value = ''; displayName(); });
    showSelection();
  }

  if ($('brief')) {
    const form = $('brief'), review = $('review'), finish = $('finished');
    const fields = [$('co'),$('mail'),$('goal')];
    const presets = {
      bakery:['Bakery pickup','Choose a product and reserve a pickup time.'],
      salon:['Salon consultation','Compare options and request a consultation.'],
      builder:['Builder quote','Select a finish and ask for a quote.']
    };
    const params = new URLSearchParams(location.search);
    const service = params.get('service'), example = params.get('example');
    if (['web','ads','care','help'].includes(service)) form.elements.service.value = service;
    if (Object.hasOwn(presets,example)) {
      const [label,goal] = presets[example];
      $('exampleBadge').textContent = 'Inspired by the ' + label.toLowerCase() + ' concept';
      $('exampleBadge').hidden = false;
      $('goal').value = goal;
    }
    form.hidden = false;
    const summary = {
      summaryCo:$('co'), summaryMail:$('mail'), summaryGoal:$('goal')
    };
    function check(input,clearOnly=false) {
      const v = input.value.trim();
      let msg = '';
      if (!clearOnly) {
        if (input.id === 'co' && !v) msg = 'Enter a sample business name.';
        if (input.id === 'mail' && (!v || !input.validity.valid || !/^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(v)))
          msg = 'Use a full email address, like owner@example.com.';
        if (input.id === 'goal' && !v) msg = 'Describe one customer action, like booking a visit.';
      }
      $(input.id + 'Error').textContent = msg;
      if (msg) input.setAttribute('aria-invalid','true');
      else input.removeAttribute('aria-invalid');
      return !msg;
    }
    for (const f of fields) f.addEventListener('input',() => check(f, true));
    form.addEventListener('submit',e => {
      e.preventDefault();
      const invalid = fields.filter(input => !check(input));
      if (invalid.length) { invalid[0].focus(); return; }
      for (const [id,f] of Object.entries(summary)) $(id).textContent = f.value.trim();
      $('summaryService').textContent = form.querySelector('input[name=service]:checked + span').textContent;
      form.hidden = true;
      review.hidden = false;
      review.querySelector('h2').focus();
    });
    $('editBrief').addEventListener('click', () => {
      form.hidden = false;
      review.hidden = true;
      $('co').focus();
    });
    function forget() {
      form.reset();
      for (const field of fields) { field.value = ''; check(field,true); }
      for (const id of Object.keys(summary)) $(id).textContent = '';
      $('summaryService').textContent = '';
      $('exampleBadge').hidden = true;
    }
    $('testBrief').addEventListener('click', () => {
      forget();
      review.hidden = true;
      finish.hidden = false;
      finish.querySelector('h2').focus();
    });
    $('again').addEventListener('click', () => {
      finish.hidden = true;
      form.hidden = false;
      $('co').focus();
    });
    window.addEventListener('pagehide', () => {
      forget();
      review.hidden = finish.hidden = true;
      form.hidden = false;
    });
  }
  document.documentElement.classList.add('ready');
})();
