// Der Hintergrund bleibt ohne WebGL, bei Datensparmodus und bei reduzierter
// Bewegung als lokales Standbild sichtbar. Keine Verbindung zu Drittanbietern.
(() => {
  const box = document.querySelector('.flow');
  if (!box) return;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = true, frame, next = 0, last = 0, seconds = 0;
  const canvas = box.querySelector('canvas');
  const root = document.documentElement;
  const hero = box.closest('.hero, .feature-head');

  // Alles bleibt auch ohne JavaScript sichtbar. Nur beim ersten Eintritt bewegen.
  function watchSections() {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      let step = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (media.matches || document.hidden || target.matches(':focus-within, :target')) continue;
        // Gleichzeitig sichtbare Einträge staffeln, die Texte bleiben sofort nutzbar.
        if (!target.matches('.stage, .headline, h1')) {
          target.style.setProperty('--delay', Math.min(3, step++) * 65 + 'ms');
        }
        target.classList.add('arrive');
        const finish = event => {
          if (event.target !== target || event.animationName !== 'arrive') return;
          target.classList.remove('arrive');
          target.style.removeProperty('--delay');
          target.removeEventListener('animationend', finish);
          target.removeEventListener('animationcancel', finish);
        };
        target.addEventListener('animationend', finish);
        target.addEventListener('animationcancel', finish);
      }
    });
    document.querySelectorAll([
      '.headline', '.stage', 'main h1:not(.headline h1)', '.spot', '.feature-text > div',
      '.how-cta', '.community-copy', '.atlas a',
      '.penalties', '.credits', '.uid-paused section > p', '.uid-paused .btn',
      '.intro', '.how-intro', '.formats li', 'footer'
    ].join(',')).forEach(element => observer.observe(element));
  }

  // Auf dem Handy liegt die Landschaft unter dem Text. Erst die sichtbare Karte startet die Route.
  function watchMap() {
    const map = document.querySelector('.atlas .alpine');
    if (!map || media.matches || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < .15) return;
      observer.disconnect();
      map.classList.add('connected');
    }, { threshold: .15 });
    map.classList.add('route-ready');
    observer.observe(map);
  }

  // Ein eigener Takt für den Zeitstrahl. Er bleibt unabhängig vom oberen Hintergrund sichtbar.
  const steps = document.querySelector('#steps.partner-steps');
  function watchTimeline() {
    if (!steps) return;
    function show(visible) {
      steps.classList.toggle('in-view', visible);
      if (visible) steps.classList.add('tracing');
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => show(entry.isIntersecting), {
        rootMargin: '0px 0px -8% 0px'
      }).observe(steps);
    } else show(true);
  }

  // Nur die Hintergrundebenen folgen der Maus. Links und Text bleiben an ihrem Platz.
  let driftFrame = 0;
  function centerScene() {
    cancelAnimationFrame(driftFrame);
    driftFrame = 0;
    hero?.style.removeProperty('--orbit-x');
    hero?.style.removeProperty('--orbit-y');
  }
  if (hero) {
    hero.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || driftFrame || media.matches || !inView) return;
      driftFrame = requestAnimationFrame(() => {
        driftFrame = 0;
        const bounds = hero.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        hero.style.setProperty('--orbit-x', (x * 28).toFixed(1) + 'px');
        hero.style.setProperty('--orbit-y', (y * 19).toFixed(1) + 'px');
      });
    }, { passive: true });
    hero.addEventListener('pointerleave', centerScene);
  }

  // Kurze Funken am Berührungspunkt, ohne Klicks oder Scrollgesten abzufangen.
  let sparks;
  document.addEventListener('click', event => {
    if (media.matches || !event.detail || navigator.connection?.saveData) return;
    if (!event.target.closest('.hero, .feature-head, .btn, .routes a, .header-invite, .text-links a') ||
        !Element.prototype.animate) return;
    sparks?.remove();
    const burst = sparks = document.createElement('span');
    burst.className = 'tap-sparks';
    burst.setAttribute('aria-hidden', 'true');
    burst.style.left = event.clientX + 'px';
    burst.style.top = event.clientY + 'px';
    document.body.append(burst);
    for (let n = 0; n < 9; n++) {
      const spark = document.createElement('i');
      burst.append(spark);
      const angle = n * 40 + Math.random() * 12;
      const distance = 28 + Math.random() * 31;
      const turn = 'rotate(' + angle + 'deg) ';
      spark.animate([
        { transform: turn + 'translateY(-8px) scale(.5)', opacity: .8 },
        { transform: turn + 'translateY(-21px)', opacity: 1, offset: .24 },
        { transform: turn + 'translateY(-' + distance + 'px) scale(.25)', opacity: 0 }
      ], { duration: 480, easing: 'cubic-bezier(.15,.55,.3,1)' });
    }
    setTimeout(() => burst.remove(), 510);
  });
  let gl, program, time, unavailable = navigator.connection?.saveData;
  function compile(kind, code) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  function setup() {
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return false;
    program = gl.createProgram();
    compile(gl.VERTEX_SHADER, `
      attribute vec2 pos;
      varying vec2 uv;
      void main() {
        gl_Position = vec4(pos, 0., 1.);
        uv = pos * .5 + .5;
      }`);
    compile(gl.FRAGMENT_SHADER, `
      precision highp float;
      varying vec2 uv;
      uniform float time;
      float hash(vec2 p) {
        vec3 p3 = fract(p.xyx * vec3(.1031, .1030, .0973));
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 s = f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),s.x),
                   mix(hash(i+vec2(0.,1.)),hash(i+1.),s.x),s.y);
      }
      float cloud(vec2 p) {
        float v = 0., a = .5;
        for(int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = mat2(1.63,1.21,-1.21,1.63)*p + 13.1;
          a *= .49;
        }
        return v;
      }
      void main() {
        float t = time * .145;
        vec2 p = (uv - vec2(.55,.45)) * vec2(3.2,1.7);
        vec2 drift = vec2(.68*t,.22*t);
        vec2 wind = vec2(cloud(p+drift),cloud(p+vec2(3.1,-.28*t)));
        vec2 fold = p + 1.6*wind;
        float mist = cloud(fold - drift + 4.);
        float v = cloud(fold * 1.4 + mist*2.9 + vec2(2.,t*.38));
        float ridges = smoothstep(.33,.86,v) * (1.-.7*smoothstep(.71,.89,v));
        float light = smoothstep(.04,.44,uv.x) * (.41 + .92*mist);
        float edge = smoothstep(.0,.32,uv.y) * (1.-.62*smoothstep(.7,1.,uv.y));
        float a = (ridges + .12*mist) * light * edge;
        vec3 base = vec3(.016,.03,.021);
        vec3 color = base + vec3(.01,.70,.31)*a + vec3(.27,.53,.27)*a*a;
        gl_FragColor = vec4(color,1.);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    const attr = gl.getAttribLocation(program, 'pos');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    time = gl.getUniformLocation(program, 'time');
    return true;
  }
  function draw(now) {
    if (!last || now >= next) {
      next = (last ? Math.max(next, now - 20) : now) + 1000 / 24;
      if (last) seconds += Math.min(.09, (now - last) / 1000);
      last = now;
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.hidden = false;
    }
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = next = 0;
    root.classList.toggle('scene-rest', !inView || document.hidden);
    root.classList.add('motion-ready');
    if (media.matches || !inView || document.hidden) {
      centerScene();
      sparks?.remove();
    }
    if (media.matches) canvas.hidden = true;
    if (media.matches || unavailable || !inView || document.hidden) return;
    if (!gl && !setup()) {
      unavailable = true;
      sync();
      return;
    }
    frame = requestAnimationFrame(draw);
  }
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('yoyoo:theme', sync);
  media.addEventListener('change', sync);
  canvas.addEventListener('webglcontextlost', () => {
    canvas.hidden = true;
    unavailable = true;
    sync();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }).observe(box);
  }
  sync();
  watchSections();
  watchMap();
  watchTimeline();
})();
