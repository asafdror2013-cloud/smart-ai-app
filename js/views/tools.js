import{useEffect as K,useMemo as Se,useRef as _,useState as m}from"preact/hooks";import{html as e,Icon as R,IconButton as z,Button as p,Badge as re,Chip as Y,Segmented as X,Field as b,Switch as ce,Empty as P,Sheet as de,useAsync as ue,useAction as D,toast as Z,toastError as G,confirmDialog as pe}from"../ui/kit.js";import{VoiceCapture as $e}from"../ui/capture.js";import{ChamberLive as ze,FormatResult as Ae,ScanResult as Re}from"./results.js";import{get as me,post as L,patch as Me,del as ge,upload as ve,blobUrl as ee,runIdOf as te}from"../lib/api.js";import{useStore as F}from"../lib/store.js";import{navigate as J,back as T}from"../lib/router.js";import{MODES as ae,timeAgo as Oe,clock as Pe,isTouch as se}from"../lib/util.js";import{fx as N}from"../lib/sound.js";import{pickFiles as V,uploadImage as ie,compressImage as Ee,extractPalette as he,sampleVideoFrames as Te,uploadFrames as Ue,grabFrame as Be}from"../lib/media.js";const De=[{value:"auto",label:"Any",icon:"sparkles"},...Object.entries(ae).map(([i,r])=>({value:i,label:i==="automation"?"Auto":r.label.replace("Special ",""),icon:r.icon}))];function ne(i){return ue(()=>i?me(`/api/sessions/${i}`):Promise.resolve(null),[i])}function le({kind:i,to:r,title:$,describe:n}){const[g,{reload:a}]=ue(()=>me(`/api/sessions?kind=${i}&limit=20`),[i]),t=g?.sessions||[];if(!t.length)return null;const c=async o=>{await pe({title:"Delete this session?",confirm:"Delete",danger:!0})&&(await ge(`/api/sessions/${o.id}`).catch(G),a())};return e`<section class="section">
    <div class="section-head"><h3>${$}</h3><span class="tiny faint">${t.length}</span></div>
    <div class="list">${t.map(o=>e`<div class="item" key=${o.id} role="button" tabindex="0" onClick=${()=>J(r(o))}>
      <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${n(o)}</b><span class="tiny faint">${Oe(o.createdAt||o.updatedAt)}</span></span>
      <${z} icon="trash-2" size="s" title="Delete" onClick=${f=>{f.stopPropagation(),c(o)}} />
    </div>`)}</div>
  </section>`}function Ze({id:i}){const[r,{loading:$,error:n}]=ne(i),g=F(u=>r?.runId?u.chamber[r.runId]:null),a=F(u=>!!(r?.runId&&["queued","running","waiting"].includes(u.runs[r.runId]?.status))),t=F(u=>u.mode),[c,o]=m(""),[f,A]=m("auto"),[C,M]=m(4),[k,v]=m(2),[I,s]=m(!1),[h,S]=D(async()=>{const u=await L("/api/chamber",{prompt:c,mode:f,dreamers:C,rounds:k});N("whoosh"),J(`/run/${te(u)}`)},[c,f,C,k]);if(i){const u=g||r;return e`<div class="view">
      <div class="topbar"><${z} icon="arrow-left" title="Back" onClick=${()=>T("/studio/chamber")} /><h2 class="grow">Brainstorm</h2></div>
      ${n?e`<${P} icon="circle-alert" title="Session not found">${n.message}</${P}>`:$&&!u?e`<div class="skeleton" style="height:50vh" />`:e`<div class="col gap-l"><div class="glass pad"><div class="caps mb">Brief</div><p class="small">${u.prompt}</p></div>
              <${ze} session=${u} running=${a} /></div>`}
    </div>`}return e`<div class="view">
    <div class="topbar"><${z} icon="arrow-left" title="Back" onClick=${()=>T("/studio")} /><h1>Brainstorming Chamber</h1></div>
    <section class="glass pad-l edge col gap">
      <p class="small muted">No single generic guess: ${C} Dreamer agents pitch distinct angles in parallel, Critic agents challenge and fix every pitch${k>1?` across ${k} rounds`:""}, then a Synthesizer merges the strongest elements into one build-ready blueprint.</p>
      <textarea class="textarea" rows="3" placeholder="What should they invent? e.g. a business I can run from my phone, a co-op game for my friends… (leave empty for a surprise)" value=${c} onInput=${u=>o(u.target.value)} />
      ${I?e`<${$e} compact analyze=${!1} mode=${t} autoStart onResult=${u=>{o(E=>E?`${E.trim()} ${u.transcript}`:u.transcript),s(!1)}} />`:null}
      <${b} label="Build target"><${X} value=${f} onChange=${A} options=${De} /></${b}>
      <div class="grid-2">
        <${b} label=${`Dreamers \xB7 ${C}`}><input type="range" min="2" max="6" step="1" value=${C} onInput=${u=>M(Number(u.target.value))} /></${b}>
        <${b} label=${`Debate rounds \xB7 ${k}`}><input type="range" min="1" max="3" step="1" value=${k} onInput=${u=>v(Number(u.target.value))} /></${b}>
      </div>
      <div class="row gap-s"><${z} icon="mic" title="Dictate" on=${I} onClick=${()=>s(!I)} /><span class="grow" />
        <${p} kind="primary" size="lg" icon="swords" busy=${S} onClick=${h}>Open the chamber</${p}></div>
    </section>
    <${le} kind="chamber" title="Past debates" to=${u=>`/studio/chamber/${u.id}`} describe=${u=>u.blueprint?.title||u.prompt} />
  </div>`}function et({id:i}){const[r,{loading:$,error:n}]=ne(i),[g,a]=m(""),[t,c]=m([]),[o,f]=m(null),[A,C]=m(0),[M,k]=m(!1),[v,I]=m(null),[s,h]=m(""),S=F(l=>l.mode);K(()=>()=>o?.frames.forEach(l=>URL.revokeObjectURL(l.url)),[o]);const u=async()=>{const[l]=await V({accept:"video/*"});if(l){l.size>150*1024*1024&&Z("Large video: only sampled frames will be sent (audio needs a file under 150 MB).",{kind:"warn"}),C(.01);try{const w=await Te(l,{count:12,onProgress:C});f({file:l,...w,frames:w.frames.map(x=>({...x,url:URL.createObjectURL(x.blob)}))}),N("success")}catch(w){G(w)}finally{C(0)}}},[E,j]=D(async()=>{const l=await V({accept:"image/*",multiple:!0}),w=[];for(const x of l.slice(0,8-t.length))w.push(await ie(x));c(x=>[...x,...w].slice(0,8))},[t]),[Q,W]=D(async()=>{let l=null;if(o){h("Uploading video frames\u2026");const x=await Ue(o.frames);let q=null;o.file.size<=150*1024*1024&&(h("Uploading the recording for audio\u2026"),q=(await ve(o.file,o.file.type||"video/mp4").catch(()=>null))?.id||null),l={blobId:q,frames:x,durationSec:Math.round(o.duration*10)/10,name:o.file.name}}h("Starting\u2026");const w=await L("/api/format",{text:g,images:t.map(x=>x.id),video:l,transcript:v});J(`/run/${te(w)}`)},[g,t,o,v]),H=g.trim()||t.length||o||v?.transcript;return i?e`<div class="view">
    <div class="topbar"><${z} icon="arrow-left" title="Back" onClick=${()=>T("/studio/format")} /><h2 class="grow">Formatted blueprint</h2></div>
    ${n?e`<${P} icon="circle-alert" title="Session not found">${n.message}</${P}>`:$||!r?e`<div class="skeleton" style="height:50vh" />`:e`<${Ae} session=${r} />`}
  </div>`:e`<div class="view">
    <div class="topbar"><${z} icon="arrow-left" title="Back" onClick=${()=>T("/studio")} /><h1>Format Maker</h1></div>
    <p class="small muted mb">Drop in a screen recording with voiceover, a real-world clip, a photo or raw notes. The AI reads the visuals, audio and text to understand your intent, then writes a clean, ready-to-execute blueprint — model, design rules and core features — that you can send to the build pipeline in one tap.</p>
    <div class="col gap-l">
      <section class="glass pad-l col gap">
        <div class="section-head"><h3><${R} name="film" size="s" /> Video</h3>${o?e`<${re}>${Pe(o.duration)} · ${o.frames.length} frames</${re}>`:null}</div>
        ${A?e`<div class="col gap-s"><span class="small muted">Sampling frames…</span><div class="bar"><i style=${`width:${Math.round(A*100)}%`} /></div></div>`:o?e`<div class="thumbs">${o.frames.map(l=>e`<div class="thumb-img" key=${l.t}><img src=${l.url} alt=${`Frame at ${l.t}s`} /><span class="badge" style="position:absolute;left:4px;bottom:4px;height:18px;font-size:10px">${l.t}s</span></div>`)}</div>
              <div class="row gap-s"><span class="tiny faint grow ellipsis">${o.file.name}</span><${p} size="sm" kind="ghost" icon="x" onClick=${()=>f(null)}>Remove</${p}></div>`:e`<${p} icon="upload" onClick=${u}>Choose a video</${p}><p class="tiny faint">MP4, MOV or WebM. Audio is transcribed with Whisper when an OpenAI key is set; otherwise the frames and your notes are used.</p>`}
      </section>
      <section class="glass pad-l col gap">
        <div class="section-head"><h3><${R} name="images" size="s" /> Images</h3><span class="tiny faint">${t.length}/8</span></div>
        ${t.length?e`<div class="thumbs">${t.map(l=>e`<div class="thumb-img" key=${l.id}><img src=${l.url} alt="" />
          <button type="button" title="Remove" onClick=${()=>c(t.filter(w=>w.id!==l.id))}><${R} name="x" size="s" /></button></div>`)}</div>`:null}
        <div class="row gap-s"><${p} icon="image" busy=${j} disabled=${t.length>=8} onClick=${E}>Add images</${p}>
          ${se()?e`<${p} icon="camera" disabled=${t.length>=8} onClick=${async()=>{const[l]=await V({accept:"image/*",capture:"environment"});l&&c([...t,await ie(l)])}}>Photo</${p}>`:null}</div>
      </section>
      <section class="glass pad-l col gap">
        <div class="section-head"><h3><${R} name="type" size="s" /> Text & voice</h3></div>
        <textarea class="textarea" rows="5" placeholder="Paste raw, unstructured notes — fragments, lists, half-sentences are fine." value=${g} onInput=${l=>a(l.target.value)} />
        ${M?e`<${$e} compact analyze=${!1} mode=${S} autoStart onResult=${l=>{I({transcript:l.transcript,segments:l.segments||[]}),k(!1)}} />`:v?e`<div class="glass pad small"><div class="row between mb"><span class="caps">Voice note</span><${z} icon="x" size="s" title="Remove" onClick=${()=>I(null)} /></div>${v.transcript}</div>`:e`<${p} icon="mic" onClick=${()=>k(!0)}>Record a voice note</${p}>`}
      </section>
      <div class="col gap-s">
        ${W&&s?e`<p class="small muted row gap-s"><span class="spinner" />${s}</p>`:null}
        <${p} kind="primary" size="lg" block icon="wand-sparkles" busy=${W} disabled=${!H} onClick=${Q}>Format into a blueprint</${p}>
      </div>
    </div>
    <${le} kind="format" title="Past blueprints" to=${l=>`/studio/format/${l.id}`} describe=${l=>l.result?.title||"Blueprint"} />
  </div>`}function Le(i){const r=_(null);return K(()=>{if(!i)return;const $=n=>{r.current={alpha:n.alpha==null?null:Math.round(n.alpha),beta:n.beta==null?null:Math.round(n.beta),gamma:n.gamma==null?null:Math.round(n.gamma),heading:n.webkitCompassHeading!=null?Math.round(n.webkitCompassHeading):n.absolute&&n.alpha!=null?Math.round(360-n.alpha):null}};return addEventListener("deviceorientation",$),()=>removeEventListener("deviceorientation",$)},[i]),r}function tt({id:i}){const[r,{loading:$,error:n}]=ne(i),g=_(null),a=_(null),[t,c]=m("idle"),[o,f]=m(""),[A,C]=m("environment"),[M,k]=m(null),[v,I]=m([]),[s,h]=m(""),[S,u]=m("auto"),[E,j]=m(!1),Q=Le(E),[W,H]=m(!1),l=()=>{a.current?.getTracks().forEach(d=>d.stop()),a.current=null};K(()=>()=>{l()},[]);const w=_(v);w.current=v,K(()=>()=>w.current.forEach(d=>URL.revokeObjectURL(d.url)),[]);const x=async(d=A)=>{if(!navigator.mediaDevices?.getUserMedia){c("unsupported"),f(window.isSecureContext?"This browser has no camera access.":"The camera needs a secure (https) connection \u2014 open the studio via localhost or an https tunnel, or use \u201CUpload photos\u201D.");return}l(),c("starting");try{const y=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:d},width:{ideal:1920},height:{ideal:1080}},audio:!1});a.current=y;const O=g.current;O.srcObject=y,await O.play().catch(()=>{});const B=y.getVideoTracks()[0].getCapabilities?.()||{};k(B.torch?!1:null),c("live")}catch(y){c("denied"),f(y.name==="NotAllowedError"?"Camera permission was denied. Allow it in the browser\u2019s site settings, or upload photos instead.":`Could not start the camera (${y.message}).`)}},q=async()=>{try{if(typeof DeviceOrientationEvent<"u"&&typeof DeviceOrientationEvent.requestPermission=="function"&&await DeviceOrientationEvent.requestPermission()!=="granted"){Z("Motion sensors were not allowed");return}j(!0),N("toggle")}catch{Z("Motion sensors are not available here")}},fe=async()=>{const d=a.current?.getVideoTracks()[0];if(d)try{await d.applyConstraints({advanced:[{torch:!M}]}),k(!M)}catch{k(null)}},ye=async()=>{if(t!=="live"||v.length>=4)return;const d=await Be(g.current);I(y=>[...y,{blob:d,url:URL.createObjectURL(d)}]),H(!0),setTimeout(()=>H(!1),180),N("tap"),navigator.vibrate?.(12)},ke=async()=>{const d=await V({accept:"image/*",multiple:!0,capture:se()?"environment":void 0}),y=[];for(const O of d.slice(0,4-v.length)){const U=await Ee(O,{max:1280});y.push({blob:U,url:URL.createObjectURL(U)})}I(O=>[...O,...y].slice(0,4))},[we,Ce]=D(async()=>{const d=[];for(const oe of v)d.push((await ve(oe.blob,oe.blob.type||"image/jpeg")).id);const y=g.current,U=a.current?.getVideoTracks()[0]?.getSettings?.()||{},B=Q.current,xe={facing:U.facingMode||A,width:y?.videoWidth||void 0,height:y?.videoHeight||void 0,zoom:U.zoom||void 0,device:se()?"phone":"desktop",...B?{orientation:B,tilt:B.beta,heading:B.heading}:{}},Ie=await L("/api/scan",{images:d,note:s,sensors:xe,intent:S});l(),J(`/run/${te(Ie)}`)},[v,s,S,A]);return i?e`<div class="view">
    <div class="topbar"><${z} icon="arrow-left" title="Back" onClick=${()=>T("/studio/scan")} /><h2 class="grow">Scan</h2></div>
    ${n?e`<${P} icon="circle-alert" title="Scan not found">${n.message}</${P}>`:$||!r?e`<div class="skeleton" style="height:50vh" />`:e`<${Re} session=${r} />`}
  </div>`:e`<div class="view">
    <div class="topbar"><${z} icon="arrow-left" title="Back" onClick=${()=>{l(),T("/studio")}} /><h1>Camera Scanner</h1>
      ${t==="live"&&M!==null?e`<${z} icon="zap" title="Torch" on=${M} onClick=${fe} />`:null}
      ${t==="live"?e`<${z} icon="refresh-cw" title="Switch camera" onClick=${()=>{const d=A==="environment"?"user":"environment";C(d),x(d)}} />`:null}</div>
    <div class="scanner glass">
      <video ref=${g} playsinline muted autoplay style=${t==="live"?"":"display:none"} />
      ${t==="live"?e`<div class="scan-frame" />`:e`<div class="col center gap" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center">
          <${R} name="scan-eye" size="xl" class="accent" />
          <p class="small" style="color:rgba(255,255,255,.86);max-width:320px">${t==="starting"?"Starting the camera\u2026":o||"Point your phone at an object, a building or a real-world workflow. The AI reads its geometry, palette and logic."}</p>
          ${t!=="starting"?e`<${p} kind="primary" icon="camera" onClick=${()=>x()}>Start camera</${p}>`:e`<span class="spinner" />`}
        </div>`}
      ${W?e`<div style="position:absolute;inset:0;background:#fff;opacity:.55;pointer-events:none" />`:null}
      ${t==="live"?e`<button type="button" class="shutter" aria-label="Capture frame" disabled=${v.length>=4} onClick=${ye}><i /></button>`:null}
    </div>

    <div class="col gap-l mt-l">
      <div class="row gap-s wrap">
        ${v.map((d,y)=>e`<div class="thumb-img" key=${d.url}><img src=${d.url} alt=${`Frame ${y+1}`} /><button type="button" title="Remove" onClick=${()=>I(v.filter(O=>O!==d))}><${R} name="x" size="s" /></button></div>`)}
        ${v.length<4?e`<button type="button" class="thumb-img" style="display:grid;place-items:center;cursor:pointer;color:var(--text-3)" onClick=${ke} title="Upload photos"><${R} name="upload" /></button>`:null}
        <span class="tiny faint" style="align-self:center">${v.length}/4 frames · capture different angles for better geometry</span>
      </div>
      <${b} label="Transform into"><${X} value=${S} onChange=${u} options=${[{value:"auto",label:"Suggest",icon:"sparkles"},{value:"game",label:"3D world",icon:"gamepad-2"},{value:"app",label:"Ops app",icon:"layout-dashboard"},{value:"art",label:"Art",icon:"palette"},{value:"automation",label:"Worker",icon:"workflow"}]} /></${b}>
      <input class="input" placeholder="Optional note: “our café's order counter”, “this old bridge as a level”…" value=${s} onInput=${d=>h(d.target.value)} />
      <div class="setting"><div class="grow"><b class="small">Sensor fusion</b><div class="tiny faint">Adds device tilt and compass heading so the AI can reason about scale and perspective</div></div>
        <${ce} on=${E} onChange=${d=>d?q():j(!1)} /></div>
      <${p} kind="primary" size="lg" block icon="scan-eye" busy=${Ce} disabled=${!v.length} onClick=${we}>Analyze ${v.length?`${v.length} frame${v.length===1?"":"s"}`:""}</${p}>
    </div>
    <${le} kind="scan" title="Past scans" to=${d=>`/studio/scan/${d.id}`} describe=${d=>d.result?.subject||d.note||"Scan"} />
  </div>`}const be=[["all","All","layers"],["image","Images","image"],["link","Links","link"],["palette","Palettes","swatch-book"],["note","Notes","sticky-note"]];function Fe({palette:i,onChange:r}){return e`<div class="row gap-s wrap">
    ${i.map(($,n)=>e`<div class="col center gap-s" key=${n} style="gap:4px">
      <input type="color" class="swatch-input" style="width:42px;height:42px" value=${$} onInput=${g=>r(i.map((a,t)=>t===n?g.target.value:a))} />
      <button type="button" class="tiny faint" style="background:none;border:0;cursor:pointer;color:inherit" onClick=${()=>r(i.filter((g,a)=>a!==n))}>remove</button>
    </div>`)}
    ${i.length<12?e`<button type="button" class="swatch-input" style="width:42px;height:42px;display:grid;place-items:center;color:var(--text-3)" title="Add color" onClick=${()=>r([...i,"#7c9cff"])}><${R} name="plus" size="s" /></button>`:null}
  </div>`}function Ne({value:i=[],onChange:r}){return e`<div class="chips">${Object.entries(ae).map(([$,n])=>e`<${Y} key=${$} icon=${n.icon} on=${i.includes($)}
    onClick=${()=>r(i.includes($)?i.filter(g=>g!==$):[...i,$])}>${n.label}</${Y}>`)}</div>`}function Ve({item:i,onClose:r}){const $=!i?.id,[n,g]=m(i?.kind||"image"),[a,t]=m({title:"",note:"",url:"",blobId:null,palette:[],tags:[],modes:[],pinned:!0,siteName:"",description:"",...i||{}}),c=s=>t(h=>({...h,...s})),[o,f]=m(""),A=async()=>{const[s]=await V({accept:"image/*"});if(s){f("Uploading\u2026");try{const h=await ie(s);f("Extracting palette\u2026");const S=await he(h.url,6).catch(()=>[]);c({blobId:h.id,palette:S.length?S:a.palette,title:a.title||s.name.replace(/\.[^.]+$/,"")})}catch(h){G(h)}finally{f("")}}},C=async()=>{f("Fetching preview\u2026");try{const s=await L("/api/capture/link",{url:a.url}),h=s.blobId?await he(ee(s.blobId),6).catch(()=>[]):[];s.themeColor&&!h.includes(s.themeColor.toLowerCase())&&h.unshift(s.themeColor.toLowerCase()),c({url:s.url,title:a.title||s.title,description:s.description,siteName:s.siteName,blobId:s.blobId||a.blobId,palette:h.slice(0,8)})}catch(s){G(s)}finally{f("")}},[M,k]=D(async()=>{const s={kind:n,title:a.title,note:a.note,url:n==="link"?a.url:a.url||void 0,blobId:a.blobId,palette:a.palette,tags:a.tags,modes:a.modes,pinned:a.pinned,siteName:a.siteName,description:a.description};$?await L("/api/vault",s):await Me(`/api/vault/${i.id}`,s),N("success"),r()},[n,a]),[v,I]=D(async()=>{await pe({title:"Remove from the vault?",confirm:"Remove",danger:!0})&&(await ge(`/api/vault/${i.id}`),r())},[i?.id]);return e`<${de} title=${$?"Add inspiration":a.title||"Inspiration"} icon="swatch-book" onClose=${r} tall
    footer=${e`<div class="row gap-s">${$?null:e`<${p} kind="danger" icon="trash-2" busy=${I} onClick=${v}>Remove</${p}>`}<span class="grow" />
      <${p} kind="primary" icon="save" busy=${k} disabled=${!!o} onClick=${M}>${$?"Save to vault":"Save"}</${p}></div>`}>
    <div class="col gap">
      ${$?e`<${X} value=${n} onChange=${g} options=${be.slice(1).map(([s,h,S])=>({value:s,label:h,icon:S}))} />`:null}
      ${n==="image"||a.blobId?e`<div class="vault-card glass" onClick=${n==="image"?A:void 0}>
          ${a.blobId?e`<div class="vimg" style=${`background-image:url(${ee(a.blobId)})`} />`:e`<div class="vimg" style="display:grid;place-items:center"><div class="col center gap-s"><${R} name="image" size="xl" /><span class="small muted">Tap to choose an image</span></div></div>`}
        </div>`:null}
      ${n==="link"?e`<div class="row gap-s"><input class="input grow" type="url" placeholder="https://…" value=${a.url} onInput=${s=>c({url:s.target.value})} />
          <${p} icon="download" busy=${o==="Fetching preview\u2026"} disabled=${!/^https?:\/\//.test(a.url)} onClick=${C}>Fetch</${p}></div>
          ${a.description?e`<p class="small muted">${a.siteName?e`<b>${a.siteName}</b> · `:null}${a.description}</p>`:null}`:null}
      ${o?e`<p class="small muted row gap-s"><span class="spinner" />${o}</p>`:null}
      <${b} label="Title"><input class="input" value=${a.title} onInput=${s=>c({title:s.target.value})} /></${b}>
      <${b} label="Palette" hint=${n==="image"||n==="link"?"Extracted automatically \u2014 tweak freely":"Pick the colors the AI should design with"}><${Fe} palette=${a.palette} onChange=${s=>c({palette:s})} /></${b}>
      ${a.palette.length?e`<div class="palette">${a.palette.map(s=>e`<i key=${s} style=${`background:${s}`} title=${s} />`)}</div>`:null}
      <${b} label="What to take from it"><textarea class="textarea" rows="3" placeholder="e.g. the glassy cards and soft neon glow; the chunky pixel font" value=${a.note} onInput=${s=>c({note:s.target.value})} /></${b}>
      <${b} label="Use for"><${Ne} value=${a.modes} onChange=${s=>c({modes:s})} /></${b}>
      <${b} label="Tags" hint="Comma separated"><input class="input" value=${(a.tags||[]).join(", ")} onInput=${s=>c({tags:s.target.value.split(",").map(h=>h.trim()).filter(Boolean)})} /></${b}>
      <div class="setting"><div class="grow"><b class="small">Always guide the AI</b><div class="tiny faint">Pinned references steer every new build’s palette and style (for the modes above, or all if none)</div></div>
        <${ce} on=${a.pinned} onChange=${s=>c({pinned:s})} /></div>
    </div>
  </${de}>`}function at(){const i=F(t=>t.vault),[r,$]=m("all"),[n,g]=m(null),a=Se(()=>i.filter(t=>r==="all"||t.kind===r),[i,r]);return e`<div class="view">
    <div class="topbar"><${z} icon="arrow-left" title="Back" onClick=${()=>T("/studio")} /><h1>Inspiration Vault</h1>
      <${p} size="sm" kind="primary" icon="plus" onClick=${()=>g({})}>Add</${p}></div>
    <p class="small muted mb">Reference images, links and palettes that guide the AI’s colors and visual style. Pinned items apply to every build; others can be attached per idea.</p>
    <div class="chips mb">${be.map(([t,c,o])=>e`<${Y} key=${t} on=${r===t} icon=${o} onClick=${()=>$(t)}>${c}</${Y}>`)}</div>
    ${a.length?e`<div class="p-grid">${a.map(t=>e`<div class="vault-card glass" key=${t.id} role="button" tabindex="0" onClick=${()=>g(t)}>
        ${t.blobId?e`<div class="vimg" style=${`background-image:url(${ee(t.blobId)})`} />`:t.palette?.length?e`<div class="vimg" style="display:flex">${t.palette.map(c=>e`<i key=${c} style=${`flex:1;background:${c}`} />`)}</div>`:e`<div class="vimg" style="display:grid;place-items:center;color:var(--text-3)"><${R} name=${t.kind==="link"?"link":"sticky-note"} size="xl" /></div>`}
        <div class="vbody">
          <div class="row gap-s"><b class="small grow ellipsis">${t.title||t.siteName||(t.note||"").slice(0,40)||"Untitled"}</b>${t.pinned?e`<${R} name="pin" size="s" />`:null}</div>
          ${t.palette?.length&&t.blobId?e`<div class="palette mt" style="height:12px">${t.palette.map(c=>e`<i key=${c} style=${`background:${c}`} />`)}</div>`:null}
          <div class="tiny faint mt">${t.kind}${t.modes?.length?` \xB7 ${t.modes.map(c=>ae[c]?.label).join(", ")}`:""}</div>
        </div>
      </div>`)}</div>`:e`<${P} icon="swatch-book" title=${i.length?"Nothing of this kind":"Your vault is empty"}
          action=${e`<${p} kind="primary" icon="plus" onClick=${()=>g({})}>Add inspiration</${p}>`}>Save screenshots, mood images, links and palettes you love.</${P}>`}
    ${n?e`<${Ve} item=${n.id?n:null} onClose=${()=>g(null)} />`:null}
  </div>`}export{Ze as Chamber,et as FormatMaker,tt as Scanner,at as Vault};
