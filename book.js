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
    if (gal && trilho && !calmo) {
      var r = gal.getBoundingClientRect(), curso = gal.offsetHeight - H;
      var p = Math.max(0, Math.min(1, -r.top / Math.max(1, curso)));
      var falta = trilho.scrollWidth - window.innerWidth;
      trilho.style.setProperty('--gx', (-p * Math.max(0, falta)).toFixed(1) + 'px');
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
