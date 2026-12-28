(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = document.querySelector('.home .operator');
  const normal = portrait && {
    file: portrait.getAttribute('src'), alt: portrait.alt,
    width: Number(portrait.getAttribute('width')), height: Number(portrait.getAttribute('height')),
    fallback: 'clan-soldat.png'
  };
  const winter = {
    file: 'winter.webp', alt: 'Yoyoo mit roter Strickmütze und Schal',
    width: 1051, height: 1496, fallback: 'winter-soldat.png'
  };

  function outfit(cold) {
    if (!portrait) return;
    const image = cold ? winter : normal;
    if (portrait.getAttribute('src') === image.file) return;
    portrait.onerror = () => {
      portrait.onerror = null;
      portrait.src = image.fallback;
    };
    portrait.alt = image.alt;
    portrait.width = image.width;
    portrait.height = image.height;
    portrait.src = image.file;
  }

  // Eine gemeinsame Ebene, auch wenn ein Tab über den Jahreswechsel offen bleibt.
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  const between = (min, max) => min + Math.random() * (max - min);
  const effects = {
    winter: ['snow', 74], spring: ['petals', 17],
    summer: ['lights', 19], autumn: ['leaves', 12]
  };
  function weather() {
    layer.remove();
    layer.replaceChildren();
    if (reduced.matches || navigator.connection?.saveData) return;
    const effect = root.dataset.theme === 'carnival' ? ['confetti', 40] : effects[root.dataset.season];
    if (!effect) return;
    const [kind, count] = effect;
    const target = document.querySelector('.hero, .feature-head, .underlay');
    if (!target) return;
    layer.className = 'weather ' + kind;
    for (let i = 0; i < count; i++) {
      const mote = document.createElement('i');
      const speed = between(9, 21);
      const size = kind === 'snow' ? between(2, 5) : between(5, 12);
      mote.style.cssText = [
        '--x:' + between(0, 100) + '%', '--y:' + between(0, 100) + '%',
        '--size:' + size + 'px', '--wind:' + between(-62, 82) + 'px',
        '--a:' + between(.35, .76), '--speed:' + speed + 's', '--start:-' + between(0, speed) + 's'
      ].join(';');
      layer.append(mote);
    }
    target.prepend(layer);
  }

  function apply() {
    outfit(root.dataset.season === 'winter');
    const ink = getComputedStyle(root).getPropertyValue('--ink').trim();
    if (ink) document.querySelector('meta[name="theme-color"]').content = ink;
    weather();
  }
  function visibility() { layer.hidden = document.hidden; }
  document.addEventListener('visibilitychange', visibility);
  document.addEventListener('yoyoo:theme', apply);
  reduced.addEventListener('change', weather);
  apply();
})();
