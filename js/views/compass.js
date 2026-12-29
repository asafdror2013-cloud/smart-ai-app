import{useEffect as z,useRef as V,useState as g}from"preact/hooks";import{html as s,Emblem as M,Icon as b,IconButton as S,Button as $,Chip as N,Segmented as X,Empty as Z,Spinner as q,Sheet as ee,toast as T,toastError as h,confirmDialog as te,useKept as P,openedParam as ye}from"../ui/kit.js";import{launchProject as ke}from"../ui/gallery.js";import{get as R,post as A,del as be,runIdOf as we,blobUrl as Ce}from"../lib/api.js";import{getState as j,setState as xe,useStore as se}from"../lib/store.js";import{navigate as E,back as Se,setQuery as Te}from"../lib/router.js";import{speakText as Ae,voiceOptions as De,addressed as Ie,listenOnce as ze,talkSupport as Ee}from"../lib/speech.js";import{assistantName as Be}from"../lib/jarvis.js";import{fx as F}from"../lib/sound.js";import{phoneSupport as Le,pickContacts as Ge,getLocation as _e,fileAttachment as Me,forServer as Ne,takeShared as Pe,doPhone as Re}from"../lib/phone.js";import{whenText as je}from"../lib/phonekit.js";const ae=[{value:"brief",label:"Brief",icon:"compass"},{value:"ask",label:"Ask",icon:"message-circle"},{value:"goals",label:"Goals",icon:"goal"}],ne=["What should I work on today?","Which builds stopped?","What did I save about games?","How are my goals going?"],Oe={idea:"lightbulb",creation:"layers",run:"history",side:"sparkles",goal:"goal",vault:"swatch-book",automation:"workflow"},We=864e5,ie=(e=Date.now())=>{const i=new Date(e);return i.setHours(0,0,0,0),i.getTime()};function oe(e){const i=Math.round((ie(new Date(e).getTime())-ie())/We);return i===0?"Today":i===1?"Tomorrow":i===-1?"Yesterday":i<0?`${-i} days ago`:new Date(e).toLocaleDateString(void 0,{weekday:"short",month:"short",day:"numeric"})}async function O(e){if(!e)return null;if(e.type==="open")return E(e.path),null;if(e.type==="build_idea"){const c=we(await A(`/api/ideas/${e.ideaId}/build`,{}));return c&&E(`/run/${c}`),null}if(e.type==="resume_run")return await A(`/api/runs/${e.runId}/resume`,{}),E(`/run/${e.runId}`),null;if(e.type==="launch"){const c=j().projects.find(d=>d.id===e.projectId)||await R(`/api/projects/${e.projectId}`);return ke(c),null}if(e.type==="start_timer")return xe({timer:{rounds:e.rounds,work:e.work,rest:e.rest,warmup:10,label:e.label||"",key:Date.now(),go:!0}}),E("/side/coach"),null;const i=await A("/api/compass/act",{action:e});return e.type==="step_done"&&F("success"),i?.path&&(T(e.type==="merge_ideas"?"Merged into one idea":"Saved as an idea"),E(i.path)),i}const le=()=>R(`/api/compass/brief?opened=${encodeURIComponent(ye())}`);function Fe(e){const i=j().settings?.voice||{};Ae(Ie(e,i),De(i,Be()))}function pt({query:e}){const[i,c]=P("compass:tab","brief"),[d,o]=g(null),v=se(l=>l.ideas.length),u=se(l=>Object.values(l.runs).map(r=>r.status).join()),m=()=>le().then(o).catch(h);return z(()=>{e?.shared?c("ask"):e?.tab&&ae.some(l=>l.value===e.tab)&&c(e.tab)},[e?.tab,e?.shared]),z(()=>{m()},[v,u]),z(()=>{const l=()=>m();return window.addEventListener("studio:goal",l),window.addEventListener("studio:goal-removed",l),()=>{window.removeEventListener("studio:goal",l),window.removeEventListener("studio:goal-removed",l)}},[]),s`<div class="view compass">
    <div class="topbar"><${S} icon="arrow-left" title="Back" onClick=${()=>Se("/studio")} /><h1>Compass</h1>
      <${S} icon="volume-2" title="Read it to me" onClick=${async()=>{try{const l=d||await le(),r=/^he/i.test(j().settings?.voice?.lang||navigator.language||""),w=(l.items||[]).slice(0,3).map(k=>k.say?.[r?1:0]||k.title);Fe(l.items?.length?[r?l.count===1?"\u05D3\u05D1\u05E8 \u05D0\u05D7\u05D3 \u05DE\u05D7\u05DB\u05D4 \u05DC\u05DA.":`${l.count} \u05D3\u05D1\u05E8\u05D9\u05DD \u05DE\u05D7\u05DB\u05D9\u05DD \u05DC\u05DA.`:`${l.count} ${l.count===1?"thing needs":"things need"} you.`,...w].join(" "):r?"\u05D4\u05DB\u05DC \u05DE\u05E1\u05D5\u05D3\u05E8. \u05E9\u05D5\u05DD \u05D3\u05D1\u05E8 \u05DC\u05D0 \u05DE\u05D7\u05DB\u05D4 \u05DC\u05DA \u05DB\u05E8\u05D2\u05E2.":"All clear. Nothing needs you right now.")}catch(l){h(l)}}} /></div>
    <div class="compass-hero">
      <${M} icon="compass" size="l" on />
      <div class="grow">
        <div class="caps tiny">Your personal agent</div>
        <p class="small faint">Goes through everything you've saved, what you hand it from your phone and, inside Claude, your connected Calendar and Drive. Nothing happens until you tap.</p>
      </div>
    </div>
    <${X} class="compass-tabs" value=${i} options=${ae.map(l=>l.value==="brief"&&d?.count?{...l,label:`Brief \xB7 ${d.count}`}:l)} onChange=${c} />
    ${i==="brief"?s`<${Ue} brief=${d} refresh=${m} onTab=${c} />`:i==="ask"?s`<${Ve} onTab=${c} shared=${e?.shared} />`:s`<${Ze} />`}
  </div>`}function Ue({brief:e,refresh:i,onTab:c}){return e?e.items.length?s`<div class="compass-list">${e.items.map(d=>s`<${Ye} key=${d.id} it=${d} refresh=${i} />`)}</div>`:s`<div class="glass pad compass-clear">
      <${M} icon="check" size="l" on />
      <b>All clear</b>
      <p class="small faint">Nothing needs you right now. Set a goal and Compass plans the steps, then puts each day's step here.</p>
      <${$} kind="primary" icon="goal" onClick=${()=>c("goals")}>Set a goal</${$}>
    </div>`:s`<div class="compass-list"><div class="skeleton" style="height:112px" /><div class="skeleton" style="height:112px" /></div>`}function Ye({it:e,refresh:i}){const[c,d]=g(-1),o=async(u,m)=>{d(m);try{await O(u.do),i()}catch(f){h(f)}finally{d(-1)}},v=async()=>{try{await A("/api/compass/dismiss",{id:e.id,days:7}),i()}catch(u){h(u)}};return s`<article class="brief-card glass">
    <div class="row gap top">
      <${M} icon=${e.icon} size="m" />
      <div class="grow">
        <b class="brief-title">${e.title}</b>
        ${e.detail?s`<p class="small faint">${e.detail}</p>`:null}
      </div>
      <${S} icon="x" size="s" class="brief-x" title="Hide for a week" onClick=${v} />
    </div>
    <div class="brief-actions">${e.actions.map((u,m)=>s`<${$} size="s" kind=${m===0?"primary":""} icon=${u.icon} busy=${c===m} onClick=${()=>o(u,m)}>${u.label}</${$}>`)}</div>
  </article>`}const He=[{id:"files",icon:"paperclip",label:"Photos & files",hint:"From your gallery or your files"},{id:"camera",icon:"camera",label:"Take a photo",hint:"A page, a schedule, a whiteboard, a receipt"},{id:"paste",icon:"clipboard-paste",label:"Paste text",hint:"Something you copied"},{id:"contact",icon:"contact",label:"A contact",hint:"Someone to message or call",need:"contacts"},{id:"location",icon:"map-pin",label:"My location",hint:"For places and plans near you",need:"location"}],Ke={image:"image",file:"file-text",contact:"contact",location:"map-pin",link:"link",text:"clipboard-paste"},Qe={on:"Connected",ask:"Claude asks you the first time",reconnect:"Sign in again in Claude: Settings \u2192 Connectors",off:"Not connected: connect it in Claude under Settings \u2192 Connectors",unavailable:"Works in the studio inside Claude"},ce=e=>e.kind==="location"?"My location":e.kind==="text"?String(e.text||"").slice(0,28):e.kind==="link"?(e.title||e.url||"").replace(/^https:\/\//,"").slice(0,32):e.name||"file",Je=e=>({kind:e.kind,name:ce(e),...e.kind==="image"?{id:e.id}:{}});function re({a:e,onRemove:i}){return s`<span class="att-chip">
    ${e.kind==="image"&&(e.url||e.id)?s`<img src=${e.url||Ce(e.id)} alt="" />`:s`<${b} name=${Ke[e.kind]||"paperclip"} size="s" />`}
    <span class="ellipsis">${e.name&&e.kind!=="text"&&e.kind!=="location"&&e.kind!=="link"?e.name:ce(e)}</span>
    ${i?s`<button type="button" class="att-x" aria-label="Remove" onClick=${i}><${b} name="x" size="s" /></button>`:null}
  </span>`}function Ve({onTab:e,shared:i}){const[c,d]=P("compass:ask",[]),[o,v]=g(""),[u,m]=g(!1),[f,l]=g(null),[r,w]=g([]),[k,U]=g(0),[de,C]=g(!1),[L,G]=g(null),[Y,H]=g(null),K=V(null),Q=V(null),W=Le();z(()=>{R("/api/compass/connectors").then(H).catch(()=>H(null))},[]);const D=t=>w(n=>[...n,...t].slice(0,8));z(()=>{i&&(Pe(i).then(t=>{t?.length?(D(t),T("Got it. Ask Compass what to do with it",{icon:"share-2"})):T("That shared item is gone. Share it again.",{kind:"warn"})}).catch(h),Te({shared:void 0}))},[i]);const J=async t=>{const n=[...t||[]].slice(0,Math.max(0,8-r.length));if(n.length){C(!1),U(a=>a+n.length);for(const a of n)try{D([await Me(a)])}catch(p){h(p)}finally{U(p=>p-1)}}},pe=async t=>{try{if(t==="files")K.current?.click();else if(t==="camera")Q.current?.click();else if(t==="paste"){let n="";W.paste&&(n=await navigator.clipboard.readText().catch(()=>"")),n.trim()?(D([{kind:"text",text:n.slice(0,2e4)}]),C(!1)):G("")}else if(t==="contact"){const n=await Ge();n.length&&(D(n),C(!1))}else if(t==="location"){const n=await _e();D([n]),C(!1)}}catch(n){h(n)}},_=async t=>{const n=String(t||"").trim();if(!n&&!r.length||u||k)return;const a=r,p=c,x=[...p,{role:"user",text:n,att:a.map(Je)}];v(""),w([]),d(x),m(!0);try{const B=p.slice(-8).map(I=>({role:I.role,text:`${I.text||""}${I.att?.length?` [attached: ${I.att.map(ve=>ve.name).join(", ")}]`:""}`.trim()})),y=await A("/api/compass/ask",{question:n,history:B,attachments:a.map(Ne)});d([...x,{role:"assistant",text:y.reply,refs:y.refs||[],actions:y.actions||[],phone:y.phone||[],writes:y.writes||[],note:y.note||"",looked:y.looked||0}].slice(-30))}catch(B){h(B),d(p),v(n),w(a)}finally{m(!1)}},ue=async()=>{if(f){f.stop();return}const t=ze({lang:j().settings?.voice?.lang||"",onWords:v});l(t);const{text:n,error:a}=await t.promise;l(null),n?_(n):a&&a!=="no-speech"&&a!=="aborted"&&T("The microphone didn't work. Type the question instead.",{kind:"warn"})},$e=t=>{t.type==="goal"?e("goals"):E(t.path)},he=async t=>{try{const n=await Re(t);n.error?T(n.error,{kind:"warn"}):n.done&&T(n.done,{kind:"success",icon:t.icon})}catch(n){n.quiet||h(n)}},me=async(t,n,a)=>{if(await te({title:`${a.label}?`,message:a.summary,confirm:"Do it"}))try{await A("/api/compass/write",{server:a.server,tool:a.tool,input:a.input}),F("success"),T(a.summary,{kind:"success",icon:a.icon}),d(p=>p.map((x,B)=>B===t?{...x,writes:x.writes.map((y,I)=>I===n?{...y,done:!0}:y)}:x))}catch(p){h(p)}},fe=Y?.servers?.some(t=>t.server==="Google Calendar"&&t.state==="on"),ge=[...ne.slice(0,2),fe?"What's on my calendar this week?":"Plan my day around training",...ne.slice(2,3)];return s`<div class="compass-ask">
    <input ref=${K} type="file" multiple hidden accept="image/*,text/*,application/pdf,application/json,.md,.csv,.ics,.vcf,.txt"
      onChange=${t=>{J(t.currentTarget.files),t.currentTarget.value=""}} />
    <input ref=${Q} type="file" hidden accept="image/*" capture="environment"
      onChange=${t=>{J(t.currentTarget.files),t.currentTarget.value=""}} />
    ${c.length?s`<div class="ask-log" aria-live="polite">
      ${c.map((t,n)=>t.role==="user"?s`<div key=${n} class="bubble me">
            ${t.att?.length?s`<div class="att-row">${t.att.map((a,p)=>s`<${re} key=${p} a=${a} />`)}</div>`:null}
            ${t.text?s`<div>${t.text}</div>`:null}
          </div>`:s`<div key=${n} class="bubble them">
            <div class="bubble-text">${t.text}</div>
            ${t.looked?s`<p class="tiny faint looked"><${b} name="search" size="s" />Looked in your connected accounts</p>`:null}
            ${t.note?s`<p class="tiny faint">${t.note}</p>`:null}
            ${t.refs?.length?s`<div class="ref-row">${t.refs.map(a=>s`<button type="button" class="ref-chip" onClick=${()=>$e(a)}>
              <${b} name=${Oe[a.type]||"arrow-right"} size="s" /><span class="ellipsis">${a.title}</span></button>`)}</div>`:null}
            ${(t.phone||[]).filter(a=>a.kind==="message").map((a,p)=>s`<div key=${`d${p}`} class="draft"><span class="caps tiny">${a.label}</span><p>${a.text}</p></div>`)}
            ${t.actions?.length||t.phone?.length||t.writes?.length?s`<div class="brief-actions">
              ${(t.writes||[]).map((a,p)=>s`<${$} key=${`w${p}`} size="s" kind="primary" icon=${a.done?"check":a.icon} disabled=${a.done} onClick=${()=>me(n,p,a)}>${a.done?"Added":a.label}</${$}>`)}
              ${(t.actions||[]).map((a,p)=>s`<${$} key=${`a${p}`} size="s" kind=${t.writes?.length?"":"primary"} icon=${a.icon} onClick=${()=>O(a.do).catch(h)}>${a.label}</${$}>`)}
              ${(t.phone||[]).map((a,p)=>s`<${$} key=${`p${p}`} size="s" icon=${a.icon} onClick=${()=>he(a)}>${a.label}${a.kind==="calendar"?s` <span class="faint">· ${je(a.start,a.end)}</span>`:null}</${$}>`)}
            </div>`:null}
          </div>`)}
      ${u?s`<div class="bubble them"><${q} /></div>`:null}
    </div>`:s`<div class="ask-suggest">
      <p class="small faint">Ask about anything you've saved, or give Compass something from your phone: a photo of a schedule, a file, a link, a contact.</p>
      <div class="chips">${ge.map(t=>s`<${N} onClick=${()=>_(t)}>${t}</${N}>`)}
        <${N} icon="camera" onClick=${()=>C(!0)}>Show it something</${N}></div>
    </div>`}
    ${r.length||k?s`<div class="att-tray">
      ${r.map((t,n)=>s`<${re} key=${n} a=${t} onRemove=${()=>w(a=>a.filter((p,x)=>x!==n))} />`)}
      ${k?s`<span class="att-chip"><${q} /><span>Reading…</span></span>`:null}
    </div>`:null}
    <div class="ask-bar glass">
      <${S} icon="paperclip" title="Give Compass something from your phone" onClick=${()=>C(!0)} />
      <input class="input" value=${o} placeholder=${f?"Listening\u2026":r.length?"What should I do with this?":"Ask about your stuff\u2026"} enterkeyhint="send" aria-label="Your question"
        onInput=${t=>v(t.currentTarget.value)} onKeyDown=${t=>{t.key==="Enter"&&(t.preventDefault(),_(o))}} />
      ${Ee().listen?s`<${S} icon=${f?"mic-off":"mic"} on=${!!f} title=${f?"Stop listening":"Ask by voice"} onClick=${ue} />`:null}
      <${S} icon="send" title="Ask" disabled=${!o.trim()&&!r.length||u||k>0} onClick=${()=>_(o)} />
    </div>
    ${c.length?s`<button type="button" class="linkish tiny" onClick=${()=>d([])}>Clear the conversation</button>`:null}
    ${de?s`<${ee} title="Give Compass something" icon="paperclip" onClose=${()=>{C(!1),G(null)}}>
      ${L!==null?s`<div class="col gap-s">
        <textarea class="input" rows="5" value=${L} placeholder="Paste or type the text here" onInput=${t=>G(t.currentTarget.value)} />
        <${$} kind="primary" block icon="plus" disabled=${!L.trim()} onClick=${()=>{D([{kind:"text",text:L.slice(0,2e4)}]),G(null),C(!1)}}>Add it</${$}>
      </div>`:s`<div class="source-list">
        ${He.filter(t=>!t.need||W[t.need]).map(t=>s`<button type="button" key=${t.id} class="more-item glass" onClick=${()=>pe(t.id)}>
          <${b} name=${t.icon} /><span class="grow"><b class="small">${t.label}</b><span class="tiny faint" style="display:block">${t.hint}</span></span><${b} name="chevron-right" size="s" class="faint" />
        </button>`)}
      </div>
      <div class="caps tiny conn-head">Connected accounts</div>
      <div class="conn-list">${(Y?.servers||[{server:"Google Calendar",label:"Calendar",icon:"calendar",state:"unavailable"},{server:"Google Drive",label:"Drive",icon:"hard-drive",state:"unavailable"}]).map(t=>s`<div class=${`conn-row ${t.state}`}>
        <${b} name=${t.icon} /><span class="grow"><b class="small">${t.server}</b><span class="tiny faint">${Qe[t.state]||t.state}</span></span>
        ${t.state==="on"?s`<${b} name="check" size="s" class="gold" />`:null}
      </div>`)}</div>
      <p class="tiny faint conn-foot">Compass reads them only when you ask something, and changes nothing until you tap and confirm.${W.links?"":" Messages, calls and maps are copied for pasting here: in the phone version they open the right app."}</p>`}
    </${ee}>`:null}
  </div>`}const Xe=[{value:7,label:"1 week"},{value:14,label:"2 weeks"},{value:30,label:"1 month"},{value:90,label:"3 months"}];function Ze(){const[e,i]=g(null),[c,d]=P("compass:goal",""),[o,v]=P("compass:days",30),[u,m]=g(!1),f=()=>R("/api/goals").then(r=>i(r.goals)).catch(h);z(()=>(f(),window.addEventListener("studio:goal",f),window.addEventListener("studio:goal-removed",f),()=>{window.removeEventListener("studio:goal",f),window.removeEventListener("studio:goal-removed",f)}),[]);const l=async()=>{if(!(!c.trim()||u)){m(!0);try{const r=await A("/api/goals",{text:c,days:o});d(""),F("success"),i(w=>[r,...(w||[]).filter(k=>k.id!==r.id)])}catch(r){h(r)}finally{m(!1)}}};return s`<div class="compass-goals">
    <div class="glass pad goal-new">
      <label class="caps tiny" for="goal-text">A goal</label>
      <textarea id="goal-text" class="input" rows="2" value=${c} placeholder="Get my first 100 players · Ace the math exam · Five rounds without a break"
        onInput=${r=>d(r.currentTarget.value)} />
      <${X} value=${o} options=${Xe} onChange=${v} />
      <${$} kind="primary" block icon="sparkles" busy=${u} disabled=${!c.trim()} onClick=${l}>Plan it</${$}>
    </div>
    ${e===null?s`<div class="skeleton" style="height:180px" />`:e.length?e.map(r=>s`<${qe} key=${r.id} g=${r} />`):s`<${Z} icon="goal" title="No goals yet">Compass turns a goal into steps, each linked to the tool that does it, and puts today's step in your Brief.</${Z}>`}
  </div>`}function qe({g:e}){const i=o=>O({type:"step_done",goalId:e.id,stepId:o.id,done:!o.done}).catch(h),c=async()=>{await te({title:"Delete this goal?",message:"Its plan and progress go with it.",confirm:"Delete",danger:!0})&&be(`/api/goals/${e.id}`).catch(h)},d=e.steps.find(o=>!o.done);return s`<article class=${`goal glass ${e.status==="done"?"is-done":""}`}>
    <div class="row gap top">
      <${M} icon=${e.status==="done"?"check":"goal"} size="m" on=${e.status==="done"} />
      <div class="grow">
        <b class="goal-title">${e.title}</b>
        <div class="tiny faint">${e.status==="done"?"Done":`${e.done} of ${e.steps.length} steps`} · by ${oe(e.due)}</div>
      </div>
      <${S} icon="trash-2" size="s" title="Delete goal" onClick=${c} />
    </div>
    ${e.why?s`<p class="small faint goal-why">${e.why}</p>`:null}
    <div class="goal-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(e.progress*100)}><span style=${`width:${Math.round(e.progress*100)}%`} /></div>
    <ol class="steps">${e.steps.map(o=>s`<li key=${o.id} class=${`${o.done?"done":""} ${d&&o.id===d.id?"next":""}`}>
      <button type="button" class="step-check" aria-pressed=${o.done?"true":"false"} title=${o.done?"Mark as not done":"Mark as done"} onClick=${()=>i(o)}>
        ${o.done?s`<${b} name="check" size="s" />`:null}
      </button>
      <div class="grow step-body">
        <b>${o.title}</b>
        ${o.detail?s`<span class="tiny faint">${o.detail}</span>`:null}
        <span class="tiny due">${o.done?"Done":oe(o.due)}</span>
        ${o.act&&!o.done?s`<${$} size="s" icon=${o.act.icon} onClick=${()=>O(o.act.do).catch(h)}>${o.act.label}</${$}>`:null}
      </div>
    </li>`)}</ol>
  </article>`}export{pt as Compass,O as runAction};
