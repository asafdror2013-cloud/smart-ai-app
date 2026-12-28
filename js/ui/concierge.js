import{useEffect as y,useRef as $,useState as T}from"preact/hooks";import{html as p,Icon as C,IconButton as k,Button as H}from"./kit.js";import{KineticCore as L}from"./kinetic.js";import{setState as P,useStore as h}from"../lib/store.js";import{fx as f}from"../lib/sound.js";import{talkSupport as x,pickVoice as A,loadVoices as w,speakText as M}from"../lib/speech.js";import{DEFAULT_NAME as R}from"../lib/voice-intents.js";import{tap as S,toggleArmed as j,ask as D,setTyping as E,setMuted as I,panelOpened as N,panelClosed as O,hideHud as _}from"../lib/jarvis.js";const v=()=>h(e=>String(e.settings?.voice?.assistantName||"").trim()||R),z={off:"Tap the mic to talk",standby:"Tap the mic to talk",listening:"Listening\u2026",thinking:"Thinking\u2026",speaking:"Speaking\u2026"},B={off:"idle",standby:"idle",listening:"healing",thinking:"thinking",speaking:"testing"},U={off:"ready",standby:"listening for its name",listening:"listening",thinking:"thinking",speaking:"speaking"};function X(){const e=h(u=>u.jarvis),t=v(),[l,a]=T(!1),n=$(0),s=$(!1),i=$(!1);if(!e)return null;const g=u=>{if(!(u.button>0)){i.current=!1,s.current=!1;try{u.currentTarget.setPointerCapture(u.pointerId)}catch{}a(!0),clearTimeout(n.current),n.current=setTimeout(()=>{s.current=!0,a(!1),f("lock")},600)}},o=()=>{clearTimeout(n.current),a(!1),s.current&&(s.current=!1,i.current=!0,j({gesture:!0}))},c=()=>{clearTimeout(n.current),a(!1),s.current=!1},b=()=>{if(i.current){i.current=!1;return}f("tap"),S()},m=e.armed?`Hands-free is on: say \u201C${t}\u201D. Tap to talk now; press and hold to turn hands-free off.`:"Tap to talk; press and hold for hands-free.";return p`<button type="button" class=${`jarvis-ring ${e.phase} ${e.armed?"armed":""} ${l?"holding":""} ${e.hearing?"hearing":""}`}
    aria-label=${`${t}, ${U[e.phase]||"ready"}. ${m}`} aria-pressed=${e.armed?"true":"false"} title=${`${t} \xB7 ${m}`}
    onPointerDown=${g} onPointerUp=${o} onPointerCancel=${c} onLostPointerCapture=${c} onClick=${b} onContextMenu=${u=>u.preventDefault()}>
    <span class="jr-wave" aria-hidden="true"><i /><i /><i /><i /><i /></span>
  </button>`}function Y(){const e=h(i=>i.jarvis),t=v();if(!e||!e.hud||e.panel)return null;const l=[...e.turns||[]].reverse().find(i=>i.role==="user")?.text||"";let a=t,n=e.note||e.reply,s=!1;return e.phase==="listening"?(a="Listening",n=e.caption||(e.armed?"Go ahead\u2026":"Listening\u2026"),s=!0):e.phase==="thinking"?(a="Thinking",n=l):e.phase==="speaking"&&(n=e.reply),n?p`<div class=${`jarvis-hud ${e.phase}`} role="status" aria-live="polite">
    <button type="button" class="jh-body" onClick=${()=>{f("open"),P({talk:!0})}} title="Open the conversation">
      <span class="jh-label">${a}</span>
      <span class=${`jh-text ${s?"live":""} ${e.phase==="thinking"?"dim":""} ${n===e.note?"note":""}`} dir="auto">${n}</span>
    </button>
    <button type="button" class="jh-close" aria-label="Hide" onClick=${_}><${C} name="x" size="s" /></button>
  </div>`:null}function Z({onClose:e}){const t=h(r=>r.jarvis),l=v(),a=x(),[n,s]=T(""),i=$(null),g=$(null);if(y(()=>{w(),N();const r=d=>{d.key==="Escape"&&e()};return addEventListener("keydown",r),()=>{removeEventListener("keydown",r),O()}},[]),y(()=>{i.current?.scrollTo({top:i.current.scrollHeight,behavior:"smooth"})},[t?.turns,t?.caption]),y(()=>{t?.typing&&setTimeout(()=>g.current?.focus(),30)},[t?.typing]),!t)return null;const o=t.phase,c=o==="listening",b=()=>{f("tap"),E(!1),S()},m=r=>{r.preventDefault();const d=n.trim();!d||o==="thinking"||(s(""),D(d))},u=()=>{f("toggle"),I(!t.muted)};return p`<section class=${`talk-panel glass edge ${c?"listening":o}`} role="dialog" aria-label=${`Talk to ${l}`}>
    <header class="talk-head">
      <span class="talk-title"><i class="talk-dot" aria-hidden="true" /><b>${l}</b><span class="tiny faint" role="status">${z[o]||""}</span></span>
      <span class="row">
        <${k} icon=${t.armed?"radio":"radio-tower"} title=${t.armed?`Hands-free is on: say \u201C${l}\u201D on any screen. Click to turn it off.`:`Hands-free: listen for \u201C${l}\u201D on every screen`} class=${t.armed?"on":""} onClick=${()=>j({gesture:!0})} />
        <${k} icon=${t.muted?"volume-x":"volume-2"} title=${t.muted?"Read replies aloud":"Mute spoken replies"} onClick=${u} />
        <${k} icon="x" title="Close" onClick=${e} />
      </span>
    </header>
    <div class="talk-log" ref=${i} aria-live="polite">
      ${t.turns.length||t.caption?null:p`<p class="talk-hint">Try “save an idea for a habit tracker”, “start a three-round timer”, “game mode” or “open the beat studio”. Hebrew works too.</p>`}
      ${t.turns.map((r,d)=>p`<p key=${d} class=${`talk-turn ${r.role}`} dir="auto">${r.text}</p>`)}
      ${c&&t.caption?p`<p class="talk-turn user live" dir="auto">${t.caption}</p>`:null}
    </div>
    ${t.note?p`<p class="tiny faint talk-note">${t.note}</p>`:null}
    ${t.typing?p`<form class="talk-type" onSubmit=${m}>
      <input ref=${g} class="input grow" placeholder=${`Type to ${l}\u2026`} value=${n} onInput=${r=>s(r.target.value)} aria-label="Message" dir="auto" />
      <${H} kind="primary" size="sm" icon="send" type="submit" disabled=${!n.trim()||o==="thinking"} title="Send" aria-label="Send" />
    </form>`:null}
    <footer class="talk-controls">
      <${k} icon="keyboard" title="Type instead" onClick=${()=>E(!t.typing)} />
      <div class="talk-core-wrap">
        <${L} state=${B[o]||"idle"} quality=${1} zoom=${1.32} label=${!1} class="talk-core" />
        <button type="button" class=${`talk-mic ${c?"listening":o} ${t.hearing?"hearing":""}`} disabled=${!a.listen||o==="thinking"}
          aria-label=${c?"Stop listening":"Talk"} title=${a.listen?c?"Stop listening":"Talk":"Voice input needs Chrome or Edge"} onClick=${b}>
          <${C} name=${c?"square":a.listen?"mic":"mic-off"} />
        </button>
      </div>
      <span class="talk-spacer" aria-hidden="true" />
    </footer>
  </section>`}export{Y as JarvisHud,X as JarvisRing,Z as TalkPanel,w as loadVoices,A as pickVoice,M as speakText,x as talkSupport};
