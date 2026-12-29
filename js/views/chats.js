import{useEffect as x,useMemo as E,useState as m}from"preact/hooks";import{html as a,Icon as g,IconButton as j,Emblem as N,Empty as b}from"../ui/kit.js";import{RunMascot as T}from"../ui/mascot.js";import{get as A}from"../lib/api.js";import{useStore as r,setState as O}from"../lib/store.js";import{navigate as y}from"../lib/router.js";import{useStudioEvent as q}from"../lib/live.js";import{timeAgo as z,MODES as M}from"../lib/util.js";const D={"needs-you":["Needs you","circle-help"],paused:["Paused","pause"],stopped:["Stopped","circle-alert"],working:["Working",""],ready:["",""],idle:["Not built",""]},f=new Set(["needs-you","paused","stopped"]),k=s=>s.mode==="app"&&s.purpose&&s.purpose!=="standard"?"Command Center":M[s.mode]?.label||"App";function C({t:s,run:o}){const[i,l]=D[s.state]||["",""],e=s.state==="working"||s.state==="needs-you",p=e&&o?o.status==="waiting"?"Waiting for your answers":o.now?.text||s.last.text:s.last.text,u=s.last.role==="user"&&s.last.kind!=="idea"?"You: ":"";return a`<button type="button" class=${`chat-row ${s.state}`} onClick=${()=>y(`/projects/${s.projectId}`)}>
    <span class="chat-row-av">${e&&o?a`<${T} run=${o} />`:a`<${N} mode=${s.mode} size="s" on=${s.state==="ready"} />`}</span>
    <span class="chat-row-main">
      <span class="chat-row-top"><b class="ellipsis">${s.name}</b><span class="tiny faint nowrap">${z(s.at)}</span></span>
      <span class=${`chat-row-line ${e?"live":""}`}>${u}${p||k(s)}${s.state==="working"?a`<i class="typing"><i /><i /><i /></i>`:null}</span>
      <span class="chat-row-meta tiny faint">${k(s)}${s.version?` \xB7 v${s.version}`:""}
        ${i?a`<span class=${`chat-state ${s.state}`}>${l?a`<${g} name=${l} size="s" />`:null}${i}</span>`:null}</span>
    </span>
  </button>`}function F(){const[s,o]=m(null),[i,l]=m(null),[e,p]=m(""),u=r(t=>t.runs),c=r(t=>t.ideas.filter(n=>n.status==="inbox").length),I=r(t=>Object.values(t.runs).map(n=>`${n.id}:${n.status}`).sort().join("|")),S=r(t=>t.projects.map(n=>`${n.id}:${n.currentVersion||0}:${n.name}:${n.archived?1:0}`).join("|")),d=()=>A("/api/threads").then(t=>{o(t.threads),l(null)}).catch(l);x(()=>{const t=setTimeout(d,s?250:0);return()=>clearTimeout(t)},[I,S]),q("thread",()=>d(),[]);const h=E(()=>(s||[]).filter(t=>!e||t.name.toLowerCase().includes(e.toLowerCase())),[s,e]),$=h.filter(t=>f.has(t.state)),v=h.filter(t=>!f.has(t.state)),w=t=>t.runId?u[t.runId]:null;return a`<div class="view chats-view">
    <div class="topbar"><h1>Chats</h1><span class="grow" />
      <${j} icon="plus" title="New idea" onClick=${()=>O({capture:{tool:"text"}})} /></div>
    <p class="small muted chats-lede">Each creation is a conversation with the AI. Open one to follow what it is doing, send a note at any time, ask a question or ask for a change.</p>

    <button type="button" class="chat-row ideas" onClick=${()=>y("/ideas")}>
      <span class="chat-row-av"><${g} name="inbox" /></span>
      <span class="chat-row-main"><span class="chat-row-top"><b>Ideas</b>${c?a`<span class="count">${c}</span>`:null}</span>
        <span class="chat-row-line">${c?`${c} idea${c===1?"":"s"} waiting to be built`:"Everything you captured, waiting to be built"}</span></span>
      <${g} name="chevron-right" size="s" class="faint" />
    </button>

    ${s&&s.length>6?a`<input class="input mt" type="search" placeholder="Search chats…" value=${e} onInput=${t=>p(t.target.value)} />`:null}
    ${i&&!s?a`<div class="glass pad small mt">${i.message} <button type="button" class="linkish" onClick=${d}>Try again</button></div>`:null}
    ${!s&&!i?a`<div class="col gap-s mt"><div class="skeleton" style="height:76px" /><div class="skeleton" style="height:76px" /></div>`:null}

    ${$.length?a`<div class="caps chats-caps">Needs you</div><div class="chat-list">${$.map(t=>a`<${C} key=${t.projectId} t=${t} run=${w(t)} />`)}</div>`:null}
    ${v.length?a`${$.length?a`<div class="caps chats-caps">All chats</div>`:a`<div class="chats-gap" />`}
      <div class="chat-list">${v.map(t=>a`<${C} key=${t.projectId} t=${t} run=${w(t)} />`)}</div>`:null}
    ${s&&!h.length?a`<${b} icon="messages-square" title=${e?"No chat matches":"No chats yet"}>${e?"Try another name.":"Capture an idea with the button below and build it: its chat starts right away."}</${b}>`:null}
  </div>`}export{F as Chats};
