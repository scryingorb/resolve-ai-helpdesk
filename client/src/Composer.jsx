import {useRef,useState} from "react"
import {api} from "./api"
import {Button,IB,Icon,Menu,Option,useDesk} from "./UI"
import {draftKey,read,store,suggestedReply} from "./workspace"
import {Confirm} from "./Modal"

const snippets=[
 ["Acknowledge","Thanks for the details. I’ll take a look and follow up shortly."],
 ["Ask for details","Could you share the exact error message and the time it appeared? Please omit any sensitive information."],
 ["Confirm a fix","I’ve made the change. Could you check whether everything works as expected now?"]
]
const sendChoices=[["Send reply","Reply",""],["Send and wait","Clock3","Waiting"],["Send and resolve","CircleCheck","Resolved"]]
export function useComposer(conversation){
 const {ticket:t,profile,settings,saveTicket,notify,run,show,dismiss}=useDesk()
 const [mode,setMode]=useState("reply")
 const [expanded,setExpanded]=useState(false)
 const [status,setStatus]=useState("")
 const input=useRef()
 const key=type=>draftKey(t,profile,type)
 const [drafts,setDrafts]=useState(()=>({reply:read(key("reply"),""),note:read(key("note"),"")}))
 function update(type,text){
  if(text.length>5000){notify("Shorten your draft before adding more.");return false}
  setDrafts(prior=>({...prior,[type]:text}))
  if(!store(key(type),text||null))notify("Draft changes could not be stored on this device.")
  return true
 }
 function focus(from,to=from){
  requestAnimationFrame(()=>{
   const el=input.current
   if(!el)return
   el.focus({preventScroll:true})
   if(from!=null)el.setSelectionRange(from,to)
  })
 }
 function write(type,extra=""){
  if(t.status==="Resolved"){notify("Reopen this ticket to write a message.");return}
  const next=extra?[drafts[type],extra].filter(Boolean).join("\n\n"):drafts[type]
  if(extra&&!update(type,next))return
  setMode(type);conversation(!!extra);focus(next.length)
 }
 function suggest(){
  const text=suggestedReply(t)
  if(drafts.reply.includes(text))return write("reply")
  if(drafts.reply.trim())return show(<Confirm title="Keep your draft?" message="You already have a reply in progress. Add the suggestion below your text?" label="Append suggestion" doId="append" onConfirm={()=>{dismiss();write("reply",text)}}/>)
  write("reply",text)
 }
 function format(op){
  const {selectionStart:a,selectionEnd:b,value}=input.current
  const mark=op==="bold"?"**":op==="italic"?"_":"• "
  const selected=value.slice(a,b)
  const added=op==="list"?mark+selected.replaceAll("\n","\n• "):mark+selected+mark
  if(update(mode,value.slice(0,a)+added+value.slice(b)))focus(a+mark.length,op==="list"?a+added.length:b+mark.length)
 }
 function send(){
  const body=drafts[mode].trim(),reply=mode==="reply"
  if(!body){focus();notify(reply?"Write a reply first.":"Write a note first.");return}
  run(async()=>{
   const updated=await api(`/api/tickets/${t.id}/comments`,{method:"POST",body:{
    author:profile,type:mode,body,
    ...(reply?{takeOwnership:settings.auto,nextStatus:status||undefined}:{})
   }})
   // Only clear the submitted buffer once the transaction succeeds.
   update(mode,"")
   setStatus("");setMode("reply");setExpanded(false)
   saveTicket(updated,reply?"Reply recorded":"Team note saved")
   conversation(true)
  })
 }
 return {mode,expanded,setExpanded,status,setStatus,input,value:drafts[mode],update,focus,write,format,send,suggest}
}

export default function Composer({editor,resolve}){
 const {ticket:t,busy}=useDesk()
 const {mode,expanded,setExpanded,status,setStatus,input,value,update,focus,write,format,send}=editor
 const note=mode==="note"
 const action=note?"Add note":status==="Resolved"?"Send & resolve":status==="Waiting"?"Send & wait":"Send reply"
 if(t.status==="Resolved")return <div className="resolved"><Icon name="CircleCheck" size={19}/> Ticket resolved <span className="grow"/><Button doId="resolve" className="secondary" onClick={resolve}>Reopen ticket</Button></div>
 return <form id="composer" className={["composer",note&&"note",expanded&&"expanded"].filter(Boolean).join(" ")} onSubmit={e=>{e.preventDefault();send()}}>
 <div className="composeHead">
 <Button doId="write:reply" icon="Reply" size={16} aria-pressed={!note} className={!note?"chosen":""} onClick={()=>write("reply")}>Reply</Button>
 <Button doId="write:note" icon="LockKeyhole" size={14} aria-pressed={note} className={note?"chosen":""} onClick={()=>write("note")}>Internal note</Button>
 <div className="grow"/><IB doId="expand" label={expanded?"Reduce editor":"Expand editor"} icon={expanded?"Minimize2":"Maximize2"} size={15} onClick={()=>{setExpanded(!expanded);focus()}}/></div>
 {note&&<div className="privacy">Visible only in the team conversation</div>}
 <textarea id="draft" ref={input} aria-label={note?"Internal note":"Reply"} placeholder={note?"Add context for your team…":`Reply to ${t.requester.split(" ")[0]}…`} maxLength="5000" value={value} onChange={e=>update(mode,e.target.value)} readOnly={busy} onKeyDown={e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)&&!e.isComposing){e.preventDefault();send()}}}/>
 <div className="toolbar">
 <IB doId="bold" icon="Bold" label="Bold" onClick={()=>format("bold")}/>
 <IB doId="italic" icon="Italic" label="Italic" onClick={()=>format("italic")}/>
 <IB doId="list" icon="List" label="Bulleted list" onClick={()=>format("list")}/>
 <span className="sep"/>
 <Menu doId="snippet" className="ib" label="Insert a saved response" icon="SquareStack" size={16} items={<><h5>Saved responses</h5>{snippets.map(([label,text],i)=><Option key={label} doId={"snippetAdd:"+i} mark={<Icon name="MessageSquareText" size={15}/>} onClick={()=>write(mode,text)}>{label}</Option>)}</>}/>
 <span className="grow"/><div className="sendgroup">
 <button className="primary send" type="submit" disabled={busy}><Icon name={note?"LockKeyhole":"SendHorizontal"} size={note?14:15}/>{action}</button>
 {!note&&<Menu doId="sendmenu" label="Reply options" className="primary moreSend" icon="ChevronDown" size={14} align="right" items={sendChoices.map(([label,icon,next],i)=><Option key={label} mark={<Icon name={icon} size={15}/>} doId={"sendAs:"+i} picked={status===next} onClick={()=>{setStatus(next);write("reply")}}>{label}</Option>)}/>}
 </div></div></form>
}
