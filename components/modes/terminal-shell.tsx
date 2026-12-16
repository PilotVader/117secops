"use client"

import { motion, useReducedMotion } from "framer-motion"
import { Prompt } from "./terminal-document"
import { X } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react"
import { createTerminal, type Terminal, type Line } from "@/lib/terminal/engine"
import { useSiteMode } from "./mode-context"
import { ModeSwitcher } from "./mode-switcher"
import { Seven } from "./seven-rig"
import { TerminalHome } from "./terminal-home"

import profile from "@/content/site/profile.json"

const base = "/images/modes/terminal/"
const apps = [
  ["shell","Terminal","shell"], ["projects","Projects","folders"],
  ["/about/","About.md","readme"], ["blog","Blog","blog"],
  ["skills","Skills","skills"], ["socials","Socials","socials"], ["card","Card","card"],
  ["/certifications/","Certificates","credentials"]
]
function app(id:string) {
  return apps.find(a=>a[0]===id) ?? [id,(id.split("/").filter(Boolean).pop() || "Home")+".md","readme"]
}
function Icon({name}:{name:string}) {
  return <img alt="" width="32" height="32" src={base+name+".svg"}/>
}
function Glyph({name}:{name:string}) {
  const file = ["clock","tasks"].includes(name) ? "status" : "controls"
  return <svg width="16" height="16" aria-hidden="true"><use href={base+file+".svg#"+name}/></svg>
}

export function TerminalWorkspaceShell({children}:{children:ReactNode}) {
  const {mode}=useSiteMode()
  if(mode!=="terminal") return <>{children}</>
  return <Desktop>{children}</Desktop>
}

function parentFolder(path:string) {
  return path.match(/^\/(projects|blog)\/[^/]+/)?.[1]
}

function taskFor(path:string) {
  if(path==="/")return "shell"
  if(/^\/(blog|projects)\/?$/.test(path))return path.split("/")[1]
  return path
}

// Stable character streams keep the wallpaper independent of shell input and clock ticks.
const alphabet="01@}{<>:+=#%/?!7abcf"
const streams=Array.from({length:78},(_,i)=>{
  const glyphs=Array.from({length:9+i%13},(_,j)=>alphabet[(i*7+j*j+3*j)%alphabet.length])
  return <i key={i} style={{left:(i*37%78)*1.28+"%",animationDelay:-(i*3.71%14)+"s",
    animationDuration:9+i%8+"s"}}>{glyphs.join("\n")}</i>
})

