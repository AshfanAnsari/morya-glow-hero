/* Morya Melts v2 shared: catalogue data, bag, search, quiz, faq, reveal */
const WA='917724979101';
const PRODUCTS=[
 {id:'lotus-pond',name:'Lotus Pond',line:'Petals on still water, poured by hand.',img:'assets/created-lotus-pond.webp',tint:'#f6dfe9'},
 {id:'sea-glass',name:'Sea Glass',line:'Salt air and pine, held in glass.',img:'assets/created-sea-glass.webp',tint:'#d8efe9'},
 {id:'citrus-cinnamon',name:'Citrus & Cinnamon',line:'Orange peel and bark, lit slowly.',img:'assets/created-citrus-cinnamon.webp',tint:'#f7e3cd'},
 {id:'sacred-botanicals',name:'Sacred Botanicals',line:'A glow from the deep forest.',img:'assets/created-sacred-botanicals.webp',tint:'#dcead9'},
 {id:'sacred-amber',name:'Sacred Amber',line:'The last light of the forest.',img:'assets/created-sacred-amber.webp',tint:'#f3ddc8'},
 {id:'rose',name:'Rose',line:'Handmade roses that never wilt.',img:'assets/created-rose.webp',tint:'#f6dfe3'},
 {id:'tulip',name:'Tulip Bouquet',line:'A bouquet you can light.',img:'assets/created-tulip.webp',tint:'#eee6f4'},
 {id:'floral-urli',name:'Floral Urli',line:'Flowers floating on warm wax.',img:'assets/created-urli.webp',tint:'#f7ecd2'},
 {id:'floral-car',name:'Floral Car',line:'A little joyride, in wax.',img:'assets/created-floral-car.webp',tint:'#f9e8e4'},
 {id:'bear',name:'Bear Dessert',line:'Too cute to light. Light it anyway.',img:'assets/created-bear.webp',tint:'#f1e4d3'}
];
const bagKey='morya-bag-v1';
const getBag=()=>{try{return JSON.parse(localStorage.getItem(bagKey))||{}}catch(e){return{}}};
const setBag=b=>{localStorage.setItem(bagKey,JSON.stringify(b));renderBag();};
const bagCount=()=>Object.values(getBag()).reduce((a,n)=>a+n,0);
function renderBag(){
  const bag=getBag(),box=document.getElementById('bag-items'),count=document.getElementById('bag-count');
  if(count){count.textContent=bagCount();count.style.display=bagCount()?'grid':'none';}
  if(!box)return;
  const ids=Object.keys(bag).filter(id=>bag[id]>0);
  if(!ids.length){box.innerHTML='<p class="bag-empty">Your bag is empty.<br/>Explore the catalogue and add a candle you love.</p>';}
  else box.innerHTML=ids.map(id=>{const p=PRODUCTS.find(x=>x.id===id);return `<div class="bag-item"><img src="${p.img}" alt="${p.name}"/><div><div class="nm">${p.name}</div><div class="qty"><button data-dec="${id}" aria-label="Remove one ${p.name}">−</button><span>${bag[id]}</span><button data-inc="${id}" aria-label="Add one ${p.name}">+</button></div></div></div>`}).join('');
  const co=document.getElementById('bag-checkout');
  if(co){const lines=ids.map(id=>`• ${PRODUCTS.find(x=>x.id===id).name} × ${bag[id]}`);
    co.href='https://wa.me/'+WA+'?text='+encodeURIComponent('Hi Morya Melts, I want to order:\n'+(lines.join('\n')||'a candle'));
    co.textContent=ids.length?`Order ${bagCount()} item${bagCount()>1?'s':''} on WhatsApp`:'Order on WhatsApp';}
  box.querySelectorAll('[data-inc]').forEach(b=>b.onclick=()=>{const g=getBag();g[b.dataset.inc]++;setBag(g);});
  box.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>{const g=getBag();g[b.dataset.dec]--;if(g[b.dataset.dec]<=0)delete g[b.dataset.dec];setBag(g);});
}
function addToBag(id,btn){const g=getBag();g[id]=(g[id]||0)+1;setBag(g);
  if(btn){const t=btn.textContent;btn.textContent='Added ✓';btn.classList.add('added');
    setTimeout(()=>{btn.textContent=t;btn.classList.remove('added');},1400);}}
