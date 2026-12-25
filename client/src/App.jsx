import {useEffect, useState, useRef, useCallback} from "react"
import {api} from "./api"
import {Desk, ErrorMessage, Button, Icon, useDesk} from "./UI"
import Modal, {Foot,Shortcuts} from "./Modal"
import {Sidebar,Queue} from "./Inbox"
import TicketWorkspace from "./TicketWorkspace"
import {KnowledgeBase,Reports,Settings} from "./WorkspacePages"
import {emptyView,fromLocation,hrefFor,loadWorkspace,names,pages,preferences,readKey,store,ticketView,visibleTickets} from "./workspace"

function Intake(){
 const {run,saveTicket,busy}=useDesk()
 function submit(e){
  e.preventDefault()
  const fields=Object.fromEntries(new FormData(e.target))
  run(async()=>{
   const created=await api("/api/tickets",{method:"POST",body:{requester:fields.name,title:fields.title,description:fields.body}})
   saveTicket(created,`Ticket #${created.id} created`,true)
  })
 }
 return <Modal title="New ticket"><form id="create" onSubmit={submit}>
  <label>Requester<input name="name" required minLength="2" maxLength="80" placeholder="Full name" readOnly={busy}/></label>
  <label>Subject<input name="title" required minLength="4" maxLength="200" placeholder="What needs fixing?" readOnly={busy}/></label>
  <label>Description<textarea name="body" required minLength="12" maxLength="10000" placeholder="What happened? Who is affected?" readOnly={busy}/></label>
  <small className="hint"><Icon name="ListChecks" size={19}/> Resolve suggests a category and priority when you create the ticket.</small>
  <Foot label="Create ticket"/>
 </form></Modal>
}

