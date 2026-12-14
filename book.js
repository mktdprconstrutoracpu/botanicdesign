/* Botanic Design Collection: marca nos lugares marcados, topo que aparece ao rolar, barra de progresso,
   textos que sobem como a mare, numeros que contam, galeria que anda de lado e abas das plantas. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // a marca (mesmo desenho na capa, no topo e no cartao final)
  var modelo = $('#marca');
  $$('[data-marca], .topo-marca').forEach(function (el) {
    var alvo = el.classList.contains('topo-marca') ? (function () { var d = document.createElement('span'); d.className = 'marca'; el.appendChild(d); return d; })() : el;
    alvo.appendChild(modelo.content.cloneNode(true));
  });
  var capaMarca = $('#titulo-capa'); if (capaMarca) capaMarca.setAttribute('aria-label', 'Botanic Design Collection');

  // capa em video: 1920 no computador, 960 no celular; com movimento reduzido fica so a imagem parada (poster)
  // (09/12) a espuma da passagem tambem e video: mesma regra
  $$('.capa-video').forEach(function (video) {
    if (calmo) return;
    video.src = window.innerWidth < 900 ? video.getAttribute('data-cel') : video.getAttribute('data-pc');
    var toca = function () { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); };
    toca(); document.addEventListener('visibilitychange', function () { if (!document.hidden) toca(); });
  });

  // mare: cada bloco sobe ao entrar na tela, os irmaos em sequencia
  $$('[data-mare]').forEach(function (el) {
    var irmaos = $$('[data-mare]', el.parentNode).filter(function (x) { return x.parentNode === el.parentNode; });
    el.style.setProperty('--d', (irmaos.indexOf(el) * 0.08).toFixed(2) + 's');
  });
  if ('IntersectionObserver' in window && !calmo) {
    var vis = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); vis.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('[data-mare]').forEach(function (el) { vis.observe(el); });
  } else $$('[data-mare]').forEach(function (el) { el.classList.add('visto'); });

  // pagina 2 (voo de drone): palavras da frase, pontos e marcadores, acionados pelo progresso da pagina em quadro()
  var exclu = $('.exclu'), exPal = $$('.exclu-frase span'), exPontos = $$('.exclu-pontos li'), exPassos = $$('.exclu-passos i');
  if (calmo) { exPal.forEach(function (s) { s.classList.add('acesa'); }); exPontos.forEach(function (li) { li.classList.add('agora'); }); exclu = null; }
  // pagina 3: a linha da costa e as faixas de foto entram ao aparecer
  // as praias ficam em cima da linha da costa: o ponto de cada uma vem do proprio desenho (data-f = fracao do comprimento)
  var linha = $('.costa-linha'), svgCosta = linha && linha.ownerSVGElement;
  function posicionaPraias() {
    if (!linha) return;
    var total = linha.getTotalLength(), vb = svgCosta.viewBox.baseVal;
    $$('.costa-praias li').forEach(function (li) {
      var pt = linha.getPointAtLength(total * Number(li.getAttribute('data-f')));
      li.style.setProperty('--x', (pt.x / vb.width).toFixed(4));
      li.style.setProperty('--y', (pt.y / vb.height).toFixed(4));
    });
  }
  posicionaPraias();
  var entram = $$('.costa-mapa, .costa-fotos');
  if ('IntersectionObserver' in window && !calmo) {
    var ve = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add(e.target.classList.contains('exclu-frase') ? 'acesa' : 'visto'); ve.unobserve(e.target); } });
    }, { threshold: 0.25 });
    entram.forEach(function (el) { ve.observe(el); });
  } else entram.forEach(function (el) { el.classList.add('visto', 'acesa'); });

  // numeros que contam ao aparecer
  var contados = new WeakSet();
  function conta(b) {
    if (contados.has(b)) return; contados.add(b);
    var alvo = Number(b.getAttribute('data-conta')), suf = b.getAttribute('data-suf') || '', t0 = null;
    if (calmo) return;
    function passo(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3); b.textContent = Math.round(alvo * e) + suf; if (k < 1) requestAnimationFrame(passo); }
    requestAnimationFrame(passo);
  }
  if ('IntersectionObserver' in window) {
    var vn = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) conta(e.target); }); }, { threshold: 0.6 });
    $$('[data-conta]').forEach(function (b) { vn.observe(b); });
  }

  // (09/12) implantacao: paradas da camera no masterplan (x, y = fracao da imagem 1719x915; z = zoom sobre "cobrir a tela");
  // a primeira e a ultima sao a vista inteira (z = 0)
  var impl = calmo ? null : $('.implanta'), iCam = impl && $('.implanta-camera', impl), iCartao = impl && $('.implanta-cartao', impl), iPassos = impl ? $$('.implanta-passos i', impl) : [], iAtual = -1;
  var PARADAS = [
    { x: .50, y: .50, z: 0 },
    { x: .20, y: .38, z: 1.7, n: '01', t: 'Casa Manacá I', m: '346,48 m²', d: 'A primeira casa da rua, com piscina e jardim em volta.' },
    { x: .20, y: .62, z: 1.7, n: '02', t: 'Casa Manacá II', m: '346,48 m²', d: 'Espelha a Manacá I, do outro lado da rua.' },
    { x: .42, y: .50, z: 1.35, t: 'Parque Botânico', d: 'Áreas de lazer e convivência, academia ao ar livre, espaços de contemplação, paisagismo nativo, trilhas e percursos integrados à natureza.' },
    { x: .65, y: .63, z: 1.7, n: '03', t: 'Casa Cambucí I', m: '284,36 m²', d: 'Voltada para o jardim, junto ao retorno da rua.' },
    { x: .68, y: .38, z: 1.55, n: '04 · 05', t: 'Casas Cambucí II e III', m: '284,36 m²', d: 'Duas casas lado a lado, cada uma com sua piscina.' },
    { x: .77, y: .62, z: 1.7, t: 'Sede Social', d: 'Academia, marketplace de conveniência e lounge social.' },
    { x: .85, y: .52, z: 1.5, n: '06 · 07', t: 'Casas Araçá I e II', m: '293,50 m² e 320,00 m²', d: 'As últimas da rua, as mais perto do caminho para o mar.' },
    { x: .92, y: .70, z: 1.6, t: 'Acesso à Praia de Santiago', d: 'Do fim da rua, o caminho segue direto para a areia.' },
    { x: .50, y: .50, z: 0 }
  ];
  function camera(q) {
    var W = window.innerWidth, H = window.innerHeight, IW = 1719, IH = 915, cel = W < 900;
    var cobre = Math.max(W / IW, H / IH), cabe = Math.min(W / IW, H / IH) * (cel ? 1 : 0.94);
    // (09/12) sem zoom, a pedido dela: a escala nao muda; no celular a imagem fica com metade da tela de altura e so desliza
    var fixa = cel ? H * 0.5 / IH : cabe, esc = function () { return fixa; };
    // trajeto de .2 a .94; em cada trecho a camera fica parada 40% do tempo
    var k = Math.max(0, Math.min(1, (q - 0.2) / 0.74)) * (PARADAS.length - 1), i = Math.min(PARADAS.length - 2, Math.floor(k)), t = k - i;
    t = Math.max(0, Math.min(1, (t - 0.4) / 0.6)); t = t * t * (3 - 2 * t);
    var A = PARADAS[i], B = PARADAS[i + 1], sA = esc(A), sB = esc(B), s = Math.exp(Math.log(sA) + (Math.log(sB) - Math.log(sA)) * t);
    var x = A.x + (B.x - A.x) * t, y = A.y + (B.y - A.y) * t;
    var tx = W / 2 - x * IW * s, ty = H / 2 - y * IH * s;
    // sem sobrar borda: se a imagem cobre a tela, prende nas bordas; se nao cobre, centra
    tx = IW * s >= W ? Math.min(0, Math.max(W - IW * s, tx)) : (W - IW * s) / 2;
    ty = IH * s >= H ? Math.min(0, Math.max(H - IH * s, ty)) : (H - IH * s) / 2 - (cel ? H * 0.08 : 0);
    impl.style.setProperty('--cx', tx.toFixed(1) + 'px'); impl.style.setProperty('--cy', ty.toFixed(1) + 'px'); impl.style.setProperty('--cs', s.toFixed(4));
    var j = t < 0.5 ? i : i + 1; if (!PARADAS[j] || !PARADAS[j].t) j = -1;
    impl.style.setProperty('--co', j >= 0 ? 1 : 0); impl.style.setProperty('--ao', j >= 0 && t < 0.05 || j >= 0 && t > 0.95 ? 1 : 0);
    if (j !== iAtual) {
      iAtual = j;
      if (j >= 0) {
        var P = PARADAS[j]; impl.style.setProperty('--ax', (P.x * 100) + '%'); impl.style.setProperty('--ay', (P.y * 100) + '%');
        iCartao.classList.add('troca');
        setTimeout(function () {
          if (iAtual !== j) return;
          $('.ic-num', iCartao).textContent = P.n || ''; $('.ic-nome', iCartao).textContent = P.t; $('.ic-area', iCartao).textContent = P.m || ''; $('.ic-txt', iCartao).textContent = P.d;
          iCartao.classList.remove('troca');
        }, 260);
      }
      iPassos.forEach(function (el, n) { el.classList.toggle('agora', n === j - 1); el.classList.toggle('feito', n < j - 1); });
    }
  }

  // (09/12) viagem pela costa: cada cena (da 2a em diante) entra em ripas verticais; o recorte e um poligono em pente,
  // cada ripa descendo do topo com um pequeno atraso da esquerda para a direita
  var viagem = calmo ? null : $('.viagem'), vCenas = viagem ? $$('.cena', viagem) : [], vTrilha = viagem ? $$('.viagem-trilha li', viagem) : [], vAtual = 0;
  function ripas(t, n) {
    if (t <= 0) return 'polygon(0 0, 0 0, 0 0)'; if (t >= 1) return 'none';
    var atraso = 0.55, pts = ['0% 0%', '100% 0%'];
    for (var r = n - 1; r >= 0; r--) {
      var hr = Math.max(0, Math.min(1, t * (1 + atraso) - atraso * r / (n - 1)));
      hr = hr * hr * (3 - 2 * hr);
      pts.push(((r + 1) / n * 100).toFixed(3) + '% ' + (hr * 100).toFixed(2) + '%', (r / n * 100).toFixed(3) + '% ' + (hr * 100).toFixed(2) + '%');
    }
    return 'polygon(' + pts.join(', ') + ')';
  }
  function cenasViagem(H) {
    var rv = viagem.getBoundingClientRect(); if (rv.bottom < 0 || rv.top > H) return;
    var qv = Math.max(0, Math.min(1, -rv.top / Math.max(1, viagem.offsetHeight - H))), n = vCenas.length, pos = qv * (n - 1), nr = window.innerWidth < 900 ? 5 : 7, atual = 0;
    vCenas.forEach(function (c, i) {
      c.style.setProperty('--k', Math.max(0, Math.min(1, (pos - i + 1) / 2)).toFixed(4));
      if (!i) return;
      var t = Math.max(0, Math.min(1, (pos - (i - 1) - 0.3) / 0.62));
      c.style.clipPath = ripas(t, nr); c.style.webkitClipPath = c.style.clipPath;
      if (t > 0.55) atual = i;
    });
    if (atual !== vAtual) {
      vAtual = atual;
      vCenas.forEach(function (c, i) { c.classList.toggle('agora', i === atual); });
      vTrilha.forEach(function (li, i) { li.classList.toggle('agora', i === atual); li.classList.toggle('passou', i < atual); });
    }
  }

  // (09/12) voo pela costa: a rolagem pilota um video recodificado com quadro-chave a cada 4 quadros; o tempo do video
  // persegue o alvo aos poucos e so pede um novo salto quando o anterior terminou (sem tranco)
  var voo = calmo ? null : $('.voo'), vooVid = voo && $('.voo-tela', voo), vooPlacas = voo ? $$('.placa', voo) : [], vooAlvo = 0, vooPedido = false, vooCarregou = false;
  function vooCarrega() {
    if (vooCarregou) return; vooCarregou = true;
    vooVid.src = window.innerWidth < 900 ? vooVid.getAttribute('data-cel') : vooVid.getAttribute('data-pc');
    vooVid.addEventListener('loadeddata', function () {
      var pr = vooVid.play(); if (pr && pr.then) pr.then(function () { vooVid.pause(); vooLaco(); }).catch(function () {});
      voo.classList.add('pronto'); vooLaco();
    });
    vooVid.load();
  }
  function vooLaco() {
    vooPedido = false; if (!vooVid.duration || vooVid.readyState < 1) return;
    var alvo = vooAlvo * vooVid.duration * 0.92, dif = alvo - vooVid.currentTime;
    if (Math.abs(dif) > 0.02) { if (!vooVid.seeking) vooVid.currentTime = vooVid.currentTime + dif * 0.35; vooPedido = true; requestAnimationFrame(vooLaco); }
  }
  function vooQuadro(H) {
    var rv = voo.getBoundingClientRect(); if (rv.top < H * 2.5 && rv.bottom > -H) vooCarrega(); if (rv.bottom < 0 || rv.top > H) return;
    var q = Math.max(0, Math.min(1, -rv.top / Math.max(1, voo.offsetHeight - H))), lim = function (v) { return Math.max(0, Math.min(1, v)); };
    voo.style.setProperty('--q', q.toFixed(4)); voo.style.setProperty('--va', lim(q / 0.12).toFixed(4));
    // cada placa: entra, fica e sai; de .9 em diante as quatro se juntam numa faixa
    var janelas = [[0.14, 0.34], [0.33, 0.53], [0.52, 0.72], [0.71, 0.88]];
    vooPlacas.forEach(function (pl, i) { var a = janelas[i][0], b = janelas[i][1]; pl.style.setProperty('--o', Math.min(lim((q - a) / 0.05), lim((b - q) / 0.05)).toFixed(3)); });
    voo.classList.toggle('junta', q > 0.9);
    vooAlvo = q; if (!vooPedido) { vooPedido = true; requestAnimationFrame(vooLaco); }
  }

  // (09/12) galeria em 3D: a camera anda em z conforme a rolagem; cada foto e posicionada em px (fracao da tela), some
  // de leve ao longe e ao passar rente a camera; a legenda acende quando a foto esta perto; o mouse inclina o espaco
  var g3d = calmo ? null : $('.g3d'), g3dItens = g3d ? $$('.g3d-item', g3d).map(function (el) {
    return { el: el, x: +el.getAttribute('data-x'), y: +el.getAttribute('data-y'), z: +el.getAttribute('data-z'), w: +el.getAttribute('data-w'), fim: el.classList.contains('g3d-fim') };
  }) : [];
  function g3dQuadro(H) {
    var r = g3d.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
    var q = Math.max(0, Math.min(1, -r.top / Math.max(1, g3d.offsetHeight - H))), W = window.innerWidth, cel = W < 900;
    var ultimo = g3dItens[g3dItens.length - 1], cam = q * (ultimo.z - (cel ? 380 : 320));
    g3d.style.setProperty('--q', q.toFixed(4));
    g3dItens.forEach(function (it) {
      var d = it.z - cam, larg = (it.fim ? (cel ? 0.95 : 0.92) : cel ? it.w * 3 : it.w * 1.25) * W, x = (it.fim ? 0 : cel ? it.x * 0.55 : it.x * 1.3) * W, y = it.y * H * (cel ? 0.8 : 1.15);
      var op = d < 40 ? 0 : d < 240 ? (d - 40) / 200 : d > 2500 ? 0 : d > 1700 ? (2500 - d) / 800 : 1;
      it.el.style.width = larg.toFixed(0) + 'px';
      var alt = it.el.offsetHeight || larg * 1.25; it.el.style.transform = 'translate3d(' + (x - larg / 2).toFixed(1) + 'px,' + (y - alt / 2).toFixed(1) + 'px,' + (-d).toFixed(1) + 'px)';
      it.el.style.opacity = op.toFixed(3);
      it.el.style.setProperty('--c', Math.max(0, Math.min(1, it.fim ? (900 - d) / 350 : (1150 - d) / 350)).toFixed(3));
    });
  }
  if (g3d && window.matchMedia('(pointer: fine)').matches) {
    var g3dMundo = $('.g3d-mundo', g3d);
    g3d.addEventListener('pointermove', function (e) { g3dMundo.style.setProperty('--ry', ((e.clientX / window.innerWidth - 0.5) * 5).toFixed(2) + 'deg'); g3dMundo.style.setProperty('--rx', ((0.5 - e.clientY / window.innerHeight) * 3).toFixed(2) + 'deg'); });
  }

  // (09/12) linha d'agua: WebGL desenha a foto em cima e o reflexo embaixo; ondas suaves o tempo todo + ondas circulares onde o
  // mouse ou o dedo passa (e de vez em quando sozinhas); a rolagem troca a distancia que boia e aproxima a paisagem
  var agua = calmo ? null : $('.agua'), aguaGl = null, aguaVis = false, aguaQ = 0;
  var aguaOndas = [], aguaT0 = performance.now(), aguaUltOnda = 0, aguaDist = agua ? $$('.agua-dist li', agua) : [], aguaPassos = agua ? $$('.agua-passos i', agua) : [], aguaIdx = 0;
  var AGUA_FS = [
    'precision highp float;',
    'uniform sampler2D uTex; uniform vec2 uRes; uniform float uT, uH, uS, uV1, uIw, uIh; uniform vec3 uR[10];',
    'varying vec2 vUv;',
    'vec3 foto(vec2 p) { float x = (p.x - uRes.x * 0.5) / (uIw * uS) + 0.5; float v = uV1 - (uH * uRes.y - p.y) / (uIh * uS); return texture2D(uTex, vec2(clamp(x, 0.001, 0.999), clamp(v, 0.001, 0.999))).rgb; }',
    'void main() {',
    '  vec2 p = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y); float hy = uH * uRes.y;',
    '  if (p.y < hy) { gl_FragColor = vec4(foto(p), 1.0); return; }',
    '  float dy = p.y - hy, prof = dy / max(1.0, uRes.y - hy); vec2 off = vec2(0.0);',
    '  off.x += sin(p.y * 0.09 + uT * 1.6) * 1.6 * (0.3 + prof) + sin(p.y * 0.031 - uT * 0.9 + p.x * 0.004) * 3.0 * prof;',
    '  off.y += sin(p.x * 0.02 + uT * 1.1) * 1.4 * prof;',
    '  for (int i = 0; i < 10; i++) { vec3 r = uR[i]; float age = uT - r.z; if (age < 0.0 || age > 4.5) continue;',
    '    vec2 d = p - r.xy; float dist = length(d) + 0.001; float o = sin(dist * 0.085 - age * 6.5) * exp(-age * 0.85) * exp(-dist * 0.0055) * 16.0; off += (d / dist) * o; }',
    '  vec2 q = vec2(p.x + off.x, hy - dy + off.y); q.y = min(q.y, hy - 1.0);',
    '  vec3 c = foto(q); c = mix(c, vec3(0.17, 0.66, 0.64), 0.16 + prof * 0.24) * 0.97;',
    '  float brilho = pow(max(0.0, sin(p.y * 0.16 + sin(p.x * 0.006 + uT * 0.6) * 3.0 + off.x * 0.3 - uT * 1.1)), 60.0) * 0.07 * (1.0 - prof);',
    '  c += brilho; c = mix(c, vec3(0.98, 0.96, 0.92), smoothstep(7.0, 0.0, dy) * 0.45);',
    '  gl_FragColor = vec4(c, 1.0);',
    '}'].join('\n');
  function aguaIniciar() {
    var tela = $('.agua-tela', agua), foto = $('.agua-foto', agua), gl = tela.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;
    function sombr(tipo, src) { var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var vs = sombr(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 vUv; void main(){ vUv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }'), fsh = sombr(gl.FRAGMENT_SHADER, AGUA_FS);
    if (!vs || !fsh) return;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fsh); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    var u = {}; ['uTex', 'uRes', 'uT', 'uH', 'uS', 'uV1', 'uIw', 'uIh', 'uR'].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
    function carregou() { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, foto); aguaGl.pronta = true; agua.classList.add('gl'); }
    aguaGl = { gl: gl, u: u, tela: tela, foto: foto, pronta: false };
    if (foto.complete && foto.naturalWidth) carregou(); else foto.addEventListener('load', carregou);
    function onda(e) { var r = tela.getBoundingClientRect(), y = e.clientY - r.top; if (y < r.height * aguaH()) return; var t = (performance.now() - aguaT0) / 1000;
      if (t - aguaUltOnda < 0.07) return; aguaUltOnda = t; aguaOndas.push([e.clientX - r.left, y, t]); if (aguaOndas.length > 10) aguaOndas.shift(); }
    tela.addEventListener('pointermove', onda); tela.addEventListener('pointerdown', onda);
    requestAnimationFrame(aguaDesenha);
  }
  function aguaH() { return (window.innerWidth < 900 ? 0.5 : 0.56) - aguaQ * 0.05; }
  function aguaDesenha() {
    requestAnimationFrame(aguaDesenha);
    if (!aguaVis || !aguaGl || !aguaGl.pronta) return;
    var g = aguaGl.gl, u = aguaGl.u, W = aguaGl.tela.clientWidth, H = aguaGl.tela.clientHeight, dpr = Math.min(1.5, window.devicePixelRatio || 1), t = (performance.now() - aguaT0) / 1000;
    if (aguaGl.tela.width !== Math.round(W * dpr)) { aguaGl.tela.width = Math.round(W * dpr); aguaGl.tela.height = Math.round(H * dpr); }
    g.viewport(0, 0, aguaGl.tela.width, aguaGl.tela.height);
    if (t - aguaUltOnda > 2.2) { aguaUltOnda = t; aguaOndas.push([W * (0.2 + Math.random() * 0.6), H * (aguaH() + 0.12 + Math.random() * 0.3), t]); if (aguaOndas.length > 10) aguaOndas.shift(); }
    var iw = aguaGl.foto.naturalWidth, ih = aguaGl.foto.naturalHeight, hz = aguaH(), v1 = 0.5, s = Math.max(W / iw, hz * H / (v1 * ih)) * (1 + aguaQ * 0.08);
    g.uniform2f(u.uRes, W, H); g.uniform1f(u.uT, t); g.uniform1f(u.uH, hz); g.uniform1f(u.uS, s); g.uniform1f(u.uV1, v1); g.uniform1f(u.uIw, iw); g.uniform1f(u.uIh, ih);
    var arr = new Float32Array(30); for (var i = 0; i < 10; i++) { var o = aguaOndas[i] || [0, 0, -99]; arr[i * 3] = o[0]; arr[i * 3 + 1] = o[1]; arr[i * 3 + 2] = o[2]; }
    g.uniform3fv(u.uR, arr); g.uniform1i(u.uTex, 0);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }
  function aguaQuadro(H) {
    var r = agua.getBoundingClientRect(); aguaVis = r.top < H && r.bottom > 0; if (r.top < H * 2 && !aguaGl) aguaIniciar(); if (!aguaVis) return;
    // (14/12) a secao nao prende mais a rolagem: aguaQ so acompanha a passagem pela tela (paisagem aproxima de leve);
    // a distancia troca pelo dedo de lado ou pelas setas (aguaMostra)
    aguaQ = Math.max(0, Math.min(1, (H - r.top) / Math.max(1, H + agua.offsetHeight)));
    agua.style.setProperty('--hz', (aguaH() * 100).toFixed(2) + '%');
  }
  function aguaMostra(idx) {
    idx = Math.max(0, Math.min(aguaDist.length - 1, idx)); aguaIdx = idx;
    aguaDist.forEach(function (li, i) { li.classList.toggle('agora', i === idx); });
    aguaPassos.forEach(function (p, i) { p.classList.toggle('agora', i === idx); });
    if (aguaAnt) { aguaAnt.disabled = idx === 0; aguaProx.disabled = idx === aguaDist.length - 1; }
  }
  var aguaAnt = agua && $('.agua-ant', agua), aguaProx = agua && $('.agua-prox', agua);
  if (agua) {
    aguaAnt.addEventListener('click', function () { aguaMostra(aguaIdx - 1); });
    aguaProx.addEventListener('click', function () { aguaMostra(aguaIdx + 1); });
    var aguaFixo = $('.agua-fixo', agua), ax0 = null, ay0 = null;
    aguaFixo.addEventListener('touchstart', function (e) { ax0 = e.touches[0].clientX; ay0 = e.touches[0].clientY; }, { passive: true });
    aguaFixo.addEventListener('touchend', function (e) {
      if (ax0 === null) return; var dx = e.changedTouches[0].clientX - ax0, dy = e.changedTouches[0].clientY - ay0; ax0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) aguaMostra(aguaIdx + (dx < 0 ? 1 : -1));
    }, { passive: true });
    // arrastar com o mouse tambem passa
    var mx0 = null;
    aguaFixo.addEventListener('mousedown', function (e) { mx0 = e.clientX; });
    window.addEventListener('mouseup', function (e) { if (mx0 === null) return; var dx = e.clientX - mx0; mx0 = null; if (Math.abs(dx) > 60) aguaMostra(aguaIdx + (dx < 0 ? 1 : -1)); });
    aguaMostra(0);
  }

  // (09/12) o terreno: 6 passos pela rolagem; cada passo tem a sua faixa de progresso (--t1..--t6) e o texto troca no passo
  var terreno = calmo ? null : $('.terreno'), terPassos = terreno ? $$('.terreno-passos li', terreno) : [], terMarcas = terreno ? $$('.terreno-marcas i', terreno) : [];
  var terMasc = terreno && $('.app-mascara', terreno), terCam = terreno && $('.t-caminho', terreno), terAnd = terreno && $('.t-andante', terreno), terAtual = -1;
  var TER_FAIXAS = [[0.02, 0.15], [0.17, 0.28], [0.32, 0.46], [0.49, 0.6], [0.63, 0.77], [0.8, 0.94]];
  function terNum(v) { return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function terQuadro(H) {
    var r = terreno.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
    var q = Math.max(0, Math.min(1, -r.top / Math.max(1, terreno.offsetHeight - H))), passo = 0;
    TER_FAIXAS.forEach(function (f, i) { var t = Math.max(0, Math.min(1, (q - f[0]) / (f[1] - f[0]))); terreno.style.setProperty('--t' + (i + 1), t.toFixed(4)); if (q >= f[0] - 0.015) passo = i; });
    var t3 = +terreno.style.getPropertyValue('--t3'), t5 = +terreno.style.getPropertyValue('--t5');
    terMasc.setAttribute('x', (300 - t3 * 260).toFixed(1)); terMasc.setAttribute('width', (t3 * 520).toFixed(1));
    if (terCam.getTotalLength) { var L = terCam.getTotalLength(), pt = terCam.getPointAtLength(L * t5); terAnd.setAttribute('cx', pt.x.toFixed(1)); terAnd.setAttribute('cy', pt.y.toFixed(1)); }
    for (var k = 1; k <= 6; k++) terreno.classList.toggle('tp' + k, passo + 1 >= k);
    if (passo !== terAtual) {
      terAtual = passo;
      terPassos.forEach(function (li, i) { li.classList.toggle('agora', i === passo); });
      terMarcas.forEach(function (m, i) { m.classList.toggle('agora', i === passo); m.classList.toggle('feito', i < passo); });
      // no celular a prancha aproxima e desliza ate o assunto de cada passo (x do centro no desenho, zoom)
      var foco = [[420, 1], [306, 1.9], [318, 1.6], [420, 1], [730, 1.9], [318, 1.6]][passo];
      terreno.style.setProperty('--zm', foco[1]); terreno.style.setProperty('--px', ((420 - foco[0]) / 840 * 100).toFixed(2) + '%');
      // numeros contam quando o passo aparece
      $$('[data-conta-t]', terPassos[passo]).forEach(function (b) {
        var alvo = +b.getAttribute('data-conta-t'), t0 = null;
        function anda(ts) { if (!t0) t0 = ts; var k2 = Math.min(1, (ts - t0) / 1100), e = 1 - Math.pow(1 - k2, 3); b.textContent = terNum(alvo * e); if (k2 < 1) requestAnimationFrame(anda); }
        requestAnimationFrame(anda);
      });
    }
  }

  // (10/12) comparador do terreno: o range invisivel move a divisao (so quando a pessoa arrasta; nada anda sozinho)
  $$('.tv-comp').forEach(function (cmp) {
    var r = $('.tv-comp-range', cmp); if (!r) return;
    function aplica() { cmp.style.setProperty('--pos', r.value + '%'); }
    r.addEventListener('input', aplica); aplica();
  });

  // (10/12) valores: so um painel aberto por vez; abre ao passar o mouse (computador), ao focar pelo teclado ou ao tocar
  $$('.valores-paineis').forEach(function (grupo) {
    var pains = $$('.vp', grupo), fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    function abre(alvo) { pains.forEach(function (p) { var sim = p === alvo; p.classList.toggle('aberto', sim); p.setAttribute('aria-expanded', String(sim)); }); }
    pains.forEach(function (p) {
      if (fino) p.addEventListener('mouseenter', function () { abre(p); });
      p.addEventListener('click', function () { abre(p); });
      p.addEventListener('focus', function () { abre(p); });
      p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abre(p); } });
    });
  });

  // (10/12) as casas: carrossel em tela larga; troca so pela pessoa (setas, toque na imagem que espia, teclado, deslize)
  $$('.casas').forEach(function (sec) {
    var ccs = $$('.cc', sec), barras = $$('.cc-barra i', sec), cont = $('.cc-cont b', sec), trilho = $('.cc-trilho', sec), quadro = $('.cc-quadro', sec), atual = 0;
    if (!trilho) return;
    function mostra(n) {
      atual = Math.max(0, Math.min(ccs.length - 1, n));
      trilho.style.setProperty('--tx', (-ccs[atual].offsetLeft) + 'px');
      ccs.forEach(function (c, i) { c.classList.toggle('ativo', i === atual); c.setAttribute('aria-hidden', String(i !== atual)); });
      barras.forEach(function (x, i) { x.classList.toggle('ativo', i <= atual); });
      cont.textContent = String(atual + 1).padStart(2, '0');
      $('.cc-ant', sec).disabled = atual === 0; $('.cc-prox', sec).disabled = atual === ccs.length - 1;
    }
    $('.cc-ant', sec).addEventListener('click', function () { mostra(atual - 1); });
    $('.cc-prox', sec).addEventListener('click', function () { mostra(atual + 1); });
    ccs.forEach(function (c, i) { c.addEventListener('click', function () { if (i !== atual) mostra(i); }); });
    quadro.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') mostra(atual - 1); if (e.key === 'ArrowRight') mostra(atual + 1); });
    var x0 = null, y0 = null;
    quadro.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    quadro.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) mostra(atual + (dx < 0 ? 1 : -1)); }, { passive: true });
    window.addEventListener('resize', function () { mostra(atual); });
    mostra(0);
  });

  // (10/12) O terreno: os titulos das legendas trocam a planta (sem linha arrastavel)
  $$('.tv-comp').forEach(function (cmp) {
    var abas = $$('.tv-leg-col[data-lado]', cmp), b = $('.tv-comp-b', cmp), a = $('.tv-comp-a', cmp);
    function escolhe(lado) {
      cmp.setAttribute('data-lado', lado);
      abas.forEach(function (t) { t.setAttribute('aria-selected', String(t.getAttribute('data-lado') === lado)); });
      if (b) b.setAttribute('aria-hidden', String(lado !== 'b')); if (a) a.setAttribute('aria-hidden', String(lado !== 'a'));
    }
    abas.forEach(function (t) {
      t.addEventListener('click', function () { escolhe(t.getAttribute('data-lado')); });
      t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolhe(t.getAttribute('data-lado')); } });
    });
    if (abas.length) escolhe('a');
  });

  // (10/12) palco das plantas: a rolagem escolhe a casa; a de cima entra numa abertura circular; indice pula; lupa no mouse
  var prPalco = $('.pr-palco'), prAtual = -1;
  if (prPalco) {
    var prCasas = $$('.pr-casa', prPalco), prBotoes = $$('.pr-indice button', prPalco), prLupa = $('.pr-lupa', prPalco), prFixo = $('.pr-fixo', prPalco);
    var prMostra = function (n) {
      if (n === prAtual) return; prAtual = n;
      prCasas.forEach(function (c, i) { c.classList.toggle('visivel', i <= n); c.classList.toggle('ativo', i === n); c.setAttribute('aria-hidden', String(i !== n)); });
      prBotoes.forEach(function (b, i) { if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      $$('.pr-info', prPalco).forEach(function (p, i) { p.classList.toggle('ativo', i === n); });
    };
    var prQuadro = function () {
      var r = prPalco.getBoundingClientRect(), H = window.innerHeight; if (r.bottom < 0 || r.top > H) return;
      var q = Math.max(0, Math.min(0.9999, -r.top / Math.max(1, prPalco.offsetHeight - H)));
      prMostra(calmo ? 0 : Math.floor(q * prCasas.length));
      // no celular a planta desliza de lado dentro do trecho de cada casa
      var seg = q * prCasas.length, local = seg - Math.floor(seg), t2 = Math.max(0, Math.min(1, (local - 0.12) / 0.76));
      if (prCasas[prAtual]) prCasas[prAtual].style.setProperty('--px', (t2 * 100).toFixed(1) + '%');
    };
    if (calmo) prCasas.forEach(function (c) { c.classList.add('visivel'); });
    window.addEventListener('scroll', prQuadro, { passive: true }); window.addEventListener('resize', prQuadro); prQuadro();
    prBotoes.forEach(function (b, i) { b.addEventListener('click', function () {
      var topo = prPalco.getBoundingClientRect().top + window.scrollY, curso = prPalco.offsetHeight - window.innerHeight;
      window.scrollTo({ top: topo + curso * (i + 0.5) / prCasas.length, behavior: calmo ? 'auto' : 'smooth' });
    }); });
    // lupa: so com mouse; mostra a planta ativa ampliada 2,4x no ponto do cursor
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      prFixo.addEventListener('mousemove', function (e) {
        var c = prCasas[prAtual], img = c && $('img', c); if (!img || !img.naturalWidth) return;
        var ri = img.getBoundingClientRect(), esc = Math.min(ri.width / img.naturalWidth, ri.height / img.naturalHeight);
        var w = img.naturalWidth * esc, hh = img.naturalHeight * esc, ox = ri.left + (ri.width - w) / 2, oy = ri.top + (ri.height - hh) / 2;
        var x = e.clientX - ox, y = e.clientY - oy, dentro = x >= 0 && y >= 0 && x <= w && y <= hh;
        prLupa.classList.toggle('on', dentro); if (!dentro) return;
        var rf = prFixo.getBoundingClientRect(), Z = 2.4, L = 230;
        prLupa.style.left = (e.clientX - rf.left - L / 2) + 'px'; prLupa.style.top = (e.clientY - rf.top - L / 2) + 'px';
        prLupa.style.backgroundImage = 'url("' + (img.currentSrc || img.src) + '")';
        prLupa.style.backgroundSize = (w * Z) + 'px ' + (hh * Z) + 'px';
        prLupa.style.backgroundPosition = (-(x * Z - L / 2)) + 'px ' + (-(y * Z - L / 2)) + 'px';
      });
      prFixo.addEventListener('mouseleave', function () { prLupa.classList.remove('on'); });
    }
  }

  // (14/12) a vida aqui em filme panoramico: a foto anda mais devagar que o quadro; legenda e contador do quadro do meio
  var filme = $('.galeria.filme'), filmeAtual = -1;
  if (filme) {
    var fqs = $$('.fq', filme), fLeg = $('.filme-leg', filme), fCont = $('.filme-cont b', filme), fLinha = $('.filme-linha', filme), fTroca = 0;
    var filmeQuadro = function (p) {
      var W = window.innerWidth, meio = W / 2, melhor = 0, dist = 1e9;
      fqs.forEach(function (f, i) {
        var rf = f.getBoundingClientRect(), c = rf.left + rf.width / 2;
        // de -8% a +8% da largura da foto, ao contrario do movimento: a foto parece mais longe que o quadro
        var d = Math.max(-1, Math.min(1, (c - meio) / W));
        f.firstElementChild.style.setProperty('--px', (d * 8).toFixed(2) + '%');
        if (Math.abs(c - meio) < dist) { dist = Math.abs(c - meio); melhor = i; }
      });
      fLinha.style.setProperty('--fp', p.toFixed(4));
      if (melhor === filmeAtual) return;
      filmeAtual = melhor;
      fqs.forEach(function (f, i) { f.classList.toggle('agora', i === melhor); });
      fCont.textContent = String(melhor + 1).padStart(2, '0');
      var cap = $('figcaption', fqs[melhor]);
      clearTimeout(fTroca); fLeg.classList.add('troca');
      fTroca = setTimeout(function () { fLeg.innerHTML = cap.innerHTML; fLeg.classList.remove('troca'); }, 260);
    };
  }

  // (14/12) por perto: os pontos da Rio-Santos sao abas (setas do teclado tambem)
  var pertoAbas = $$('.perto-ponto');
  function pertoEscolhe(aba, foco) {
    pertoAbas.forEach(function (x) {
      var sim = x === aba; x.setAttribute('aria-selected', String(sim)); x.tabIndex = sim ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !sim;
    });
    if (foco) aba.focus();
  }
  pertoAbas.forEach(function (x, i) {
    x.addEventListener('click', function () { pertoEscolhe(x); });
    x.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault(); var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1;
      pertoEscolhe(pertoAbas[(i + d + pertoAbas.length) % pertoAbas.length], true);
    });
  });

  // (14/12) menu do topo: o destaque turquesa vai para o capitulo em que a pessoa esta; no celular, menu em tela cheia
  var navLinks = $$('.topo-nav a'), luz = $('.topo-luz'), cheioLinks = $$('.menu-cheio a'), capAtual = '';
  var caps = navLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  function capitulo() {
    var linha = window.innerHeight * 0.4, id = '';
    caps.forEach(function (s) { if (s && s.getBoundingClientRect().top <= linha) id = s.id; });
    if (id === capAtual) return; capAtual = id;
    navLinks.concat(cheioLinks).forEach(function (a) { var sim = a.getAttribute('href') === '#' + id; a.classList.toggle('ativo', sim); if (sim) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    var ativo = navLinks.filter(function (a) { return a.classList.contains('ativo'); })[0];
    if (!luz) return;
    if (!ativo) { luz.style.setProperty('--lo', 0); return; }
    luz.style.setProperty('--lx', ativo.offsetLeft + 'px'); luz.style.setProperty('--lw', ativo.offsetWidth + 'px'); luz.style.setProperty('--lo', 1);
  }
  window.addEventListener('scroll', capitulo, { passive: true });
  window.addEventListener('resize', function () { capAtual = '#'; capitulo(); });
  capitulo();
  var cheio = $('.menu-cheio'), abre = $('.topo-abre');
  if (cheio && abre) {
    $$('li', cheio).forEach(function (li, i) { li.style.setProperty('--n', i); });
    var menuAbre = function (sim) {
      if (sim) { cheio.hidden = false; requestAnimationFrame(function () { cheio.classList.add('aberto'); }); }
      else { cheio.classList.remove('aberto'); setTimeout(function () { if (!cheio.classList.contains('aberto')) cheio.hidden = true; }, 460); }
      document.body.classList.toggle('menu-aberto', sim); abre.setAttribute('aria-expanded', String(sim));
      if (sim) setTimeout(function () { $('.menu-fecha', cheio).focus(); }, 60); else abre.focus();
    };
    abre.addEventListener('click', function () { menuAbre(true); });
    $('.menu-fecha', cheio).addEventListener('click', function () { menuAbre(false); });
    cheioLinks.forEach(function (a) { a.addEventListener('click', function () { menuAbre(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cheio.classList.contains('aberto')) menuAbre(false); });
  }

  // (14/12) interiores em portas de vidro: cada ambiente aparece fosco atras das folhas (a) e as folhas abrem (o)
  var portas = calmo ? null : $('.portas-palco'), pAtual = 0, pTroca = 0;
  if (portas) {
    var ambs = $$('.amb', portas), pLeg = $('.portas-leg', portas);
    var lp = function (v) { return Math.max(0, Math.min(1, v)); }, sp = function (x) { return x * x * (3 - 2 * x); };
    var portasQuadro = function (H) {
      var r = portas.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
      var q = lp(-r.top / Math.max(1, portas.offsetHeight - H)), s = q * (ambs.length - 1) * 1.06, atual = 0;
      ambs.forEach(function (am, i) {
        if (i === 0) { am.style.setProperty('--z', (1.07 - 0.07 * sp(lp(s))).toFixed(4)); return; }
        var t = lp(s - (i - 1)), al = sp(lp(t / 0.28)), o = sp(lp((t - 0.32) / 0.58));
        am.style.setProperty('--a', al.toFixed(3)); am.style.setProperty('--v', al > 0 ? 'visible' : 'hidden');
        am.style.setProperty('--o', o.toFixed(4)); am.style.setProperty('--z', (1.07 - 0.07 * o).toFixed(4));
        if (o > 0.5) atual = i;
      });
      if (atual === pAtual) return; pAtual = atual;
      var cap = $('.amb-leg', ambs[atual]);
      clearTimeout(pTroca); pLeg.classList.add('troca');
      pTroca = setTimeout(function () { pLeg.innerHTML = cap.innerHTML; pLeg.classList.remove('troca'); }, 260);
    };
  }

  // (14/12) interiores em editorial de hotel: a proxima foto sobe por cima (recorte de baixo para cima) e o texto troca junto
  var hotel = calmo ? null : $('.hotel-palco'), hAtual = 0;
  if (hotel) {
    var hfs = $$('.hf', hotel), hts = $$('.ht', hotel);
    var lh = function (v) { return Math.max(0, Math.min(1, v)); }, sh = function (x) { return x * x * (3 - 2 * x); };
    var hotelQuadro = function (H) {
      var r = hotel.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
      var q = lh(-r.top / Math.max(1, hotel.offsetHeight - H)), s = q * (hfs.length - 1) * 1.06, atual = 0;
      hfs.forEach(function (f, i) {
        if (i === 0) { f.style.setProperty('--z', (1.1 - 0.1 * sh(lh(s))).toFixed(4)); return; }
        var sub = sh(lh((s - (i - 1) - 0.12) / 0.76));
        f.style.setProperty('--c', ((1 - sub) * 100).toFixed(2) + '%');
        f.style.setProperty('--z', (1.1 - 0.1 * sub).toFixed(4));
        if (sub > 0.5) atual = i;
      });
      if (atual === hAtual) return; hAtual = atual;
      hts.forEach(function (t, i) { t.classList.toggle('agora', i === atual); });
    };
  }

  // topo, progresso e galeria lateral
  var capa = calmo ? null : $('.capa'), topo = $('.topo'), barra = $('.progresso'), gal = $('.galeria'), trilho = $('.galeria-trilho'), ultimoY = 0, pedido = false;
  function quadro() {
    pedido = false;
    var y = window.scrollY, H = window.innerHeight, total = document.documentElement.scrollHeight - H;
    barra.style.setProperty('--p', total > 0 ? (y / total).toFixed(4) : 0);
    topo.classList.toggle('fundo', y > H * 0.6);
    topo.classList.toggle('fora', y > ultimoY && y > H && !document.activeElement.closest('.topo'));
    ultimoY = y;
    // a mare da capa: progresso da capa presa; cada camada um pouco atras da outra (espuma, molhada, seca)
    if (capa) {
      var rc = capa.getBoundingClientRect(), pc = Math.max(0, Math.min(1, -rc.top / Math.max(1, capa.offsetHeight - H)));
      var lim = function (v) { return Math.max(0, Math.min(1, v)); }, suave = function (x) { return x * x * (3 - 2 * x); };
      capa.style.setProperty('--p', pc.toFixed(4));
      // a mare para no meio da tela: a ultima cena da capa e mar em cima e areia embaixo; depois a capa sobe e revela a pagina 2
      capa.style.setProperty('--m1', (suave(lim(pc * 1.45)) * 0.62).toFixed(4));
      capa.style.setProperty('--m2', (suave(lim(pc * 1.25 - 0.08)) * 0.56).toFixed(4));
      capa.style.setProperty('--m3', (suave(lim(pc * 1.1 - 0.1)) * 0.5).toFixed(4));
    }
    // implantacao: comeca fechada nos galhos; abrem de .03 a .18 (ficam na beira, balancando) e o veu e o titulo saem
    if (impl) {
      var ri = impl.getBoundingClientRect(), qi = Math.max(0, Math.min(1, -ri.top / Math.max(1, impl.offsetHeight - H)));
      var li2 = function (v) { return Math.max(0, Math.min(1, v)); }, su2 = function (x) { return x * x * (3 - 2 * x); };
      var ab = su2(li2((qi - 0.03) / 0.15));
      impl.style.setProperty('--f', 1); impl.style.setProperty('--a', (ab * 0.82).toFixed(4));
      impl.style.setProperty('--iv', (1 - ab).toFixed(4)); impl.style.setProperty('--ta', (1 - su2(li2((qi - 0.06) / 0.1))).toFixed(4));
      if (ri.top < H && ri.bottom > 0) camera(qi);
    }
    // pagina 2: progresso do voo; frase de .06 a .34, um ponto a cada .14 de .36 em diante
    if (exclu) {
      var re = exclu.getBoundingClientRect(), q = Math.max(0, Math.min(1, -re.top / Math.max(1, exclu.offsetHeight - H)));
      exclu.style.setProperty('--q', q.toFixed(4));
      var nPal = Math.round(Math.max(0, Math.min(1, (q - 0.06) / 0.28)) * exPal.length);
      exPal.forEach(function (s, k) { s.classList.toggle('acesa', k < nPal); });
      var atual = Math.max(0, Math.min(exPontos.length - 1, Math.floor((q - 0.36) / 0.14)));
      exPontos.forEach(function (li, k) { li.classList.toggle('agora', k === atual); li.classList.toggle('passou', k < atual); });
      exPassos.forEach(function (i, k) { i.classList.toggle('feito', k <= atual && q >= 0.36 || k === 0); });
    }
    if (viagem) cenasViagem(H);
    if (voo) vooQuadro(H);
    if (g3d) g3dQuadro(H);
    if (agua) aguaQuadro(H);
    if (terreno) terQuadro(H);
    if (portas) portasQuadro(H);
    if (hotel) hotelQuadro(H);
    if (gal && trilho && !calmo) {
      var r = gal.getBoundingClientRect(), curso = gal.offsetHeight - H;
      var p = Math.max(0, Math.min(1, -r.top / Math.max(1, curso)));
      var falta = trilho.scrollWidth - window.innerWidth;
      trilho.style.setProperty('--gx', (-p * Math.max(0, falta)).toFixed(1) + 'px');
      if (filme) filmeQuadro(p);
    }
  }
  window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
  window.addEventListener('resize', quadro);
  quadro();

  // abas das plantas (setas do teclado tambem)
  var abas = $$('.abas [role="tab"]');
  function escolhe(aba, foco) {
    abas.forEach(function (a) {
      var sim = a === aba, painel = document.getElementById(a.getAttribute('aria-controls'));
      a.setAttribute('aria-selected', sim ? 'true' : 'false'); a.tabIndex = sim ? 0 : -1;
      painel.hidden = !sim;
      if (sim) { painel.classList.remove('entra'); void painel.offsetWidth; painel.classList.add('entra'); }
    });
    if (foco) aba.focus();
  }
  abas.forEach(function (a, i) {
    a.addEventListener('click', function () { escolhe(a); });
    a.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') escolhe(abas[(i + 1) % abas.length], true);
      if (e.key === 'ArrowLeft') escolhe(abas[(i - 1 + abas.length) % abas.length], true);
    });
  });
  if (abas[0] && !calmo && 'IntersectionObserver' in window) {
    var vp = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { escolhe(abas.filter(function (a) { return a.getAttribute('aria-selected') === 'true'; })[0]); vp.disconnect(); } }); }, { threshold: 0.3 });
    vp.observe($('.plantas'));
  }
})();