function openBag(o){document.getElementById('bag-drawer')?.classList.toggle('open',o);
  document.getElementById('bag-scrim')?.classList.toggle('open',o);}
document.addEventListener('DOMContentLoaded',()=>{
  renderBag();
  document.getElementById('bag-btn')?.addEventListener('click',()=>openBag(true));
  document.getElementById('bag-close')?.addEventListener('click',()=>openBag(false));
  document.getElementById('bag-scrim')?.addEventListener('click',()=>openBag(false));
  addEventListener('keydown',e=>{if(e.key==='Escape')openBag(false);});
  const nav=document.querySelector('.nav');
  const onScroll=()=>nav?.classList.toggle('solid',scrollY>40||document.body.classList.contains('cat-page'));
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  /* search modal — Saba / Noor Maison Vengeance UI pattern, ported:
     overlay panel, input row + ESC, filter tag chips, grouped result
     rows, keyboard nav, history step so Back closes search. */
  const sm=document.createElement('div');
  sm.className='sm-overlay';sm.id='smOverlay';sm.hidden=true;
  sm.innerHTML=`<div class="sm-panel" role="dialog" aria-modal="true" aria-label="Search the candles">
    <div class="sm-inputrow">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>
      <input id="smInput" type="text" placeholder="Search candles — try 'lotus' or 'amber'" autocomplete="off" aria-label="Search candles">
      <kbd>ESC</kbd>
    </div>
    <div class="sm-tags" id="smTags"></div>
    <div class="sm-results" id="smResults"></div>
    <div class="sm-foot"><span>↑↓ to browse</span><span>Enter to open</span><span>Handmade by Kajal</span></div>
  </div>`;
  document.body.appendChild(sm);
  const smInput=sm.querySelector('#smInput'),smTags=sm.querySelector('#smTags'),smRes=sm.querySelector('#smResults');
  const TAGS={'All':null,'Floral':['lotus-pond','rose','tulip','floral-urli'],'Fresh':['sea-glass','lotus-pond'],
    'Warm':['citrus-cinnamon','sacred-amber','bear'],'Sacred':['sacred-botanicals','sacred-amber','floral-urli'],
    'Playful':['floral-car','bear','tulip']};
  let smTag='All',smActive=0,smCurrent=[];
  Object.keys(TAGS).forEach(t=>{
    const b=document.createElement('button');
    b.className='sm-tag'+(t==='All'?' on':'');b.textContent=t;
    b.addEventListener('click',()=>{smTag=t;
      smTags.querySelectorAll('.sm-tag').forEach(x=>x.classList.toggle('on',x.textContent===t));
      smActive=0;smRender();smInput.focus();});
    smTags.appendChild(b);
  });
  function smMatches(p){
    if(TAGS[smTag]&&!TAGS[smTag].includes(p.id))return false;
    const q=smInput.value.trim().toLowerCase();if(!q)return true;
    const keys=(p.name+' '+p.line).toLowerCase();
    return q.split(/\s+/).every(tok=>keys.includes(tok));
  }
  function smRender(){
    smCurrent=PRODUCTS.filter(smMatches);
    smActive=Math.min(smActive,Math.max(0,smCurrent.length-1));
    if(!smCurrent.length){
      smRes.innerHTML='<div class="sm-empty">No candles match — try &lsquo;lotus&rsquo;, &lsquo;rose&rsquo; or &lsquo;amber&rsquo;.</div>';return;
    }
    smRes.innerHTML='<div class="sm-group">The Collection</div>'+smCurrent.map((p,i)=>`
      <div class="sm-row${i===smActive?' active':''}" data-i="${i}">
        <button class="sm-row-main" data-open="${p.id}">
          <img src="${p.img}" alt=""/>
          <span><span class="nm">${p.name}</span><span class="mt">${p.line}</span></span>
        </button>
        <button class="sm-add" data-add="${p.id}">Add to bag</button>
      </div>`).join('');
    smRes.querySelectorAll('.sm-row').forEach(row=>{
      const i=+row.dataset.i;
      row.querySelector('[data-open]').addEventListener('click',()=>smSelect(smCurrent[i]));
      row.querySelector('[data-add]').addEventListener('click',e=>addToBag(smCurrent[i].id,e.currentTarget));
      row.addEventListener('mousemove',()=>{if(i!==smActive){smActive=i;smRes.querySelectorAll('.sm-row').forEach((r,j)=>r.classList.toggle('active',j===i));}});
    });
  }
  let smPushed=false,smSavedY=0;
  function smOpen(){
    sm.hidden=false;document.body.style.overflow='hidden';smSavedY=scrollY||0;
    if(!smPushed){try{history.pushState({moryaSearch:1},'');smPushed=true;}catch(e){}}
    smActive=0;smRender();
    setTimeout(()=>{smInput.focus();smInput.select();},30);
  }
  function smHide(){
    sm.hidden=true;document.body.style.overflow='';
    if((scrollY||0)!==smSavedY)scrollTo(0,smSavedY);
  }
  function smClose(){if(smPushed)history.back();else smHide();}
  let smPendingNav=null;
  addEventListener('popstate',()=>{if(smPushed){smPushed=false;if(!sm.hidden)smHide();
    if(smPendingNav){const u=smPendingNav;smPendingNav=null;location.href=u;}}});
  function smSelect(p){
    if(!p)return;
    const card=document.getElementById(p.id);
    if(card&&document.body.classList.contains('cat-page')){
      smClose();
      setTimeout(()=>{
        card.scrollIntoView({behavior:'smooth',block:'center'});
        card.classList.add('flash');setTimeout(()=>card.classList.remove('flash'),1900);
      },60);
    }else if(smPushed){
      /* wait for the history step to unwind before navigating, else
         history.back() cancels the navigation */
      smPendingNav='catalogue.html#'+p.id;
      history.back();
      setTimeout(()=>{if(smPendingNav){const u=smPendingNav;smPendingNav=null;location.href=u;}},400);
    }else location.href='catalogue.html#'+p.id;
  }
  window.__openSearch=smOpen;
  document.getElementById('search-trigger')?.addEventListener('click',smOpen);
  document.getElementById('search-toggle')?.addEventListener('click',smOpen);
  document.getElementById('cat-filter')?.addEventListener('click',smOpen);
  sm.addEventListener('click',e=>{if(e.target===sm)smClose();});
  smInput.addEventListener('input',()=>{smActive=0;smRender();});
  smInput.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();smActive=Math.min(smActive+1,smCurrent.length-1);smRes.querySelectorAll('.sm-row').forEach((r,j)=>r.classList.toggle('active',j===smActive));}
    else if(e.key==='ArrowUp'){e.preventDefault();smActive=Math.max(smActive-1,0);smRes.querySelectorAll('.sm-row').forEach((r,j)=>r.classList.toggle('active',j===smActive));}
    else if(e.key==='Enter'){e.preventDefault();smSelect(smCurrent[smActive]);}
  });
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();sm.hidden?smOpen():smClose();}
    else if(e.key==='Escape'&&!sm.hidden)smClose();
  });
  /* quiz */
  const moods=document.querySelectorAll('.mood'),result=document.getElementById('quiz-result');
  moods.forEach(m=>m.addEventListener('click',()=>{
    moods.forEach(x=>x.classList.remove('on'));m.classList.add('on');
    const p=PRODUCTS.find(x=>x.id===m.dataset.pick);
    result.querySelector('.pick').textContent=p.name;
    result.querySelector('.why').textContent=m.dataset.why;
    result.querySelector('.quiz-explore').href='catalogue.html#'+p.id;
    result.querySelector('.quiz-wa').href='https://wa.me/'+WA+'?text='+encodeURIComponent('Hi Morya Melts, I want to order '+p.name);
    result.classList.add('show');
  }));
  /* faq */
  document.querySelectorAll('.faq-item').forEach(item=>{
    const q=item.querySelector('.faq-q'),a=item.querySelector('.faq-a');
    q.addEventListener('click',()=>{const open=item.classList.toggle('open');
      a.style.maxHeight=open?a.scrollHeight+'px':'0';q.setAttribute('aria-expanded',open);});
  });
  /* reveal */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
  document.querySelectorAll('.rv2').forEach(el=>io.observe(el));
});
