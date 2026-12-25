import {useState,useRef} from "react"
import {api} from "./api"
import {Avatar,Button,Category,IB,Icon,Menu,Option,Priority,Status,Time,useDesk} from "./UI"
import {categories,priorities,statuses,wasRead} from "./workspace"
import {playbook} from "./directory"
import Modal, {Foot} from "./Modal"
import {Guide} from "./Guides"
import Composer,{useComposer} from "./Composer"

function Assign({change}){
 const {ticket}=useDesk()
 return <Modal title="Assign technician" small><form onSubmit={e=>{e.preventDefault();change("assignedTo",e.target.elements.technician.value.trim())}}>
 <label>Technician name<input name="technician" required pattern=".*\S.*" maxLength="80" defaultValue={ticket.assignedTo}/></label>
 <Foot label="Assign"/></form></Modal>
}

function Controls({change}){
 const {ticket,profile,team,show}=useDesk()
 const fields=[
  ["status","status","Status",statuses,s=><Status value={s}/>],
  ["priority","priority","Priority",priorities,s=><Priority value={s}/>],
  ["cat","category","Category",categories,s=><Category value={s}/>],
  ["owner","assignedTo","Assignee",["",...team],(s,compact)=>s?<Avatar name={s} size={compact?19:22}/>:<Icon name="UserRoundPlus" size={15}/>]
 ]
 return <div className="chips">{fields.map(([name,field,label,choices,mark])=>{
  const value=ticket[field]
  const owner=name==="owner"
  return <Menu key={name} doId={"field:"+name} className={"chip "+name} label={label+" · "+(value||"Unassigned")} items={<>
    <h5>{label}</h5>{choices.map((s,n)=><Option key={s} doId={`set:${name}:${n}`} mark={mark(s,false)} picked={s===value} onClick={()=>change(field,s)}>{owner&&s===profile?"Assign to me":s||"Unassigned"}</Option>)}
    {owner&&<Option doId="assignOther" mark={<Icon name="Plus"/>} onClick={()=>show(<Assign change={change}/>)}>Other technician</Option>}
   </>}>
   {mark(value,true)}{owner?<span>{value||"Unassigned"}</span>:value}<Icon name="ChevronDown" size={13}/>
  </Menu>
 })}</div>
}

function TriageDetails(){
 const {ticket:t,run,saveTicket,profile,dismiss,busy}=useDesk()
 async function refresh(){
  const updated=await api(`/api/tickets/${t.id}/retriage`,{method:"POST",body:{author:profile}})
  saveTicket(updated,"Triage refreshed")
 }
 return <Modal title="Triage details">
 <div className="triText"><small className="badge">{t.triageSource==="openai"?"Remote triage":"Local triage"}</small>
 <h3>Summary</h3><p>{t.summary||t.description}</p><h3>Current routing</h3>
 <p><Category value={t.category}/> {t.category} &nbsp; <Priority value={t.priority}/> {t.priority} priority</p>
 <h3>Next step</h3><p>{t.suggestedAction||playbook[t.category]?.[0]||playbook.Other[0]}</p>
 <p className="hint">Running triage again updates the summary, next step, category and priority. Your replies and notes stay in place.</p>
 </div><footer><Button className="secondary" doId="close" disabled={busy} onClick={dismiss}>Done</Button>
 <Button className="primary" icon="RefreshCw" size={15} doId="rerun" disabled={busy} onClick={()=>run(refresh)}>{busy?"Updating…":"Run triage again"}</Button></footer></Modal>
}

function Triage({editor}){
 const {ticket:t,articles,show}=useDesk()
 const [fold,setFold]=useState(false)
 function related(){
  const candidates=articles.filter(a=>a.category===t.category)
  const keywords=new Set(t.title.toLowerCase().split(/\W+/).filter(word=>word.length>=3))
  const score=a=>a.title.toLowerCase().split(/\W+/).filter(word=>keywords.has(word)).length
  const guide=candidates.sort((a,b)=>score(b)-score(a))[0]
  show(<Guide id={guide?.id} category={t.category} insert={text=>editor.write("note",text)}/>)
 }
 return <section className={"triage "+(fold?"folded":"")}><div className="cuehead"><Icon name="ListChecks" size={19}/><b>Suggested next step</b><div className="grow"/>
 <IB doId="why" label="How this suggestion was made" icon="Info" size={15} onClick={()=>show(<TriageDetails/>)}/>
 <IB doId="fold" label={fold?"Expand triage":"Collapse triage"} icon={fold?"ChevronDown":"ChevronUp"} aria-expanded={!fold} onClick={()=>setFold(!fold)}/></div>
 {!fold&&<><div className="cuecopy"><p>{t.suggestedAction||playbook[t.category]?.[0]||playbook.Other[0]}</p></div>
 <div className="cueactions"><Button doId="draft" className="draft" icon="SquarePen" size={15} onClick={editor.suggest}>Draft reply</Button>
 <Button doId="related" label="Open related guide" className="guide" icon="BookOpen" size={15} onClick={related}>Related guide<Icon name="ArrowUpRight" size={13}/></Button></div></>}
 </section>
}

