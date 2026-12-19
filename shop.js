'use strict';
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>Array.from(c.querySelectorAll(s));
const icon=(id,cls='')=>'<svg class="ico '+cls+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const rub=n=>n.toLocaleString('ru-RU').replace(/(\d)(\d{3})$/,'$1\u00a0$2')+'\u00a0₽';
const DIRECT='https://t.me/lyub_jwlr?direct', post=id=>'https://t.me/lyub_jwlr/'+id;
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const get=id=>collection.find(p=>p.id===Number(id)), photo=p=>'media/'+p.id+'.jpg';
const title=p=>p.item+' «'+p.name+'»';
const read=k=>{try{let a=JSON.parse(localStorage.getItem('lyub.'+k));return Array.isArray(a)?a:[]}catch{return[]}};
const save=(k,v)=>{try{localStorage.setItem('lyub.'+k,JSON.stringify(v))}catch{}};
const likes=new Set(read('hearts').filter(id=>get(id)));
const parts=p=>p.parts||[[p.item,p.price]];
const cart=read('cart').filter(c=>c&&get(c.id)&&Number.isInteger(c.part)&&parts(get(c.id))[c.part]&&Number.isInteger(c.qty)&&c.qty>0&&c.qty<=20&&typeof c.size==='string');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const panel=$('#panel'),inner=$('#inside'),catalog=$('#catalog');
let current='',parentView='',phrase='',activeProduct,choice=0,size='',lastFocus,noteTimer;
const section={hue:'',kind:'Все',amount:0,sort:'',limit:8,ring:''};
const kinds=['Все','Комплекты','Кольца','Серьги','Браслеты','Чокеры'];
const meaning=['','Комплект','Кольцо','Серьги','Браслет','Чокер'];
function say(s){clearTimeout(noteTimer);const n=$('#notice');(panel.open?panel:document.body).append(n);n.textContent=s;n.classList.add('active');noteTimer=setTimeout(()=>n.classList.remove('active'),2500)}
function counters(){
 for(const [id,n] of [['#fav-count',likes.size],['#bag-count',cart.reduce((v,c)=>v+c.qty,0)]]){$(id).textContent=n;$(id).hidden=!n}
 $$('[data-do="heart"]').forEach(btn=>{let yes=likes.has(+btn.dataset.id);btn.setAttribute('aria-pressed',yes);btn.setAttribute('aria-label',(yes?'Убрать из избранного. ':'В избранное. ')+title(get(btn.dataset.id)))});
}
function heart(p,cls='heart'){return '<button class="'+cls+'" data-do="heart" data-id="'+p.id+'" aria-label="В избранное. '+title(p)+'" aria-pressed="'+likes.has(p.id)+'">'+icon('like','heart-icon')+'</button>'}
let slide=0;
const covers=[null,[107,'Голубая','лагуна','Кольцо и серьги-гвоздики'],[97,'Солнечный','луч','Комплект с регулируемым кольцом'],[109,'Розовое','облако','Кольцо с регулируемым размером']];
const copy=$('.copy'),startCopy=copy.innerHTML,stage=$('.visual'),spot=$('.spots'),toggle=$('.video-toggle');
function positionSpots(){
 const w=Math.max(stage.clientWidth,stage.clientHeight*.75);spot.style.width=w+'px';spot.style.height=w*4/3+'px'
}
new ResizeObserver(positionSpots).observe(stage);positionSpots();
function indicate(){$('.pages').innerHTML=covers.map((_,i)=>'<button data-do="slide" data-slide="'+i+'" aria-pressed="'+(i===slide)+'" aria-label="Кадр '+(i+1)+' из '+covers.length+'"></button>').join('')}
indicate();
function heroSwitch(index){
 const next=(index+covers.length)%covers.length;if(next===slide)return;
 slide=next;const cfg=covers[slide],item=cfg&&get(cfg[0]);
 let node=$$('.photograph',stage).find(el=>el.id==='cover-'+slide);
 if(!slide)node=$('.cover-portrait');
 if(!node){
  node=document.createElement('div');node.id='cover-'+slide;node.className='photograph';
  node.innerHTML='<video loop muted playsinline poster="'+photo(item)+'" aria-label="'+title(item)+'" src="media/'+item.id+'.mp4"></video>';
  stage.append(node);node.getBoundingClientRect()
 }
 $$('.photograph',stage).forEach(el=>{el.classList.toggle('active',el===node);$('video',el)?.pause()});
 spot.hidden=!!slide;toggle.hidden=!slide;
 if(slide){
  const v=$('video',node);v.muted=true;
  v.onplay=v.onpause=()=>{if(v.closest('.active')){toggle.innerHTML=icon(v.paused?'play':'pause');toggle.setAttribute('aria-label',v.paused?'Смотреть видео':'Пауза')}};
  toggle.innerHTML=icon('play');toggle.setAttribute('aria-label','Смотреть видео');if(!motion.matches)v.play().catch(()=>{});
 }
 copy.classList.toggle('alt',!!slide);
 copy.innerHTML=slide?'<p class="eyebrow"><i></i><span>'+item.item+'</span><i></i></p><h1>'+cfg[1]+'<br><em>'+cfg[2]+'</em></h1><p class="sub">'+cfg[3]+'<br>'+rub(item.price)+'</p><button class="primary" data-do="item" data-id="'+item.id+'">Смотреть украшение</button>':startCopy;
 copy.classList.remove('enter');copy.getBoundingClientRect();copy.classList.add('enter');
 indicate()
}
const heroVis = new IntersectionObserver(([entry])=>{
 const v=$('.active video',stage);
 if(!v)return;
 if(!entry.isIntersecting&&!v.paused){v.dataset.offscreen='yes';v.pause()}
 if(entry.isIntersecting&&v.dataset.offscreen){delete v.dataset.offscreen;v.play().catch(()=>{})}
});
heroVis.observe(stage);
let swipe;
$('.hero').addEventListener('touchstart',e=>{if(e.touches.length===1)swipe=e.touches[0]},{passive:true});
$('.hero').addEventListener('touchend',e=>{if(!swipe)return;const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.8)heroSwitch(slide-Math.sign(dx));swipe=null},{passive:true});
function drawGems(el,act,selected){
 el.innerHTML=Object.entries(hues).map(([k,h])=>'<button type="button" class="stone" data-do="'+act+'" data-hue="'+k+'" aria-pressed="'+(selected===k)+'"><canvas aria-hidden="true"></canvas><span>'+h[0]+'</span></button>').join('');
 $$('canvas',el).forEach(c=>cutStone(c,c.parentNode.dataset.hue))
}
drawGems($('#stones'),'color','');
$('#kinds').innerHTML=kinds.map(k=>'<button data-do="kind" data-kind="'+k+'">'+k+'</button>').join('');
const sortOptions=[['','По подборке Камилы'],['low','Сначала дешевле'],['high','Сначала дороже']];
const priceOptions=[[0,'Любая цена'],[1000,'До 1 000 ₽'],[2000,'До 2 000 ₽'],[3500,'До 3 500 ₽']];
const variant=p=>Math.max(0,parts(p).findIndex(([label])=>label===meaning[kinds.indexOf(section.kind)]));
function matches(f){
 const kind=meaning[kinds.indexOf(f.kind)],value=p=>parts(p)[variant(p)][1];
 const results=collection.filter(p=>(!kind||parts(p).some(([v])=>v===kind))&&(!f.hue||p.hues.includes(f.hue))&&(!f.amount||value(p)<=f.amount)&&(!f.ring||((!kind||['Кольцо','Комплект'].includes(kind))&&(p.sizes?.includes(f.ring)||p.id===97||p.id===78))));
 if(f.sort)results.sort((a,b)=>(value(a)-value(b))*(f.sort==='low'?1:-1));
 return results
}
const empty=(s,descr,action='catalog',btn='Перейти в каталог')=>'<div class="empty"><h3>'+s+'</h3><p>'+descr+'</p><button class="outline" data-do="'+action+'">'+btn+'</button></div>';
function renderCatalog(){
 $$('#stones button').forEach(b=>b.setAttribute('aria-pressed',section.hue===b.dataset.hue));
 $$('#kinds button').forEach(b=>b.setAttribute('aria-pressed',section.kind===b.dataset.kind));
 let f=[['hue',hues[section.hue]?.[0]],['amount',section.amount?priceOptions.find(a=>a[0]===section.amount)[1]:null],['ring',section.ring&&'Размер '+section.ring],['sort',section.sort&&sortOptions.find(a=>a[0]===section.sort)[1]]].filter(a=>a[1]);
 $('#applied').hidden=!f.length;$('#applied').textContent=f.length;
 $('#refine').innerHTML=f.map(([k,v])=>'<button class="tag" data-do="clear" data-key="'+k+'" aria-label="Убрать фильтр '+v+'">'+v+icon('close')+'</button>').join('');
 const list=matches(section),limit=section.limit;
 $('#products').innerHTML=list.slice(0,limit).map((p,index)=>{
 const v=variant(p),[kind,price]=parts(p)[v];
 return '<article class="card"><a class="card-link" data-do="item" data-id="'+p.id+'" data-part="'+v+'" href="#jewel-'+p.id+'"><span class="square"><img src="'+photo(p)+'" width="450" height="800" alt="'+title(p)+'" loading="'+(index<4?'eager':'lazy')+'"><span class="movie-badge" data-do="playItem" data-id="'+p.id+'" data-part="'+v+'" title="Смотреть видео">'+icon('play')+'</span></span><div class="info-card"><span>'+kind+' «'+p.name+'»</span><span>'+rub(price)+'</span></div></a>'+heart(p)+'<button class="expand" data-do="item" data-id="'+p.id+'" data-part="'+v+'" aria-label="Выбрать. '+title(p)+'">'+icon('plus')+'</button></article>'
 }).join('')||empty('Таких украшений нет','Попробуйте другой оттенок или размер.','reset','Сбросить фильтры');
 $('#show-more').hidden=list.length<=limit;
 $('#show-more').textContent='Показать ещё '+Math.min(8,list.length-limit);
}
function revise(values,move=false){Object.assign(section,{limit:8},values);renderCatalog();if(move)catalog.scrollIntoView({block:'start'})}
function reset(){revise({hue:'',kind:'Все',amount:0,ring:'',sort:''})}
const rail=$('#reels');
rail.innerHTML=[95,58,107,103,41,109,112,78,52,70].map(id=>'<button class="film" data-do="film" data-id="'+id+'" aria-label="Смотреть видео. '+title(get(id))+'"><img src="'+photo(get(id))+'" loading="lazy" alt="">'+icon('play','disc')+'<span class="label">'+get(id).name+'</span></button>').join('');
const railEnds=()=>{$('[data-do="backward"]').disabled=rail.scrollLeft<2;$('[data-do="forward"]').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-3};
rail.addEventListener('scroll',railEnds,{passive:true});new ResizeObserver(railEnds).observe(rail);railEnds();
if(matchMedia('(hover:hover)').matches&&!motion.matches){
 document.addEventListener('pointerover',e=>{
  const node=e.target.closest('.card-link,.film');if(!node||node.contains(e.relatedTarget)||$('video',node))return;
  const box=$('.square',node)||node, v=document.createElement('video');v.loop=true;v.muted=true;v.playsInline=true;v.src='media/'+node.dataset.id+'.mp4';box.append(v);v.onplaying=()=>v.classList.add('playing');v.play().catch(()=>{});
  node.addEventListener('pointerleave',()=>{v.pause();v.remove()},{once:true});
 })
}
renderCatalog();counters();