function Desktop({children}:{children:ReactNode}) {
  const path=usePathname() || "/"
  const router=useRouter()
  const {setMode}=useSiteMode()
  const first=taskFor(path)
  const [tasks,setTasks]=useState(first==="shell" ? [first] : ["shell",first])
  const [active,setActive]=useState(first)
  const destination = active === "projects" || active === "blog" ? "/"+active+"/" : undefined
  const [engine,setEngine]=useState<Terminal>()
  const [failed,setFailed]=useState(false)
  const [time,setTime]=useState("")
  const [typing,setTyping]=useState(false)
  const [quiet,setQuiet]=useState(false)
  const menu=useRef<HTMLDialogElement>(null)
  const desk=useRef<HTMLButtonElement>(null)
  const reduce=useReducedMotion()
  const previous=useRef(path)
  const pose=active==="shell" && typing ? "thinking" : active.includes("blog") ? "alert" : active.includes("projects") ? "pointing" : active.includes("about") ? "presenting" : "on-guard"

  function show(id:string) {
    menu.current?.close()
    setTyping(false)
    setTasks(old=>old.includes(id)?old:[...old,id])
    setActive(id)
  }
  function launch(id:string) {
    id=taskFor(id)
    if(id.startsWith("/") && id!==path) {
      menu.current?.close()
      router.push(id,{scroll:false})
    } else show(id)
  }
  function hide(id:string,close=false) {
    if(close) setTasks(old=>old.filter(x=>x!==id))
    if(id && id!=="shell" && tasks.includes("shell")){show("shell");return}
    setActive("")
    desk.current?.focus()
  }
  // The Next route owns the document. The taskbar remembers each document's
  // geometry and scroll position, without copying HTML or framing the site.
  useEffect(()=>{
    if(previous.current!==path){
      previous.current=path
      show(taskFor(path))
    }
  },[path])
  useEffect(()=>{
    const abort=new AbortController()
    fetch("/data/terminal-index.json",{signal:abort.signal}).then(r=>r.json())
      .then(data=>setEngine(createTerminal(data))).catch(()=>{if(!abort.signal.aborted)setFailed(true)})
    const tick=()=>setTime(new Date().toISOString().slice(11,16))
    tick()
    const interval=setInterval(tick,10000)
    function key(e:KeyboardEvent) {
      if(menu.current?.open || e.metaKey || e.altKey) return
      if(e.ctrlKey && e.code==="Space"){e.preventDefault();menu.current?.showModal()}
      if(e.key==="/" && !(e.target as HTMLElement)?.closest("input,textarea,select,[contenteditable]")){
        e.preventDefault()
        show("shell")
        requestAnimationFrame(()=>document.querySelector<HTMLInputElement>(".shell-command input")?.focus())
      }
    }
    window.addEventListener("keydown",key)
    return ()=>{abort.abort();clearInterval(interval);window.removeEventListener("keydown",key)}
  },[])
  const shortcuts=apps.map(([id,label,icon],i)=>
    <button key={id} onClick={()=>launch(id)}><Icon name={icon}/><small>{i+1}</small>{label}</button>)
  return <div className="kdesk tty">
    <header className="ksystem">
      <button aria-label="Applications" onClick={()=>menu.current?.showModal()}><Icon name="launcher"/><b>117secops</b></button>
      <nav aria-label="Applications">{apps.slice(0,5).map(([id],i)=>
        <button key={id} aria-pressed={active===id} onClick={()=>launch(id)}><small>{i+1}</small>{["home","projects","about","blog","skills"][i]}</button>)}</nav>
      <span className="kpalette" aria-hidden="true">● <b>●</b> <i>●</i></span>
      <button className="kquick" onClick={()=>setMode("studio", destination)}>Studio</button>
      <button className="kquick" onClick={()=>setMode("soc-console", destination)}>SOC</button>
      <button className="kstatus" onClick={()=>setQuiet(!quiet)} aria-label="Toggle desktop effects" aria-pressed={!quiet}><Glyph name="tasks"/>{tasks.length}</button>
      <time><Glyph name="clock"/>{time} UTC</time><ModeSwitcher destination={destination}/>
    </header>
    <dialog ref={menu} className="tty-menu" aria-label="Applications" onClick={event=>{
      if(event.target!==event.currentTarget)return
      const r=event.currentTarget.getBoundingClientRect()
      if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)menu.current?.close()
    }}>
      <button aria-label="Close menu" onClick={()=>menu.current?.close()}><X/></button>
      <nav>{shortcuts}</nav>
      <button onClick={()=>{menu.current?.close();setActive("")}}>Show desktop</button>
      <button onClick={()=>setQuiet(!quiet)}>{quiet?"Show":"Hide"} effects</button>
    </dialog>
    <div className="kstage">
      {!quiet && !reduce && <div className="tty-glass" aria-hidden="true">{streams}</div>}
      <nav className="kicons" aria-label="Desktop shortcuts">{shortcuts.slice(1,5)}<div>{shortcuts[0]}{shortcuts.slice(5)}</div></nav>
      {tasks.map(id=><Frame key={id} id={id} visible={active===id} behind={id==="shell" && !!active && active!==id} raise={()=>show(id)} hide={hide}>
        {id==="shell" ? <Shell visible={active===id} engine={engine} failed={failed} focus={setTyping} launch={launch}
          rig={!quiet && <div className="kseven"><Seven pose={pose} label={"Seven, "+pose} height={116} mobileHeight={74} priority/></div>}/> :
          id==="blog" || id==="projects" ? <Folder kind={id} engine={engine} failed={failed} launch={launch}/> :
          id==="skills" || id==="socials" || id==="card" ? <ProfileFile id={id} launch={launch}/> :
          id===path ? <div className="shell-reader">
            <div className="shell-toolbar">
              <button onClick={()=>show(parentFolder(id) || "shell")}>← Back to {parentFolder(id) || "shell"}</button>
              <button onClick={()=>show("shell")}>~/ $</button>
            </div>
            <Prompt path={parentFolder(id) ? "/"+parentFolder(id) : ""} command={"less "+app(id)[1]}/>
            {children}
          </div> : null}
      </Frame>)}
    </div>
    <div className="ktasks" role="toolbar" aria-label="Taskbar">
      <button ref={desk} title="Show desktop" aria-label="Show desktop" onClick={()=>setActive("")}><Icon name="desktop"/></button>
      <button title="Launch terminal" aria-label="Launch terminal" onClick={()=>show("shell")}><Icon name="shell"/></button>
      {tasks.map(id=><button key={id} title={app(id)[1]} aria-pressed={active===id} onClick={()=>active===id?hide(id):launch(id)}>
        <Icon name={app(id)[2]}/><span>{id==="shell"?"zsh ~ kali":app(id)[1]}</span></button>)}
      <time>{time} UTC</time>
    </div>
  </div>
}

