import {useState} from "react"
import {Avatar,Button,Category,Icon,Page,Select,useDesk} from "./UI"
import {Guide,GuideForm} from "./Guides"
import {categories,priorities,statuses} from "./workspace"

export function KnowledgeBase(){
 const {articles,show}=useDesk()
 const [query,setQuery]=useState("")
 const [category,setCategory]=useState("")
 const docs=articles.filter(a=>(!category||a.category===category)&&[a.title,a.summary,...a.steps].join(" ").toLowerCase().includes(query.toLowerCase().trim()))
 return <Page title="Knowledge base" action={<Button className="primary" icon="Plus" size={16} doId="createGuide" onClick={()=>show(<GuideForm category={category} onCreated={()=>{setQuery("");setCategory("")}}/>)}>New article</Button>}>
 <section className="kbintro"><div className="over">Team library</div><h1>Find a solution</h1>
 <div className="search"><Icon name="Search" size={18}/><input type="search" id="asearch" aria-label="Search articles" placeholder="Search articles and guides" value={query} onChange={e=>setQuery(e.target.value)}/></div></section>
 <div className="cats">{["",...categories].map((c,i)=><Button key={c} doId={"category:"+i} className={c===category?"active":""} aria-pressed={c===category} onClick={()=>setCategory(c)}>{c||"All articles"}</Button>)}</div>
 <div className="docs">{docs.map(a=><Button key={a.id} doId={"article:"+a.id} label={a.title} className="doc" onClick={()=>show(<Guide id={a.id}/>)}>
  <span className="guideIcon"><Category value={a.category}/></span><small>{a.category}</small><Icon name="ArrowUpRight" size={19}/><strong>{a.title}</strong><span className="excerpt">{a.summary}</span><span className="useful"><Icon name="ThumbsUp" size={14}/> {a.helpfulCount} found this helpful</span>
 </Button>)}
 {!docs.length&&<div className="empty">No guides match this search.<Button doId="clearKB" className="textbtn" onClick={()=>{setQuery("");setCategory("")}}>Clear filters</Button></div>}
 </div>
 </Page>
}

export function Reports(){
 const {tickets,profile,team,go}=useDesk()
 const total=tickets.length
 const open=tickets.filter(t=>t.status!=="Resolved")
 const counts=statuses.map(s=>tickets.filter(t=>t.status===s).length)
 const hues=["#3448ff","#f9a038","#9785f0","#21ad84"]
 let acc=0
 const pie=counts.map((v,i)=>{const start=acc;acc+=v*100/(total||1);return `${hues[i]} ${start}% ${acc}%`}).join(",")
 const stats=[
 ["Open tickets",open.length,"go:inbox",()=>go("inbox")],
 ["High or critical",open.filter(t=>priorities.indexOf(t.priority)>1).length,"urgent",()=>go("inbox",{urgent:true},"Priority")],
 ["Unassigned",open.filter(t=>!t.assignedTo).length,"go:none",()=>go("none")],
 ["Resolved",total-open.length,"go:done",()=>go("done")]
 ]
 const chart=(values,key)=>values.map((label,i)=>{
  const count=open.filter(t=>t[key]===label).length
  return <Button key={label} className="bar" doId={(key==="category"?"showcat:":"showpriority:")+i} onClick={()=>go("inbox",{[key]:label})}>
    <span>{label}</span><b>{count}</b><div><i style={{width:count/Math.max(1,open.length)*100+"%"}}/></div></Button>
 })
 return <Page title="Reports">
 <div className="over">All tickets · Live overview</div><h1>Workload overview</h1>
 <section className="stats">{stats.map(([label,count,id,fn])=><Button key={id} doId={id} onClick={fn}>{label}<Icon name="ArrowUpRight"/><strong>{count}</strong></Button>)}</section>
 <div className="charts"><section><h2>Ticket status</h2><div className="donut" style={{background:total?`conic-gradient(${pie})`:"#e4e7ef"}}><div><b>{total}</b><span>Tickets</span></div></div>
 <div className="legend">{statuses.map((s,i)=><div key={s}><i style={{background:hues[i]}}/>{s} <b>{counts[i]}</b></div>)}</div></section>
 <section><h2>Open by category</h2>{chart(categories,"category")}</section></div>
 <section className="ownership"><h2>Assignment</h2>{[...team,""].map((name,i)=><Button key={name} doId={"workload:"+i} onClick={()=>!name?go("none"):name===profile?go("mine"):go("inbox",{assignedTo:name})}>
 {name?<Avatar name={name} size={28}/>:<Icon name="UserRoundPlus" size={20}/>}{name||"Unassigned"}<small>{open.filter(t=>t.assignedTo===name).length} open</small><Icon name="ChevronRight" size={16}/></Button>)}</section>
 <div className="charts"><section><h2>Open by priority</h2>{chart([...priorities].reverse(),"priority")}</section>
 <section><h2>All tickets</h2><dl className="totals">{[
 ["Requests",total],["Resolution rate",Math.round((total-open.length)*100/(total||1))+"%"],
 ["Triage confidence",Math.round(tickets.reduce((sum,t)=>sum+t.aiConfidence,0)*100/(total||1))+"%"],
 ["Remote triage",tickets.filter(t=>t.triageSource==="openai").length]
 ].map(([label,count])=><div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}</dl></section></div>
 </Page>
}

export function Settings(){
 const {settings,saveSettings,connection,refresh,busy}=useDesk()
 const toggle=(id,label,desc)=><label className="setting"><span><b>{label}</b><small>{desc}</small></span><input name={id} type="checkbox" defaultChecked={settings[id]}/></label>
 function submit(e){
  e.preventDefault()
  const form=new FormData(e.currentTarget)
  const analystName=form.get("profile").trim()
  if(!analystName)return
  const next={analystName,defaultStatus:form.get("defaultStatus")}
  for(const field of ["compactMode","motion","auto","highPriorityAlerts"])next[field]=form.has(field)
  saveSettings(next)
 }
 return <Page title="Settings">
 <div className="over">Your workspace</div><h1>Preferences</h1>
 <form id="prefs" onSubmit={submit}>
 <section><h2>Profile</h2>
 <div className="me"><Avatar name={settings.analystName} size={46}/><label>Technician name<input name="profile" defaultValue={settings.analystName} maxLength="80" required pattern=".*\S.*" title="Enter a technician name"/></label></div></section>
 <section>{toggle("compactMode","Compact ticket list","Show more requests in the same space.")}
 {toggle("auto","Take ownership on reply","Assign unowned tickets to me when I send a reply.")}
 {toggle("motion","Interface motion","Respect the motion setting on this device.")}
 {toggle("highPriorityAlerts","Priority highlights","Use color to flag high and critical tickets in the queue.")}
 <Select label="Default ticket view" name="defaultStatus" choices={["All",...statuses]} defaultValue={settings.defaultStatus}/>
 </section><button className="primary" type="submit">Save preferences</button></form>
 <section><h2>Workspace connection</h2>
 <p>{!connection?"Triage status unavailable.":connection.enabled?"Remote triage configured. If a request fails, Resolve uses local rules.":"Local triage is active."} Replies and notes are stored in this workspace. Replies do not send email. Anyone with workspace access can read team notes.</p>
 <div className="flex"><Button className="secondary" icon="RefreshCw" size={15} disabled={busy} onClick={refresh}>Refresh data</Button><a className="textbtn" href="story/index.html">Design story <Icon name="BookOpenText" size={14}/></a></div></section>
 </Page>
}
