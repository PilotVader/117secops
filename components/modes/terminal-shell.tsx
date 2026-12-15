"use client"

import { motion, useReducedMotion } from "framer-motion"
import { CornerDownLeft, X } from "lucide-react"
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

function Desktop({children}:{children:ReactNode}) {
  const path=usePathname() || "/"
  const router=useRouter()
  const {setMode}=useSiteMode()
  const first=path==="/" ? "shell" : path
  const [tasks,setTasks]=useState([first])
  const [active,setActive]=useState(first)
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
    if(id==="/") id="shell"
    if(id.startsWith("/") && id!==path) {
      menu.current?.close()
      router.push(id,{scroll:false})
    } else show(id)
  }
  function hide(id:string,close=false) {
    if(close) setTasks(old=>old.filter(x=>x!==id))
    setActive("")
    desk.current?.focus()
  }
  // The Next route owns the document. The taskbar remembers each document's
  // geometry and scroll position, without copying HTML or framing the site.
  useEffect(()=>{
    if(previous.current!==path){
      previous.current=path
      show(path==="/"?"shell":path)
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
      if(menu.current?.open || e.metaKey || e.altKey || (e.target as HTMLElement)?.closest("input,textarea,select,[contenteditable]")) return
      if(e.ctrlKey && e.code==="Space"){e.preventDefault();menu.current?.showModal()}
      if(e.key==="/"){
        e.preventDefault()
        show("shell")
        requestAnimationFrame(()=>document.querySelector<HTMLInputElement>(".tty-dock input")?.focus())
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
      <button className="kquick" onClick={()=>setMode("studio")}>Studio</button>
      <button className="kquick" onClick={()=>setMode("soc-console")}>SOC</button>
      <button className="kstatus" onClick={()=>setQuiet(!quiet)} aria-label="Toggle desktop effects" aria-pressed={!quiet}><Glyph name="tasks"/>{tasks.length}</button>
      <time><Glyph name="clock"/>{time} UTC</time><ModeSwitcher/>
    </header>
    <dialog ref={menu} className="tty-menu" aria-label="Applications">
      <button aria-label="Close menu" onClick={()=>menu.current?.close()}><X/></button>
      <nav>{shortcuts}</nav>
      <button onClick={()=>{menu.current?.close();hide(active)}}>Show desktop</button>
      <button onClick={()=>setQuiet(!quiet)}>{quiet?"Show":"Hide"} effects</button>
    </dialog>
    <div className="kstage">
      {!quiet && !reduce && <div className="tty-glass" aria-hidden="true">{Array.from({length:16},(_,i)=>
        <i key={i} style={{left:i*6.5+"%",animationDelay:-i*4.3+"s",animationDuration:16+i%7+"s"}}>101 001 117 01</i>)}</div>}
      <nav className="kicons" aria-label="Desktop shortcuts">{shortcuts.slice(1,5)}<div>{shortcuts[0]}{shortcuts.slice(5)}</div></nav>
      {!quiet && <div className="kseven"><Seven pose={pose} label={"Seven, "+pose} height={155} mobileHeight={86} priority/></div>}
      {tasks.map(id=><Frame key={id} id={id} visible={active===id} hide={hide}>
        {id==="shell" ? <><TerminalHome/><CommandBar engine={engine} failed={failed} focus={setTyping} launch={launch}/></> :
          id==="blog" || id==="projects" ? <Folder kind={id} engine={engine} failed={failed} launch={launch}/> :
          id==="skills" || id==="socials" || id==="card" ? <ProfileFile id={id} launch={launch}/> :
          id===path ? children : null}
      </Frame>)}
    </div>
    <div className="ktasks" role="toolbar" aria-label="Taskbar">
      <button ref={desk} title="Show desktop" aria-label="Show desktop" onClick={()=>hide(active)}><Icon name="desktop"/></button>
      <button title="Launch terminal" aria-label="Launch terminal" onClick={()=>show("shell")}><Icon name="shell"/></button>
      {tasks.map(id=><button key={id} title={app(id)[1]} aria-pressed={active===id} onClick={()=>active===id?hide(id):launch(id)}>
        <Icon name={app(id)[2]}/><span>{id==="shell"?"zsh ~ kali":app(id)[1]}</span></button>)}
      <time>{time} UTC</time>
    </div>
  </div>
}

function ProfileFile({id,launch}:{id:string;launch:(id:string)=>void}) {
  return <section className="kprofile">
    <Icon name={id}/><h1>~/{id}.md</h1>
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
    <div><input type="search" aria-label="Filter files" placeholder="Filter by title or tag" value={filter} onChange={e=>setFilter(e.target.value)}/>
      <button onClick={()=>launch("/"+kind+"/")}>Full archive ↗</button></div>
    <p role="status">~/{kind}/ · {files ? files.length+" files" : failed?"Index unavailable":"Loading…"}</p>
    {files?.map(file=><button key={file.route} onClick={()=>launch(file.route)}>
      <Icon name="readme"/><span>{file.title}</span><small>{file.date}</small></button>)}
  </section>
}

type Box={x:number;y:number;w:number;h:number}
function Frame({id,visible,hide,children}:{id:string;visible:boolean;hide:(id:string,close?:boolean)=>void;children:ReactNode}) {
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
  return <motion.section ref={ref} role="region" aria-label={title} tabIndex={-1} hidden={!visible}
    className={"kwin"+(full?" kfull":"")} style={!full&&box?{left:box.x,top:box.y,width:box.w,height:box.h}:{}}
    initial={false} animate={{opacity:visible?1:0}} transition={{duration:reduce?0:.14}}
    onKeyDown={e=>{
      if(e.key==="Escape" && !e.defaultPrevented && !(e.target as HTMLElement).closest("input,select,textarea"))hide(id)
    }}>
    <div className="kchrome" onPointerDown={e=>start(e)} onPointerMove={move} onDoubleClick={e=>{if(!(e.target as HTMLElement).closest("button"))setFull(!full)}}>
      {["Close","Minimize",full?"Restore":"Maximize"].map(name=>
        <button key={name} title={name} aria-label={name} onClick={()=>name==="Close"?hide(id,true):name==="Minimize"?hide(id):setFull(!full)}><Glyph name={name}/></button>)}
      <span>{id==="shell"?"samson@kali: ~":title}</span>
    </div>
    <div className="kpane" ref={pane} tabIndex={0} onScroll={e=>{if(visible)scroll.current=e.currentTarget.scrollTop}}>{children}</div>
    {!full && <button className="kresize" aria-label="Resize window" title="Drag or use arrow keys" onPointerDown={e=>start(e,true)} onPointerMove={move}
      onKeyDown={e=>{
        if(!e.key.startsWith("Arrow"))return
        e.preventDefault()
        const w=ref.current!
        fit({x:w.offsetLeft,y:w.offsetTop,w:w.offsetWidth+(e.key==="ArrowRight"?32:e.key==="ArrowLeft"?-32:0),h:w.offsetHeight+(e.key==="ArrowDown"?32:e.key==="ArrowUp"?-32:0)})
      }}><Glyph name="Resize"/></button>}
  </motion.section>
}


function CommandBar({focus,engine,failed,launch}:{focus:(v:boolean)=>void;engine?:Terminal;failed:boolean;launch:(id:string)=>void}) {
  const {setMode}=useSiteMode()
  const [cwd, setCwd] = useState<string[]>([])
  const [history, setHistory] = useState<string[]>([])
  const [pos, setPos] = useState(0)
  const [lines, setLines] = useState<Line[]>([])
  const [text, setText] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const output = useRef<HTMLDivElement>(null)
  useEffect(()=>{if(output.current) output.current.scrollTop=0},[lines])

  function run(command:string) {
    if(!engine || !command.trim()) return
    const shortcut:Record<string,string>={skills:"skills",socials:"socials",contact:"socials",card:"card",projects:"projects",blog:"blog",about:"/about/","about.md":"/about/","readme":"/about/",certs:"/certifications/",certifications:"/certifications/"}
    const name=command.trim().toLowerCase().replace(/^open +/,"").replace(/\/$/,"")
    const next = [...history,command].slice(-100)
    if(name==="neofetch"){setText("");setLines([]);input.current?.closest(".kpane")?.scrollTo(0,0);return}
    const result = engine.execute(name==="demo"?"latest":command,{cwd,history:next})
    setHistory(next)
    setPos(next.length)
    setCwd(result.cwd)
    setText("")
    setLines(result.effect ? [] : [[{text:"$ "+command,style:"head"}],...result.lines])
    if(Object.prototype.hasOwnProperty.call(shortcut,name)){setLines([]);launch(shortcut[name]);return}
    if(result.effect?.type==="navigate"){launch(result.effect.route);return}
    if(result.effect?.type==="exit") {setMode("classic");return}
    input.current?.focus()
  }
  return <div className="tty-dock" onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();setLines([]);input.current?.blur()}}}>
    {failed && <p>Index unavailable. Open the full archive from a folder.</p>}
    {!!lines.length && <div className="tty-output" ref={output} role="region" aria-label="Command output" tabIndex={0}>
      <button className="tty-close" aria-label="Dismiss output" onClick={()=>setLines([])}><X size={18}/></button>
      <div aria-live="polite">{lines.map((line,i)=><div key={i}>{line.map(({text,action,style},j)=>{
        if(action?.type==="external") return <a key={j} href={action.url} target="_blank" rel="noopener noreferrer">{text}</a>
        if(action?.type==="nav") return <button key={j} onClick={()=>launch(action.route)}>{text}</button>
        if(action?.type==="run") return <button key={j} onClick={()=>run(action.command)}>{text}</button>
        return <span data-tone={style} key={j}>{text}</span>
      })}</div>)}</div>
    </div>}
    <form onSubmit={e=>{e.preventDefault();run(text)}}>
      <b title={cwd.join("/")}>└─{cwd.length ? "~/"+cwd.at(-1) : ""}$</b>
      <input aria-label="Terminal command" ref={input} autoComplete="off" autoCapitalize="off" spellCheck={false}
        placeholder={engine ? "Type help or press /" : "Loading index…"} disabled={!engine}
        onFocus={()=>focus(true)} onBlur={()=>focus(false)} value={text} onChange={e=>setText(e.target.value)}
        onKeyDown={e=>{
          if(e.key==="ArrowUp" || e.key==="ArrowDown"){
            e.preventDefault()
            const n=Math.max(0,Math.min(history.length,pos+(e.key==="ArrowUp"?-1:1)))
            setPos(n);setText(history[n] || "")
          }
          if(e.key==="Tab" && !e.shiftKey && text && engine){
            const match=engine.complete(text,{cwd,history})
            if(match.value!==text){e.preventDefault();setText(match.value)}
            if(match.options.length) setLines([[{text:match.options.join("  ")}]])
          }
        }}/>
      <button aria-label="Run command"><CornerDownLeft size={18}/></button>
      {["ls","projects","blog","skills","demo","help"].map(cmd=><button key={cmd} type="button" onClick={()=>run(cmd)}>{cmd}</button>)}
    </form>
    <div className="khint">Try open 6.4 · / focus · Ctrl+Space launcher · Drag the title bar or resize from the corner · ● close / minimize / maximize</div>
  </div>
}
