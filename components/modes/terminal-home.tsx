"use client"

import {useWorkspace} from "./soc-shell"
import { motion, useReducedMotion } from "framer-motion"
import profile from "@/content/site/profile.json"


export function TerminalHome() {
  const {counts}=useWorkspace()
  const reduced = useReducedMotion()
  return <motion.section className="tty-home" initial={reduced ? false : {opacity:0.4,y:6}} animate={{opacity:1,y:0}}>
    <div className="tty-prompt">┌──(<strong>samson㉿kali</strong>)-[~]<br/>└─$ <span>neofetch</span></div>
    <div className="tty-id">
      <img width="260" height="156" alt="" src="/images/modes/terminal/wing.svg"/>
      <div>
        <h1>{profile.name}</h1>
        <div><strong>role     </strong>{profile.idCard.specialty}</div>
        <div><strong>focus    </strong>SOC • DFIR • Threat hunting</div>
        <div><strong>shell    </strong>zsh · browser simulation</div>
        <div className="tty-colors" aria-hidden="true"></div>
      </div>
    </div>
    <p>Welcome to my portfolio site, where I document my journey through cybersecurity experiments, projects, and learning experiences.</p>
    <p><strong>{counts.cases}</strong> project groups · <strong>{counts.intel}</strong> articles</p>
    <div className="tty-prompt">┌──(<strong>samson㉿kali</strong>)-[~]</div>
  </motion.section>
}