export default function App(){
 const [settings,setSettings]=useState(preferences)
 const profile=settings.analystName
 const [data,setData]=useState(null)
 const [view,setView]=useState(emptyView)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState("")
 const [message,setMessage]=useState("")
 const [navOpen,setNav]=useState(false)
 const [mini,setMini]=useState(false)
 const [modal,setModal]=useState(null)
 const [,tick]=useState(0)
 const lock=useRef(false),timer=useRef(),initial=useRef(settings)
 const tickets=data?.tickets||[],articles=data?.articles||[]
 const queue=!pages.some(([page])=>page===view.page)
 const list=visibleTickets(tickets,view,profile)
 const ticket=list.find(t=>t.id===view.id)||list[0]
 const team=[...new Set([profile,...["Casey Morgan","Noah Bennett","Amara Lewis","Ravi Patel"].filter(n=>tickets.some(t=>t.assignedTo===n)),...tickets.map(t=>t.assignedTo).filter(Boolean)])]
 const dismiss=()=>{setModal(null);setError("")}
 function notify(text){
  clearTimeout(timer.current);setMessage(text)
  timer.current=setTimeout(()=>setMessage(""),2900)
 }
 function show(content){setError("");setModal(content)}
 function newTicket(){setNav(false);show(<Intake/>)}
 function shortcuts(){show(<Shortcuts/>)}
 function mark(t,read=true){
  store(readKey(t,profile),read?t.updatedAt:false)
  tick(n=>n+1)
 }
 const run=useCallback(async(task)=>{
   if(lock.current)return
   lock.current=true;setBusy(true);setError("")
   try{await task()}catch(e){setError(e.message||"Resolve could not save this change. Try again.")}
   finally{lock.current=false;setBusy(false)}
 },[])
 const refresh=useCallback((first=false)=>run(async()=>{
  const fresh=await loadWorkspace()
  setData(fresh)
  if(first)setView(fromLocation(fresh.tickets,initial.current))
  if(fresh.warning)setError(fresh.warning)
 }),[run])
 useEffect(()=>{
  refresh(true)
  const timerId=setInterval(()=>tick(n=>n+1),30000)
  const close=()=>setNav(false)
  const media=matchMedia("(max-width:1120px)")
  media.addEventListener("change",close)
  return ()=>{clearInterval(timerId);clearTimeout(timer.current);media.removeEventListener("change",close)}
 },[refresh])
 useEffect(()=>{
  function pop(){dismiss();setNav(false);setView(fromLocation(tickets,settings))}
  window.addEventListener("popstate",pop)
  return ()=>window.removeEventListener("popstate",pop)
 },[tickets,settings])
 useEffect(()=>{
  document.title=(ticket?.title||names[view.page]||"Inbox")+" · Resolve"
 },[view.page,ticket])
 function navigate(next,replace=false){
  dismiss();setNav(false);setView(next)
  const hash=hrefFor(next)
  if(hash!==location.hash)history[replace?"replaceState":"pushState"](null,"",hash)
 }
 function go(page,filters={},sort="Newest"){navigate({...emptyView,page,filters,sort})}
 function openTicket(t){if(t){mark(t);navigate({...view,id:t.id,detail:true})}}
 function saveTicket(t,text,created=false){
  setData(old=>({...old,tickets:[t,...old.tickets.filter(x=>x.id!==t.id)]}))
  mark(t)
  const keep=!created&&visibleTickets([t],view,profile).length
  navigate(keep?{...view,id:t.id}:ticketView(t),!created&&view.detail)
  notify(text)
 }
 function setArticles(change){
  setData(old=>({...old,articles:change(old.articles)}))
 }
 function saveSettings(next){
  if(!store("resolve-settings",next)){setError("Could not save preferences in this browser.");return}
  setSettings(next);notify("Preferences saved")
 }
 function closeNav(){
  setNav(false)
  requestAnimationFrame(()=>document.querySelector(".mobnav")?.focus())
 }
 function openNav(){
  setNav(true)
  requestAnimationFrame(()=>document.querySelector(".sidebar .ib")?.focus())
 }
 useEffect(()=>{
  function key(e){
   if(busy||!data||modal||e.defaultPrevented||document.getElementById("pop"))return
   const k=e.key.toLowerCase()
   if(k==="escape"){
    if(navOpen)return closeNav()
    if(document.querySelector(".expanded"))return document.querySelector('[data-do="expand"]')?.click()
    if(e.target.matches("input,textarea,select"))return e.target.blur()
    if(view.detail&&matchMedia("(max-width:760px)").matches)navigate({...view,detail:false})
    return
   }
   if(navOpen||e.target.matches("input,textarea,select")||e.altKey||e.ctrlKey||e.metaKey)return
   if(k==="?"){e.preventDefault();shortcuts()}
   if(k==="n"){e.preventDefault();newTicket()}
   if(k==="/"){
    e.preventDefault()
    if(view.detail&&matchMedia("(max-width:760px)").matches)navigate({...view,detail:false})
    requestAnimationFrame(()=>document.querySelector("#search,#asearch")?.focus())
   }
   if(!ticket)return
   if(k==="j"||k==="k")openTicket(list[list.indexOf(ticket)+(k==="j"?1:-1)])
   if((k==="r"||k==="i")&&ticket.status!=="Resolved"){
    e.preventDefault()
    if(!view.detail)openTicket(ticket)
    requestAnimationFrame(()=>document.querySelector(k==="r"?'[data-do="write:reply"]':'[data-do="write:note"]')?.click())
   }
  }
  document.addEventListener("keydown",key)
  return ()=>document.removeEventListener("keydown",key)
 })
 if(!data)return <main className="startup"><img alt="Resolve" src="/assets/resolve.svg" width="44"/>{error?<><p role="alert">{error}</p><Button className="primary" onClick={()=>refresh(true)}>Try again</Button></>:<p role="status">Opening inbox…</p>}</main>
 const context={view,settings,profile,ticket,tickets,list,articles,team,navOpen,busy,error,connection:data.connection,
  mini,dismiss,show,run,notify,mark,newTicket,shortcuts,go,navigate,openTicket,saveTicket,setArticles,saveSettings,openNav,
  clearError:()=>setError(""),refresh:()=>refresh(false),toggleSidebar:()=>navOpen?closeNav():setMini(v=>!v)}
 const style=[queue?"inbox":"other",mini&&"mini",navOpen&&"navOpen",view.detail&&ticket&&"hasDetail",settings.compactMode&&"compact",!settings.motion&&"still"].filter(Boolean).join(" ")
 return <Desk.Provider value={context}>
  <div id="app" className={style} aria-busy={busy} onClickCapture={e=>{if(busy){e.preventDefault();e.stopPropagation()}}}>
   <Sidebar/>
   {queue?<><Queue/>{ticket?<TicketWorkspace key={ticket.id}/>:<main className="detail empty"><Icon name="CircleCheckBig" size={38}/><h2>No ticket selected</h2><Button className="secondary" onClick={()=>go("inbox")}>Open inbox</Button></main>}</>:view.page==="kb"?<KnowledgeBase/>:view.page==="reports"?<Reports/>:<Settings/>}
  </div>
  {navOpen&&<button id="shade" aria-label="Close menu" onClick={closeNav}/>}
  {modal||<ErrorMessage/>}
  <div id="toast" className={message?"on":""} role="status" aria-live="polite">{message}</div>
 </Desk.Provider>
}
