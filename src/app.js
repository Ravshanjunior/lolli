(function(){
  const A = DATA.albums, P = DATA.products;
  const num = s => parseInt(String(s).replace(/\D/g,''),10)||0;
  P.forEach((p,i)=>{p.i=i;p.pn=num(p.p);p.on=num(p.o);p.d=p.on>p.pn?Math.round((1-p.pn/p.on)*100):0;p.s=(p.t+' '+p.a.map(a=>A[a].n).join(' ')).toLowerCase();});
  const $ = id => document.getElementById(id);
  const fmt = n => n.toLocaleString('ru-RU')+' ₽';
  const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const cats = A.map((a,i)=>({...a,i})).filter(a=>P.some(p=>p.a.includes(a.i)));
  let cat=null, q='', sort='def', shown=0, list=[]; const PAGE=60;

  // category menu (home)
  const menu=$('menu');
  const all=document.createElement('button');
  all.className='tile all';all.style.setProperty('--i',0);
  all.innerHTML='<div class="t"><span class="big">Весь<br>каталог</span><span class="arr">→</span></div>';
  all.onclick=()=>go('all');
  menu.appendChild(all);
  cats.forEach((a,k)=>{
    const cover=P.find(p=>p.a.includes(a.i));
    const b=document.createElement('button');
    b.className='tile';b.style.setProperty('--i',k+1);
    b.innerHTML='<img loading="'+(k<8?'eager':'lazy')+'" decoding="async" alt="" src="'+cover.img+'"><div class="t"><span>'+esc(a.n)+'</span><span class="arr">→</span></div>';
    b.onclick=()=>go('c'+a.i);
    menu.appendChild(b);
  });

  // chips (inside a category, to hop between them)
  const chips=$('chips');
  const mk=(id,label)=>{const b=document.createElement('button');b.className='chip';b.dataset.c=id;b.textContent=label;b.onclick=()=>go(id,true);chips.appendChild(b);};
  mk('all','Все'); cats.forEach(a=>mk('c'+a.i,a.n));

  function go(id,replace){
    const h='#'+id;
    if(location.hash===h)return;
    if(replace)history.replaceState(null,'',h);else history.pushState(null,'',h);
    route(true);
  }

  function filter(){
    list=P.filter(p=>(cat===null||p.a.includes(cat))&&(!q||p.s.includes(q)));
    if(sort==='asc')list.sort((a,b)=>a.pn-b.pn);else if(sort==='desc')list.sort((a,b)=>b.pn-a.pn);else if(sort==='sale')list.sort((a,b)=>b.d-a.d);
  }
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -40px 0px'});
  function card(p,k){
    const b=document.createElement('button');b.className='card';b.dataset.i=p.i;
    b.style.transitionDelay=(k%6)*50+'ms';
    b.innerHTML='<div class="ph"><img loading="lazy" decoding="async" alt="'+esc(p.t)+'" src="'+p.img+'">'+(p.d?'<span class="badge">−'+p.d+'%</span>':'')+'</div><div class="meta"><div class="price"><b>'+fmt(p.pn)+'</b>'+(p.on>p.pn?'<s>'+fmt(p.on)+'</s>':'')+'</div><div class="name">'+esc(p.t)+'</div></div>';
    io.observe(b);
    return b;
  }
  function more(){const g=$('grid');const f=document.createDocumentFragment();list.slice(shown,shown+PAGE).forEach((p,k)=>f.appendChild(card(p,k)));g.appendChild(f);shown=Math.min(shown+PAGE,list.length);$('more').hidden=shown>=list.length;}
  function renderGrid(){
    filter();shown=0;$('grid').innerHTML='';
    $('empty').hidden=list.length>0;
    more();
  }

  function scrollToTop(){const top=$('home').parentNode.getBoundingClientRect().top+scrollY-70;if(scrollY>top)scrollTo({top,behavior:'instant'});}

  function route(anim){
    const h=location.hash.slice(1);
    const home=!h||(h!=='all'&&!/^c\d+$/.test(h));
    const swap=()=>{
      $('home').hidden=!home;$('cat').hidden=home;
      $('back').hidden=home;$('sort').hidden=home;chips.hidden=home;
      if(home){q='';$('q').value='';}
      else{
        cat=h==='all'?null:+h.slice(1);
        $('title').textContent=q&&cat===null?'Результаты поиска':cat===null?'Весь каталог':A[cat].n;
        chips.querySelectorAll('.chip').forEach(c=>{const on=c.dataset.c===h;c.setAttribute('aria-pressed',on);if(on)c.scrollIntoView({inline:'center',block:'nearest'});});
        renderGrid();
      }
      const v=home?$('home'):$('cat');v.classList.remove('view');void v.offsetWidth;v.classList.add('view');
      scrollToTop();
    };
    if(anim&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.startViewTransition(swap);else swap();
  }
  addEventListener('popstate',()=>route(true));
  $('back').onclick=()=>{history.pushState(null,'',location.pathname+location.search);route(true);};

  $('more').onclick=more;
  new IntersectionObserver(e=>{if(e[0].isIntersecting&&!$('more').hidden)more();},{rootMargin:'600px'}).observe($('more'));
  let t;$('q').oninput=e=>{clearTimeout(t);t=setTimeout(()=>{
    q=e.target.value.trim().toLowerCase();
    if($('cat').hidden){if(q)go('all');}
    else{$('title').textContent=q&&cat===null?'Результаты поиска':cat===null?'Весь каталог':A[cat].n;renderGrid();}
  },200);};
  $('sort').onchange=e=>{sort=e.target.value;renderGrid();};

  // lightbox
  const dlg=$('dlg');let cur=0;
  function open(pos){cur=pos;const p=list[pos];$('dImg').src=p.img;$('dImg').alt=p.t;$('dName').textContent=p.t;
    $('dPrice').innerHTML='<b>'+fmt(p.pn)+'</b>'+(p.on>p.pn?'<s>'+fmt(p.on)+'</s>':'');
    $('dCats').innerHTML=p.a.map(a=>'<span>'+esc(A[a].n)+'</span>').join('');$('dArt').textContent='Артикул '+p.id;
    if(!dlg.open)dlg.showModal();}
  $('grid').onclick=e=>{const c=e.target.closest('.card');if(c)open(list.findIndex(p=>p.i===+c.dataset.i));};
  $('close').onclick=()=>dlg.close();
  $('prev').onclick=()=>open((cur-1+list.length)%list.length);
  $('next').onclick=()=>open((cur+1)%list.length);
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
  document.addEventListener('keydown',e=>{if(!dlg.open)return;if(e.key==='ArrowLeft')$('prev').click();if(e.key==='ArrowRight')$('next').click();});

  // theme
  $('theme').onclick=()=>{const r=document.documentElement;const dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;r.dataset.theme=dark?'light':'dark';try{localStorage.setItem('lolli-theme',r.dataset.theme)}catch(e){}};
  try{const s=localStorage.getItem('lolli-theme');if(s)document.documentElement.dataset.theme=s;}catch(e){}

  route(false);
})();
</script>
</body>
</html>
