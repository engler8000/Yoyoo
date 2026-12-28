(() => {
  'use strict';
  const paths = {
    home:'m3 10 9-7 9 7 M5 9v12h5v-7h4v7h5V9',
    clan:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-4-4',
    uid:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
    events:'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 14h2 M14 14h2',
    bewerbung:'M14 3H5v18h14V8z M14 3v5h5 M8 12h8 M8 16h5',
    regeln:'M12 3 3 7v6c0 4 9 8 9 8s9-4 9-8V7z m-4 9 3 3 5-6',
  };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24'); svg.setAttribute('aria-hidden','true'); svg.classList.add('community-icon');
    const path = document.createElementNS(svg.namespaceURI,'path'); path.setAttribute('d',paths[name]); svg.append(path); return svg;
  }
  document.querySelectorAll('header.nav nav a').forEach(a => {
    const key = a.getAttribute('href')?.split('.')[0];
    if (paths[key === 'index' ? 'home' : key]) a.prepend(icon(key === 'index' ? 'home' : key));
  });
  const navigation = document.querySelector('header.nav nav');
  const menu = navigation.querySelector('ul');
  const menuPanel = document.createElement('div'); menuPanel.className = 'mobile-menu-panel';
  const menuClip = document.createElement('div'); menuClip.className = 'mobile-menu-clip';
  menu.before(menuPanel); menuPanel.append(menuClip); menuClip.append(menu);
  const phone = window.matchMedia('(max-width: 1000px)');
  const toggle = document.createElement('button');
  toggle.type = 'button'; toggle.className = 'mobile-menu-toggle';
  menu.id = 'community-navigation';
  toggle.setAttribute('aria-controls', menu.id);
  const current = navigation.querySelector('[aria-current="page"]');
  const menuLabel = document.createElement('span');
  menuLabel.textContent = 'Menü';
  const pageLabel = document.createElement('span'); pageLabel.className = 'mobile-menu-current';
  pageLabel.textContent = current?.textContent.trim() || 'Yoyoo Community';
  const arrow = document.createElementNS('http://www.w3.org/2000/svg','svg');
  arrow.setAttribute('viewBox','0 0 24 24'); arrow.setAttribute('aria-hidden','true'); arrow.classList.add('mobile-menu-arrow');
  const chevron = document.createElementNS(arrow.namespaceURI,'path'); chevron.setAttribute('d','m6 9 6 6 6-6'); arrow.append(chevron);
  toggle.append(menuLabel,pageLabel,arrow); navigation.prepend(toggle);
  function setMenu(open) {
    const expanded = phone.matches && open;
    navigation.classList.toggle('mobile-menu-expanded',expanded);
    toggle.setAttribute('aria-expanded',String(expanded));
    toggle.setAttribute('aria-label',expanded ? 'Navigation einklappen' : 'Navigation ausklappen');
    menu.inert = phone.matches && !expanded;
  }
  toggle.addEventListener('click',()=>setMenu(!navigation.classList.contains('mobile-menu-expanded')));
  if (navigation.closest('.site-header')) {
    document.addEventListener('click', event => {
      if (!navigation.contains(event.target)) setMenu(false);
    });
    navigation.addEventListener('focusout', event => {
      if (event.relatedTarget && !navigation.contains(event.relatedTarget)) setMenu(false);
    });
  }
  navigation.addEventListener('keydown',event=>{
    if(event.key==='Escape' && phone.matches && navigation.classList.contains('mobile-menu-expanded')) {
      setMenu(false); toggle.focus();
    }
  });
  menu.addEventListener('click',event=>{if(event.target.closest('a,button') && phone.matches)setMenu(false);});
  phone.addEventListener('change',()=>{
    const active = document.activeElement;
    if (phone.matches && menu.contains(active)) toggle.focus();
    if (!phone.matches && active === toggle) (current || menu.querySelector('a')).focus();
    setMenu(false);
  });
  navigation.classList.add('mobile-menu-ready'); setMenu(false);
})();
