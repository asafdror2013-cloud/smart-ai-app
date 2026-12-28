import{useEffect as te,useMemo as $e,useRef as ie,useState as b}from"preact/hooks";import{html as s,Emblem as De,Icon as x,IconButton as I,Button as d,Badge as k,Chip as Y,Segmented as ue,Field as H,Switch as ve,Empty as D,useAsync as K,useAction as E,useKept as Le,toast as P,toastError as ae,confirmDialog as me,promptDialog as he,ModeDot as ge}from"../ui/kit.js";import{VoiceCapture as Me,PurposePicker as je}from"../ui/capture.js";import{launchProject as J}from"../ui/gallery.js";import{RunMascot as Ve}from"../ui/mascot.js";import{api as qe,get as M,post as j,put as Fe,patch as fe,del as ye,download as We,runIdOf as ne,blobUrl as be,apiUrl as Be}from"../lib/api.js";import{useStore as le,upsert as Q,removeFrom as He}from"../lib/store.js";import{navigate as A,back as ke,setQuery as _}from"../lib/router.js";import{withUrls as q,isActive as Qe}from"../lib/live.js";import{MODES as we,timeAgo as X,copyText as Ce,compact as _e,pct as Ge}from"../lib/util.js";import{fx as F}from"../lib/sound.js";import{pickFiles as xe,uploadImage as Ue}from"../lib/media.js";import{IN_CLAUDE as oe}from"../lib/base.js";const Z=e=>e?.mode==="app"&&e.purpose&&e.purpose!=="standard",Ae=e=>Z(e)?"Command Center":we[e?.mode]?.label||"App",Ke=[["all","All","layers"],["app","Apps","app-window"],["hub","Hubs","briefcase-business"],["game","Games","gamepad-2"],["art","Art","palette"],["automation","Workers","workflow"],["fav","Favorites","star"],["archived","Archived","archive"]];function Je(e,t,$){return!((t==="archived"?!e.archived:e.archived)||t==="fav"&&!e.favorite||t==="hub"&&!Z(e)||t==="app"&&(e.mode!=="app"||Z(e))||["game","art","automation"].includes(t)&&e.mode!==t||$&&!`${e.name} ${e.description||""} ${(e.tags||[]).join(" ")}`.toLowerCase().includes($))}function Ye({p:e}){const t=e.coverPhone||e.cover;return s`<div class="p-card glass" role="button" tabindex="0" onClick=${()=>A(`/projects/${e.id}`)}
      onKeyDown=${$=>$.key==="Enter"&&A(`/projects/${e.id}`)}>
    <div class="p-cover">
      ${t?s`<img src=${be(t)} alt="" loading="lazy" />`:s`<div class="p-ph"><${x} name=${we[e.mode]?.icon||"sparkles"} size="xl" /></div>`}
      ${e.currentVersion?s`<img class="p-icon" src=${Be(`/api/projects/${e.id}/icon?size=192&v=${e.currentVersion}`)} alt="" loading="lazy" onError=${$=>{$.target.style.display="none"}} />`:null}
      ${e.status==="building"?s`<span class="p-state"><span class="spinner" /> Building</span>`:e.status==="failed"?s`<span class="p-state bad">Needs attention</span>`:null}
    </div>
    <div class="p-body">
      <div class="row gap-s"><${ge} mode=${e.mode} purpose=${e.purpose} /><b class="grow ellipsis">${e.name}</b>${e.favorite?s`<${x} name="star" size="s" />`:null}</div>
      <div class="tiny faint row between mt"><span>${Ae(e)}${e.currentVersion?` \xB7 v${e.currentVersion}`:""}</span><span>${X(e.updatedAt||e.createdAt)}</span></div>
    </div>
    ${e.currentVersion?s`<button type="button" class="p-launch" title="Launch" onClick=${$=>{$.stopPropagation(),J(e)}}><${x} name="play" size="s" /></button>`:null}
  </div>`}function ws(){const e=le(p=>p.projects),[t,$]=b("all"),[i,u]=b(""),m=$e(()=>e.filter(p=>Je(p,t,i.trim().toLowerCase())),[e,t,i]),[r,c]=E(async()=>{const[p]=await xe({accept:".zip,application/zip"});if(!p)return;const g=await qe(`/api/projects/import?name=${encodeURIComponent(p.name.replace(/\.zip$/i,""))}`,{method:"POST",body:p,headers:{"Content-Type":"application/zip"}});Q("projects",q(g)),P(`Imported \u201C${g.name}\u201D \u2014 you can now inject new features into it`,{kind:"success"}),A(`/projects/${g.id}?tab=edit`)},[]);return s`<div class="view">
    <div class="topbar"><${I} icon="arrow-left" title="Back" onClick=${()=>ke("/")} /><h1>Creations</h1>
      <${d} size="sm" icon="import" busy=${c} onClick=${r} title="Import an existing PWA (.zip) to evolve it">Import</${d}></div>
    <div class="field"><input class="input" type="search" placeholder="Search creations…" value=${i} onInput=${p=>u(p.target.value)} /></div>
    <div class="chips mb">${Ke.map(([p,g,l])=>s`<${Y} on=${t===p} icon=${l} onClick=${()=>$(p)}>${g}</${Y}>`)}</div>
    ${m.length?s`<div class="p-grid">${m.map(p=>s`<${Ye} key=${p.id} p=${p} />`)}</div>`:s`<${D} icon="sparkles" title=${e.length?"Nothing matches":"No creations yet"}
          action=${s`<${d} kind="primary" icon="mic" onClick=${()=>A("/?capture=voice")}>Capture an idea</${d}>`}>
          ${e.length?"Try another filter.":"Capture an idea and build it \u2014 every creation lands here as an installable app."}</${D}>`}
  </div>`}function re(e){const t=String(e||"").trim();let $=/^#([0-9a-f]{3,8})$/i.exec(t);if($){const i=$[1];return i.length===3||i.length===4?`#${[...i.slice(0,3)].map(u=>u+u).join("")}`.toLowerCase():i.length===6||i.length===8?`#${i.slice(0,6)}`.toLowerCase():null}return $=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(t),$?`#${$.slice(1,4).map(i=>Math.max(0,Math.min(255,Math.round(Number(i)))).toString(16).padStart(2,"0")).join("")}`:null}const Xe=(e,t)=>/color|^--c-|^--art-/.test(e)||re(t)!==null;function Ze({tokens:e,edits:t,onChange:$}){const i=Object.keys(e||{}),u=i.filter(c=>Xe(c,e[c])),m=i.filter(c=>!u.includes(c));if(!i.length)return s`<p class="small muted">This creation exposes no design tokens. Ask the AI to “move the colors into css/tokens.css” to unlock live styling.</p>`;const r=c=>c in t?t[c]:e[c];return s`<div>
    ${u.length?s`<div class="caps mb">Colors</div>`:null}
    ${u.map(c=>s`<div class="token-row" key=${c}>
      <label title=${c}>${c.replace(/^--/,"")}</label>
      ${re(r(c))?s`<input type="color" class="swatch-input" value=${re(r(c))} onInput=${p=>$(c,p.target.value)} />`:null}
      <input class="input mono" style="width:132px;padding:6px 9px;font-size:12px" value=${r(c)} onChange=${p=>$(c,p.target.value)} />
    </div>`)}
    ${m.length?s`<div class="caps mb mt-l">Type, shape & motion</div>`:null}
    ${m.map(c=>s`<div class="token-row" key=${c}>
      <label title=${c}>${c.replace(/^--/,"")}</label>
      <input class="input mono" style="width:180px;padding:6px 9px;font-size:12px" value=${r(c)} onChange=${p=>$(c,p.target.value)} />
    </div>`)}
  </div>`}function es({tuning:e,edits:t,onChange:$}){return e?.schema?.length?s`<div class="col gap-s">${e.schema.map(i=>{const u=i.key in t?t[i.key]:e.values?.[i.key]??i.value;return s`<div class="range-row" key=${i.key}>
      <div class="row between"><span class="small">${i.label||i.key}</span><b class="mono small">${Number(u).toFixed(String(i.step||1).includes(".")?String(i.step).split(".")[1].length:0)}</b></div>
      <input type="range" min=${i.min} max=${i.max} step=${i.step||.1} value=${u} onInput=${m=>$(i.key,Number(m.target.value))} />
    </div>`})}</div>`:s`<p class="small muted">No live tuning values. Games expose theirs in js/tuning.js — speed, gravity, spawn rates and more.</p>`}function ss({logs:e,onClear:t}){return e.length?s`<div>
    <div class="row between mb"><span class="caps">${e.length} message${e.length===1?"":"s"}</span><${d} size="sm" kind="ghost" icon="eraser" onClick=${t}>Clear</${d}></div>
    <div class="console">${e.map(($,i)=>s`<div key=${i} class=${$.level}>${$.level==="error"?"\u2715 ":$.level==="warn"?"! ":"\u203A "}${$.text}</div>`)}</div>
  </div>`:s`<p class="small muted">No console output yet. Errors from the running app appear here instantly.</p>`}function ts({project:e,version:t,onAsk:$}){const i=ie(null),[u,m]=b(()=>innerWidth<760||e.mode==="app"?"phone":"desktop"),[r,c]=b(0),[p,g]=b(null),[l,h]=b({}),[a,o]=b({}),[f,R]=b([]),[N,W]=b(!1),[n,w]=b(null),[O,B]=b("design"),G=e.urls?.preview||"",L=t&&t!==e.currentVersion?G.replace(/(\/|#!)__preview\/([^/@]+)(@\d+)?\//,`$1__preview/$2@${t}/`):G,T=$e(()=>{try{return new URL(L,location.href).origin}catch{return""}},[L]),v=y=>{try{i.current?.contentWindow?.postMessage({__smartai:!0,...y},T)}catch{}};te(()=>{const y=C=>{if(C.source!==i.current?.contentWindow||C.origin!==T||!C.data?.__smartai)return;const S=C.data;S.type==="ready"?(g(S),Object.keys(z.current).length&&v({type:"tokens",vars:z.current}),Object.keys(V.current).length&&v({type:"tuning",values:V.current})):S.type==="console"?R(U=>[...U.slice(-199),{level:S.level,text:S.text}]):S.type==="picked"?(W(!1),S.cancelled||(w(S),B("inspect"),F("success"))):S.type==="route"&&g(U=>U&&{...U,hash:S.hash})};return addEventListener("message",y),()=>removeEventListener("message",y)},[T]);const z=ie(l);z.current=l;const V=ie(a);V.current=a;const ee=(y,C)=>{h(S=>({...S,[y]:C})),v({type:"tokens",vars:{[y]:C}})},ze=(y,C)=>{o(S=>({...S,[y]:C})),v({type:"tuning",values:{[y]:C}})},se=Object.keys(l).length+Object.keys(a).length,de=f.filter(y=>y.level==="error").length,pe=t&&t!==e.currentVersion,[Ee,Re]=E(async()=>{const y=await j(`/api/projects/${e.id}/tweaks`,{tokens:l,tuning:a,label:"Live tweaks"});h({}),o({}),F("success"),P(`Saved as version ${y.version?.n} \u2014 the previous version stays as a restore point`,{kind:"success"})},[l,a]),Te=()=>{h({}),o({}),c(y=>y+1)},Ne=()=>{const y=!N;W(y),v({type:"pick",on:y}),y&&P("Tap any element in the preview",{icon:"mouse-pointer-click",duration:2200})},Oe=[{value:"design",label:"Design",icon:"palette"},...p?.tuning?[{value:"tuning",label:"Tuning",icon:"sliders-horizontal"}]:[],{value:"inspect",label:"Inspect",icon:"scan-eye"},{value:"console",label:de?`Console \xB7 ${de}`:"Console",icon:"terminal"}];return s`<div class="studio-layout">
    <div class="col gap-s">
      <div class="row gap-s wrap">
        <${ue} value=${u} onChange=${m} options=${[{value:"phone",label:"Phone",icon:"smartphone"},{value:"desktop",label:"Desktop",icon:"monitor"}]} />
        <span class="grow" />
        ${p?.hash?s`<${k} icon="link">${p.hash}</${k}>`:null}
        <${I} icon="mouse-pointer-click" title="Pick an element" on=${N} onClick=${Ne} disabled=${!p} />
        <${I} icon="refresh-cw" title="Reload" onClick=${()=>{g(null),c(y=>y+1)}} />
        <${I} icon="external-link" title="Open the live app" onClick=${()=>J(e)} />
      </div>
      ${pe?s`<div class="glass pad row gap-s small"><${x} name="history" size="s" /><span class="grow">Previewing version ${t} (current is v${e.currentVersion})</span>
        <${d} size="sm" onClick=${()=>_({v:void 0})}>Back to current</${d}></div>`:null}
      <div class=${`preview-shell ${u}`}>
        ${L?s`<iframe key=${`${L}#${r}`} ref=${i} src=${L} title=${`${e.name} preview`}
          allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope; clipboard-write; microphone; camera"
          onLoad=${()=>v({type:"hello"})} />`:s`<${D} icon="eye-off" title="No preview" />`}
      </div>
    </div>
    <div class="glass pad col gap" style="min-width:0">
      <${ue} value=${O} onChange=${B} options=${Oe} />
      ${O==="design"?s`<${Ze} tokens=${p?.tokens} edits=${l} onChange=${ee} />`:null}
      ${O==="tuning"?s`<${es} tuning=${p?.tuning} edits=${a} onChange=${ze} />`:null}
      ${O==="console"?s`<${ss} logs=${f} onClear=${()=>R([])} />`:null}
      ${O==="inspect"?s`<div class="col gap-s">
        ${n?s`<div class="col gap-s">
          <div class="caps">Selected element</div>
          <code class="small mono" style="word-break:break-all">${n.selector}</code>
          ${n.text?s`<p class="small muted">“${n.text.slice(0,160)}”</p>`:null}
          <dl class="kv small">${Object.entries(n.styles||{}).map(([y,C])=>s`<dt key=${`t${y}`}>${y}</dt><dd key=${`d${y}`} class="mono tiny" style="word-break:break-all">${C}</dd>`)}</dl>
          <${d} kind="primary" icon="wand-sparkles" onClick=${()=>$(n)}>Ask the AI to change this</${d}>
        </div>`:s`<p class="small muted">Tap <${x} name="mouse-pointer-click" size="s" /> then any element in the preview to inspect it and send it to the AI with a change request.</p>`}
        ${p?.modelkit?s`<div class="glass pad small"><div class="caps mb">ModelKit report</div>
          ${Object.entries(p.modelkit).slice(0,8).map(([y,C])=>s`<div class="row between" key=${y}><span class="muted">${y}</span><b class="mono">${typeof C=="object"?JSON.stringify(C).slice(0,60):String(C)}</b></div>`)}</div>`:null}
      </div>`:null}
      ${se&&!pe?s`<div class="row gap-s mt">
        <${d} block kind="ghost" icon="rotate-ccw" onClick=${Te}>Discard</${d}>
        <${d} block kind="primary" icon="save" busy=${Re} onClick=${Ee}>Save ${se} tweak${se===1?"":"s"}</${d}>
      </div>`:null}
      ${!p&&L?s`<p class="tiny faint row gap-s"><span class="spinner" /> Connecting to the preview…</p>`:null}
    </div>
  </div>`}const Se={app:["Make it feel more premium","Improve the mobile layout","Add search and filters","Add an onboarding tour","Add data export/import"],hub:["Add a weekly revenue report","Add a low-stock workflow alert","Add a staff role with limited access","Add a customer timeline"],game:["Make the difficulty ramp smoother","Add a boss encounter","Juicier hit effects and screen shake","Add a combo system","Add a pause menu with settings"],art:["Make the palette warmer","Slow, calmer motion","Add an export button for stills","Add audio-reactive mode"],automation:["Add a retry with backoff","Send a daily summary","Add a dry-run mode"]};function is({project:e,draft:t,setDraft:$}){const[i,u]=b([]),[m,r]=b(!1),[c,p]=b(""),[g,l]=b(e.purpose||"standard"),[h,a]=b(null),[o,f]=b(""),R=Se[Z(e)?"hub":e.mode]||Se.app,[N,W]=E(async()=>{const v=await xe({accept:"image/*",multiple:!0}),z=[];for(const V of v.slice(0,4-i.length))z.push(await Ue(V));u(V=>[...V,...z.map(ee=>ee.id)].slice(0,4))},[i]),[n,w]=E(async()=>{const v=await j(`/api/projects/${e.id}/iterate`,{instruction:t,images:i});$(""),u([]),A(`/run/${ne(v)}`)},[t,i]),[O,B]=E(async()=>{const v=await j(`/api/projects/${e.id}/evolve`,{feature:c,purpose:g!==(e.purpose||"standard")?g:void 0});p(""),A(`/run/${ne(v)}`)},[c,g]),[G,L]=E(async()=>{a(await M(`/api/projects/${e.id}/memory?q=${encodeURIComponent(o)}`))},[o]),[T]=K(()=>M(`/api/projects/${e.id}/memory`),[e.id,e.currentVersion]);return s`<div class="col gap-l">
    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Ask for a change</h3><${k} icon="history">Snapshot first</${k}></div>
      <p class="small muted">Describe what to change. A restore point is saved before every edit, and Auto-QA re-checks the result.</p>
      <textarea class="textarea" rows="4" placeholder="e.g. Make the header sticky and add a dark/light toggle…" value=${t} onInput=${v=>$(v.target.value)} />
      <div class="chips">${R.map(v=>s`<${Y} key=${v} onClick=${()=>$(t?`${t.trim()}
${v}`:v)}>${v}</${Y}>`)}</div>
      ${m?s`<${Me} compact analyze=${!1} mode=${e.mode} autoStart
          onResult=${v=>{$(z=>z?`${z.trim()} ${v.transcript}`:v.transcript),r(!1)}} />`:null}
      ${i.length?s`<div class="thumbs">${i.map(v=>s`<div class="thumb-img" key=${v}><img src=${be(v)} alt="" />
        <button type="button" onClick=${()=>u(i.filter(z=>z!==v))} title="Remove"><${x} name="x" size="s" /></button></div>`)}</div>`:null}
      <div class="row gap-s">
        <${I} icon="mic" title="Dictate" on=${m} onClick=${()=>r(!m)} />
        <${I} icon="image" title="Attach a reference or screenshot" disabled=${W||i.length>=4} onClick=${N} />
        <span class="grow" />
        <${d} kind="primary" icon="wand-sparkles" busy=${w} disabled=${!t.trim()} onClick=${n}>Apply with AI</${d}>
      </div>
    </section>

    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Inject a feature or module</h3><${k} icon="git-merge">Modular Code Evolution</${k}></div>
      <p class="small muted">Adds a new capability into the existing app without losing stored data: the AI maps the architecture, writes additive changes with safe data migrations, and QA replays your old data against the new version.</p>
      <textarea class="textarea" rows="3" placeholder="e.g. Add a loyalty-points module for returning customers" value=${c} onInput=${v=>p(v.target.value)} />
      ${e.mode==="app"?s`<div><div class="caps mb">Upgrade purpose (optional)</div><${je} value=${g} onChange=${l} /></div>`:null}
      <div class="row"><span class="grow" /><${d} kind="primary" icon="git-merge" busy=${B} disabled=${!c.trim()&&g===(e.purpose||"standard")} onClick=${O}>Evolve</${d}></div>
    </section>

    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Project memory</h3><${k} icon="brain">Vector + AST map</${k}></div>
      ${T?s`<div class="grid-2">
        <div class="metric glass"><b>${T.files?.length||0}</b><span>files mapped</span></div>
        <div class="metric glass"><b>${T.chunks||0}</b><span>indexed code chunks</span></div>
      </div>
      ${T.collections?.length?s`<p class="small"><span class="muted">Protected data collections:</span> ${T.collections.join(", ")}</p>`:null}
      ${T.hubEntities?.length?s`<p class="small"><span class="muted">Hub entities:</span> ${T.hubEntities.join(", ")}</p>`:null}`:null}
      <div class="row gap-s"><input class="input grow" placeholder="Ask the memory: “where is the score saved?”" value=${o} onInput=${v=>f(v.target.value)} onKeyDown=${v=>v.key==="Enter"&&o.trim()&&G()} />
        <${I} icon="search" title="Search" disabled=${!o.trim()||L} onClick=${G} /></div>
      ${h?.hits?s`<div class="list">${h.hits.length?h.hits.map((v,z)=>s`<div class="glass pad" key=${z}>
        <div class="row between small"><b class="mono">${v.file}${v.line?`:${v.line}`:""}</b><span class="faint">${v.name||""} · ${v.score.toFixed(2)}</span></div>
        <pre class="code-area tiny mt" style="max-height:140px;overflow:auto;white-space:pre-wrap">${(v.text||"").slice(0,600)}</pre></div>`):s`<p class="small muted">No matches.</p>`}</div>`:null}
    </section>
  </div>`}function as({project:e}){const[t,{loading:$,reload:i}]=K(()=>M(`/api/projects/${e.id}/versions`),[e.id,e.currentVersion]),[u,m]=b(null),[r,c]=E(async l=>{if(!await me({title:`Restore version ${l}?`,message:"The app returns to that snapshot. Nothing is lost \u2014 the current version stays in history and you can come back to it.",confirm:"Restore"}))return;const h=await j(`/api/projects/${e.id}/rollback`,{version:l});Q("projects",q(h.project)),F("lock"),P(`Restored \u2014 now on version ${h.project.currentVersion}`,{kind:"success"}),i()},[e.id]),p=async l=>{try{m({n:l,...await M(`/api/projects/${e.id}/diff?from=${l-1}&to=${l}`)})}catch(h){ae(h)}};if($&&!t)return s`<div class="skeleton" style="height:240px" />`;const g=t?.versions||[];return g.length?s`<div class="glass pad-l">
    <div class="section-head"><h3>Snapshots</h3><span class="tiny faint">${g.length} restore point${g.length===1?"":"s"}</span></div>
    ${g.map(l=>s`<div class=${`version ${l.n===t.current?"current":""}`} key=${l.n}>
      <span class="vn">v${l.n}</span>
      <div class="grow" style="min-width:0">
        <div class="small ellipsis"><b>${l.label}</b></div>
        <div class="tiny faint">${l.kind} · ${X(l.at)} · ${l.files} files${l.score?` \xB7 review ${l.score}/10`:""}${l.qa?` \xB7 QA ${l.qa.critical?`${l.qa.critical} critical`:l.qa.major?`${l.qa.major} major`:"clean"}`:""}</div>
      </div>
      ${l.n>1?s`<${I} icon="git-commit-horizontal" title="What changed" size="s" onClick=${()=>p(l.n)} />`:null}
      <${I} icon="eye" title="Preview this version" size="s" onClick=${()=>_({tab:"preview",v:l.n})} />
      ${l.n!==t.current?s`<${d} size="sm" icon="rotate-ccw" busy=${c} onClick=${()=>r(l.n)}>Restore</${d}>`:s`<${k} kind="ok">live</${k}>`}
    </div>`)}
    ${u?s`<div class="glass pad mt-l">
      <div class="row between mb"><b class="small">Changes in v${u.n}</b><${I} icon="x" size="s" title="Close" onClick=${()=>m(null)} /></div>
      <div class="diff">
        ${u.added.map(l=>s`<div class="add" key=${`a${l}`}>+ ${l}</div>`)}
        ${u.changed.map(l=>s`<div key=${`c${l}`}>~ ${l}</div>`)}
        ${u.removed.map(l=>s`<div class="del" key=${`r${l}`}>− ${l}</div>`)}
        ${!u.added.length&&!u.changed.length&&!u.removed.length?s`<div>No file changes</div>`:null}
      </div></div>`:null}
  </div>`:s`<${D} icon="history" title="No versions yet">Versions appear after the first build.</${D}>`}function ns({project:e}){const[t,{reload:$}]=K(()=>M(`/api/projects/${e.id}/files`),[e.id,e.currentVersion]),[i,u]=b("index.html"),[m,r]=b({}),[c,p]=b(null),[g,l]=b(!1),h=t?.files||[];te(()=>{if(!i||i in m){p(null);return}let n=!0;return l(!0),M(`/api/projects/${e.id}/file?path=${encodeURIComponent(i)}`).then(w=>n&&p(w)).catch(w=>n&&p({path:i,error:w.message})).finally(()=>n&&l(!1)),()=>{n=!1}},[i,e.id,e.currentVersion]);const a=i in m?m[i]:c?.text??"",o=Object.keys(m),[f,R]=E(async()=>{const n=await Fe(`/api/projects/${e.id}/files`,{files:m,label:`Edited ${o.length===1?o[0]:`${o.length} files`}`});r({}),Q("projects",q(n.project)),F("success"),P(`Saved as version ${n.version.n}`,{kind:"success"}),$()},[m]),N=async()=>{const n=await he({title:"New file",label:"Path",placeholder:"js/feature.js"});n&&(r(w=>({...w,[n.trim()]:""})),u(n.trim()))},W=h.filter(n=>n.text);return s`<div class="code-layout">
    <div class="glass pad file-list">
      <div class="row between mb"><span class="caps">${h.length} files</span><${I} icon="plus" size="s" title="New file" onClick=${N} /></div>
      <select class="select only-mobile" value=${i} onChange=${n=>u(n.target.value)}>
        ${[...new Set([...W.map(n=>n.path),...o])].map(n=>s`<option value=${n} key=${n}>${o.includes(n)?"\u25CF ":""}${n}</option>`)}
      </select>
      <div class="only-desktop col">${h.map(n=>s`<button type="button" key=${n.path} class=${`file-btn ${n.path===i?"on":""}`} disabled=${!n.text} onClick=${()=>u(n.path)} title=${n.text?n.path:"Binary file"}>
        <${x} name=${/\.(png|jpg|webp|gif|svg|ico)$/.test(n.path)?"image":/\.css$/.test(n.path)?"palette":/\.html?$/.test(n.path)?"code-xml":/\.json|manifest/.test(n.path)?"file-text":"file-code"} size="s" />
        <span class="ellipsis grow">${n.path}</span>${o.includes(n.path)?s`<span class="dot-mark" />`:s`<span class="tiny faint">${n.size>1024?`${Math.round(n.size/1024)}k`:`${n.size}b`}</span>`}</button>`)}
        ${o.filter(n=>!h.some(w=>w.path===n)).map(n=>s`<button type="button" key=${n} class=${`file-btn ${n===i?"on":""}`} onClick=${()=>u(n)}><${x} name="file-plus" size="s" /><span class="ellipsis grow">${n}</span><span class="dot-mark" /></button>`)}
      </div>
    </div>
    <div class="col gap-s" style="min-width:0">
      <div class="row gap-s"><b class="mono small grow ellipsis">${i}</b>
        ${i in m?s`<${d} size="sm" kind="ghost" icon="undo-2" onClick=${()=>{const n={...m};delete n[i],r(n)}}>Revert file</${d}>`:null}</div>
      ${c?.error&&!(i in m)?s`<div class="glass pad small muted">${c.error}</div>`:s`<textarea class="code-area" spellcheck="false" style="min-height:58vh" value=${g?"Loading\u2026":a} disabled=${g}
            onInput=${n=>r(w=>({...w,[i]:n.target.value}))}
            onKeyDown=${n=>{if(n.key==="Tab"){n.preventDefault();const w=n.target,O=w.selectionStart;w.setRangeText("  ",O,w.selectionEnd,"end"),r(B=>({...B,[i]:w.value}))}(n.metaKey||n.ctrlKey)&&n.key==="s"&&(n.preventDefault(),o.length&&f())}} />`}
      <div class="row gap-s"><span class="tiny faint grow">${o.length?`${o.length} unsaved file${o.length===1?"":"s"} \xB7 saving creates a new version`:"Edits are saved as a new version; the old one stays restorable."}</span>
        <${d} kind="primary" icon="save" busy=${R} disabled=${!o.length} onClick=${f}>Save version</${d}></div>
    </div>
  </div>`}const ce={loadMs:["Load time",e=>`${e} ms`],consoleErrors:["Console errors",String],pageErrors:["Page errors",String],failedRequests:["Failed requests",String],externalRequests:["External requests",String],serviceWorker:["Service worker",e=>e?"Active":"Missing"],installable:["Installable",e=>e?"Yes":"No"],offline:["Works offline",e=>e?"Yes":"No"]};function ls({project:e}){const t=e.qa,[$,i]=b(24),[u,m]=b(""),[r,c]=E(async()=>{const o=await j(`/api/projects/${e.id}/simulate`,{personas:$,focus:u});A(`/run/${ne(o)}`)},[$,u]),p=t?.issues||[],g={critical:0,major:1,minor:2},l=Object.entries(t?.metrics||{}).filter(([o,f])=>ce[o]&&f!==void 0&&f!==null),h=e.lastSimulation,a=(e.versions||[]).find(o=>o.n===e.currentVersion);return s`<div class="col gap-l">
    <section class="glass pad-l">
      <div class="section-head"><h3>Auto-QA & Self-Healing</h3>${t?s`<${k} kind=${p.some(o=>o.severity==="critical")?"bad":p.some(o=>o.severity==="major")?"warn":"ok"} icon="shield-check">${t.browser?t.metrics?.inBrowser?"Checked in this browser":"Headless browser checked":"Static checks"}</${k}>`:null}</div>
      ${t?s`
        ${l.length?s`<div class="grid-tiles mb">${l.map(([o,f])=>s`<div class="metric glass" key=${o}><b>${ce[o][1](f)}</b><span>${ce[o][0]}</span></div>`)}
          ${t.metrics?.game?s`<div class="metric glass"><b>${t.metrics.game.fps?`${Math.round(t.metrics.game.fps)} fps`:"\u2713"}</b><span>Game loop${t.metrics.game.models?` \xB7 ${t.metrics.game.models} models`:""}</span></div>`:null}</div>`:null}
        ${p.length?[...p].sort((o,f)=>g[o.severity]-g[f.severity]).map((o,f)=>s`<div class="qa-issue" key=${f}>
            <span class=${`sev ${o.severity}`}>${o.severity}</span>
            <div class="grow" style="min-width:0"><div>${o.message}</div>${o.file?s`<div class="tiny faint mono">${o.file}${o.source?` \xB7 ${o.source}`:""}</div>`:null}</div></div>`):s`<p class="small row gap-s"><${x} name="circle-check" size="s" class="ok" /> No open issues — every check passed.</p>`}
        ${p.length?s`<div class="row mt"><${d} icon="wand-sparkles" onClick=${()=>_({tab:"edit",fix:1})}>Ask the AI to fix these</${d}></div>`:null}`:s`<p class="small muted">QA results appear after the next build or edit.</p>`}
      ${a?.qa?s`<p class="tiny faint mt">Current version: ${a.qa.critical} critical · ${a.qa.major} major · ${a.qa.minor} minor${a.qa.installable!==null?` \xB7 ${a.qa.installable?"installable":"not installable"}`:""}</p>`:null}
    </section>

    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Market & Player Simulator</h3><${k} icon="users">Synthetic audience</${k}></div>
      <p class="small muted">Spawns distinct AI personas — tough customers, casual players, busy executives — who walk through ${e.name} and report friction, drop-off moments and fixes. Predictive, not real users.</p>
      <div class="range-row"><div class="row between"><span class="small">Personas</span><b class="mono small">${$}</b></div>
        <input type="range" min="6" max="60" step="1" value=${$} onInput=${o=>i(Number(o.target.value))} /></div>
      <input class="input" placeholder="Focus (optional): e.g. first-time checkout, level 1 difficulty" value=${u} onInput=${o=>m(o.target.value)} />
      <div class="row gap-s">
        ${h?s`<span class="small grow">Last run ${X(h.at)} · score <b>${h.score??"\u2013"}</b> · ${Ge(h.completion)} completed</span>`:s`<span class="grow" />`}
        <${d} kind="primary" icon="users" busy=${c} onClick=${r}>Run simulation</${d}>
      </div>
    </section>
  </div>`}const Ie=[["zip","Installable PWA","The packaged app with manifest, service worker and icons \u2014 host it anywhere.","package","download"],["source","Clean source","Readable project source with a README, ready for your own repo.","file-code","download"],["native","Native & store packaging","Capacitor (Android/iOS), Trusted Web Activity and desktop wrapper projects.","smartphone","download"],["supabase","Supabase backend","SQL schema with row-level security and edge functions generated from the app\u2019s data.","database","download"],["edge","Edge proxy","A Cloudflare Worker / Supabase function that keeps API keys off the client.","shield-check","download"],["github","Push to GitHub","Creates or updates a repository (needs a GitHub connection).","git-branch","remote"],["netlify","Deploy to Netlify","Publishes the PWA on https so anyone can install it (needs a Netlify connection).","globe","remote"]];function os({project:e}){const[t,$]=b(null),[i]=K(()=>M(`/api/projects/${e.id}/connectors`),[e.id]),[u,m]=b(""),[r,c]=E(async()=>{const a=await j(`/api/projects/${e.id}/share`,{});$(a),a.enabled&&F("success")},[e.id]),[p]=E(async()=>{await ye(`/api/projects/${e.id}/share`),$(null),P("Sharing stopped")},[e.id]),g=async(a,o)=>{m(a);try{if(o==="download"){const f=await We(`/api/projects/${e.id}/export/${a}`,{},`${e.slug}-${a}.zip`);P(`Saved ${f}`,{kind:"success"})}else if(a==="github"){const f=await he({title:"Push to GitHub",label:"Repository name",value:e.exports?.github?.repo?.split("/")[1]||e.slug});if(!f)return;const R=await j(`/api/projects/${e.id}/export/github`,{repo:f,private:!0});P(`Pushed to ${R.repo}`,{kind:"success",action:{label:"Open",onClick:()=>open(R.url,"_blank","noopener")}})}else if(a==="netlify"){const f=await j(`/api/projects/${e.id}/export/netlify`,{});P(`Deployed \u2014 ${f.url}`,{kind:"success",duration:9e3,action:{label:"Open",onClick:()=>open(f.url,"_blank","noopener")}})}F("success")}catch(f){f.quiet||ae(f),f.status===424&&P("Add the connection in Studio \u2192 Connections",{action:{label:"Open",onClick:()=>A("/studio/connections")}})}finally{m("")}},l=e.urls?.live,h=oe?Ie.filter(([,,,,a])=>a==="download"):Ie;return s`<div class="col gap-l">
    ${oe?s`<section class="glass pad-l edge col gap">
      <div class="section-head"><h3>Play and install</h3><${k} kind="ok" icon="check">PWA packaged</${k}></div>
      <p class="small muted" style="margin:0">Here it plays full screen inside the studio. To install it in Chrome as its own app, save <b>Installable PWA</b> below and host the folder on https (for example GitHub Pages), then open it in Chrome and choose Install.</p>
      <div class="row"><${d} kind="primary" icon="play" onClick=${()=>J(e)}>Play full screen</${d}></div>
    </section>`:s`<section class="glass pad-l edge col gap">
      <div class="section-head"><h3>Install as a standalone app</h3><${k} kind="ok" icon="check">PWA packaged</${k}></div>
      <ol class="small steps-list">
        <li>Open the live app in Google Chrome.</li>
        <li>Click the install icon <${x} name="download" size="s" /> in the address bar (or ⋮ → <i>Install app</i>; on Android: <i>Add to Home screen</i>).</li>
        <li>It launches in its own window, works offline and keeps its own data.</li>
      </ol>
      <div class="row gap-s wrap"><code class="mono small grow ellipsis">${l}</code>
        <${I} icon="copy" title="Copy link" onClick=${()=>Ce(l).then(()=>P("Link copied"))} />
        <${d} kind="primary" icon="play" onClick=${()=>J(e)}>Open</${d}></div>
    </section>`}

    ${oe?null:s`<section class="glass pad-l col gap">
      <div class="section-head"><h3>Share with friends</h3><${x} name="qr-code" /></div>
      ${t?.enabled?s`<div class="col center gap-s"><div class="qr" dangerouslySetInnerHTML=${{__html:t.qr}} /><code class="small mono">${t.url}</code><p class="tiny faint">${t.note}</p>
          <div class="row gap-s"><${d} size="sm" icon="copy" onClick=${()=>Ce(t.url).then(()=>P("Link copied"))}>Copy</${d}><${d} size="sm" kind="danger" icon="x" onClick=${p}>Stop sharing</${d}></div></div>`:t&&!t.enabled?s`<p class="small muted">${t.reason}</p><div class="row"><${d} size="sm" icon="settings" onClick=${()=>A("/settings?section=share")}>Sharing settings</${d}></div>`:s`<p class="small muted">Creates a private link and QR code that friends on your Wi-Fi can scan to play instantly.</p><div class="row"><${d} icon="qr-code" busy=${c} onClick=${r}>Show QR code</${d}></div>`}
    </section>`}

    <section class="glass pad-l">
      <div class="section-head"><h3>One-click export</h3></div>
      <div class="list">${h.map(([a,o,f,R,N])=>s`<button type="button" class="item" key=${a} disabled=${!!u} onClick=${()=>g(a,N)}>
        <${De} icon=${R} size="m" />
        <span class="grow" style="min-width:0"><b class="small">${o}</b><span class="tiny faint" style="display:block">${f}</span>
          ${a==="github"&&e.exports?.github?s`<span class="tiny muted">Last push: ${e.exports.github.repo}</span>`:null}
          ${a==="netlify"&&e.exports?.netlify?s`<span class="tiny muted">${e.exports.netlify.url}</span>`:null}</span>
        ${u===a?s`<span class="spinner" />`:s`<${x} name=${N==="download"?"download":"arrow-up-right"} size="s" />`}
      </button>`)}</div>
    </section>

    ${i?.connectors?.length?s`<section class="glass pad-l">
      <div class="section-head"><h3>Connected services</h3><${d} size="sm" kind="ghost" icon="plug" onClick=${()=>A("/studio/connections")}>Manage</${d}></div>
      <p class="tiny faint mb">Calls go through the studio’s secure proxy — keys never reach the browser.</p>
      ${i.connectors.map(a=>s`<div class="setting" key=${a.id}><div class="grow"><b class="small">${a.label}</b>${a.purpose?s`<div class="tiny faint">${a.purpose}</div>`:null}</div>
        <${k} kind=${a.connected?"ok":"warn"}>${a.connected?"Connected":"Not connected"}</${k}></div>`)}
    </section>`:null}
  </div>`}function rs({project:e}){const[t,$]=b(e.name),[i,u]=b(e.description||""),[m,r]=b((e.tags||[]).join(", ")),[c,p]=E(async(h={})=>{const a=await fe(`/api/projects/${e.id}`,{name:t,description:i,tags:m.split(",").map(o=>o.trim()).filter(Boolean),...h});Q("projects",q(a)),P("Saved",{kind:"success"})},[t,i,m]),[g,l]=E(async()=>{await me({title:`Delete ${e.name}?`,message:"Removes every version, its share link and automations. Installed copies keep working offline until uninstalled. This cannot be undone.",confirm:"Delete forever",danger:!0})&&(await ye(`/api/projects/${e.id}`),He("projects",e.id),P("Deleted"),A("/projects",{replace:!0}))},[e.id]);return s`<div class="col gap-l">
    <section class="glass pad-l col gap">
      <${H} label="Name"><input class="input" value=${t} maxlength="80" onInput=${h=>$(h.target.value)} /></${H}>
      <${H} label="Description"><textarea class="textarea" rows="3" value=${i} onInput=${h=>u(h.target.value)} /></${H}>
      <${H} label="Tags" hint="Comma separated"><input class="input" value=${m} onInput=${h=>r(h.target.value)} /></${H}>
      <div class="row"><span class="grow" /><${d} kind="primary" icon="save" busy=${p} onClick=${()=>c()}>Save</${d}></div>
    </section>
    <section class="glass pad-l">
      <div class="setting"><div class="grow"><b class="small">Favorite</b><div class="tiny faint">Pinned first in the gallery</div></div><${ve} on=${e.favorite} onChange=${h=>c({favorite:h})} /></div>
      <div class="setting"><div class="grow"><b class="small">Archived</b><div class="tiny faint">Hidden from the gallery, still installable</div></div><${ve} on=${e.archived} onChange=${h=>c({archived:h})} /></div>
      <div class="setting"><div class="grow"><b class="small">Origin</b><div class="tiny faint">${e.origin?.kind==="import"?"Imported PWA":e.ideaId?"Built from an idea":"Studio creation"} · created ${X(e.createdAt)}</div></div>
        ${e.ideaId?s`<${d} size="sm" kind="ghost" icon="lightbulb" onClick=${()=>A(`/ideas/${e.ideaId}`)}>Idea</${d}>`:null}</div>
      <div class="setting"><div class="grow"><b class="small">Launches</b><div class="tiny faint">From the gallery</div></div><b>${_e(e.launches||0)}</b></div>
    </section>
    <section class="glass pad-l" style="border-color:color-mix(in srgb,var(--bad) 30%,transparent)">
      <div class="row gap"><div class="grow"><b class="small">Delete creation</b><div class="tiny faint">Removes all versions and data from the studio</div></div>
        <${d} kind="danger" icon="trash-2" busy=${l} onClick=${g}>Delete</${d}></div>
    </section>
  </div>`}const Pe=[["preview","Preview","play"],["edit","AI edit","wand-sparkles"],["versions","Versions","history"],["code","Code","code-xml"],["qa","QA & Simulate","shield-check"],["ship","Ship","rocket"],["settings","Settings","settings"]];function Cs({id:e,query:t={}}){const $=le(a=>a.projects.find(o=>o.id===e)),i=le(a=>a.runs),[u,{error:m}]=K(()=>$?Promise.resolve(null):M(`/api/projects/${e}`).then(a=>(Q("projects",q(a)),a)),[e]),r=$||u&&q(u),c=Pe.some(([a])=>a===t.tab)?t.tab:"preview",[p,g]=Le(`project:${e}:draft`,"");if(te(()=>{t.fix&&r?.qa?.issues?.length&&(g(`Fix these QA findings:
${r.qa.issues.filter(a=>a.severity!=="minor").slice(0,8).map(a=>`- ${a.message}${a.file?` (${a.file})`:""}`).join(`
`)}`),_({fix:void 0}))},[t.fix,r?.id]),!r&&m)return s`<div class="view"><${D} icon="circle-alert" title="Creation not found"
    action=${s`<${d} onClick=${()=>A("/projects")}>All creations</${d}>`}>${m.message}</${D}></div>`;if(!r)return s`<div class="view"><div class="skeleton" style="height:60vh" /></div>`;const l=Object.values(i).find(a=>Qe(a)&&a.projectId===r.id),h=a=>{g(`On the element \`${a.selector}\`${a.text?` (\u201C${a.text.slice(0,80)}\u201D)`:""}: `),_({tab:"edit"})};return s`<div class="view wide">
    <div class="topbar">
      <${I} icon="arrow-left" title="Back" onClick=${()=>ke("/projects")} />
      <div class="grow" style="min-width:0">
        <h2 class="ellipsis">${r.name}</h2>
        <div class="tiny faint row gap-s"><${ge} mode=${r.mode} purpose=${r.purpose} /> ${Ae(r)}${r.currentVersion?` \xB7 v${r.currentVersion}`:""}</div>
      </div>
      <${I} icon="star" title=${r.favorite?"Unfavorite":"Favorite"} on=${r.favorite}
        onClick=${()=>fe(`/api/projects/${r.id}`,{favorite:!r.favorite}).then(a=>Q("projects",q(a))).catch(ae)} />
      ${r.currentVersion?s`<${d} kind="primary" size="sm" icon="play" onClick=${()=>J(r)}>Launch</${d}>`:null}
    </div>

    ${l?s`<button type="button" class="glass pad row gap item mb" onClick=${()=>A(`/run/${l.id}`)}>
      <div class="mascot-slot"><${Ve} run=${l} /></div>
      <span class="grow" style="min-width:0"><b class="small">${l.status==="waiting"?"Waiting for your answers":"Working on it\u2026"}</b><span class="tiny faint ellipsis" style="display:block">${l.title}</span></span>
      <${x} name="chevron-right" size="s" /></button>`:null}
    ${r.status==="failed"&&!l?s`<div class="glass pad small mb row gap-s" style="border-color:color-mix(in srgb,var(--bad) 40%,transparent)">
      <${x} name="circle-alert" size="s" /><span class="grow">The last run stopped before finishing.${r.currentVersion?" The previous version is still live.":""}</span>
      ${r.lastRunId?s`<${d} size="sm" onClick=${()=>A(`/run/${r.lastRunId}`)}>Details</${d}>`:null}</div>`:null}

    <div class="tabs" role="tablist">${Pe.map(([a,o,f])=>s`<button type="button" role="tab" key=${a} class=${c===a?"on":""} aria-selected=${c===a}
      onClick=${()=>{F("tap"),_({tab:a==="preview"?void 0:a,v:a==="preview"?t.v:void 0})}}><${x} name=${f} size="s" />${o}</button>`)}</div>

    ${!r.currentVersion&&!["settings"].includes(c)?s`<${D} icon="hammer" title=${r.status==="building"?"First build in progress":"Not built yet"}>
        ${r.status==="building"?"The live editor opens as soon as the first version is published.":"Build the idea to get a first version."}</${D}>`:c==="preview"?s`<${ts} project=${r} version=${Number(t.v)||null} onAsk=${h} />`:c==="edit"?s`<${is} project=${r} draft=${p} setDraft=${g} />`:c==="versions"?s`<${as} project=${r} />`:c==="code"?s`<${ns} project=${r} />`:c==="qa"?s`<${ls} project=${r} />`:c==="ship"?s`<${os} project=${r} />`:s`<${rs} project=${r} key=${r.id} />`}
  </div>`}export{Cs as ProjectStudio,ws as ProjectsGrid};
