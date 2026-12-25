'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const production=document.documentElement.classList.contains('export')
const sets={
 draft:[
 ['pane-assigned',1100,49,62],['pane-assigned',100,40,62],['pane-assigned',95,30,61],['pane-assigned',95,22,60],['pane-assigned',150,16,59],['pane-assigned',180,16,59,true],
 ['pane-draft',480,16,59],['pane-draft',100,22,65],['pane-draft',100,32,74],['pane-draft',100,44,81],['pane-draft',2000,53,86],
 ['pane-edited',675,53,86],['pane-edited',100,59,87],['pane-edited',100,64,88],['pane-edited',130,68,89],['pane-edited',2780,71,90]],
 privacy:[
 ['box-edited',1670,41,41],['box-edited',115,34,36],['box-edited',115,29,32],['box-edited',280,24,29],['box-edited',165,24,29,true],
 ['box-note-empty',920,24,22],['box-note',735,24,22],['box-note',110,32,26],['box-note',115,42,37],['box-note',130,55,50],['box-note',1490,60,53],
 ['box-note',105,47,40],['box-note',105,31,31],['box-note',105,16,24],['box-note',300,10,21],['box-note',185,10,21,true],['box-edited',1580,10,30]]
}
function frame(key,i,still=false){
 const el=$('[data-motion-target="'+key+'"]'),img=el.querySelector('img'),ptr=el.querySelector('.pointer')
 const [name,delay,x,y,hit]=sets[key][i]
 const src='views/'+name+'.webp'
 if(img.getAttribute('src')!==src)img.src=src
 ptr.style.display=still?'none':'block';ptr.style.left=x+'%';ptr.style.top=y+'%';ptr.classList.toggle('hit',!!hit)
 return delay
}
window.steps=sets
window.draw=async(key,i)=>{const d=frame(key,i);await $('[data-motion-target="'+key+'"] img').decode();return d}
if(!production){
 const measure=()=>{document.documentElement.style.setProperty('--s',Math.min(1,document.documentElement.clientWidth/1400));progress()}
 const progress=()=>$('.progress').style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight)))+')'
 addEventListener('resize',measure);addEventListener('scroll',progress,{passive:true});measure()
 const slides=[['home','Inbox'],['owner','Ticket assignment'],['explanation','Triage details'],['draft','Reply draft'],['note','Internal note'],['waiting','Conversation'],['activity','Activity'],['library','Knowledge base'],['reports','Reports'],['phone-list','Mobile inbox'],['phone-ticket','Mobile ticket'],['phone-guide','Related guide'],['before','Original interface']]
 $('#screens span').textContent=slides.length
 const viewer=$('#viewer'),area=$('.imagearea')
 let current=0
 const zoom=on=>{area.classList.toggle('big',on);$('#zoom').textContent=on?'Fit':'Zoom in';area.scrollTop=area.scrollLeft=0}
 const show=n=>{current=(n+slides.length)%slides.length;const [id,name]=slides[current]
 $('#shotname').textContent=name+' · '+(current+1)+' / '+slides.length
 $('#lightbox').src='views/'+id+'.webp';$('#lightbox').alt=name;zoom(false);if(!viewer.open)viewer.showModal()}
 $$('[data-view]').forEach(el=>{el.addEventListener('click',()=>show(slides.findIndex(s=>s[0]===el.dataset.view)))})
 $('#screens').onclick=()=>show(0)
 $('#next').onclick=()=>show(current+1);$('#prev').onclick=()=>show(current-1)
 $('#zoom').onclick=area.onclick=()=>zoom(!area.classList.contains('big'))
 $('#exit').onclick=()=>viewer.close()
 viewer.onkeydown=e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)}
 const media=matchMedia('(prefers-reduced-motion:reduce)')
 let stopped=media.matches
 const visible=new Set(),timers={},pos={draft:0,privacy:0}
 function run(k){
  clearTimeout(timers[k])
  if(stopped||!visible.has(k)||document.hidden||viewer.open)return
  const wait=frame(k,pos[k]);pos[k]=(pos[k]+1)%sets[k].length
  timers[k]=setTimeout(()=>run(k),wait)
 }
 const watch=new IntersectionObserver(records=>records.forEach(entry=>{
 const k=entry.target.dataset.motion;entry.isIntersecting?visible.add(k):visible.delete(k);run(k)
 }))
 $$('[data-motion]').forEach(s=>watch.observe(s))
 const all=()=>Object.keys(sets).forEach(k=>run(k))
 const state=()=>{
  document.body.classList.toggle('paused',stopped)
  const b=$('#pause');b.classList.toggle('paused',stopped);b.textContent=stopped?'Play motion':'Pause motion';b.setAttribute('aria-label',b.textContent)
  all()
 }
 state()
 $('#pause').onclick=()=>{stopped=!stopped;state()}
 media.onchange=()=>{stopped=media.matches;state()}
 document.addEventListener('visibilitychange',all);viewer.addEventListener('close',all)
}
