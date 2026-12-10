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
function searchInto(input,box){
  const q=input.value.trim().toLowerCase();
  if(!q){box.classList.remove('open');box.innerHTML='';return;}
  const hits=PRODUCTS.filter(p=>(p.name+' '+p.line).toLowerCase().includes(q));
  box.innerHTML=hits.length?hits.map(p=>`<a href="catalogue.html#${p.id}"><img src="${p.img}" alt=""/>${p.name}</a>`).join('')
    :'<div class="none">No candle by that name yet — try “lotus” or “rose”.</div>';
  box.classList.add('open');
}
document.addEventListener('DOMContentLoaded',()=>{
  renderBag();
  document.getElementById('bag-btn')?.addEventListener('click',()=>openBag(true));
  document.getElementById('bag-close')?.addEventListener('click',()=>openBag(false));
  document.getElementById('bag-scrim')?.addEventListener('click',()=>openBag(false));
  addEventListener('keydown',e=>{if(e.key==='Escape')openBag(false);});
  const nav=document.querySelector('.nav');
  const onScroll=()=>nav?.classList.toggle('solid',scrollY>40||document.body.classList.contains('cat-page'));
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  /* search: laptop field + phone expanding bar */
  const dIn=document.getElementById('search-input'),dBox=document.getElementById('search-results');
  if(dIn){dIn.addEventListener('input',()=>searchInto(dIn,dBox));
    dIn.addEventListener('keydown',e=>{if(e.key==='Enter')location.href='catalogue.html?q='+encodeURIComponent(dIn.value.trim());});
    document.addEventListener('click',e=>{if(!e.target.closest('.search-wrap'))dBox.classList.remove('open');});}
  const toggle=document.getElementById('search-toggle'),mBar=document.getElementById('search-bar-mobile'),
        mIn=document.getElementById('search-input-mobile'),mBox=document.getElementById('search-results-mobile');
  if(toggle){toggle.addEventListener('click',()=>{mBar.classList.toggle('open');if(mBar.classList.contains('open'))mIn.focus();});
    mIn.addEventListener('input',()=>searchInto(mIn,mBox));
    mIn.addEventListener('keydown',e=>{if(e.key==='Enter')location.href='catalogue.html?q='+encodeURIComponent(mIn.value.trim());});}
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
