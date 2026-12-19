const $=s=>document.getElementById(s),fa=n=>n.toLocaleString('fa-IR'),price=n=>fa(n)+' تومان',dur=p=>['01_stickman_v2','03_paper_cutout'].includes(p.id)?54:30
const detail=$('details'),video=$('movie'),gallery=$('gallery'),mobile=matchMedia('(max-width:700px)')
let shown=projects,active=null,last=null,trackURL
const categories=['همه','تبلیغاتی','داستانی','آموزشی','تدوین','سه‌بعدی','شبکه‌های اجتماعی']
function scrollToPart(el){el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
function stop(){video.pause();video.removeAttribute('src');video.replaceChildren();video.load();if(trackURL)URL.revokeObjectURL(trackURL)}
function closeSample(move=true){
 stop();detail.hidden=true
 if(last){last.setAttribute('aria-expanded','false');if(move){last.focus({preventScroll:true});scrollToPart(last)}}
 active=null;last=null
}
function filter(cat){
 closeSample(false);document.querySelectorAll('#filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===cat)))
 shown=projects.filter(p=>cat==='همه'||p.categories.includes(cat))
 $('count').textContent=fa(shown.length)+' نمونه'
 document.querySelector('main').append(detail)
 gallery.replaceChildren()
 shown.forEach(p=>{
 const b=document.createElement('button');b.className='photo card';b.id='card-'+p.id;b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','details')
 b.innerHTML='<span class="folio">'+fa(projects.indexOf(p)+1)+'</span><span class="tape"></span><span class="shot"><img alt="" loading="lazy" src="posters/'+p.id+'.webp"><i></i><span class="stamp">'+fa(dur(p))+' ثانیه</span></span><span class="row"><b class="cardTitle">'+p.style+'</b><small dir="ltr">'+p.english+'</small></span><span class="desc">'+p.description+'</span><span class="row"><span>'+p.title+'</span><span class="note">فیلم و قیمت ←</span></span>'
 b.onclick=()=>active===p?closeSample():openSample(p);gallery.append(b)
 })
}
function position(){
 if(!active)return
 const i=shown.indexOf(active),end=mobile.matches?i:Math.min(i+(i%2===0?1:0),shown.length-1)
 $('card-'+shown[end].id).after(detail)
}
function openSample(p,calc=false){
 if(!shown.includes(p))filter('همه')
 closeSample(false);active=p;last=$('card-'+p.id);last.setAttribute('aria-expanded','true')
 $('sampleTitle').textContent=p.title+' · '+p.style;$('en').textContent=p.english
 $('look').textContent=p.look;$('uses').textContent=p.applications;$('note').textContent='خوب است بدانید — '+p.tip
 $('spec').textContent=fa(dur(p))+' ثانیه  ·  افقی ۱۶ به ۹  ·  نسخهٔ اصلی فول‌اچ‌دی'
 $('style').value=p.id
 video.poster='posters/'+p.id+'.webp';video.src='media/'+p.id+'.mp4'
 video.setAttribute('aria-label',p.title)
 const tr=document.createElement('track');tr.kind='subtitles';tr.srclang='fa';tr.label='فارسی'
 trackURL=URL.createObjectURL(new Blob([captions[p.id]],{type:'text/vtt'}));tr.src=trackURL;video.append(tr)
 detail.hidden=false;position();quote()
 $('prev').disabled=$('next').disabled=shown.length===1
 const el=calc?$('calc'):detail
 if(!calc){detail.focus({preventScroll:true});video.play().catch(()=>{})}
 else $('style').focus({preventScroll:true})
 scrollToPart(el)
}
function quote(){
 if(!active)return
 let raw=$('seconds').value.trim().replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)%16))
 let n=Number(raw),unit=rates[active.id],valid=/^[0-9]+$/.test(raw)&&n>=1&&n<=3600
 $('seconds').setAttribute('aria-invalid',String(!valid));$('rate').textContent='هر ۳۰ ثانیه '+price(unit)+' · حداقل سفارش '+price(minimumOrder)
 const baseCost=Math.max(minimumOrder,Math.round(unit*n/30))
 const writing=$('studio').checked,extra=writing?writingRate*n:0
 $('writingFee').textContent='نگارش توسط وینوکس، هر ثانیه '+price(writingRate)+' اضافه'
 $('costs').hidden=!valid
 $('base').textContent=valid?price(baseCost):''
 $('extra').textContent=valid?(writing?price(extra):'متن مشتری · ۰ تومان'):''
 $('total').textContent=valid?'جمع کل '+price(baseCost+extra):'زمان را از ۱ تا ۳۶۰۰ ثانیه وارد کنید.'
 $('status').textContent='';$('copy').disabled=!valid
 document.querySelectorAll('[data-sec]').forEach(b=>b.classList.toggle('on',valid&&+b.dataset.sec===n))
 const requested=[['sub','زیرنویس'],['music','موسیقی پس‌زمینه'],['sfx','افکت صوتی'],['voice','گویندگی فارسی'],['story','تأیید استوری‌بورد']].map(([key,title])=>title+' '+($(key).checked?'✓':'✗'))
 $('order').value=valid?['سلام، از دفتر Vynox نمونهٔ «'+active.title+'» را دیدم.', 'سبک درخواستی — '+active.style+' ('+active.english+')', $('topic').value.trim()?'موضوع — '+$('topic').value.trim():'',fa(n)+' ثانیه، '+$('format').value,requested.join('، '),writing?'نگارش متن و سناریو با وینوکس — '+price(extra):'متن و سناریو را خودم می‌فرستم.','برآورد اولیه — '+price(baseCost+extra),'لطفاً مبلغ نهایی و زمان تحویل را اعلام کنید.'].filter(Boolean).join('\n'):''
}
$('calc').onsubmit=e=>e.preventDefault()
$('calc').oninput=quote
$('style').onchange=()=>openSample(projects.find(p=>p.id===$('style').value),true)
$('example').onclick=()=>{$('topic').value=active.description;quote()}
document.querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{$('seconds').value=fa(+b.dataset.sec);quote()})
$('copy').onclick=async()=>{
 const area=$('order');let ok=false
 try{await navigator.clipboard.writeText(area.value);ok=true}catch{area.focus();area.select();try{ok=document.execCommand('copy')}catch{}}
 $('status').textContent=ok?'متن سفارش کپی شد.':'متن بالا را انتخاب و کپی کنید.'
}
$('close').onclick=$('back').onclick=()=>closeSample()
$('prev').onclick=()=>openSample(shown[(shown.indexOf(active)+shown.length-1)%shown.length])
$('next').onclick=()=>openSample(shown[(shown.indexOf(active)+1)%shown.length])
$('price').onclick=()=>openSample(active||shown[0],true)
$('jump').onclick=()=>{video.pause();scrollToPart($('calc'))}
$('toggle').onclick=()=>video.paused?video.play().catch(()=>{}):video.pause()
video.onplay=()=>$('toggle').textContent='مکث'
video.onpause=video.onended=()=>$('toggle').textContent='پخش فیلم'
$('full').onclick=()=>{if(video.requestFullscreen)video.requestFullscreen().catch(()=>{});else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen()}
const show=$('show'),modal=$('modal')
$('watch').onclick=$('reel').onclick=()=>{video.pause();modal.showModal();show.src='media/Vynox-Final.mp4';show.play().catch(()=>{})}
$('shut').onclick=()=>modal.close()
modal.onclose=()=>{show.pause();show.removeAttribute('src');show.load()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&!document.fullscreenElement&&active)closeSample()})
mobile.addEventListener('change',()=>{if(active){let play=!video.paused;position();if(play)video.play().catch(()=>{})}})
for(const cat of categories){let b=document.createElement('button');b.textContent=cat;b.onclick=()=>filter(cat);$('filters').append(b)}
projects.forEach(p=>$('style').add(new Option(p.style+' — '+p.title,p.id)))
filter('همه')

for(const player of [show,video])for(const event of ['contextmenu','dragstart'])player.addEventListener(event,e=>e.preventDefault())
