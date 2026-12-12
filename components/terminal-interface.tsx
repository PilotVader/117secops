"use client"

// Terminal Mode: a command-line version of the whole site.
// Content comes from public/data/terminal-index.json (generated at build time by
// scripts/generate-terminal-index.js). Nothing here is hard-coded: new projects, posts
// and certifications show up automatically. Commands live in lib/terminal/engine.ts.
// Terminal Mode is anonymous: the prompt is user@117secops, and no personal name,
// handle, employer, school or profile link is shown. The real site pages keep those.

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react"
import { useRouter } from "next/navigation"

import { motion } from "framer-motion"
import { createTerminal, SITE_HOST, SITE_USER, type Action, type Line, type Segment, type Style, type Terminal, type TerminalIndex, type TreeRow } from "@/lib/terminal/engine"

interface Entry {
  id: number
  prompt?: string
  command?: string
  lines: Line[]
}

const STYLE_CLASS: Record<Style, string> = {
  dim: "text-gray-400",
  accent: "text-red-300",
  folder: "text-blue-400",
  item: "text-blue-300",
  error: "text-red-500",
  ok: "text-green-400",
  head: "text-red-400 font-bold",
  warn: "text-yellow-400",
}

const MOBILE_KEYS: { label: string; command?: string; tab?: true }[] = [
  { label: "ls", command: "ls" },
  { label: "cd ..", command: "cd .." },
  { label: "projects", command: "projects" },
  { label: "blog", command: "blog" },
  { label: "help", command: "help" },
  { label: "tab ⇥", tab: true },
]

const DESKTOP_MENU = ["help", "ls", "latest", "projects", "blog", "certs", "about", "experience", "contact", "clear"]

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)")
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return isMobile
}

/** Keeps the terminal sized to the visible area, so the input stays above the phone keyboard. */
function useVisualViewport() {
  const [box, setBox] = useState<{ height: number; top: number } | null>(null)
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const update = () => setBox({ height: vv.height, top: vv.offsetTop })
    update()
    vv.addEventListener("resize", update)
    vv.addEventListener("scroll", update)
    return () => {
      vv.removeEventListener("resize", update)
      vv.removeEventListener("scroll", update)
    }
  }, [])
  return box
}

/**
 * Folder tree of the whole site, built from the same generated index as the commands.
 * It follows cwd (current folder highlighted, its parents opened). Clicking a folder runs
 * `cd … && ls`, clicking an item runs `cat …`, both through the terminal engine.
 * The arrow only opens or closes a folder in the panel.
 */
function FolderTree({
  rows,
  onRun,
  onToggle,
  compact,
}: {
  rows: TreeRow[]
  onRun: (command: string) => void
  onToggle: (key: string) => void
  compact?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const currentKey = rows.find((r) => r.current)?.key
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>("[data-current='true']")
    el?.scrollIntoView({ block: "nearest" })
  }, [currentKey])
  return (
    <div ref={ref} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden" data-terminal-tree role="tree" aria-label="Site folders">
      {rows.map((r) => {
        const indent = { paddingLeft: `${r.depth * (compact ? 0.75 : 1)}rem` }
        const rowCls = `flex items-center gap-1 min-w-0 rounded ${r.current ? "bg-red-500/20 ring-1 ring-red-500" : r.onPath ? "bg-red-500/5" : ""}`
        return (
          <div
            key={r.key || "~"}
            className={rowCls}
            style={indent}
            role="treeitem"
            aria-expanded={r.type === "dir" ? r.expanded : undefined}
            aria-current={r.current ? "location" : undefined}
            data-tree-row
            data-key={r.key}
            data-type={r.type}
            data-current={r.current ? "true" : "false"}
            data-expanded={r.type === "dir" ? String(r.expanded) : undefined}
          >
            {r.type === "dir" && r.key !== "" ? (
              <button
                type="button"
                onClick={() => onToggle(r.key)}
                className="w-5 shrink-0 text-red-400 hover:text-red-300 disabled:opacity-40"
                aria-label={`${r.expanded ? "Close" : "Open"} ${r.name}`}
                disabled={r.onPath}
                data-tree-toggle
              >
                {r.expanded ? "▾" : "▸"}
              </button>
            ) : (
              <span className="w-5 shrink-0 text-gray-600" aria-hidden="true">
                {r.type === "dir" ? "▾" : "·"}
              </span>
            )}
            <button
              type="button"
              onClick={() => onRun(r.command)}
              title={r.command}
              data-command={r.command}
              className={`min-w-0 text-left py-0.5 hover:underline text-[0.8125rem] ${
                r.type === "dir" ? (r.current ? "text-white font-bold" : "text-blue-400") : "text-gray-300"
              } ${compact ? "whitespace-normal [overflow-wrap:anywhere] leading-snug" : "truncate"}`}
            >
              {r.type === "dir" ? (r.key === "" ? "~" : r.name + "/") : r.name}
            </button>
            {r.type === "dir" && r.count !== undefined && <span className="shrink-0 text-[0.75rem] text-gray-500">({r.count})</span>}
            {r.draft && <span className="shrink-0 text-[0.75rem] text-yellow-400">draft</span>}
          </div>
        )
      })}
    </div>
  )
}

