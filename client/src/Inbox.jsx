import {useLayoutEffect,useRef} from "react"
import {Avatar,Button,Icon,IB,Menu,NavToggle,Option,Priority,Status,Select,Time,useDesk} from "./UI"
import {categories,inQueue,names,pages,priorities,queues,statuses,wasRead} from "./workspace"

export function Sidebar(){
 const {view,profile,newTicket,go,tickets,shortcuts,toggleSidebar}=useDesk()
 function link([id,label,icon],count){
  const active=id===view.page
  return <Button key={id} doId={"go:"+id} label={label} icon={icon} size={18} className={active?"navitem on":"navitem"} aria-current={active?"page":undefined} onClick={()=>go(id)}><span>{label}</span>{count!=null&&<small>{count}</small>}</Button>
 }
 return <aside className="sidebar" aria-label="Workspace">
 <div className="brand"><a href="/" aria-label="Resolve home"><img src="/assets/resolve.svg" alt="" width="30"/><b>Resolve</b></a><IB doId="collapse" label="Toggle sidebar" icon="PanelLeft" onClick={toggleSidebar}/></div>
 <Button className="new primary" label="New ticket" doId="new" icon="Plus" size={19} onClick={newTicket}><span>New ticket</span><kbd>N</kbd></Button>
 <nav aria-label="Ticket views"><h4>Tickets</h4>{queues.map(q=>link(q,tickets.filter(t=>inQueue(t,q[0],profile)).length))}
 <h4>Workspace</h4>{pages.map(p=>link(p))}</nav>
 <div className="grow"/>
 <a href="story/index.html" className="storylink" title="View design case study"><span>Design story <Icon name="BookOpenText" size={16}/></span><img src="/assets/ribbon.svg" alt=""/></a>
 <div className="sidebottom"><IB doId="keys" label="Keyboard shortcuts" icon="Keyboard" onClick={shortcuts}/><span>Shortcuts</span><kbd>?</kbd></div>
 <Button doId="go:settings" label="Profile settings" className="profile" onClick={()=>go("settings")}><span className="presence"><Avatar name={profile} size={34}/></span><span className="person"><b>{profile}</b><small>IT Support</small></span><Icon name="ChevronsUpDown" size={15}/></Button>
 </aside>
}
function Filters({update}){
 const {view}=useDesk()
 const {filters:f,page,sort}=view
 function apply(e){
  e.preventDefault()
  update({filters:Object.fromEntries(new FormData(e.currentTarget))})
 }
 return <>
 <Menu doId="filters" className={"ib "+(Object.values(f).some(Boolean)||sort!=="Newest"?"filteron":"")} label="Filter tickets" icon="SlidersHorizontal" align="right" items={
  <form id="filter" onSubmit={apply}><h3>Filters</h3>
   <Select all label="Status" name="status" choices={page==="done"?["Resolved"]:statuses.slice(0,3)} defaultValue={f.status}/>
   <Select all label="Priority" name="priority" choices={priorities} defaultValue={f.priority}/>
   <Select all label="Category" name="category" choices={categories} defaultValue={f.category}/>
   <footer><Button className="textbtn" doId="resetFilter" onClick={()=>update({filters:{},sort:"Newest",query:""})}>Reset</Button><button className="primary" type="submit">Apply filters</button></footer>
  </form>
 }/>
 <Menu doId="sort" className={"ib "+(sort!=="Newest"?"filteron":"")} label="Sort tickets" icon="ArrowDownUp" align="right" items={<><h5>Sort by</h5>
 {["Newest","Oldest","Priority"].map(order=><Option key={order} doId={"order:"+order} picked={sort===order} onClick={()=>update({sort:order})}>{order}</Option>)}</>}/>
 </>
}

export function Queue(){
 const {view,list,ticket,newTicket,navOpen,navigate,go,openTicket,profile,settings,refresh}=useDesk()
 const {filters:f,sort,query,page}=view
 const filterLabel=[f.assignedTo,f.urgent&&"High or critical",f.category,f.status,f.priority,sort!=="Newest"&&sort].filter(Boolean).join(" · ")
 const rows=useRef(null)
 const update=changes=>{rows.current.scrollTop=0;navigate({...view,detail:false,id:null,...changes},true)}
 const reset=()=>update({filters:{},query:"",sort:"Newest"})
 useLayoutEffect(()=>{
  if(ticket&&view.detail)rows.current.querySelector(".selected")?.scrollIntoView({block:"nearest"})
 },[ticket?.id,view.detail,ticket?.updatedAt])
 useLayoutEffect(()=>{if(!view.detail)rows.current.scrollTop=0},[page])
 return <section className="queue" aria-label="Ticket list" inert={navOpen}><div className="qhead">
 <div className="titlebar"><NavToggle/><h1>{names[page]}</h1><span className="counter">{list.length}</span><div className="grow"/>
 <Filters update={update}/><IB doId="new" label="New ticket" icon="Plus" size={19} className="mobnew" onClick={newTicket}/></div>
 <div className="search"><Icon name="Search"/><input id="search" type="search" aria-label="Search tickets" placeholder="Search tickets" value={query} onChange={e=>update({query:e.target.value})}/><kbd>/</kbd></div>
 {filterLabel&&<Button doId="resetFilter" label="Clear filters" className="resetFilter" onClick={reset}>{filterLabel}<Icon name="X" size={14}/></Button>}
 </div>
 <div className="rows" ref={rows}>
 {list.map(t=>{
 const selected=ticket?.id===t.id
 return <button key={t.id} className={["ticket",selected&&"selected",!wasRead(t,profile)&&"unread"].filter(Boolean).join(" ")} data-do={"ticket:"+t.id} aria-current={selected} onClick={()=>openTicket(t)}>
 <Avatar name={t.requester} size={34}/>
 <span className="rowbody"><span className="rowtop"><strong>{t.requester}</strong><Time value={t.updatedAt}/></span>
 <span className="subject">{t.title}</span>
 <span className="meta"><span>{"#"+t.id}</span><span className={"prioritySm "+(!settings.highPriorityAlerts?"quiet":"")} title={t.priority+" priority"}><Priority value={t.priority}/><span className="sr">{t.priority}</span></span><span>{t.category}</span><span className="grow"/><span title={t.status}><Status value={t.status}/><span className="sr">{t.status}</span></span></span></span>
 </button>
 })}
 {!list.length&&<div className="empty"><Icon name="Inbox" size={32}/><h3>{query||filterLabel?"No matches":"All caught up"}</h3>
 <Button doId="resetFilter" className="textbtn" onClick={query||filterLabel?reset:page==="inbox"?refresh:()=>go("inbox")}>{query||filterLabel?"Clear search and filters":page==="inbox"?"Refresh inbox":"Back to inbox"}</Button></div>}
 </div></section>
}
