import {api} from "./api"
import {useDesk,Button,IB,Select} from "./UI"
import Modal,{Foot,Confirm} from "./Modal"
import {categories,read,readerHeaders} from "./workspace"

export function GuideForm({article,category,onCreated}){
 const {run,setArticles,dismiss,notify,busy}=useDesk()
 function submit(e){
  e.preventDefault()
  const form=Object.fromEntries(new FormData(e.target))
  const steps=form.steps.split("\n").map(s=>s.trim()).filter(Boolean)
  run(async()=>{
    const saved=await api(article?"/api/articles/"+encodeURIComponent(article.id):"/api/articles",{
     method:article?"PATCH":"POST",body:{...form,steps}
    })
    setArticles(old=>article?old.map(a=>a.id===saved.id?{...a,...saved}:a):[saved,...old])
    if(!article)onCreated?.();dismiss();notify("Article saved")
  })
 }
 return <Modal title={article?"Edit article":"New article"}>
 <form id="saveGuide" onSubmit={submit}>
 <label>Title<input name="title" required minLength="5" maxLength="200" defaultValue={article?.title} readOnly={busy}/></label>
 <Select label="Category" name="category" choices={categories} defaultValue={article?.category||category||categories[0]}/>
 <label>Summary<input name="summary" required minLength="10" maxLength="1000" defaultValue={article?.summary} readOnly={busy}/></label>
 <label>Steps, one per line<textarea name="steps" required maxLength="30030" defaultValue={article?.steps.join("\n")} readOnly={busy}/></label>
 <Foot label={article?"Save changes":"Create article"}/>
 </form></Modal>
}

export function Guide({id,insert,category}){
 const {articles,run,dismiss,setArticles,show,busy,notify,ticket}=useDesk()
 const article=articles.find(a=>a.id===id)
 if(!article)return <Modal title="Related guide"><p>No article for {category} yet.</p><Button doId="createGuide" className="primary" onClick={()=>show(<GuideForm category={category}/>)}>Create article</Button></Modal>
 const url="/api/articles/"+encodeURIComponent(id)
 const previous=read("resolve-helpful-articles",[])
 const legacy=Array.isArray(previous)&&previous.includes(id)
 function vote(){
  run(async()=>{
    const updated=await api(url+"/helpful",{method:"PUT",headers:readerHeaders,body:{helpful:!article.voted}})
    setArticles(old=>old.map(a=>a.id===updated.id?updated:a))
  })
 }
 function remove(){
  show(<Confirm title="Delete article?" message={article.title} danger label="Delete article" doId={"delete:"+id} onConfirm={()=>run(async()=>{
    await api(url,{method:"DELETE"})
    setArticles(old=>old.filter(a=>a.id!==id))
    dismiss();notify("Article deleted")
  })}/>)
 }
 return <Modal title={article.category+" guide"}>
 <div className="article"><h2>{article.title}</h2><p>{article.summary}</p><ol>{article.steps.map((s,i)=><li key={i}>{s}</li>)}</ol></div>
 <div className="flex">
 <Button doId={"vote:"+id} className="secondary" icon="ThumbsUp" size={15} label="Mark helpful" aria-pressed={article.voted||legacy} disabled={busy||legacy} onClick={vote}>{article.voted||legacy?"Helpful":"Helpful?"} · {article.helpfulCount}</Button>
 <span className="grow"/>
 {insert?<Button className="primary" disabled={busy||ticket?.status==="Resolved"} doId={"insert:"+id} onClick={()=>{dismiss();insert(article.title+"\n"+article.steps.map(s=>"• "+s).join("\n"))}}>Add to note</Button>:<>
 <IB doId={"removeGuide:"+id} icon="Trash2" disabled={busy} label="Delete article" onClick={remove}/>
 <Button doId={"editGuide:"+id} icon="PencilLine" label="Edit article" size={16} className="secondary" disabled={busy} onClick={()=>show(<GuideForm article={article}/>)}>Edit</Button>
 </>}
 </div></Modal>
}
