import {createContext,useContext,useEffect,useLayoutEffect,useRef,useState} from "react"
import {createPortal} from "react-dom"
import {people} from "./directory"
import {categories,relative} from "./workspace"

export const Desk=createContext(null)
export const useDesk=()=>useContext(Desk)

export function Icon({name,size=17}){
 return <svg className="ic" width={size} height={size} aria-hidden="true"><use href={`/assets/icons.svg#r-${name}`}/></svg>
}
export function Button({doId,label,icon,size,className="",children,...props}){
 return <button type="button" className={className} data-do={doId} aria-label={label} title={label} {...props}>
 {icon&&<Icon name={icon} size={size}/>}{children}</button>
}
export function IB({className="",...props}){
 return <Button className={"ib "+className} {...props}/>
}
export function Avatar({name,size=32}){
 const i=people.indexOf(name)
 return <span aria-hidden="true" className={"avatar "+(i<0?"initials":"")} style={{width:size,height:size,backgroundPosition:i<0?undefined:`${i%4*100/3}% ${Math.floor(i/4)*100/3}%`}}>
 {i<0&&name.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase()}</span>
}
export function Category({value}){
 return <Icon name={["Wifi","UserRound","Monitor","Boxes","ShieldCheck","Layers"][categories.indexOf(value)]||"Tag"} size={15}/>
}
export function Priority({value}){
 return <span aria-hidden="true" className={"bars "+value.toLowerCase()}>{value==="Critical"?"!":<><i/><i/><i/></>}</span>
}
export function Status({value}){
 return <span aria-hidden="true" className={"state "+value.toLowerCase().replace(/\s/g,"")}/>
}
export function Time({value,full=false}){
 return <time dateTime={value} title={new Date(value).toLocaleString()}>{relative(value,full)}</time>
}

export function Menu({align="left",items,label,children,...props}){
 const [anchor,setAnchor]=useState(null)
 const panel=useRef()
 useLayoutEffect(()=>{
  if(!anchor)return
  const box=panel.current
  function position(){
    const rect=anchor.getBoundingClientRect()
    const {width,height}=box.getBoundingClientRect()
    box.style.left=Math.max(8,Math.min(innerWidth-8-width,align==="left"?rect.left:rect.right-width))+"px"
    box.style.top=Math.max(8,rect.bottom+5+height<=innerHeight-7?rect.bottom+5:rect.top-height-5)+"px"
  }
  position()
  box.querySelector("button,select")?.focus({preventScroll:true})
  function outside(e){if(!anchor.contains(e.target)&&!box.contains(e.target))setAnchor(null)}
  function escape(e){if(e.key==="Escape"){e.preventDefault();e.stopPropagation();setAnchor(null);anchor.focus({preventScroll:true})}}
  document.addEventListener("pointerdown",outside)
  document.addEventListener("focusin",outside)
  document.addEventListener("keydown",escape,true)
  window.addEventListener("resize",position)
  return ()=>{
    document.removeEventListener("pointerdown",outside)
    document.removeEventListener("focusin",outside)
    document.removeEventListener("keydown",escape,true)
    window.removeEventListener("resize",position)
  }
 },[anchor])
 return <><Button label={label} {...props} aria-expanded={!!anchor} onClick={e=>setAnchor(anchor?null:e.currentTarget)}>{children}</Button>
 {anchor&&createPortal(<div role="group" aria-label={label} id="pop" style={{left:8,top:8}} ref={panel}
 onClick={e=>{e.stopPropagation();if(e.target.closest("button[type=button]"))setAnchor(null)}}
 onSubmit={e=>{e.stopPropagation();setAnchor(null)}}>{items}</div>,document.body)}
 </>
}
export function Option({picked,children,mark,...props}){
 return <Button {...props} className={"option "+(picked?"picked":"")}>{mark}<span>{children}</span>{picked&&<Icon name="Check" size={15}/>}</Button>
}
export function NavToggle(){
 const {openNav}=useDesk()
 return <IB doId="nav" className="mobnav" label="Open navigation" icon="Menu" size={21} onClick={openNav}/>
}
export function Page({title,action,children}){
 const {newTicket,navOpen}=useDesk()
 return <main className="workspace" inert={navOpen}>
  <header className="topbar"><NavToggle/><strong>{title}</strong><div className="grow"/>{action||<Button doId="new" className="primary" icon="Plus" onClick={newTicket}>New ticket</Button>}</header>
  <div className="pageScroll"><div className={"wide "+(title==="Settings"?"sets":"")}>{children}</div></div>
 </main>
}
export function ErrorMessage(){
 const {error,clearError}=useDesk()
 if(!error)return null
 return <div className="error" role="alert"><span>{error}</span><IB icon="X" label="Dismiss error" onClick={clearError}/></div>
}
export function Select({label,choices,all=false,...props}){
 return <label>{label}<select {...props}>
 {all&&<option value="">All</option>}
 {choices.map(s=><option key={s}>{s}</option>)}
 </select></label>
}
