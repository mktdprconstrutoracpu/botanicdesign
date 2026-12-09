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
  $$('.capa-video, .capa-espuma').forEach(function (video) {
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