function ProfileFile({id,launch}:{id:string;launch:(id:string)=>void}) {
  return <section className="kprofile">
    <Prompt path="" command={"cat "+id+".md"}/><Icon name={id}/><h1>~/{id}.md</h1>
    {id==="skills" && profile.skills.map(skill=><section key={skill.name}><h2>{skill.name}</h2><p>{skill.description}</p></section>)}
    {id==="socials" && profile.contact.map(link=><p key={link.label}><a href={link.url} target="_blank" rel="noopener noreferrer">{link.label} ↗</a> · {link.description}</p>)}
    {id==="card" && <><h2>{profile.name}</h2><p>{profile.idCard.specialty}</p><p>{profile.idCard.portfolio}</p>
      <button onClick={()=>launch("/about/")}>Read About.md →</button>
      <button onClick={()=>launch("socials")}>Social links →</button></>}
  </section>
}

function Folder({kind,engine,failed,launch}:{kind:"blog"|"projects";engine?:Terminal;failed:boolean;launch:(id:string)=>void}) {
  const [filter,setFilter]=useState("")
  const files=engine?.index[kind].filter(file=>(file.title+" "+file.tags.join(" ")).toLowerCase().includes(filter.toLowerCase()))
  return <section className="kfolder">
    <div className="shell-toolbar"><button onClick={()=>launch("shell")}>← Back to shell</button>
      <input type="search" aria-label="Filter files" placeholder="Filter title or tag" value={filter} onChange={e=>setFilter(e.target.value)}/>
    </div>
    <Prompt path={"/"+kind} command="ls -lt"/>
    <p role="status">{files ? "total "+files.length : failed?"Index unavailable":"Loading…"}</p>
    {files?.map(file=><a key={file.route} href={file.route} onClick={e=>{
      if(e.metaKey || e.ctrlKey || e.shiftKey)return
      e.preventDefault();launch(file.route)
    }}>
      <small>-r--r--r--</small><time>{file.date}</time><span>{file.title}<em>.md</em></span>
    </a>)}
  </section>
}