const closeTag='<button data-do="close" class="dismiss" aria-label="Закрыть">'+icon('close')+'</button>';
const backTag='<button data-do="back" class="back" aria-label="Назад">'+icon('prev')+'Назад</button>';
function show(which,h,body,parent='',focus=''){
 const fresh=!panel.open;current=which;parentView=parent;
 if(fresh){lastFocus=document.activeElement;document.documentElement.classList.add('lock')}
 const detail=which==='product'||which==='movie';
 panel.className=which+(detail?' detail':' drawer');
 inner.innerHTML=(parent?backTag:'')+closeTag+(detail?'':'<h2 id="panelTitle">'+h+'</h2>')+body;
 if(fresh)panel.showModal();
 panel.scrollTop=inner.scrollTop=0;
 const el=(focus&&$(focus,inner))||$('.dismiss',inner);el.focus({preventScroll:true})
}
function dismiss(){
 if(panel.open)panel.close();
 document.documentElement.classList.remove('lock');inner.replaceChildren();current=parentView='';
 if(location.hash.startsWith('#jewel-'))history.replaceState(null,'',location.pathname+location.search+'#catalog');
 if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})
}
panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
let outside=false;
panel.addEventListener('pointerdown',e=>outside=e.target===panel);
panel.addEventListener('click',e=>{if(outside&&e.target===panel)dismiss();outside=false});
function mini(p){
 return '<div class="mini"><button data-do="item" data-id="'+p.id+'" class="item-mini"><img src="'+photo(p)+'" loading="lazy" alt=""><span>'+title(p)+'<small>'+rub(p.price)+'</small></span></button>'+heart(p,'icon-btn')+'</div>'
}
function listLiked(){
 const items=Array.from(likes).reverse();
 show('likes','Избранное',items.length?'<div class="rows">'+items.map(i=>mini(get(i))).join('')+'</div>':empty('Сохраните понравившееся','Нажмите на сердечко рядом с украшением. Выбранные модели останутся в этом браузере.'))
}
function queryResults(){
 const q=phrase.trim().toLowerCase().replace(/ё/g,'е').split(/\s+/);
 const results=collection.filter(p=>{
 let words=[p.name,title(p),p.detail,p.material,...p.hues.map(h=>hues[h][0]),p.price,...parts(p).map(a=>kinds[meaning.indexOf(a[0])])].join(' ').toLowerCase().replace(/ё/g,'е');return q.every(t=>words.includes(t))});
 $('#result-list').innerHTML=(results.length?results.map(mini).join(''):empty('Ничего не нашлось','Попробуйте название, цвет или вид украшения.','clear-search','Очистить поиск'))
}
function searchPanel(keep=false){
 if(!keep)phrase='';
 show('search','Поиск','<div class="field">'+icon('search')+'<input id="term" aria-label="Искать по названию или цвету" type="search" placeholder="Кольцо, пион, голубой…" autocomplete="off" value="'+safe(phrase)+'"></div><div id="result-list" class="rows" aria-live="polite"></div>','','#term');
 queryResults();$('#term').addEventListener('input',e=>{phrase=e.target.value;queryResults()})
}
let draft={};
function filterPanel(){
 draft={...section};
 const select=(label,id,opts)=>'<label class="filter-label">'+label+'<span class="select">'+icon('down')+'<select name="'+id+'">'+opts.map(([k,v])=>'<option value="'+k+'" '+(draft[id]===k?'selected':'')+'>'+v+'</option>').join('')+'</select></span></label>';
 show('filters','Фильтры','<form id="filters"><fieldset><legend>Оттенок</legend><div class="color-choices"></div></fieldset>'+select('Цена','amount',priceOptions)+select('Размер кольца','ring',[['','Все размеры'],['16','16'],['17','17'],['18','18']])+select('Сортировка','sort',sortOptions)+'<div class="filter-controls"><button class="primary" type="submit"></button><button type="button" class="line" data-do="reset">Сбросить все фильтры</button></div></form>');
 drawGems($('.color-choices'),'draft',draft.hue);syncCount();
 $('#filters').addEventListener('change',e=>{const el=e.target;draft[el.name]=el.name==='amount'?+el.value:el.value;syncCount()});
 $('#filters').addEventListener('submit',e=>{e.preventDefault();dismiss();revise(draft,true)})
}
function syncCount(){
 $$('.color-choices button').forEach(b=>b.setAttribute('aria-pressed',draft.hue===b.dataset.hue));
 const count=matches(draft).length;
 $('#filters .primary').textContent=count?'Показать ('+count+')':'Нет совпадений';$('#filters .primary').disabled=!count
}
function menuPanel(){
 show('menu','L’YUB','<div class="mn">'+[['catalog','Каталог'],['films','Видео'],['delivery','Доставка и заказ']].map(([k,t])=>'<a data-do="menu-link" href="#'+k+'">'+t+'</a>').join('')+'<a target="_blank" rel="noopener" href="'+DIRECT+'">Написать Камиле '+icon('tg')+'</a></div>')
}
function filmPanel(p){
 activeProduct=p;
 show('movie','','<div class="cinema"><video src="media/'+p.id+'.mp4" poster="'+photo(p)+'" controls muted loop autoplay playsinline></video><div class="film-copy"><div><h2 id="panelTitle">'+p.name+'</h2><p>'+rub(p.price)+'</p></div><button class="outline" data-do="item" data-id="'+p.id+'">Подробнее</button></div></div>')
}
function productView(p,part=0,from='',similar=false){
 activeProduct=p;choice=part;size='';
 const media=[p.id+'.jpg',p.id+'.mp4',p.extra,p.second?p.id+'-b.mp4':''].filter(Boolean);
 const preview='<div class="gallery"><div class="gallery-spot"><img src="'+photo(p)+'" alt="'+title(p)+'"></div><div class="thumbs">'+media.map((f,i)=>'<button aria-label="'+(f.endsWith('mp4')?'Видео':'Фото')+' '+(i+1)+'" data-do="gallery" data-file="'+f+'" aria-pressed="'+(!i)+'">'+(f.endsWith('mp4')?icon('play'):'<img src="media/'+f+'" alt="">')+'</button>').join('')+'</div></div>';
 const data='<div class="details">'+(similar?'<p class="similar">Подборка по образу с обложки</p>':'')+'<div class="category">'+p.item+'</div><h2 id="panelTitle">'+p.name+'</h2><strong id="price">'+rub(parts(p)[part][1])+'</strong><p class="descr">'+p.detail+'</p>'+(p.material?'<p class="material">'+p.material+'</p>':'')+
 (p.parts?'<fieldset><legend>Что добавить</legend><div class="choices">'+p.parts.map(([label],i)=>'<button data-do="part" data-part="'+i+'" aria-pressed="'+(choice===i)+'">'+label+'</button>').join('')+'</div></fieldset>':'')+
 '<div id="sizes"></div><p id="size-hint" role="status"></p><div class="buy"><button class="primary" data-do="add">Добавить в корзину</button>'+heart(p,'icon-btn')+'</div><p class="footnote">Наличие и цену подтвердит Камила в Telegram.</p><a class="line source" href="'+post(p.id)+'" target="_blank" rel="noopener">Публикация в канале</a></div>';
 show('product','',preview+data,from);
 buildSizes()
}
function needsSize(){return !!activeProduct.sizes&&['Кольцо','Комплект'].includes(parts(activeProduct)[choice][0])}
function buildSizes(){
 $('#sizes').innerHTML=needsSize()?'<fieldset><legend>Размер кольца</legend><div class="choices">'+[...activeProduct.sizes,'Уточнить'].map(s=>'<button data-do="size" data-size="'+s+'" aria-pressed="'+(size===s)+'">'+s+'</button>').join('')+'</div></fieldset>':activeProduct.adjust?'<p class="adjust">Регулируемый размер</p>':'';
 $('#size-hint').textContent=''
}
function selectMedia(el){
 const file=el.dataset.file,v=file.endsWith('mp4');
 $$('.thumbs button').forEach(b=>b.setAttribute('aria-pressed',b===el));
 $('.gallery-spot').innerHTML=v?'<video controls muted autoplay playsinline loop aria-label="'+title(activeProduct)+'" poster="'+photo(activeProduct)+'" src="media/'+file+'"></video>':'<img src="media/'+file+'" alt="'+title(activeProduct)+'">'
}
function itemRow(c){
 const p=get(c.id),[type,price]=parts(p)[c.part];
 return {name:type+' «'+p.name+'»',fit:c.size?(c.size==='Уточнить'?'Уточнить размер':'Размер '+c.size):'',price:price*c.qty}
}
function addItem(){
 if(needsSize()&&!size){$('#size-hint').textContent='Выберите размер или нажмите «Уточнить».';$('#sizes button').focus();$('#sizes').scrollIntoView({block:'center'});return}
 const id=activeProduct.id,fit=needsSize()?size:'';
 const exists=cart.find(c=>c.id===id&&c.part===choice&&c.size===fit);
 if(exists)exists.qty=Math.min(20,exists.qty+1);else cart.push({id,part:choice,size:fit,qty:1});
 syncBag();openCart()
}
function syncBag(){save('cart',cart);counters()}
function sum(){return cart.reduce((n,c)=>n+itemRow(c).price,0)}
function compose(){
 return 'Камила, здравствуйте! Подскажите, пожалуйста, есть ли в наличии эти украшения?\n\n'+cart.map(c=>{const r=itemRow(c);return r.name+(r.fit?', '+r.fit.toLowerCase():'')+' · '+c.qty+' шт. · '+rub(r.price)+'\n'+post(c.id)}).join('\n\n')+'\n\nПо каталогу выходит '+rub(sum())+' без доставки. Подтвердите, пожалуйста, сумму и подскажите, как оформить заказ.'
}
function openCart(){
 const rows=cart.map((c,i)=>{const a=itemRow(c);
 return '<div class="cart-row"><img src="'+photo(get(c.id))+'" alt=""><div class="cart-body"><b>'+a.name+'</b><small>'+a.fit+'</small><div class="quant"><div class="stepper"><button data-do="less" data-i="'+i+'" '+(c.qty===1?'disabled':'')+' aria-label="Уменьшить количество">'+icon('minus')+'</button>'+c.qty+'<button data-do="more-one" data-i="'+i+'" '+(c.qty===20?'disabled':'')+' aria-label="Увеличить количество">'+icon('plus')+'</button></div>'+rub(a.price)+'</div></div><button class="lil" data-do="delete" aria-label="Удалить '+a.name+'" data-i="'+i+'">'+icon('close')+'</button></div>'
 }).join('');
 const y=current==='basket'?inner.scrollTop:0;
 show('basket','Корзина',!cart.length?empty('Пока пусто','Выберите украшение и добавьте его в корзину. Здесь можно будет собрать заказ для Камилы.'):'<div class="cart-list">'+rows+'</div><div class="totals"><strong>Итого без доставки <span>'+rub(sum())+'</span></strong><p class="footnote">Доставку, наличие и оплату обсудите с Камилой в Telegram.</p><button class="primary" data-do="confirm">Подготовить заказ</button><button class="line" data-do="catalog">Продолжить выбор</button></div>');
 inner.scrollTop=y
}
function previewOrder(){
 show('confirm','Ваш заказ','<p class="descr">Скопируйте текст и вставьте его в сообщения канала. Можно добавить город для расчёта доставки.</p><textarea id="order" rows="8" aria-label="Текст сообщения для Камилы">'+safe(compose())+'</textarea><div class="order-actions"><button class="outline" data-do="copy">Скопировать текст</button><a class="primary" href="'+DIRECT+'" target="_blank" rel="noopener">'+icon('tg')+'Открыть Telegram</a></div><p class="footnote">Отправьте сообщение в открывшемся чате. Корзина сохранится в этом браузере.</p>','basket')
}
async function copyText(btn){
 const area=$('#order');if(!area.value.trim()){say('Добавьте текст сообщения');return}
 try{await navigator.clipboard.writeText(area.value)}catch{
  area.focus();area.select();area.setSelectionRange(0,area.value.length);if(!document.execCommand('copy')){say('Текст выделен. Скопируйте его вручную.');return}
 }
 btn.innerHTML=icon('check')+'Текст скопирован';
 area.addEventListener('input',()=>btn.textContent='Скопировать текст',{once:true})
}


