/* RESONA — 공통 스크롤 모션: 진행 바 · nav 상태 · 히어로 패럴랙스 · 섹션 리빌 */
(function(){
  if(window.__resonaMotion) return; window.__resonaMotion = true;
  var css = document.createElement('style'); css.id = 'rv-motion';
  css.textContent = '.scroll-prog{position:fixed;top:0;left:0;height:2px;width:0;background:var(--ink,#141210);z-index:300;pointer-events:none;transition:width .12s linear}'
    + 'body.studio-open .scroll-prog{display:none}'
    + 'nav.top{transition:background .5s ease,backdrop-filter .5s ease,border-color .5s ease;border-bottom:1px solid transparent}'
    + 'nav.top.scrolled{background:rgba(255,251,242,.82);backdrop-filter:blur(14px) saturate(1.2);border-bottom-color:var(--line,rgba(0,0,0,.1))}'
    + '.rv{opacity:0;transform:translateY(22px);will-change:opacity,transform;transition:opacity .9s cubic-bezier(.22,.68,.16,1),transform .9s cubic-bezier(.22,.68,.16,1)}'
    + '.rv.in{opacity:1;transform:none}'
    + '.rv-img{opacity:0;transform:scale(1.02);transition:opacity 1s cubic-bezier(.22,.68,.16,1),transform 1.2s cubic-bezier(.22,.68,.16,1)}'
    + '.rv-img.in{opacity:1;transform:none}'
    + '.hero-bg img{will-change:transform}'
    + '@media (prefers-reduced-motion:reduce){.rv,.rv-img{opacity:1!important;transform:none!important;transition:none!important}}';
  document.head.appendChild(css);

  var reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var bar = document.createElement('div'); bar.className = 'scroll-prog'; document.body.appendChild(bar);
  var nav = document.querySelector('nav.top');
  var heroImg = document.querySelector('.hero-bg img');
  var ticking = false;
  function onScroll(){
    if(ticking) return; ticking = true;
    requestAnimationFrame(function(){
      var y = window.pageYOffset || document.documentElement.scrollTop;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? (y / max * 100) : 0) + '%';
      if(nav) nav.classList.toggle('scrolled', y > 40);
      if(heroImg && !reduce && y < window.innerHeight * 1.2) heroImg.style.transform = 'translate3d(0,' + (y * 0.16) + 'px,0) scale(1.06)';
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  onScroll();
  if(reduce) return;

  var SKIP = '#studio-root,#studioWrap,#commWrap,.pattern-lab,.hero';
  function inner(box){
    var f = box.firstElementChild;
    if(f && /\b(wrap|container|inner)\b/.test(f.className || '') && box.children.length === 1) return f;
    return box;
  }
  function tag(el, i){
    el.classList.add('rv');
    el.style.transitionDelay = Math.min(i * 70, 420) + 'ms';
  }
  var boxes = document.querySelectorAll('section:not(.hero),footer');
  boxes.forEach(function(box){
    if(box.closest(SKIP)) return;
    var host = inner(box), i = 0;
    Array.prototype.forEach.call(host.children, function(child){
      if(child.tagName === 'STYLE' || child.tagName === 'SCRIPT') return;
      var kids = child.children;
      var uniform = kids.length >= 3 && Array.prototype.every.call(kids, function(k){ return k.className === kids[0].className; });
      if(uniform){ Array.prototype.forEach.call(kids, function(k, j){ tag(k, j); }); }
      else { tag(child, i++); }
    });
  });
  document.querySelectorAll('section:not(.hero) figure > img, section:not(.hero) .shot > img').forEach(function(im){
    var p = im.parentElement; if(p.closest(SKIP)) return; p.classList.add('rv-img'); p.classList.remove('rv');
  });

  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, {rootMargin:'0px 0px -12% 0px', threshold:0.08});
  function sweep(){
    document.querySelectorAll('.rv:not(.in),.rv-img:not(.in)').forEach(function(el){
      var r = el.getBoundingClientRect();
      if(r.bottom > 0 && r.top < window.innerHeight * 0.95) el.classList.add('in');
    });
  }
  document.querySelectorAll('.rv,.rv-img').forEach(function(el){ io.observe(el); });
  sweep();
  window.addEventListener('load', sweep);
  var st;
  window.addEventListener('scroll', function(){ clearTimeout(st); st = setTimeout(sweep, 180); }, {passive:true});
})();
