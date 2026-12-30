'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const root=document.documentElement,menu=$('#menu'),theme=$('#theme'),links=$('#links')
function applyTheme(dark){
 root.classList.toggle('dark',dark)
 theme.setAttribute('aria-pressed',String(dark))
 all('.logo').forEach(img=>img.src=dark?'assets/sign-night.svg':'assets/sign.svg')
}
applyTheme(root.classList.contains('dark'))
theme.onclick=()=>{
 const dark=!root.classList.contains('dark')
 applyTheme(dark)
 try{localStorage.setItem('lemur-agency',dark?'dark':'light')}catch{}
}
addEventListener('pageshow',()=>{try{applyTheme(localStorage.getItem('lemur-agency')==='dark')}catch{}})
function closeMenu(){menu.setAttribute('aria-expanded','false')}
menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))closeMenu()})
document.addEventListener('focusin',e=>{if(!links.contains(e.target)&&e.target!==menu)closeMenu()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}})
matchMedia('(max-width:900px)').addEventListener('change',closeMenu)
if('IntersectionObserver' in window){
 const watch=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries)target.classList.toggle('run',isIntersecting)
 },{threshold:0})
 all('.mark,article,.pair,.feature>div').forEach(el=>watch.observe(el))
}
const tabs=all('.toc a'),items=all('article')
if(items.length){
 let pending=false
 function update(){
  pending=false
  const dist=items.map(el=>{const r=el.getBoundingClientRect();return Math.abs(r.top+r.height*.5-innerHeight*.52)})
  const index=dist.indexOf(Math.min(...dist))
  tabs.forEach((a,i)=>i===index?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);update()
}
const modal=$('dialog')
if(modal){
 const photo=$('.viewer img'),viewer=$('.viewer'),zoom=$('#zoom')
 let origin
 function scale(on){
  viewer.classList.toggle('large',on)
  zoom.textContent=on?'Уменьшить':'Увеличить'
  zoom.setAttribute('aria-pressed',String(on))
  viewer.scrollTo(0,0)
 }
 function display(mode){
  photo.classList.toggle('phone',mode==='mobile')
  photo.src='assets/'+origin.dataset.id+'/'+mode+'.jpg'
  all('[data-img]').forEach(button=>{
   const selected=button.dataset.img===mode
   button.setAttribute('aria-pressed',String(selected))
   if(selected)photo.alt=origin.dataset.name+' · '+button.textContent
  })
  scale(false)
 }
 all('[aria-haspopup="dialog"]').forEach(button=>button.onclick=()=>{
   origin=button
   $('#name').textContent=button.dataset.name
   $('#site').href=button.dataset.site
   display(button.classList.contains('detail')?'detail':'desktop')
   modal.showModal()
   $('#close').focus()
 })
 all('[data-img]').forEach(button=>button.onclick=()=>display(button.dataset.img))
 zoom.onclick=()=>scale(!viewer.classList.contains('large'))
 $('#close').onclick=()=>modal.close()
 modal.onclose=()=>origin.focus({preventScroll:true})
 modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
}
if($('#lead')){
 const topic=new URLSearchParams(location.search).get('topic')
 const topics={direct:'Хочу обсудить настройку Яндекс Директа от 10 000 ₽ разово.',support:'Хочу обсудить сопровождение сайта от 3 000 ₽ в месяц.',landing:'Хочу обсудить лендинг за 15 000 ₽ и посмотреть первый экран.',services:'Хочу подобрать услуги для моего бизнеса.',site:'Хочу обсудить структуру и стоимость сайта.',alibi:'Нужен сайт с записью, как у «Алиби».',nika:'Обсудим портфолио, как у Ники Шолковой?',olright:'Хочу показать работы, как в проекте ОЛ’РАЙТ.'}
 if(Object.hasOwn(topics,topic)){
  $('#topic').textContent='Можно начать так. «'+topics[topic]+'»'
  $('#topic').hidden=false
 }
 const form=$('#lead'),input=$('#channel'),consent=$('input[type=checkbox]')
 form.querySelector('button').disabled=false
 form.oninput=()=>{for(const el of [$('#info'),$('#notice'),$('#success')])el.textContent='';input.removeAttribute('aria-invalid');consent.removeAttribute('aria-invalid')}
 form.onsubmit=e=>{
   e.preventDefault()
   form.oninput()
   const value=input.value.trim()
   const ok=/^@[a-z]\w{4,31}$/i.test(value)||/^[^\s@.]+(?:\.[^\s@.]+)*@(?:[^\s@.]+\.)+[^\s@.]{2,}$/.test(value)||(/^\+?[\d ()-]+$/.test(value)&&/^\d{10,15}$/.test(value.replace(/\D/g,'')))
   if(!ok){input.setAttribute('aria-invalid','true');$('#info').textContent=value?'Проверьте формат. Например, name@example.org или @example.':'Укажите тестовый контакт.';input.focus();return}
   if(!consent.checked){consent.setAttribute('aria-invalid','true');$('#notice').textContent='Подтвердите согласие для проверки формы.';consent.focus();return}
   $('#success').textContent='Проверка пройдена. Данные не отправлялись.'
 }
}


const preference=matchMedia('(prefers-reduced-motion: reduce)')
function pause(on){
 document.body.classList.toggle('paused',on)
 $('#motion').setAttribute('aria-pressed',String(on))
 $('#motion').textContent=on?'Включить движение':'Остановить движение'
}
pause(preference.matches||sessionStorage.getItem('paused')==='true')
addEventListener('pageshow',e=>{
 if(e.persisted)pause(preference.matches||sessionStorage.getItem('paused')==='true')
})
preference.onchange=e=>pause(e.matches)
$('#motion').onclick=()=>{pause(!document.body.classList.contains('paused'));sessionStorage.setItem('paused',String(document.body.classList.contains('paused')))}