function route(){
 if(location.hash.startsWith('#jewel-')){
 const p=get(location.hash.slice(7));if(p){catalog.scrollIntoView({behavior:'instant'});productView(p)}
 }
}
window.addEventListener('hashchange',route);route();
function goBack(){
 if(parentView==='likes')listLiked();else if(parentView==='search')searchPanel(true);else if(parentView==='basket')openCart();else if(parentView==='movie')filmPanel(activeProduct);else dismiss()
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-do]');if(!btn||btn.disabled||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const {do:act,id,kind,key,hue,part,i}=btn.dataset, p=get(id);
 if(btn.tagName==='A'&&act!=='menu-link')e.preventDefault();
 switch(act){
 case 'slide':heroSwitch(+btn.dataset.slide);break;
 case 'prevSlide':heroSwitch(slide-1);break;
 case 'nextSlide':heroSwitch(slide+1);break;
 case 'hero-video':{const v=$('.active video',stage);if(v)v.paused?v.play().catch(()=>{}):v.pause();break}
 case 'close':case 'menu-link':dismiss();break;
 case 'menu':menuPanel();break;
 case 'catalog':dismiss();reset();catalog.scrollIntoView();break;
 case 'search':case 'clear-search':searchPanel();break;
 case 'color':revise({kind:'Все',amount:0,ring:'',hue:hue===section.hue?'':hue},true);break;
 case 'kind':revise({kind,ring:['Все','Кольца','Комплекты'].includes(kind)?section.ring:''});break;
 case 'more':{const before=section.limit;section.limit+=8;renderCatalog();$$('.card-link')[before]?.focus({preventScroll:true});break}
 case 'filters':filterPanel();break;
 case 'draft':draft.hue=hue===draft.hue?'':hue;syncCount();break;
 case 'reset':if(panel.open)dismiss();reset();catalog.scrollIntoView();break;
 case 'clear':revise({[key]:key==='amount'?0:''});break;
 case 'forward':case 'backward':rail.scrollBy({left:($('.film',rail).offsetWidth+parseFloat(getComputedStyle(rail).gap))*(act==='forward'?1:-1),behavior:motion.matches?'instant':'smooth'});break;
 case 'likes':listLiked();break;
 case 'heart':{
  if(likes.has(p.id))likes.delete(p.id);else likes.add(p.id);save('hearts',Array.from(likes));counters();
  if(current==='likes'){const pos=inner.scrollTop;listLiked();inner.scrollTop=pos}
  else say(likes.has(p.id)?'В избранном':'Удалено из избранного');break
 }
 case 'film':filmPanel(p);break;
 case 'playItem':e.preventDefault();productView(p,+part||0,current);selectMedia($('.thumbs [data-file$=mp4]'));break;
 case 'similar':case 'item':productView(p,+part||0,current,act==='similar');break;
 case 'gallery':selectMedia(btn);break;
 case 'back':goBack();break;
 case 'part':choice=+part;size='';$$('[data-do="part"]',inner).forEach(b=>b.setAttribute('aria-pressed',btn===b));$('#price').textContent=rub(parts(activeProduct)[choice][1]);buildSizes();break;
 case 'size':size=btn.dataset.size;$$('[data-do="size"]',inner).forEach(b=>b.setAttribute('aria-pressed',b===btn));$('#size-hint').textContent='';break;
 case 'add':addItem();break;
 case 'basket':openCart();break;
 case 'less':case 'more-one':case 'delete':if(act==='delete')cart.splice(+i,1);else cart[+i].qty+=act==='less'?-1:1;syncBag();openCart();break;
 case 'confirm':previewOrder();break;
 case 'copy':copyText(btn);break
 }
})

