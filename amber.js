// The page chooses a destination. Only the animation clock advances the brush.
;(()=>{
 const svg=$('#amber'),ink=$('#amber path')

 let width,height,margin,bands={},goal,preferred='',dirty=true,active=null,flight=null
 const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
 const bounds=q=>{const r=$(q).getBoundingClientRect();return {t:r.top+scrollY,b:r.bottom+scrollY,l:r.left,r:r.right}}
 const page=document.body.dataset.page
 // Each stop names an actual heading or caption. Signed reach chooses the margin.
 const itinerary={
  index:[['#scope h2',.39],['#process h2',.54],['.questions h2',.35],['#contact h2',-.68]],
  services:[['h1',.36],['#build h2',.31],['#promotion h2',.49],['#support h3',.35],['.bridge h2',.34],['#contact h2',-.7]],
  landing:[['h1',.47],['.intro+.split h2',.42],['#prices h2',.39],['#process h2',.59],['.samples h2',.38],['.questions h2',.32],['#contact h2',.73]],
  portfolio:[['h1',.52],['#alibi .plate>p',-.61],['#nika .plate>p',-.51],['#olright .plate>p',-.55],['#contact h2',-.67]],
  about:[['h1',-.66],['.split h2',.36],['#process h2',.55],['#contact h2',.68]],
  contacts:[['h1',.49],['.split h2',.29]],
  '404':[['h1',-.79]],
  alibi:[['.case h2',.36],['.split h2',.28],['.feature h2',-.35],['.result h2',.33],['#contact h2',.66]],
  nika:[['.case h2',.31],['.feature h2',-.37],['.result h2',.38],['#contact h2',-.71]],
  olright:[['.case h2',.35],['.split h2',.37],['.feature h2',-.32],['#contact h2',.73]]
 }
 const stops=itinerary[page].map(([q,reach],i)=>{
    const el=$(q),id=i===0&&page!=='index'?'intro':q==='#contact h2'?'about':q.split(' ')[0].slice(1)
    el.dataset.ink=id
    return {q,el,id,reach}
 })

 function measure(){
   width=document.documentElement.clientWidth;height=document.body.offsetHeight
   margin=width*.046;bands={}
   function band(id,el,side,edge){
     if(!el)return
     const range=document.createRange()
     range.selectNodeContents(el)
     const rects=[...range.getClientRects()].filter(r=>r.width>1&&r.height>1)
     const last=rects.at(-1)
     if(!last)return
     const row=rects.filter(r=>r.top<last.bottom-3&&r.bottom>last.top+3)
     const left=Math.min(...row.map(r=>r.left)),right=Math.max(...row.map(r=>r.right))
     const y=Math.max(...row.map(r=>r.bottom))+scrollY+3
     bands[id]={id,y,side,x:side===1?margin:width-margin,left,right,edge,arc:clamp((right-left)*.012,1.5,4)}
   }
   if(page==='index'){
     const work=bounds('#work').t,prices=bounds('#prices').t
     band('intro',$('h1'),1,work)
     band('choice',$('.answer:not([hidden]) p'),-1,work)
     band('work',$('#story h2'),1,work)
     const tab=bounds('.tabs [aria-pressed=true]')
     bands.projects={id:'projects',y:tab.t+.5,left:tab.l+1,right:tab.r-1,x:margin,side:1,edge:prices,arc:0}
     band('prices',$('#sheet mark'),-1,prices)
     band('owner',$('#about h2'),1,bounds('#about').t)
   }
   for(const {el,id,reach} of stops){
     const edge=el.closest('article,section').getBoundingClientRect().top+scrollY
     band(id,el,Math.sign(reach),edge)
   }
   dirty=false
 }
 function connect(a,b){
   const u=bands[a],v=bands[b],s=u.side,t=v.side
   const x=u.x,y=u.y,X=v.x,Y=v.y
   const radius=margin*.54,dx=x-s*radius,ex=X-t*radius
   const turn=(from,to)=>Math.sign(to-from)*Math.min(radius*1.6,Math.abs(to-from)*.42)
   let d='M'+x+' '+y
   const c=(...q)=>{d+=' C'+q.join(' ')}
   function vertical(ax,ay,bx,by){
     const dir=turn(ay,by)
     c(ax,ay+dir*.6,bx,by-dir*.6,bx,by)
   }
   if(s===t&&Math.abs(Y-y)<radius*2.7){
      const size=Math.min(margin*.88,Math.abs(Y-y)*.77)
      c(x-s*size,y,X-t*size,Y,X,Y)
   }else if(s===t){
      const r=turn(y,Y)
      c(x-s*radius*.7,y,dx,y+r*.3,dx,y+r)
      vertical(dx,y+r,ex,Y-r)
      c(ex,Y-r*.3,X-t*radius*.7,Y,X,Y)
   }else{
      const seam=page==='index'&&['choice','intro'].includes(a)&&['intro','choice'].includes(b)?bounds('#work').t:(y<Y?v.edge:u.edge)
      const r=turn(y,seam),R=turn(seam,Y),span=Math.min(width*.12,Math.abs(seam-y)*.3,Math.abs(Y-seam)*.3)
      c(x-s*radius*.7,y,dx,y+r*.3,dx,y+r)
      vertical(dx,y+r,dx,seam-r)
      c(dx,seam-r*.38,dx+s*span*.25,seam,dx+s*span,seam)
      c(dx+s*width*.27,seam,width*.39+(s===1?0:width*.22),seam-13,width*.5,seam-13)
      c(width*(s===1?.61:.39),seam-13,ex+t*width*.27,seam,ex+t*span,seam)
      c(ex+t*span*.25,seam,ex,seam+R*.38,ex,seam+R)
      vertical(ex,seam+R,ex,Y-R)
      c(ex,Y-R*.3,X-t*radius*.7,Y,X,Y)
   }
   return d.slice(d.indexOf(' C'))
 }

 function wanted(){
   const middle=scrollY+innerHeight*.51
   const visible=b=>b&&b.y>scrollY+80&&b.y<scrollY+innerHeight-12
   if(visible(bands.projects)&&bounds('#work').t<innerHeight*.42)return 'projects'
   if(visible(bands[preferred]))return preferred
   if(scrollY<35&&bands.intro)return 'intro'
   if(scrollY+innerHeight>=height-3&&visible(bands.about))return 'about'
   const score=b=>Math.abs(b.y-middle)-(b.id===goal?52:0)+(visible(b)?0:250)
   return Object.values(bands).filter(b=>b.id!=='choice').sort((a,b)=>score(a)-score(b))[0].id
 }
 // The same centreline is used for travel and rest, including the turns.
 function segment(b,back=false){
   const {left,right,arc,y}=b
   const [x,X]=(b.side===1)!==back?[left,right]:[right,left]
   return {start:x,end:X,d:' Q'+(x+X)/2+' '+(y-arc*2)+' '+X+' '+y}
 }
 function rest(b){
   const part=segment(b)
   ink.setAttribute('d','M'+part.start+' '+b.y+part.d)
   ink.style.strokeDasharray='none';ink.style.strokeDashoffset='0'
   flight=null;active=b
 }
 function travel(a,b,now){
   const start=segment(a,true),end=segment(b)
   const d='M'+start.start+' '+a.y+start.d+' L'+a.x+' '+a.y+connect(a.id,b.id)+' L'+end.start+' '+b.y+end.d
   ink.setAttribute('d',d)
   const len=ink.getTotalLength()
   flight={start:now,duration:clamp(580+len*.22,720,1350),len,a,b}
 }
 function tick(now){
   const paused=document.body.classList.contains('paused')
   if(dirty)measure()
   const key=wanted(),b=bands[key]
   if(!b)return
   if(goal!==key||active!==b&&flight?.b!==b){
      const a=flight?.b||active
      goal=key;svg.dataset.target=key
      if(!a||paused||!bands[a.id]||a.id===key){
         if(!paused&&key==='projects'&&a?.id===key&&Math.abs(a.left-b.left)>1)
           flight={start:now,duration:440,a,b,slide:true}
         else rest(b)
      }else travel(bands[a.id],b,now)
   }
   if(flight){
     const {start,duration,len,a,b,slide}=flight
     const t=clamp((now-start)/duration,0,1),u=t*t*(3-2*t)
     if(t===1||paused)rest(b)
     else if(slide){
       ink.style.strokeDasharray='none'
       ink.setAttribute('d','M'+(a.left+(b.left-a.left)*u)+' '+b.y+' H'+(a.right+(b.right-a.right)*u))
     }else{
       const tail=(len-b.right+b.left)*u,head=(a.right-a.left)*(1-u)+len*u
       ink.style.strokeDasharray=(head-tail)+' '+(len+2)
       ink.style.strokeDashoffset=String(-tail)
     }
     if(flight)schedule()
   }
 }

 let pending=false
 function schedule(){if(!pending){pending=true;requestAnimationFrame(now=>{pending=false;tick(now)})}}
 function refresh(){dirty=true;schedule()}
 document.addEventListener('click',e=>{
   const b=e.target.closest('button,a')
   if(!b)return
   if(b.matches('[data-rate]')||b.closest('.menu'))preferred='prices'
   else if(b.closest('.choice'))preferred=$('.answer:not([hidden])')?'choice':'intro'
   else if(b.closest('.tabs'))preferred='projects'
   else preferred=''
   refresh()
 })
 const resize=new ResizeObserver(refresh)
 for(const el of all('body,section,details,.choice,#story,#sheet'))resize.observe(el)
 addEventListener('resize',refresh)
 addEventListener('scroll',schedule,{passive:true})
 document.fonts.ready.then(refresh)
 schedule()
})()