export function TerminalInterface({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const isMobile = useIsMobile()
  const viewport = useVisualViewport()
  const [terminal, setTerminal] = useState<Terminal | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [cwd, setCwd] = useState<string[]>([])
  const [input, setInput] = useState("")
  const [history, setHistory] = useState<string[]>([])
  const [historyPos, setHistoryPos] = useState<number | null>(null)
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const [treeOpen, setTreeOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)

  // Load the generated index (small, cached by the browser)
  useEffect(() => {
    let cancelled = false
    fetch("/data/terminal-index.json")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json() as Promise<TerminalIndex>
      })
      .then((index) => {
        if (cancelled) return
        const t = createTerminal(index)
        setTerminal(t)
        setEntries([{ id: nextId.current++, lines: t.welcome() }])
      })
      .catch((e) => !cancelled && setLoadError(String(e?.message || e)))
    return () => {
      cancelled = true
    }
  }, [])

  // Clock, scroll lock, Escape to close
  useEffect(() => {
    setCurrentTime(new Date())
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      clearInterval(timer)
      document.body.style.overflow = prevOverflow
    }
  }, [])

  // Focus the input on desktop; on phones wait for a tap so the keyboard does not jump up
  useEffect(() => {
    if (terminal && !isMobile) inputRef.current?.focus()
  }, [terminal, isMobile])

  // Keep the newest output in view
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries, viewport?.height])

  const navigate = useCallback(
    (route: string) => {
      router.push(route)
      onClose()
    },
    [router, onClose],
  )

  const runCommand = useCallback(
    (raw: string) => {
      if (!terminal) return
      const command = raw.trim()
      const prompt = terminal.prompt(cwd)
      if (!command) {
        setEntries((prev) => [...prev, { id: nextId.current++, prompt, command: "", lines: [] }])
        return
      }
      const newHistory = [...history, command]
      setHistory(newHistory)
      setHistoryPos(null)
      const result = terminal.execute(command, { cwd, history: newHistory })
      setCwd(result.cwd)
      if (result.effect?.type === "clear") {
        setEntries([])
        return
      }
      setEntries((prev) => [...prev, { id: nextId.current++, prompt, command, lines: result.lines }])
      if (result.effect?.type === "navigate") navigate(result.effect.route)
      if (result.effect?.type === "exit") onClose()
    },
    [terminal, cwd, history, navigate, onClose],
  )

  const complete = useCallback(() => {
    if (!terminal) return
    const { value, options } = terminal.complete(input, { cwd, history })
    setInput(value)
    if (options.length > 1) {
      setEntries((prev) => [
        ...prev,
        {
          id: nextId.current++,
          prompt: terminal.prompt(cwd),
          command: input,
          lines: [options.map((o, i) => ({ text: (i ? "  " : "") + o, style: o.endsWith("/") ? ("folder" as const) : ("item" as const) }))],
        },
      ])
    }
    inputRef.current?.focus()
  }, [terminal, input, cwd, history])

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") {
      e.preventDefault()
      complete()
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      if (!history.length) return
      const pos = historyPos === null ? history.length - 1 : Math.max(0, historyPos - 1)
      setHistoryPos(pos)
      setInput(history[pos])
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      if (historyPos === null) return
      const pos = historyPos + 1
      if (pos >= history.length) {
        setHistoryPos(null)
        setInput("")
      } else {
        setHistoryPos(pos)
        setInput(history[pos])
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault()
      setEntries([])
    } else if (e.key === "Escape") {
      onClose()
    }
  }

  const onAction = (action: Action, e: MouseEvent) => {
    if (action.type === "run") {
      e.preventDefault()
      runCommand(action.command)
      if (!isMobile) inputRef.current?.focus()
    } else if (action.type === "nav") {
      // allow ctrl/cmd-click to open a new tab like a normal link
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
      e.preventDefault()
      navigate(action.route)
    }
  }

  const renderSegment = (s: Segment, key: number) => {
    const cls = s.style ? STYLE_CLASS[s.style] : "text-white"
    if (!s.action) return <span key={key} className={cls}>{s.text}</span>
    const linkCls = `${cls} underline decoration-dotted underline-offset-2 hover:decoration-solid hover:text-red-300 cursor-pointer`
    if (s.action.type === "external")
      return (
        <a key={key} href={s.action.url} target="_blank" rel="noopener noreferrer" className={linkCls}>
          {s.text}
        </a>
      )
    if (s.action.type === "nav")
      return (
        <a key={key} href={s.action.route} onClick={(e) => onAction(s.action!, e)} className={linkCls}>
          {s.text}
        </a>
      )
    return (
      <button key={key} type="button" onClick={(e) => onAction(s.action!, e)} className={`${linkCls} text-left`} data-command={s.action.command}>
        {s.text}
      </button>
    )
  }

  const prompt = terminal ? terminal.prompt(cwd) : `${SITE_USER}@${SITE_HOST}:~$`

  const treeRows = useMemo(() => (terminal ? terminal.treeRows(cwd, expanded) : []), [terminal, cwd, expanded])
  const toggleFolder = useCallback((key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }, [])
  const runFromTree = useCallback(
    (command: string) => {
      runCommand(command)
      if (!isMobile) inputRef.current?.focus()
    },
    [runCommand, isMobile],
  )

  const output = (
    <div className="min-w-0 text-[0.875rem] leading-6">
      {loadError && <div className="text-red-500">Could not load the terminal index ({loadError}). Try reloading the page.</div>}
      {!terminal && !loadError && <div className="text-gray-400">loading…</div>}
      {entries.map((entry) => (
        <div key={entry.id} className="mb-2 min-w-0">
          {entry.prompt !== undefined && (
            <div className="whitespace-pre-wrap [overflow-wrap:anywhere]">
              <span className="text-blue-400">{entry.prompt}</span> <span className="text-white">{entry.command}</span>
            </div>
          )}
          {entry.lines.map((l, i) => (
            <div key={i} className="whitespace-pre-wrap [overflow-wrap:anywhere] min-h-[1.5rem]" data-terminal-line>
              {l.map(renderSegment)}
            </div>
          ))}
        </div>
      ))}
    </div>
  )

  const inputLine = (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        runCommand(input)
        setInput("")
      }}
      className="flex flex-wrap items-center gap-x-2 min-w-0"
    >
      <label htmlFor="terminal-input" className="text-blue-400 text-[0.875rem] [overflow-wrap:anywhere]">
        {prompt}
      </label>
      <input
        id="terminal-input"
        ref={inputRef}
        type="text"
        value={input}
        onChange={(e) => {
          setInput(e.target.value)
          setHistoryPos(null)
        }}
        onKeyDown={onKeyDown}
        className={`flex-1 min-w-[8rem] bg-transparent outline-none text-white caret-red-500 ${isMobile ? "text-base" : "text-[0.875rem]"}`}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="go"
        aria-label="Terminal command"
        disabled={!terminal}
      />
    </form>
  )

  const statusBar = (
    <div className="flex justify-between items-center gap-2 text-[0.75rem] text-red-400/70 border-t-2 border-red-500 pt-2 min-w-0">
      <div className="truncate">{prompt}</div>
      {currentTime && (
        <div className="flex items-center gap-3 shrink-0">
          <span>{currentTime.toLocaleTimeString()}</span>
          {!isMobile && <span>{currentTime.toLocaleDateString()}</span>}
        </div>
      )}
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-x-0 top-0 z-50 bg-black text-red-500 font-mono flex flex-col overflow-hidden"
      style={isMobile && viewport ? { height: viewport.height, top: viewport.top } : { bottom: 0 }}
      role="dialog"
      aria-label="Terminal Mode"
      data-terminal-root
    >
      {isMobile ? (
        <div className="flex flex-col h-full min-w-0">
          <div className="flex justify-between items-center px-4 py-3 border-b-2 border-red-500 shrink-0">
            <div role="heading" aria-level={1} className="text-lg font-bold text-red-500 truncate">{SITE_HOST} terminal</div>
            <button
              type="button"
              onClick={() => setTreeOpen((v) => !v)}
              className="ml-auto mr-2 text-red-400 font-bold text-[0.875rem] px-3 py-1 border border-red-500 rounded"
              aria-expanded={treeOpen}
              data-tree-button
              disabled={!terminal}
            >
              tree {treeOpen ? "▴" : "▾"}
            </button>
            <button onClick={onClose} className="text-red-500 hover:text-red-400 font-bold text-[0.875rem] px-3 py-1 border border-red-500 rounded">
              EXIT
            </button>
          </div>
          {treeOpen && (
            <div className="shrink-0 max-h-[38%] flex flex-col min-h-0 min-w-0 border-b-2 border-red-500 px-3 py-2" data-terminal-tree-panel>
              <FolderTree rows={treeRows} onRun={runFromTree} onToggle={toggleFolder} compact />
            </div>
          )}
          <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-3 min-w-0" onClick={(e) => e.target === e.currentTarget && inputRef.current?.focus()}>
            {output}
            {inputLine}
          </div>
          <div className="shrink-0 border-t-2 border-red-500 px-2 py-2">
            <div className="flex flex-wrap gap-1.5" data-terminal-keys>
              {MOBILE_KEYS.map((k) => (
                <button
                  key={k.label}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => (k.tab ? complete() : runCommand(k.command!))}
                  className="flex-auto whitespace-nowrap px-2 py-2 text-[0.8125rem] border border-red-500 rounded text-red-400 active:bg-red-500 active:text-black"
                  disabled={!terminal}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>
          <div className="shrink-0 px-4 pb-2">{statusBar}</div>
        </div>
      ) : (
        <>
          <div className="flex justify-between items-center gap-4 p-4 border-b-2 border-red-500 bg-black">
            <div className="text-red-500 font-bold text-lg shrink-0">117secops.com Terminal</div>
            <div className="flex flex-wrap items-center justify-end text-[0.875rem]">
              {DESKTOP_MENU.map((item) => (
                <div key={item} className="flex items-center">
                  <button onClick={() => runCommand(item)} className="text-red-500 hover:text-red-400 hover:underline cursor-pointer disabled:opacity-50" disabled={!terminal}>
                    {item}
                  </button>
                  <span className="text-red-500 mx-2">|</span>
                </div>
              ))}
              <button onClick={onClose} className="text-red-500 hover:text-red-400 hover:underline cursor-pointer">
                exit
              </button>
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden border-2 border-red-500 min-h-0">
            <div className="w-2/5 lg:w-1/3 max-w-md flex flex-col min-h-0 min-w-0 p-4 border-r-2 border-red-500" data-terminal-tree-panel>
              <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
                <span className="text-red-400 font-bold text-[0.875rem]">site tree</span>
                <span className="text-[0.75rem] text-gray-500 truncate">{terminal ? terminal.prompt(cwd).replace(/\$$/, "") : ""}</span>
              </div>
              {terminal ? <FolderTree rows={treeRows} onRun={runFromTree} onToggle={toggleFolder} /> : <div className="text-gray-500 text-[0.875rem]">loading…</div>}
            </div>

            <div className="flex-1 flex flex-col p-6 min-w-0 min-h-0">
              <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden mb-4 min-w-0" onClick={(e) => e.target === e.currentTarget && inputRef.current?.focus()}>
                {output}
                {inputLine}
              </div>
              {statusBar}
            </div>
          </div>
        </>
      )}
    </motion.div>
  )
}
