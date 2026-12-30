const works=[
 {slug:'nika',title:'Ника Шолкова',type:'Фото и видео',question:'Близок ли мне стиль фотографа?',copy:'Свадьба, семья или студия? Фильтры в портфолио оставляют только нужные съёмки. После просмотра можно узнать стоимость и спросить, свободна ли дата.'},
 {slug:'alibi',title:'Алиби',type:'Барбершоп',question:'Кому доверить стрижку?',copy:'Услуги у младшего и старшего барбера идут в одном порядке. Так проще сравнить цены, выбрать мастера по портрету и записаться именно к нему.'},
 {slug:'olright',title:'ОЛ’РАЙТ',type:'Ремонт квартир',question:'Как оценить качество отделки?',copy:'Рядом с фотографиями комнат объясняем решения мастеров. В кухне-гостиной показываем, как линии света и бра создают два сценария освещения.'}
]
const price=t=>'<mark>'+t.replaceAll(' ','&nbsp;')+'</mark>'


const tasks=['Создать сайт','Привлечь клиентов','Обновить сайт']
const answer=['Лендинг за '+price('15 000 ₽')+'. Первый экран покажем бесплатно. Для магазина и многостраничного сайта рассчитаем цену отдельно.','Настроим Яндекс Директ от '+price('10 000 ₽')+' разово. Рекламный бюджет оплачивается отдельно.','Обновим фотографии, тексты и контакты. Сопровождение от '+price('3 000 ₽')+' в месяц.']


const order=[1,0,2]
const captions=['В портфолио можно выбрать вид съёмки и посмотреть только подходящие серии.','Цены легко сравнить, а к выбранному мастеру можно записаться прямо из его профиля.','Показываем комнаты крупно и объясняем детали, от линий света до настенных бра.']


const rates=[
 ['Лендинг','15 000 ₽','Разовая разработка','Структура, тексты, дизайн и код. Первый экран покажем бесплатно. Многостраничный сайт и магазин оценим индивидуально.'],
 ['Яндекс Директ','от 10 000 ₽','Разовая настройка','Настроим объявления для тех, кто ищет Вашу услугу. Ведение — от 10 000 ₽ в месяц. Рекламный бюджет оплачивается отдельно.'],
 ['Сопровождение','от 3 000 ₽','В месяц','Обновим фотографии, тексты и контакты. Если нужны только разовые правки, рассчитаем стоимость отдельно.']
]

const switches=[...document.querySelectorAll('.choice>button')]
switches.forEach(b=>b.onclick=()=>{const open=b.getAttribute('aria-expanded')==='false';switches.forEach(s=>{s.setAttribute('aria-expanded',s===b&&open);s.nextElementSibling.hidden=s!==b||!open})})

const picks=[...document.querySelectorAll('.tabs button')]
function select(i){
 const w=works[i]
 $('#story').innerHTML=`<small>${w.title} · ${w.type}</small><h2 class="start"><em>${w.question}</em></h2><p>${captions[i]}</p><a class="pill" href="${w.slug}.html">Читать кейс</a>`
 const cover=$('.feature')
 cover.innerHTML=`<img src="assets/${w.slug}/desktop.jpg" alt="${w.title} · первый экран">`
 Object.assign(cover.dataset,{id:w.slug,name:w.title,site:'https://'+['fotograf-nika.ru','alibi-krd.ru','olright.ru'][i]+'/'})
 cover.setAttribute('aria-label','Рассмотреть проект · '+w.title)
 history.replaceState({...history.state,project:i},'')
 picks.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.index===i))
}
picks.forEach(b=>b.onclick=()=>{select(+b.dataset.index);if(innerWidth<=750)$('#story').scrollIntoView()})
select(history.state?.project??1)

addEventListener('popstate',()=>renderPrice(history.state?.rate??0))
const list=[...document.querySelectorAll('.menu button')]
function renderPrice(i){
 const [title,cost,unit,desc]=rates[i]
 $('#sheet').innerHTML=`<small>${title} · ${unit}</small><h2 class="start">${price(cost)}</h2><p class="seam">${desc}</p><div class="actions"><a href="contacts.html?topic=${['landing','direct','support'][i]}" class="pill">Обсудить услугу</a><a class="link" href="${['#scope','services.html#promotion','services.html#support'][i]}">${i?'Все условия':'Что входит в стоимость'}</a></div>`
 history.replaceState({...history.state,rate:i},'')
 list.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}
list.forEach((b,i)=>b.onclick=()=>renderPrice(i));renderPrice(history.state?.rate??0)

document.querySelectorAll('[data-rate]').forEach(a=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 if(location.hash!==a.hash)history.pushState(history.state,'',a.hash)
 renderPrice(+a.dataset.rate)
 const prices=$('#prices')
 prices.tabIndex=-1
 prices.focus({preventScroll:true})
 prices.scrollIntoView()
})

