"use client"

import { useSiteMode } from "./mode-context"

type TerminalPromptProps = {
  /** Working directory shown in the prompt, e.g. "~/blog". */
  path: string
  /** The command "typed" at the prompt. */
  command: string
  /** One line of command output. */
  output?: string
  /** Show the output as an error (red), e.g. on the 404 page. */
  error?: boolean
  className?: string
}

/**
 * Phase 5C: shared Terminal page treatment.
 * A small Kali/Parrot-style terminal window with the two-line prompt
 *   ┌──(samson㉿117secops)-[~/path]
 *   └─$ command
 * plus one output line and a blinking cursor. It sits above existing page content
 * and renders only in Terminal mode, so SOC Console, Studio, Reader and Classic
 * stay unchanged. The window is dark in both themes (it is a terminal); styling
 * lives in the scoped `term-*` rules in app/globals.css.
 */
export function TerminalPrompt({ path, command, output, error = false, className = "" }: TerminalPromptProps) {
  const { mode } = useSiteMode()
  if (mode !== "terminal") return null

  return (
    <div className={`term-wrap px-4 ${className}`}>
      <div className="term-window mx-auto max-w-7xl" role="note" aria-label={`Terminal: ${path}, ${command}`}>
        <div className="term-head">
          <span className="term-dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="term-head-title">samson@117secops: {path}</span>
        </div>
        <div className="term-body">
          <p className="term-line">
            <span className="term-frame">┌──(</span>
            <span className="term-user">samson㉿117secops</span>
            <span className="term-frame">)-[</span>
            <span className="term-path">{path}</span>
            <span className="term-frame">]</span>
          </p>
          <p className="term-line">
            <span className="term-frame">└─</span>
            <span className="term-dollar">$ </span>
            <span className="term-cmd">{command}</span>
          </p>
          {output && <p className={`term-line ${error ? "term-err" : "term-out"}`}>{output}</p>}
          <p className="term-line">
            <span className="term-frame">└─</span>
            <span className="term-dollar">$ </span>
            <span className="term-cursor" aria-hidden="true" />
          </p>
        </div>
      </div>
    </div>
  )
}