function Formatted({text}){
 // Keep untrusted text as React text nodes. Only the two editor styles are supported.
 return text.split(/(\*\*[^*\n]+\*\*|_[^_\n]+_)/g).map((part,i)=>{
  if(i%2===0)return part
  return part.startsWith("**")?<b key={i}>{part.slice(2,-2)}</b>:<i key={i}>{part.slice(1,-1)}</i>
 })
}
function Message({author,type,createdAt,body}){
 const note=type==="note"
 return <div className={"msg "+(note?"note":"")}><Avatar name={author} size={36}/><div>
 <div className="by"><b>{author}</b>{note?<small><Icon name="LockKeyhole" size={12}/> Internal note</small>:type==="reply"&&<small>Reply</small>}<Time value={createdAt} full/></div>
 <p>{type==="request"?body:<Formatted text={body}/>}</p></div></div>
}
function activityLabel(e,t){
 switch(e.type){
 case "note":return e.author+" added a team note"
 case "reply":return e.author+" replied to "+t.requester
 case "created":return "Ticket opened by "+t.requester
 case "triage":return "Triage refreshed by "+e.author
 case "status":case "category":case "assignment":case "priority":return e.body.replace(/\.$/,"")+" by "+e.author
 default:return e.body
 }
}
function History({ticket}){
 return <div className="history">{[...ticket.activities].reverse().map(e=><div key={e.id}>
 <Icon name={e.type==="note"?"LockKeyhole":e.type==="reply"?"Reply":"CircleDot"} size={16}/>
 <p>{activityLabel(e,ticket)}</p><Time value={e.createdAt} full/></div>)}</div>
}

function Header({change,resolve}){
 const {ticket:t,view,list,profile,navigate,openTicket,show,mark,shortcuts,notify,refresh}=useDesk()
 const i=list.indexOf(t),resolved=t.status==="Resolved",read=wasRead(t,profile)
 async function copy(){
  const link=location.href.split("#")[0]+"#ticket/"+t.id
  try{await navigator.clipboard.writeText(link);notify("Link copied")}
  catch{show(<Modal title="Copy ticket link"><input aria-label="Ticket link" readOnly value={link} onFocus={e=>e.target.select()}/></Modal>)}
 }
 return <header className="topbar"><IB doId="back" label="Back to tickets" icon="ChevronLeft" size={22} className="back" onClick={()=>navigate({...view,detail:false})}/><strong className="ticketno"><span>Ticket </span>#{t.id}</strong>
 <IB doId="copy" label="Copy ticket link" icon="Link2" onClick={copy}/><span className="grow"/>
 <IB doId="previous" label="Previous ticket" icon="ChevronUp" size={18} className="stepper" disabled={i===0} onClick={()=>openTicket(list[i-1])}/>
 <IB doId="next" label="Next ticket" icon="ChevronDown" size={18} className="stepper" disabled={i===list.length-1} onClick={()=>openTicket(list[i+1])}/>
 <span className="sep"/><Menu doId="extra" className="ib" label="More ticket actions" icon="Ellipsis" size={20} align="right" items={<>
 <Option doId="take" icon="UserRoundCheck" onClick={()=>change("assignedTo",profile)}>Assign to me</Option>
 <Option doId="read" icon="Mail" onClick={()=>{mark(t,!read);notify(read?"Marked unread":"Marked read")}}>{read?"Mark unread":"Mark read"}</Option>
 <Option doId="why" icon="ListChecks" onClick={()=>show(<TriageDetails/>)}>Review triage</Option>
 <Option doId="refresh" icon="RefreshCw" onClick={refresh}>Refresh inbox</Option>
 <Option doId="keys" icon="Keyboard" onClick={shortcuts}>Shortcuts</Option>
 </>}/>
 <Button doId="resolve" className="resolve" label={resolved?"Reopen ticket":"Resolve ticket"} icon={resolved?"RotateCcw":"Check"} onClick={resolve}>{resolved?"Reopen":"Resolve"}</Button></header>
}

export default function TicketWorkspace(){
 const {ticket:t,run,profile,saveTicket,navOpen}=useDesk()
 const [history,setHistory]=useState(false)
 const pane=useRef()
 function conversation(end=false){
  setHistory(false)
  if(end)requestAnimationFrame(()=>{if(pane.current)pane.current.scrollTop=pane.current.scrollHeight})
 }
 const editor=useComposer(conversation)
 function change(field,value){
  run(async()=>{
   const updated=await api("/api/tickets/"+t.id,{method:"PATCH",body:{[field]:value,author:profile}})
   editor.setStatus("")
   saveTicket(updated,field==="assignedTo"?value?"Assigned to "+value:"Removed assignee":(field[0].toUpperCase()+field.slice(1))+" changed to "+value)
  })
 }
 const resolve=()=>change("status",t.status==="Resolved"?"In Progress":"Resolved")
 return <main className="detail" aria-label={"Ticket #"+t.id} inert={navOpen}>
 <Header change={change} resolve={resolve}/>
 <div className="inner"><div className="pane" ref={pane}><div className="tickethead"><h1>{t.title}</h1><Controls change={change}/></div>
 <div className="tabs">
 <Button doId="thread" className={!history?"chosen":""} aria-pressed={!history} onClick={()=>{setHistory(false);pane.current.scrollTop=0}}>Conversation</Button>
 <Button doId="history" className={history?"chosen":""} aria-pressed={history} onClick={()=>{setHistory(true);pane.current.scrollTop=0}}>Activity</Button></div>
 <div className="thread">{history?<History ticket={t}/>:<>
 <Message author={t.requester} body={t.description} createdAt={t.createdAt} type="request"/>
 <Triage editor={editor}/>
 {t.activities.filter(e=>e.type==="reply"||e.type==="note").map(e=><Message key={e.id} {...e}/>)}
 </>}</div></div>
 <div className="dock"><Composer resolve={resolve} editor={editor}/></div></div></main>
}
