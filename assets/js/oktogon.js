/* Lichttunnel im Achteck der Club-Decke. Reines WebGL, keine Bibliothek.
   Läuft nur mit WebGL und ohne „Bewegung reduzieren“; sonst bleibt das Foto stehen. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var canvas = document.querySelector('.hero-oktogon');
  var hero = document.getElementById('start');
  var gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return;

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;',
    'float okt(vec2 p){p=abs(p);return max(max(p.x,p.y),(p.x+p.y)*.70710678);}',
    'float h(float n){return fract(sin(n*127.1)*43758.5453);}',
    'mat2 dreh(float a){float c=cos(a),d=sin(a);return mat2(c,-d,d,c);}',
    'void main(){',
    '  vec2 uv=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);',
    '  uv-=m*.07;',
    '  float z0=.42/max(length(uv),.02);',
    '  uv=dreh(.3927+z0*.045+t*.02)*uv;',
    '  float d=max(okt(uv),.004);',
    '  float z=.42/d;',
    '  float lauf=t*.22+s*5.5;',
    '  float zz=z+lauf;',
    '  float id=floor(zz);',
    '  float f=abs(fract(zz)-.5);',
    '  float sd=f*d*d/.42;',
    '  float dicke=.0016+.0035*d;',
    '  float ring=dicke/(sd+dicke*.35);',
    '  float k=h(id);',
    '  vec3 viol=vec3(.43,.20,1.);',
    '  vec3 blau=vec3(.10,.28,1.);',
    '  vec3 mag=vec3(1.,.16,.72);',
    '  vec3 gold=vec3(1.,.66,.28);',
    '  vec3 farbe=mix(viol,blau,smoothstep(.2,.8,k));',
    '  farbe=mix(farbe,mag,step(.82,k));',
    '  farbe=mix(farbe,gold,step(.5,fract(id*.25))*step(fract(id*.25),.75)*.9);',
    '  float puls=.75+.25*sin(t*1.7+id*1.3);',
    '  float w=atan(uv.y,uv.x)/.78539816;',
    '  float ecke=abs(fract(w+.5)-.5);',
    '  float strahl=.0022/(ecke*d*.785+.0022)*.22;',
    '  float lampe=smoothstep(.028,.0,ecke*d)*smoothstep(.028,.0,sd)*1.3;',
    '  float tiefe=smoothstep(.015,.26,d);',
    '  float rand=1.-smoothstep(.75,1.5,d)*.55;',
    '  vec3 c=farbe*ring*puls*tiefe*rand;',
    '  c+=viol*strahl*tiefe*.9;',
    '  c+=gold*lampe*tiefe;',
    '  c+=vec3(.05,.015,.12)*(1.-smoothstep(0.,.9,d))*.6;',
    '  c*=1.+s*1.4;',
    '  c=c/(1.+c*.55);',
    '  c+=(h(dot(gl_FragCoord.xy,vec2(.37,.93))+t)-.5)*.018;',
    '  gl_FragColor=vec4(c,1.);',
    '}'
  ].join('\n');

  function shader(typ, quelle) {
    var o = gl.createShader(typ);
    gl.shaderSource(o, quelle);
    gl.compileShader(o);
    return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null;
  }
  var vs = shader(gl.VERTEX_SHADER, VS), fs = shader(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var a = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(prog, 'r'), uT = gl.getUniformLocation(prog, 't'),
      uM = gl.getUniformLocation(prog, 'm'), uS = gl.getUniformLocation(prog, 's');

  document.documentElement.classList.add('oktogon-an');
  window.dispatchEvent(new Event('resize'));

  var skala = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.25 : 1.5);
  function groesse() {
    var w = Math.round(canvas.clientWidth * skala), h = Math.round(canvas.clientHeight * skala);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  }
  window.addEventListener('resize', groesse);
  groesse();

  var mx = 0, my = 0, zx = 0, zy = 0;
  window.addEventListener('pointermove', function (e) {
    zx = e.clientX / window.innerWidth * 2 - 1;
    zy = 1 - e.clientY / window.innerHeight * 2;
  }, { passive: true });

  var sichtbar = true, rahmen = 0, langsam = 0, letzte = 0, t0 = performance.now();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      sichtbar = e[0].isIntersecting;
      if (sichtbar && !rahmen) rahmen = requestAnimationFrame(zeichne);
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && sichtbar && !rahmen) rahmen = requestAnimationFrame(zeichne);
  });

  function zeichne(jetzt) {
    rahmen = 0;
    if (!sichtbar || document.hidden) return;
    var p = parseFloat(hero.style.getPropertyValue('--p')) || 0;
    if (p < 0.9) {
      /* hält das Gerät die Bildrate nicht, sinkt die Auflösung */
      if (letzte && jetzt - letzte > 40) { if (++langsam > 25 && skala > 0.6) { skala *= 0.8; langsam = 0; groesse(); } }
      else if (langsam > 0) langsam--;
      mx += (zx - mx) * 0.05; my += (zy - my) * 0.05;
      gl.uniform2f(uR, canvas.width, canvas.height);
      gl.uniform1f(uT, (jetzt - t0) / 1000);
      gl.uniform2f(uM, mx, my);
      gl.uniform1f(uS, p);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    letzte = jetzt;
    rahmen = requestAnimationFrame(zeichne);
  }
  rahmen = requestAnimationFrame(zeichne);
})();
