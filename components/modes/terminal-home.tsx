"use client"

import {useWorkspace} from "./soc-shell"
import { motion, useReducedMotion } from "framer-motion"
import profile from "@/content/site/profile.json"


export function TerminalHome({total}:{total?:number}) {
  const {counts}=useWorkspace()
  const reduced = useReducedMotion()
  return <motion.section className="tty-home" initial={reduced ? false : {opacity:0.4,y:6}} animate={{opacity:1,y:0}}>
    <div className="tty-prompt">┌──(<strong>samson㉿kali</strong>)-[~]<br/>└─$ <span>neofetch</span></div>
    <div className="tty-id">
      <img width="260" height="156" alt="" src="/images/modes/terminal/wing.svg"/>
      <div>
        <h1>samson@kali</h1>
        <dl>
          <dt>Name</dt><dd>{profile.name}</dd>
          <dt>OS</dt><dd>Kali GNU/Linux Rolling</dd>
          <dt>Shell</dt><dd>zsh</dd>
          <dt>Terminal</dt><dd>simulated, in your browser</dd>
          <dt>Focus</dt><dd>Cybersecurity · detection · secure engineering</dd>
          <dt>Role</dt><dd>{profile.headline}</dd>
          <dt>Projects</dt><dd>{total != null && total+" files · "}{counts.cases} groups</dd>
          <dt>Writeups</dt><dd>{counts.intel} published</dd>
        </dl>
        <div className="tty-colors" aria-hidden="true"/>
      </div>
    </div>
  </motion.section>
}
