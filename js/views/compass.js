import{useEffect as x,useState as f}from"preact/hooks";import{html as t,Emblem as C,Icon as B,IconButton as y,Button as m,Chip as E,Segmented as L,Empty as z,Spinner as Y,toast as _,toastError as $,confirmDialog as H,useKept as I,openedParam as F}from"../ui/kit.js";import{launchProject as K}from"../ui/gallery.js";import{get as A,post as b,del as U,runIdOf as q}from"../lib/api.js";import{getState as S,setState as J,useStore as j}from"../lib/store.js";import{navigate as k,back as Q}from"../lib/router.js";import{speakText as V,voiceOptions as X,addressed as Z,listenOnce as ee,talkSupport as te}from"../lib/speech.js";import{assistantName as se}from"../lib/jarvis.js";import{fx as G}from"../lib/sound.js";const M=[{value:"brief",label:"Brief",icon:"compass"},{value:"ask",label:"Ask",icon:"message-circle"},{value:"goals",label:"Goals",icon:"goal"}],ae=["What should I work on today?","Which builds stopped?","What did I save about games?","How are my goals going?"],oe={idea:"lightbulb",creation:"layers",run:"history",side:"sparkles",goal:"goal",vault:"swatch-book",automation:"workflow"},ne=864e5,N=(e=Date.now())=>{const s=new Date(e);return s.setHours(0,0,0,0),s.getTime()};function O(e){const s=Math.round((N(new Date(e).getTime())-N())/ne);return s===0?"Today":s===1?"Tomorrow":s===-1?"Yesterday":s<0?`${-s} days ago`:new Date(e).toLocaleDateString(void 0,{weekday:"short",month:"short",day:"numeric"})}async function D(e){if(!e)return null;if(e.type==="open")return k(e.path),null;if(e.type==="build_idea"){const i=q(await b(`/api/ideas/${e.ideaId}/build`,{}));return i&&k(`/run/${i}`),null}if(e.type==="resume_run")return await b(`/api/runs/${e.runId}/resume`,{}),k(`/run/${e.runId}`),null;if(e.type==="launch"){const i=S().projects.find(l=>l.id===e.projectId)||await A(`/api/projects/${e.projectId}`);return K(i),null}if(e.type==="start_timer")return J({timer:{rounds:e.rounds,work:e.work,rest:e.rest,warmup:10,label:e.label||"",key:Date.now(),go:!0}}),k("/side/coach"),null;const s=await b("/api/compass/act",{action:e});return e.type==="step_done"&&G("success"),s?.path&&(_(e.type==="merge_ideas"?"Merged into one idea":"Saved as an idea"),k(s.path)),s}const P=()=>A(`/api/compass/brief?opened=${encodeURIComponent(F())}`);function ie(e){const s=S().settings?.voice||{};V(Z(e,s),X(s,se()))}function we({query:e}){const[s,i]=I("compass:tab","brief"),[l,a]=f(null),h=j(o=>o.ideas.length),d=j(o=>Object.values(o.runs).map(c=>c.status).join()),r=()=>P().then(a).catch($);return x(()=>{e?.tab&&M.some(o=>o.value===e.tab)&&i(e.tab)},[e?.tab]),x(()=>{r()},[h,d]),x(()=>{const o=()=>r();return window.addEventListener("studio:goal",o),window.addEventListener("studio:goal-removed",o),()=>{window.removeEventListener("studio:goal",o),window.removeEventListener("studio:goal-removed",o)}},[]),t`<div class="view compass">
    <div class="topbar"><${y} icon="arrow-left" title="Back" onClick=${()=>Q("/studio")} /><h1>Compass</h1>
      <${y} icon="volume-2" title="Read it to me" onClick=${async()=>{try{const o=l||await P(),c=/^he/i.test(S().settings?.voice?.lang||navigator.language||""),w=(o.items||[]).slice(0,3).map(n=>n.say?.[c?1:0]||n.title);ie(o.items?.length?[c?o.count===1?"\u05D3\u05D1\u05E8 \u05D0\u05D7\u05D3 \u05DE\u05D7\u05DB\u05D4 \u05DC\u05DA.":`${o.count} \u05D3\u05D1\u05E8\u05D9\u05DD \u05DE\u05D7\u05DB\u05D9\u05DD \u05DC\u05DA.`:`${o.count} ${o.count===1?"thing needs":"things need"} you.`,...w].join(" "):c?"\u05D4\u05DB\u05DC \u05DE\u05E1\u05D5\u05D3\u05E8. \u05E9\u05D5\u05DD \u05D3\u05D1\u05E8 \u05DC\u05D0 \u05DE\u05D7\u05DB\u05D4 \u05DC\u05DA \u05DB\u05E8\u05D2\u05E2.":"All clear. Nothing needs you right now.")}catch(o){$(o)}}} /></div>
    <div class="compass-hero">
      <${C} icon="compass" size="l" on />
      <div class="grow">
        <div class="caps tiny">Your personal agent</div>
        <p class="small faint">Goes through everything you've saved and keeps you on top of it. It all stays on this device.</p>
      </div>
    </div>
    <${L} class="compass-tabs" value=${s} options=${M.map(o=>o.value==="brief"&&l?.count?{...o,label:`Brief \xB7 ${l.count}`}:o)} onChange=${i} />
    ${s==="brief"?t`<${le} brief=${l} refresh=${r} onTab=${i} />`:s==="ask"?t`<${ce} onTab=${i} />`:t`<${ue} />`}
  </div>`}function le({brief:e,refresh:s,onTab:i}){return e?e.items.length?t`<div class="compass-list">${e.items.map(l=>t`<${re} key=${l.id} it=${l} refresh=${s} />`)}</div>`:t`<div class="glass pad compass-clear">
      <${C} icon="check" size="l" on />
      <b>All clear</b>
      <p class="small faint">Nothing needs you right now. Set a goal and Compass plans the steps, then puts each day's step here.</p>
      <${m} kind="primary" icon="goal" onClick=${()=>i("goals")}>Set a goal</${m}>
    </div>`:t`<div class="compass-list"><div class="skeleton" style="height:112px" /><div class="skeleton" style="height:112px" /></div>`}function re({it:e,refresh:s}){const[i,l]=f(-1),a=async(d,r)=>{l(r);try{await D(d.do),s()}catch(p){$(p)}finally{l(-1)}},h=async()=>{try{await b("/api/compass/dismiss",{id:e.id,days:7}),s()}catch(d){$(d)}};return t`<article class="brief-card glass">
    <div class="row gap top">
      <${C} icon=${e.icon} size="m" />
      <div class="grow">
        <b class="brief-title">${e.title}</b>
        ${e.detail?t`<p class="small faint">${e.detail}</p>`:null}
      </div>
      <${y} icon="x" size="s" class="brief-x" title="Hide for a week" onClick=${h} />
    </div>
    <div class="brief-actions">${e.actions.map((d,r)=>t`<${m} size="s" kind=${r===0?"primary":""} icon=${d.icon} busy=${i===r} onClick=${()=>a(d,r)}>${d.label}</${m}>`)}</div>
  </article>`}function ce({onTab:e}){const[s,i]=I("compass:ask",[]),[l,a]=f(""),[h,d]=f(!1),[r,p]=f(null),o=async n=>{const v=String(n||"").trim();if(!v||h)return;const u=s,T=[...u,{role:"user",text:v}];a(""),i(T),d(!0);try{const g=await b("/api/compass/ask",{question:v,history:u.slice(-8).map(({role:R,text:W})=>({role:R,text:W}))});i([...T,{role:"assistant",text:g.reply,refs:g.refs||[],actions:g.actions||[],note:g.note||""}].slice(-30))}catch(g){$(g),i(u),a(v)}finally{d(!1)}},c=async()=>{if(r){r.stop();return}const n=ee({lang:S().settings?.voice?.lang||"",onWords:a});p(n);const{text:v,error:u}=await n.promise;p(null),v?o(v):u&&u!=="no-speech"&&u!=="aborted"&&_("The microphone didn't work. Type the question instead.",{kind:"warn"})},w=n=>{n.type==="goal"?e("goals"):k(n.path)};return t`<div class="compass-ask">
    ${s.length?t`<div class="ask-log" aria-live="polite">
      ${s.map((n,v)=>n.role==="user"?t`<div key=${v} class="bubble me">${n.text}</div>`:t`<div key=${v} class="bubble them">
            <div class="bubble-text">${n.text}</div>
            ${n.note?t`<p class="tiny faint">${n.note}</p>`:null}
            ${n.refs?.length?t`<div class="ref-row">${n.refs.map(u=>t`<button type="button" class="ref-chip" onClick=${()=>w(u)}>
              <${B} name=${oe[u.type]||"arrow-right"} size="s" /><span class="ellipsis">${u.title}</span></button>`)}</div>`:null}
            ${n.actions?.length?t`<div class="brief-actions">${n.actions.map(u=>t`<${m} size="s" kind="primary" icon=${u.icon} onClick=${()=>D(u.do).catch($)}>${u.label}</${m}>`)}</div>`:null}
          </div>`)}
      ${h?t`<div class="bubble them"><${Y} /></div>`:null}
    </div>`:t`<div class="ask-suggest">
      <p class="small faint">Ask anything about what you've saved: ideas, builds, creations, side models, the vault, goals.</p>
      <div class="chips">${ae.map(n=>t`<${E} onClick=${()=>o(n)}>${n}</${E}>`)}</div>
    </div>`}
    <div class="ask-bar glass">
      <input class="input" value=${l} placeholder=${r?"Listening\u2026":"Ask about your stuff\u2026"} enterkeyhint="send" aria-label="Your question"
        onInput=${n=>a(n.currentTarget.value)} onKeyDown=${n=>{n.key==="Enter"&&(n.preventDefault(),o(l))}} />
      ${te().listen?t`<${y} icon=${r?"mic-off":"mic"} on=${!!r} title=${r?"Stop listening":"Ask by voice"} onClick=${c} />`:null}
      <${y} icon="send" title="Ask" disabled=${!l.trim()||h} onClick=${()=>o(l)} />
    </div>
    ${s.length?t`<button type="button" class="linkish tiny" onClick=${()=>i([])}>Clear the conversation</button>`:null}
  </div>`}const de=[{value:7,label:"1 week"},{value:14,label:"2 weeks"},{value:30,label:"1 month"},{value:90,label:"3 months"}];function ue(){const[e,s]=f(null),[i,l]=I("compass:goal",""),[a,h]=I("compass:days",30),[d,r]=f(!1),p=()=>A("/api/goals").then(c=>s(c.goals)).catch($);x(()=>(p(),window.addEventListener("studio:goal",p),window.addEventListener("studio:goal-removed",p),()=>{window.removeEventListener("studio:goal",p),window.removeEventListener("studio:goal-removed",p)}),[]);const o=async()=>{if(!(!i.trim()||d)){r(!0);try{const c=await b("/api/goals",{text:i,days:a});l(""),G("success"),s(w=>[c,...(w||[]).filter(n=>n.id!==c.id)])}catch(c){$(c)}finally{r(!1)}}};return t`<div class="compass-goals">
    <div class="glass pad goal-new">
      <label class="caps tiny" for="goal-text">A goal</label>
      <textarea id="goal-text" class="input" rows="2" value=${i} placeholder="Get my first 100 players · Ace the math exam · Five rounds without a break"
        onInput=${c=>l(c.currentTarget.value)} />
      <${L} value=${a} options=${de} onChange=${h} />
      <${m} kind="primary" block icon="sparkles" busy=${d} disabled=${!i.trim()} onClick=${o}>Plan it</${m}>
    </div>
    ${e===null?t`<div class="skeleton" style="height:180px" />`:e.length?e.map(c=>t`<${pe} key=${c.id} g=${c} />`):t`<${z} icon="goal" title="No goals yet">Compass turns a goal into steps, each linked to the tool that does it, and puts today's step in your Brief.</${z}>`}
  </div>`}function pe({g:e}){const s=a=>D({type:"step_done",goalId:e.id,stepId:a.id,done:!a.done}).catch($),i=async()=>{await H({title:"Delete this goal?",message:"Its plan and progress go with it.",confirm:"Delete",danger:!0})&&U(`/api/goals/${e.id}`).catch($)},l=e.steps.find(a=>!a.done);return t`<article class=${`goal glass ${e.status==="done"?"is-done":""}`}>
    <div class="row gap top">
      <${C} icon=${e.status==="done"?"check":"goal"} size="m" on=${e.status==="done"} />
      <div class="grow">
        <b class="goal-title">${e.title}</b>
        <div class="tiny faint">${e.status==="done"?"Done":`${e.done} of ${e.steps.length} steps`} · by ${O(e.due)}</div>
      </div>
      <${y} icon="trash-2" size="s" title="Delete goal" onClick=${i} />
    </div>
    ${e.why?t`<p class="small faint goal-why">${e.why}</p>`:null}
    <div class="goal-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(e.progress*100)}><span style=${`width:${Math.round(e.progress*100)}%`} /></div>
    <ol class="steps">${e.steps.map(a=>t`<li key=${a.id} class=${`${a.done?"done":""} ${l&&a.id===l.id?"next":""}`}>
      <button type="button" class="step-check" aria-pressed=${a.done?"true":"false"} title=${a.done?"Mark as not done":"Mark as done"} onClick=${()=>s(a)}>
        ${a.done?t`<${B} name="check" size="s" />`:null}
      </button>
      <div class="grow step-body">
        <b>${a.title}</b>
        ${a.detail?t`<span class="tiny faint">${a.detail}</span>`:null}
        <span class="tiny due">${a.done?"Done":O(a.due)}</span>
        ${a.act&&!a.done?t`<${m} size="s" icon=${a.act.icon} onClick=${()=>D(a.act.do).catch($)}>${a.act.label}</${m}>`:null}
      </div>
    </li>`)}</ol>
  </article>`}export{we as Compass,D as runAction};
