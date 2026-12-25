import {api} from "./api";
import {playbook} from "./directory";

export const statuses = ["New", "In Progress", "Waiting", "Resolved"];
export const priorities = ["Low", "Medium", "High", "Critical"];
export const categories = ["Networking", "Account", "Hardware", "Software", "Security", "Other"];
export const queues = [["inbox","Inbox","Inbox"],["mine","My tickets","UserRound"],["none","Unassigned","UserRoundPlus"],["waiting","Waiting","Clock3"],["done","Resolved","CircleCheck"]];
export const pages = [["kb","Knowledge base","BookOpen"],["reports","Reports","ChartNoAxesColumn"],["settings","Settings","Settings"]];
export const names = Object.fromEntries([...queues,...pages].map(([id,name])=>[id,name]));
export const emptyView = {page:"inbox",id:null,detail:false,query:"",filters:{},sort:"Newest"};

export function read(key, fallback) {
 try {return JSON.parse(localStorage.getItem(key))??fallback} catch {return fallback}
}
export function store(key,value){
 try{if(value==null) localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
}
export function preferences(){
 const s=read("resolve-settings",{})
 const previous=s.defaultStatus==="Open"?"New":s.defaultStatus
 return {
  analystName:typeof s.analystName==="string"&&s.analystName.trim()?s.analystName.trim().slice(0,80):"Casey Morgan",
  defaultStatus:statuses.includes(previous)?previous:"All",
  compactMode:s.compactMode===true, highPriorityAlerts:s.highPriorityAlerts!==false,
  auto:s.auto===true,motion:s.motion!==false
 }
}

const existingReader=read("resolve-reader",null)
const reader=typeof existingReader==="string"&&/^[a-zA-Z0-9-]{16,64}$/.test(existingReader)?existingReader:
 [...crypto.getRandomValues(new Uint8Array(16))].map(n=>n.toString(16).padStart(2,"0")).join("");
store("resolve-reader",reader);
export const readerHeaders={"X-Resolve-Reader":reader};

async function loadArticles(){
 const articles=await api("/api/articles",{headers:readerHeaders})
 const legacy=read("resolve-articles",[])
 if(!Array.isArray(legacy)||!legacy.length) return {articles}
 try{
  for(let i=0;i<legacy.length;i+=20)await api("/api/articles/import",{method:"POST",body:{articles:legacy.slice(i,i+20)}})
  if(store("resolve-articles-backup",legacy))store("resolve-articles",null)
  return {articles:await api("/api/articles",{headers:readerHeaders})}
 } catch(error){return {articles, warning:"Older articles are still on this device. "+error.message}}
}

let pending
export function loadWorkspace(){
 // Share concurrent loads, including the first mount under Strict Mode.
 if(!pending)pending=Promise.all([api("/api/tickets"),loadArticles(),api("/api/ai/status").catch(()=>null)])
  .then(([tickets,docs,connection])=>({tickets,...docs,connection})).finally(()=>{pending=null})
 return pending
}

export function inQueue(ticket,page,me){
 if(page==="done")return ticket.status==="Resolved"
 if(ticket.status==="Resolved")return false
 if(page==="mine")return ticket.assignedTo===me
 if(page==="none")return !ticket.assignedTo
 if(page==="waiting")return ticket.status==="Waiting"
 return page==="inbox"
}

export function visibleTickets(tickets,view,me){
 const {filters:f,query,page,sort}=view
 const term=query.trim().toLowerCase()
 return tickets.filter(t=>inQueue(t,page,me)&&
 (!f.assignedTo||f.assignedTo===t.assignedTo)&&(!f.urgent||priorities.indexOf(t.priority)>1)&&
 (!f.status||f.status===t.status)&&(!f.priority||f.priority===t.priority)&&(!f.category||f.category===t.category)&&
 (!term||[t.title,"#"+t.id,t.requester,t.category,t.assignedTo,t.description].join(" ").toLowerCase().includes(term)))
 .sort((a,b)=>{
  if(sort==="Oldest")return Date.parse(a.createdAt)-Date.parse(b.createdAt)||a.id-b.id
  const rank=sort==="Priority"?priorities.indexOf(b.priority)-priorities.indexOf(a.priority):0
  return rank||Date.parse(b.updatedAt)-Date.parse(a.updatedAt)||b.id-a.id
 })
}
export function ticketView(t){
 return {...emptyView,id:t.id,page:t.status==="Resolved"?"done":"inbox",detail:true}
}
export function fromLocation(tickets,settings){
 const hash=location.hash.slice(1)
 if(/^ticket\/\d+$/.test(hash)){
  const t=tickets.find(t=>t.id===Number(hash.slice(7)))
  if(t)return ticketView(t)
 }
 if(hash&&Object.hasOwn(names,hash))return {...emptyView,page:hash}
 const status=settings.defaultStatus
 if(status==="Resolved")return {...emptyView,page:"done"}
 return status==="All"?emptyView:{...emptyView,filters:{status}}
}
export function hrefFor(view){
 return view.detail&&view.id?"#ticket/"+view.id:"#"+view.page
}

export function suggestedReply(ticket){
 const first=ticket.requester.split(/\s/)[0]
 if(ticket.category==="Networking"&&/\bvpn\b/i.test(ticket.title)&&/restart/i.test(ticket.description)&&/router/i.test(ticket.description)&&/laptop/i.test(ticket.description)){
  return `Hi ${first}, thanks for trying both restarts. Could you send the time of the last disconnect and any error message you saw? I’ll check whether others are seeing the same issue.`
 }
 return `Hi ${first}, thanks for reaching out. ${(playbook[ticket.category]||playbook.Other)[1]}`
}
export function relative(date,full=false){
 const mins=Math.max(0,Math.floor((Date.now()-Date.parse(date))/60000))
 if(!mins)return full?"Just now":"now"
 return (mins<60?mins+"m":mins<1440?Math.floor(mins/60)+"h":Math.floor(mins/1440)+"d")+(full?" ago":"")
}
export function readKey(t,profile){return `resolve.read.${profile}.${t.id}.${t.createdAt}`}
export function wasRead(t,profile){
 const mark=read(readKey(t,profile),null)
 return mark!==null?mark===t.updatedAt:!["New","In Progress"].includes(t.status)||Date.now()-Date.parse(t.updatedAt)>50*60000
}
export function draftKey(t,profile,mode){return `resolve.draft.${profile}.${t.id}.${t.createdAt}.${mode}`}