type Box={x:number;y:number;w:number;h:number}
function Frame({id,visible,behind,raise,hide,children}:{behind:boolean;raise:()=>void;id:string;visible:boolean;hide:(id:string,close?:boolean)=>void;children:ReactNode}) {
  const [full,setFull]=useState(false)
  const [box,setBox]=useState<Box>()
  const ref=useRef<HTMLElement>(null)
  const pane=useRef<HTMLDivElement>(null)
  const scroll=useRef(0)
  const reduce=useReducedMotion()
  const gesture=useRef<{start:Box;x:number;y:number;resize:boolean}|null>(null)
  const title=app(id)[1]
  function fit(b:Box) {
    const stage=ref.current!.parentElement!
    const w=Math.min(stage.clientWidth,Math.max(280,b.w))
    const h=Math.min(stage.clientHeight,Math.max(230,b.h))
    setBox({w,h,x:Math.max(0,Math.min(stage.clientWidth-w,b.x)),y:Math.max(0,Math.min(stage.clientHeight-h,b.y))})
  }
  useEffect(()=>{
    if(!visible)return
    if(box)fit(box)
    const win=ref.current!
    win.focus({preventScroll:true})
    pane.current!.scrollTop=scroll.current
    function resize(){setBox(undefined)}
    window.addEventListener("resize",resize)
    return ()=>window.removeEventListener("resize",resize)
  },[visible])
  function start(e:PointerEvent<HTMLElement>,resize=false) {
    if(full || e.button!==0 || (!resize && (e.target as HTMLElement).closest("button")))return
    const win=ref.current!
    gesture.current={start:{x:win.offsetLeft,y:win.offsetTop,w:win.offsetWidth,h:win.offsetHeight},x:e.clientX,y:e.clientY,resize}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e:PointerEvent<HTMLElement>) {
    const g=gesture.current
    if(!g || !e.currentTarget.hasPointerCapture(e.pointerId))return
    const dx=e.clientX-g.x,dy=e.clientY-g.y,b=g.start
    fit(g.resize?{...b,w:b.w+dx,h:b.h+dy}:{...b,x:b.x+dx,y:b.y+dy})
  }
  return <motion.section ref={ref} role="region" aria-label={title} tabIndex={-1} hidden={!visible && !behind} data-background={behind} data-app={id==="shell"?"shell":"child"}
    className={"kwin"+(full?" kfull":"")} style={!full&&box?{left:box.x,top:box.y,width:box.w,height:box.h}:{}}
    initial={false} animate={{opacity:visible || behind?1:0}} transition={{duration:reduce?0:.14}}
    onKeyDown={e=>{
      if(e.key==="Escape" && !e.defaultPrevented && !(e.target as HTMLElement).closest("input,select,textarea"))hide(id)
    }}>
    <div className="kchrome" inert={behind} onPointerDown={e=>start(e)} onPointerMove={move} onDoubleClick={e=>{if(!(e.target as HTMLElement).closest("button"))setFull(!full)}}>
      {["Close","Minimize",full?"Restore":"Maximize"].map(name=>
        <button key={name} title={name} aria-label={name} onClick={()=>name==="Close"?hide(id,true):name==="Minimize"?hide(id):setFull(!full)}><Glyph name={name}/></button>)}
      <span>{id==="shell"?"samson@kali: ~":"samson@kali: ~/"+(parentFolder(id) ? parentFolder(id)+"/" : "")+title}</span>
    </div>
    <div className="kpane" inert={behind} ref={pane} onClick={e=>{
      if(id==="shell" && e.target===e.currentTarget && !window.getSelection()?.toString())pane.current?.querySelector("input")?.focus()
    }} tabIndex={0} onScroll={e=>{if(visible)scroll.current=e.currentTarget.scrollTop}}>{children}</div>
    {behind && <button className="kraise" aria-label="Return to terminal" onClick={raise}/>}
    {!full && !behind && <button className="kresize" aria-label="Resize window" title="Drag or use arrow keys" onPointerDown={e=>start(e,true)} onPointerMove={move}
      onKeyDown={e=>{
        if(!e.key.startsWith("Arrow"))return
        e.preventDefault()
        const w=ref.current!
        fit({x:w.offsetLeft,y:w.offsetTop,w:w.offsetWidth+(e.key==="ArrowRight"?32:e.key==="ArrowLeft"?-32:0),h:w.offsetHeight+(e.key==="ArrowDown"?32:e.key==="ArrowUp"?-32:0)})
      }}><Glyph name="Resize"/></button>}
  </motion.section>
}


type RecordLine = { path: string; command: string; lines: Line[]; profile?: boolean }
type Launch = (id: string) => void

