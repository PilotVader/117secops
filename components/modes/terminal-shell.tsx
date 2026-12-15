"use client"

import { motion, useReducedMotion } from "framer-motion"
import { CornerDownLeft, Menu, X, TerminalSquare } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { createTerminal, type Terminal, type Line } from "@/lib/terminal/engine"
import { contactUrl } from "@/lib/profile"
import { useSiteMode } from "./mode-context"
import { ModeSwitcher } from "./mode-switcher"
import { Seven } from "./seven-rig"

const routes = ["", "projects", "blog", "certifications", "about"]

export function TerminalWorkspaceShell() {
  const { mode } = useSiteMode()
  return mode === "terminal" ? <Desktop /> : null
}

function Desktop() {
  const path = usePathname() || "/"
  const active = path.split("/")[1]
  const drawer = useRef<HTMLDialogElement>(null)
  const reduce = useReducedMotion()
  const [typing, setTyping] = useState(false)
  const [quiet, setQuiet] = useState(false)
  const [time, setTime] = useState("")
  const pose = typing ? "thinking" : active === "blog" ? "alert" : active === "projects" ? "pointing" : active ? "presenting" : "on-guard"

  useEffect(() => {
    const tick = () => setTime(new Date().toISOString().slice(11,16))
    tick()
    const timer = setInterval(tick, 10000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (reduce || quiet) return
    const root = document.documentElement
    function move(e: PointerEvent) {
      if (e.pointerType === "mouse") root.style.setProperty("--tty-spot", e.clientX+"px "+e.clientY+"px")
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => {
      window.removeEventListener("pointermove", move)
      root.style.removeProperty("--tty-spot")
    }
  }, [reduce, quiet])

  const tabs = routes.map((slug, i) =>
    <Link key={slug} href={"/"+slug} aria-current={slug === active ? "page" : undefined} onClick={() => drawer.current?.close()}>
      <small>0{i+1}</small> {slug || "shell"}
    </Link>)

  return <div className="tty">
    <div hidden={quiet} className="tty-glass" aria-hidden="true">
      {!reduce && !quiet && Array.from({ length: 19 }, (_, i) =>
        <i key={i} style={{left: (i*5.45)+"%", animationDelay: -i*3.87+"s", animationDuration: (14+i%7)+"s"}}>0110 117 1010 001 11</i>)}
    </div>
    <header className="tty-top">
      <Link href="/" className="tty-brand"><TerminalSquare size={19}/>117secops</Link>
      <nav aria-label="Terminal tabs">{tabs}</nav>
      <time>{time} UTC</time><ModeSwitcher/>
      <button aria-label="Open terminal menu" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}><Menu size={20}/></button>
    </header>
    <div className="tty-title"><b aria-hidden="true">● ● ●</b><span>samson㉿117secops : ~{path}</span>
      <button aria-pressed={quiet} onClick={() => setQuiet(!quiet)}>{quiet ? "show FX" : "hide FX"}</button>
    </div>
    <dialog ref={drawer} className="tty-menu" aria-label="Terminal menu">
      <button aria-label="Close terminal menu" onClick={() => drawer.current?.close()}><X/></button>
      <nav aria-label="Directories">{tabs}</nav>
      {["LinkedIn","GitHub"].map(name => <a key={name} href={contactUrl(name)}>{name} ↗</a>)}
    </dialog>
    {!quiet && <motion.div className="tty-seven" key={pose} initial={reduce ? false : {opacity:0,y:6}} animate={{opacity:1,y:0}}>
      <Seven pose={pose} label={"Seven, "+pose} height={172} mobileHeight={74} priority/>
    </motion.div>}
    <CommandBar key={path} focus={setTyping}/>
  </div>
}

function CommandBar({focus}: {focus:(value:boolean)=>void}) {
  const router = useRouter()
  const {setMode} = useSiteMode()
  const [engine, setEngine] = useState<Terminal>()
  const [cwd, setCwd] = useState<string[]>([])
  const [history, setHistory] = useState<string[]>([])
  const [pos, setPos] = useState(0)
  const [lines, setLines] = useState<Line[]>([])
  const [text, setText] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const output = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const controller = new AbortController()
    fetch("/data/terminal-index.json",{signal:controller.signal}).then(r=>r.json()).then(data=>setEngine(createTerminal(data)))
      .catch(()=>{if (!controller.signal.aborted) setLines([[{text:"Index unavailable. Use the tabs or reload to retry."}]])})
    function key(e: KeyboardEvent) {
      if(e.key === "/" && !e.ctrlKey && !e.metaKey && !document.querySelector("dialog[open]") &&
        !(e.target as HTMLElement)?.closest("input,select,textarea,[contenteditable]")) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener("keydown",key)
    return ()=>{controller.abort(); window.removeEventListener("keydown",key); focus(false)}
  },[focus])
  useEffect(()=>{if(output.current) output.current.scrollTop=0},[lines])

  function run(command:string) {
    if(!engine || !command.trim()) return
    const next = [...history,command].slice(-100)
    const result = engine.execute(command,{cwd,history:next})
    setHistory(next)
    setPos(next.length)
    setCwd(result.cwd)
    setText("")
    setLines(result.effect ? [] : [[{text:"$ "+command,style:"head"}],...result.lines])
    if(result.effect?.type==="navigate") router.push(result.effect.route)
    if(result.effect?.type==="exit") setMode("classic")
    input.current?.focus()
  }
  return <div className="tty-dock" onKeyDown={e=>{if(e.key==="Escape"){setLines([]);input.current?.blur()}}}>
    {!!lines.length && <div className="tty-output" ref={output} role="region" aria-label="Command output" tabIndex={0}>
      <button className="tty-close" aria-label="Dismiss output" onClick={()=>setLines([])}><X size={18}/></button>
      <div aria-live="polite">{lines.map((line,i)=><div key={i}>{line.map(({text,action,style},j)=>{
        if(action?.type==="external") return <a key={j} href={action.url} target="_blank" rel="noopener noreferrer">{text}</a>
        if(action?.type==="nav") return <Link key={j} href={action.route} onClick={()=>setLines([])}>{text}</Link>
        if(action?.type==="run") return <button key={j} onClick={()=>run(action.command)}>{text}</button>
        return <span data-tone={style} key={j}>{text}</span>
      })}</div>)}</div>
    </div>}
    <form onSubmit={e=>{e.preventDefault();run(text)}}>
      <b title={cwd.join("/")}>~{cwd.length ? "/"+cwd.at(-1) : ""} $</b>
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
      {["ls","projects","blog","whoami","help"].map(cmd=><button key={cmd} type="button" onClick={()=>run(cmd)}>{cmd}</button>)}
    </form>
  </div>
}
