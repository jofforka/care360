(() => {
  'use strict';
  const one = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const menu = one('.menu');
  const nav = one('header nav');
  function setOpen(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  menu.addEventListener('click', event => {
    const opening = !nav.classList.contains('open');
    setOpen(opening);
    if (opening && event.detail === 0) nav.querySelector('a').focus();
  });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {setOpen(false);menu.focus();}
  });
  document.addEventListener('focusin', e => {if (!e.target.closest('header')) setOpen(false);});
  window.matchMedia('(max-width: 960px)').addEventListener('change', () => setOpen(false));
  const tabLinks = all('.app-tabs a');
  function viewApp(hash, scroll) {
    const active = hash === '#plus' ? '#plus' : '#patient';
    tabLinks.forEach(a => {
      if (a.hash === active) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
      one(a.hash).hidden = a.hash !== active;
    });
    if (scroll) one('#apps').scrollIntoView({block:'start'});
  }
  const isApp = hash => tabLinks.some(a => a.hash === hash);
  all('a[href="#patient"],a[href="#plus"]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    viewApp(a.hash, !a.closest('.app-tabs'));
    if (!a.closest('.app-tabs')) tabLinks.find(x => x.hash === a.hash).focus({preventScroll:true});
  }));
  viewApp(location.hash, false);
  if (isApp(location.hash)) window.addEventListener('load', () => viewApp(location.hash, true), {once:true});
  window.addEventListener('popstate', () => {if (isApp(location.hash)) viewApp(location.hash, true);});
  const groups = all('.group');
  const input = one('#lookup');
  const expand = one('#show-groups');
  const visible = () => groups.filter(d => !d.hidden);
  function sync() {
    const open = visible().every(d => d.open);
    expand.disabled = !visible().length;
    expand.textContent = open && !expand.disabled ? 'Collapse all' : 'Expand all';
    expand.setAttribute('aria-expanded',String(open && !expand.disabled));
  }
  one('.toolstrip').hidden = false;
  const clean = s => s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const aliases=['front desk appointments queue booking check in check-in','clinical doctors patient records EMR history notes files prescriptions','beds wards nurses inpatients','labs tests diagnostics results laboratory laboratorist donors','medication drugs medicines inventory suppliers orders pharmacists','accounting accountants billing bills payments receipts cashflow reports','HR employees salaries staffing payroll','communication notices emails text messaging messages'];
  const keys=groups.map((d,i) => clean(d.textContent+' '+aliases[i]));
  input.addEventListener('input', () => {
    const term = clean(input.value);
    groups.forEach((d,i) => {
      d.hidden = !term.split(' ').every(w => keys[i].includes(w));
      d.open = Boolean(term) && !d.hidden;
    });
    one('.empty').hidden = visible().length > 0;
    sync();
  });
  expand.addEventListener('click', () => {
    const shouldOpen = !visible().every(d => d.open);
    visible().forEach(d => d.open = shouldOpen);
    sync();
  });
  groups.forEach(d => d.addEventListener('toggle',sync));
  one('.term').hidden = false;
  all('.year-fallback').forEach(el => el.hidden=true);
  all('[data-period]').forEach(b => b.addEventListener('click', () => {
    const period = b.dataset.period;
    all('[data-period]').forEach(el => el.setAttribute('aria-pressed',String(b===el)));
    all('.amount').forEach(el => {
      el.firstChild.textContent='₦'+el.dataset[period];
      el.querySelector('span').textContent=period==='yearly'?' / year':' / month';
    });
  }));
  const modal=one('#movie');
  const video=one('#movie video');
  const titles={overview:'Introducing Care360',patient:'Care360 Patient',plus:'Care360 Plus',hms:'Care360 HMS'};
  if (typeof modal.showModal === 'function') {
    all('a[data-film]').forEach(link => link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const key=link.dataset.film;
      one('#movie-title').textContent=titles[key];
      one('.video-file').href=link.href;
      video.poster='assets/care/'+key+'.webp';
      video.src=link.href;
      const track = document.createElement('track');
      track.kind='captions';track.srclang='en';track.label='English';track.src='assets/care/demos/'+key+'.vtt';
      video.replaceChildren(track);
      modal.showModal();
      video.play().catch(()=>{ /* Use native playback controls when autoplay is restricted. */ });
    }));
    modal.querySelector('button').addEventListener('click',()=>modal.close());
    modal.addEventListener('click',e=>{ if(e.target===modal)modal.close(); });
    modal.addEventListener('close',()=>{
      video.pause();video.removeAttribute('src');video.replaceChildren();video.load();
    });
  }
  document.documentElement.classList.add('interactive');
})();