function Shell({focus, engine, failed, launch, visible, rig}: {
  rig: ReactNode;
  focus: (value:boolean)=>void; engine?:Terminal; failed:boolean; launch:Launch; visible:boolean
}) {
  const {setMode}=useSiteMode()
  const [cwd,setCwd]=useState<string[]>([])
  const [history,setHistory]=useState<string[]>([])
  const [pos,setPos]=useState(0)
  const [records,setRecords]=useState<RecordLine[]>([{path:"",command:"neofetch",lines:[],profile:true}])
  const [text,setText]=useState("")
  const draft=useRef("")
  const input=useRef<HTMLInputElement>(null)
  const path=cwd.length ? "/"+cwd.join("/") : ""

  function focusPrompt() {
    input.current?.focus({preventScroll:true})
    input.current?.scrollIntoView({block:"nearest"})
  }
  useEffect(()=>{
    if(visible && engine && matchMedia("(pointer:fine)").matches) {
      const frame=requestAnimationFrame(focusPrompt)
      return ()=>cancelAnimationFrame(frame)
    }
  },[visible,engine])
  useEffect(()=>{
    if(visible) input.current?.scrollIntoView({block:"nearest"})
  },[records])

  function run(raw:string) {
    if(!engine) return
    const command=raw.trim()
    const next=command ? [...history,command].slice(-100) : history
    setHistory(next)
    setPos(next.length)
    setText("")
    draft.current=""
    const name=command.toLowerCase().replace(/^(open|less)\s+/,"").replace(/^~?\//,"").replace(/\/$/,"")
    const aliases:Record<string,string>={skills:"skills",socials:"socials",contact:"socials",card:"card",
      projects:"projects",blog:"blog",about:"/about/","about.md":"/about/",readme:"/about/","readme.md":"/about/",
      certificates:"/certifications/",certs:"/certifications/",certifications:"/certifications/"}
    const item=Object.prototype.hasOwnProperty.call(aliases,name) ? aliases[name] : undefined
    const file=/^(open|less)\s+/i.test(command) && [...engine.index.projects,...engine.index.blog].find(
      entry=>entry.title.toLowerCase()+".md"===name || entry.slug===name.replace(/\.md$/,"") || entry.route.slice(1,-1)===name.replace(/\.md$/,""))
    const result=engine.execute(name==="demo"?"latest":command,{cwd,history:next})
    let lines:Line[]=result.lines
    const target=item || (file && file.route) || (result.effect?.type==="navigate" ? result.effect.route : undefined)
    if(!command || name==="neofetch") lines=[]
    else if(target) lines=[[{text:"Opening "+app(target)[1],style:"ok"}]]
    else if(/^ls(?:\s+-l)?(?:\s+(?:~\/?|\/|\.))?$/.test(command) && (!path || /[~/]$/.test(command))) {
      lines=apps.filter(([id])=>id!=="shell").map(([id,label])=>{
        const folder=id==="projects" || id==="blog"
        const title=id==="/about/" ? "about.md (readme)" : label.toLowerCase()
        return [{text:folder?"dr-x  ":"-r--  ",style:"dim"},
          {text:title+(folder?"/":""),action:{type:"run",command:"open "+(id==="/about/"?"about":title)}}]
      })
    }
    if(result.effect?.type==="clear") setRecords([])
    else setRecords(old=>[...old,{path,command,lines,profile:name==="neofetch"}].slice(-100))
    setCwd(result.cwd)
    if(target) launch(target)
    else if(result.effect?.type==="exit") setMode("classic")
    else focusPrompt()
  }

  return <div className="shell-stream" data-start={records.length===1 && records[0].profile} onClick={e=>{
    if(!(e.target as HTMLElement).closest("a,button,input") && !window.getSelection()?.toString()) focusPrompt()
  }}>
    <div role="log" aria-label="Terminal history" aria-relevant="additions">
      {records.map((record,i)=><div className="shell-entry" key={i}>
        {record.profile ? <TerminalHome/> : <Prompt path={record.path} command={record.command || " "}/>}
        {record.lines.map((line,j)=><div className="shell-line" key={j}>{line.map(({text,action,style},k)=>{
          if(action?.type==="external") return <a key={k} href={action.url} target="_blank" rel="noopener noreferrer">{text}</a>
          if(action?.type==="nav") return <a key={k} href={action.route} onClick={e=>{e.preventDefault();launch(action.route)}}>{text}</a>
          if(action?.type==="run") return <button key={k} onClick={()=>run(action.command)}>{text}</button>
          return <span data-tone={style} key={k}>{text}</span>
        })}</div>)}
      </div>)}
    </div>
    {failed && <p role="alert">Index unavailable. Reload to retry.</p>}
    <Prompt path={path}/>
    <form className="shell-command" onSubmit={e=>{e.preventDefault();run(text)}}>
      <span aria-hidden="true">└─$ </span>
      <input aria-label="Terminal command" ref={input} autoComplete="off" autoCapitalize="off" spellCheck={false}
        enterKeyHint="go" disabled={!engine} onFocus={()=>focus(true)} onBlur={()=>focus(false)}
        value={text} onChange={e=>setText(e.target.value)}
        onKeyDown={e=>{
          if(e.nativeEvent.isComposing)return
          if(e.key==="Escape" || (e.ctrlKey && e.key==="c" && !window.getSelection()?.toString())){
            e.preventDefault();setText("");setPos(history.length);draft.current="";return
          }
          if(e.ctrlKey && e.key==="l"){e.preventDefault();setRecords([]);return}
          if(e.key==="ArrowUp" || e.key==="ArrowDown"){
            e.preventDefault()
            if(pos===history.length)draft.current=text
            const n=Math.max(0,Math.min(history.length,pos+(e.key==="ArrowUp"?-1:1)))
            setPos(n);setText(history[n] ?? draft.current)
          }
          if(e.key==="Tab" && !e.shiftKey && text && engine){
            const match=engine.complete(text,{cwd,history})
            if(match.value!==text){e.preventDefault();setText(match.value)}
            if(match.options.length)setRecords(old=>[...old,{path,command:text,lines:[[{text:match.options.join("  ")}]]}].slice(-100))
          }
        }}/>
      {!text && <i aria-hidden="true"/>}
    </form>
    {rig}
    <div className="shell-guide">Try {["ls","projects","blog","skills","demo","help"].map(cmd=>
      <button key={cmd} onClick={()=>run(cmd)}>{cmd}</button>)} · ↑ ↓ history · Ctrl+Space apps</div>
  </div>
}
