import {useLayoutEffect,useRef} from "react"
import {useDesk,IB,Button,ErrorMessage} from "./UI"

export default function Modal({title,small=false,children}){
 const {dismiss,busy}=useDesk()
 const ref=useRef()
 useLayoutEffect(()=>{
   const el=ref.current
   el.showModal()
   el.querySelector("input,textarea,select")?.focus({preventScroll:true})
   return ()=>el.close()
 },[title])
 return <dialog id="modal" aria-labelledby="mtitle" className={small?"small":""} ref={ref}
 onCancel={e=>{e.preventDefault();if(!busy)dismiss()}} onClick={e=>{
  if(e.target!==ref.current||busy)return
  const r=ref.current.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
 }}>
  <header><h2 id="mtitle">{title}</h2><IB doId="close" icon="X" size={20} label="Close" disabled={busy} onClick={dismiss}/></header>
  <div className="modalbody"><ErrorMessage/>{children}</div>
 </dialog>
}

export function Foot({label,danger=false,doId}){
 const {busy,dismiss}=useDesk()
 return <footer><Button className="secondary" doId="close" onClick={dismiss} disabled={busy}>Cancel</Button><button type="submit" className={danger?"danger":"primary"} data-do={doId} disabled={busy}>{busy?"Saving…":label}</button></footer>
}

export function Confirm({title,message,label,doId,danger=false,onConfirm}){
 return <Modal title={title} small><form onSubmit={e=>{e.preventDefault();onConfirm()}}><p>{message}</p><Foot label={label} danger={danger} doId={doId}/></form></Modal>
}

export function Shortcuts(){
 const keys=[["N","New ticket"],["/","Search"],["J / K","Next / previous ticket"],["R","Write a reply"],["I","Add a team note"],["Ctrl / ⌘ + Enter","Submit message"],["Esc","Close overlay"],["?","Keyboard shortcuts"]]
 return <Modal title="Keyboard shortcuts" small><div className="shortcuts">{keys.map(([key,desc])=><div key={key}>{desc}<kbd>{key}</kbd></div>)}</div></Modal>
}
