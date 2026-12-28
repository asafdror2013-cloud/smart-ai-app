import{useEffect as T,useMemo as F,useRef as O,useState as C}from"preact/hooks";import{html as s,Icon as M,IconButton as Q,Button as m,Badge as k,Chip as L,Segmented as U,Sheet as X,Markdown as Z,useAction as A,useKept as V,toast as _,toastError as ss,confirmDialog as ds}from"../ui/kit.js";import{ModelPreview as ps}from"./results.js";import{BeatsView as $s}from"./side-beats.js";import{post as E,del as us,blobUrl as es,runIdOf as ms}from"../lib/api.js";import{useStore as G}from"../lib/store.js";import{navigate as W}from"../lib/router.js";import{clock as N,copyText as gs,timeAgo as hs}from"../lib/util.js";import{withUrls as vs}from"../lib/live.js";import{fx as R,timerTone as Y}from"../lib/sound.js";import{resumeTimer as bs}from"../lib/voice-intents.js";import{launchProject as fs}from"../ui/gallery.js";import{saveBlob as ys}from"../lib/claude.js";const j=({items:e,icon:c="dot"})=>e?.length?s`<ul class="plain-list">${e.map(a=>s`<li><${M} name=${c} size="s" /><span>${a}</span></li>`)}</ul>`:null,ks=({colors:e})=>s`<div class="swatches">${e.filter(Boolean).map(c=>s`<i style=${`background:${c}`} title=${c} />`)}</div>`,q=async(e,c="Copied")=>{await gs(e)&&_(c,{kind:"success",duration:1600})};function as({info:e,title:c="Scan to open"}){return e?e.enabled?s`<div class="glass pad-l center col gap">
    <span class="caps">${c}</span>
    <div class="qr" dangerouslySetInnerHTML=${{__html:e.qr}} />
    <button type="button" class="linkish small mono" onClick=${()=>q(e.url,"Link copied")}>${e.url}</button>
    ${e.note?s`<p class="tiny faint">${e.note}</p>`:null}
  </div>`:s`<div class="glass pad small muted row gap"><${M} name="qr-code" size="s" /><span class="grow">${e.reason}</span><${m} size="sm" onClick=${()=>W("/settings?section=share")}>Sharing settings</${m}></div>`:null}function ws(e){T(()=>{if(!e||!navigator.wakeLock)return;let c=null,a=!1;return navigator.wakeLock.request("screen").then(l=>{a?l.release():c=l}).catch(()=>{}),()=>{a=!0,c?.release().catch(()=>{})}},[e])}function ns(e,c){if(!(!c||!e||!window.speechSynthesis))try{speechSynthesis.cancel();const a=new SpeechSynthesisUtterance(e);a.rate=1.05,speechSynthesis.speak(a)}catch{}}const H="smartai.timer:";function ls(e,{onPhase:c,onDone:a,keepKey:l=null}={}){const[n,o]=C(0),[p,r]=C(e[0]?.seconds||0),[i,d]=C(null),[h,g]=C(!1),[,t]=C(0),y=O(""),$=O({});$.current={onPhase:c,onDone:a};const v=i?Math.max(0,(i-Date.now())/1e3):p,b=(w,f)=>{if(w>=e.length){d(null),o(e.length-1),r(0),g(!0),$.current.onDone?.();return}const u=Math.max(0,w);o(u),g(!1),f?d(Date.now()+e[u].seconds*1e3):(d(null),r(e[u].seconds)),$.current.onPhase?.(e[u],u)};T(()=>{if(!i)return;const w=setInterval(()=>{const f=(i-Date.now())/1e3;if(f<=0){Y("bell"),b(n+1,!0);return}const u=Math.ceil(f);u<=3&&y.current!==`${n}:${u}`&&(y.current=`${n}:${u}`,Y("beep")),t(S=>S+1)},200);return()=>clearInterval(w)},[i,n]),T(()=>{let w=null;if(l)try{w=bs(JSON.parse(localStorage.getItem(H+l)||"null"),e)}catch{w=null}if(w){o(w.idx),d(w.endAt),g(w.done),r(w.pausedLeft);return}o(0),d(null),g(!1),r(e[0]?.seconds||0)},[e,l]),T(()=>{if(l)try{!i&&!h&&n===0&&p>=(e[0]?.seconds||0)-.01?localStorage.removeItem(H+l):localStorage.setItem(H+l,JSON.stringify({n:e.length,total:e.reduce((f,u)=>f+u.seconds,0),idx:n,endAt:i,pausedLeft:p,done:h,at:Date.now()}))}catch{}},[n,i,p,h,l]),ws(!!i);const x=e.reduce((w,f)=>w+f.seconds,0);return{idx:n,left:v,done:h,running:!!i,phase:e[n],total:x,elapsed:e.slice(0,n).reduce((w,f)=>w+f.seconds,0)+((e[n]?.seconds||0)-v),toggle(){if(i){r(v),d(null);return}if(h){b(0,!0);return}n===0&&v>=(e[0]?.seconds||0)-.01&&$.current.onPhase?.(e[0],0),d(Date.now()+v*1e3)},next:()=>b(n+1,!!i),prev:()=>b(n-1,!!i),reset(){d(null),o(0),g(!1),r(e[0]?.seconds||0)}}}function K({value:e,size:c=230,stroke:a=6,children:l,cls:n=""}){const o=(c-a)/2,p=2*Math.PI*o;return s`<div class=${`ring-wrap ${n}`} style=${`width:${c}px;height:${c}px`}>
    <svg width=${c} height=${c} class="ring-progress" aria-hidden="true">
      <circle cx=${c/2} cy=${c/2} r=${o} fill="none" stroke="var(--line)" stroke-width=${a} />
      <circle cx=${c/2} cy=${c/2} r=${o} fill="none" stroke="var(--ring, var(--accent))" stroke-width=${a} stroke-linecap="round"
        stroke-dasharray=${p} stroke-dashoffset=${p*(1-Math.max(0,Math.min(1,e)))} style="transition: stroke-dashoffset .25s linear" />
    </svg>
    <div class="ring-inner">${l}</div>
  </div>`}function xs({session:e}){const c=e.result||{},a=e.extra||{},l=G(d=>d.projects.find(h=>h.id===a.projectId)),n=vs(l),[o,p]=C(null),[r,i]=A(async()=>p(await E(`/api/projects/${a.projectId}/share`)),[a.projectId]);return T(()=>{l?.share&&r()},[l?.id]),s`<div class="col gap-l">
    <div class="glass pad-l col gap impressive-head">
      <div class="row between wrap gap"><${k} kind="accent" icon="zap">${a.label||c.template}</${k}>${c.vibe?s`<${k}>${c.vibe}</${k}>`:null}</div>
      <b class="display" style="font-size:24px">${c.title}</b>
      ${c.tagline?s`<p class="muted" style="margin:0">${c.tagline}</p>`:null}
      <${ks} colors=${c.palette||[]} />
    </div>
    ${n?.urls?s`<div class="impressive-stage"><iframe src=${n.urls.preview} title=${c.title} allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope" loading="lazy" /></div>`:l===void 0&&a.projectId?s`<div class="glass pad small muted">The project for this showpiece was deleted.</div>`:null}
    ${n?.urls?s`<div class="row">
      <${m} block kind="primary" icon="play" onClick=${()=>fs(n)}>Play full screen</${m}>
      <${m} block icon="sliders-horizontal" onClick=${()=>W(`/projects/${n.id}`)}>Tweak in studio</${m}>
    </div>`:null}
    ${n?.urls&&!o?s`<${m} block icon="qr-code" busy=${i} onClick=${r}>Show a QR code for friends</${m}>`:null}
    <${as} info=${o} title="Scan to play" />
  </div>`}function Cs({session:e,saveState:c}){const a=e.result||{},l=a.quiz||[],n=e.state?.quiz?.answers||{},o=a.steps||[],[p,r]=V(`tutor:${e.id}:shown`,1),[i,d]=V(`tutor:${e.id}:answer`,!1),[h,g]=V(`tutor:${e.id}:open`,{}),t=Object.keys(n).length,y=Object.entries(n).filter(([v,b])=>l[v]?.answer===b).length,$=(v,b)=>{if(n[v]!=null)return;const x={...n,[v]:b};R(l[v].answer===b?"success":"error"),c({quiz:{answers:x,correct:Object.entries(x).filter(([w,f])=>l[w]?.answer===f).length,total:l.length,at:new Date().toISOString()}})};return s`<div class="col gap-l">
    <div class="glass pad-l col gap">
      <div class="row gap-s wrap">${a.subject?s`<${k} kind="accent">${a.subject}</${k}>`:null}${a.level?s`<${k}>${a.level}</${k}>`:null}</div>
      ${a.problem?s`<div class="problem"><${Z} text=${a.problem} /></div>`:null}
      ${a.concept?s`<p class="small muted" style="margin:0"><${M} name="lightbulb" size="s" /> ${a.concept}</p>`:null}
    </div>

    ${o.length?s`<section class="col gap">
      <div class="row between"><span class="caps">Step by step</span>${p<o.length?s`<button type="button" class="linkish small" onClick=${()=>r(o.length)}>Show all</button>`:null}</div>
      <ol class="steps-list">${o.slice(0,p).map((v,b)=>s`<li class="glass pad step-card" key=${b}>
        <b class="small">${b+1}. ${v.title}</b>
        <p class="small" style="margin:6px 0 0">${v.explanation}</p>
        ${v.work?s`<pre class="work">${v.work}</pre>`:null}
      </li>`)}</ol>
      ${p<o.length?s`<${m} block icon="chevron-down" onClick=${()=>{R("tap"),r(p+1)}}>Next step (${p+1}/${o.length})</${m}>`:null}
    </section>`:null}

    ${a.answer?s`<div class="glass pad col gap answer-card">
      ${i||p>=o.length?s`<span class="caps">Answer</span><div class="small"><${Z} text=${a.answer} /></div>${a.check?s`<p class="tiny muted" style="margin:0"><${M} name="check-check" size="s" /> ${a.check}</p>`:null}`:s`<${m} block icon="eye" onClick=${()=>d(!0)}>Reveal the answer</${m}>`}
    </div>`:null}

    ${a.mistakes?.length||a.review?.length?s`<div class="grid-2">
      ${a.mistakes?.length?s`<div class="glass pad"><span class="caps">Watch out for</span><${j} items=${a.mistakes} icon="triangle-alert" /></div>`:null}
      ${a.review?.length?s`<div class="glass pad"><span class="caps">Review</span><${j} items=${a.review} icon="book-open" /></div>`:null}
    </div>`:null}

    ${l.length?s`<section class="col gap">
      <div class="row between"><span class="caps">Quiz</span><span class="small mono">${y}/${l.length}${t===l.length?" \xB7 done":""}</span></div>
      ${l.map((v,b)=>{const x=n[b];return s`<div class="glass pad col gap" key=${b}>
          <b class="small">${b+1}. ${v.q}</b>
          <div class="col gap-s">${v.choices.map((w,f)=>s`<button type="button" key=${f} class=${`btn quiz-choice ${x!=null&&f===v.answer?"right":""} ${x===f&&f!==v.answer?"wrong":""}`}
            disabled=${x!=null} onClick=${()=>$(b,f)}>${w}</button>`)}</div>
          ${x!=null&&v.why?s`<p class="tiny muted" style="margin:0"><${M} name=${x===v.answer?"circle-check":"circle-x"} size="s" /> ${v.why}</p>`:null}
        </div>`})}
      ${t?s`<${m} icon="rotate-ccw" onClick=${()=>c({quiz:null})}>Retake the quiz</${m}>`:null}
    </section>`:null}

    ${a.practice?.length?s`<section class="col gap">
      <span class="caps">Practice</span>
      ${a.practice.map((v,b)=>s`<div class="glass pad col gap-s" key=${b}>
        <b class="small">${v.q}</b>
        <div class="row gap-s">
          <${L} on=${h[`h${b}`]} icon="lightbulb" onClick=${()=>g({...h,[`h${b}`]:!h[`h${b}`]})}>Hint</${L}>
          <${L} on=${h[`a${b}`]} icon="eye" onClick=${()=>g({...h,[`a${b}`]:!h[`a${b}`]})}>Answer</${L}>
        </div>
        ${h[`h${b}`]?s`<p class="small muted" style="margin:0">${v.hint}</p>`:null}
        ${h[`a${b}`]?s`<p class="small" style="margin:0"><b>${v.answer}</b></p>`:null}
      </div>`)}
    </section>`:null}
  </div>`}const Ss={warmup:"Warm-up",work:"Work",rest:"Rest",cooldown:"Cool-down"};function Ms({timeline:e,onComplete:c,autoStart:a=!1,remote:l=!1,keepKey:n=null}){const o=e?.segments||[],[p,r]=C(!0),d=ls(o,{keepKey:n,onPhase:$=>ns($.kind==="work"?`${$.label}.${$.rounds>1?` Round ${$.round} of ${$.rounds}.`:""} ${($.exercises||[]).map(v=>v.name).join(", ")}`:$.kind==="rest"?"Rest":$.label,p),onDone:()=>{ns("Session complete. Great work.",p),R("success"),c?.()}}),h=O(d);h.current=d;const g=O(!1);if(T(()=>{!a||g.current||!o.length||(g.current=!0,h.current.running||h.current.toggle())},[a,o.length]),T(()=>{if(!l)return;const $=v=>{const b=h.current,x=v.detail;x==="pause"&&b.running||x==="resume"&&!b.running?b.toggle():x==="next"?b.next():x==="prev"?b.prev():x==="restart"&&(b.reset(),setTimeout(()=>h.current.toggle(),0))};return addEventListener("smartai:timer",$),()=>removeEventListener("smartai:timer",$)},[l]),!o.length)return null;const t=d.phase,y=o[d.idx+1];return s`<div class="glass pad-l col gap center">
    <div class=${`timer-face ${t.kind==="work"?"work":t.kind==="rest"?"rest":""}`} style=${`--ring:${t.kind==="work"?"var(--accent)":t.kind==="rest"?"var(--text-3)":"var(--text-2)"}`}>
      <${K} value=${t.seconds?1-d.left/t.seconds:0}>
        <span class="caps">${Ss[t.kind]}${t.kind==="work"&&t.rounds>1?` \xB7 Round ${t.round}/${t.rounds}`:""}</span>
        <span class="big" role="timer" aria-live="off">${N(Math.ceil(d.left))}</span>
        <b class="small ellipsis" style="max-width:180px">${d.done?"Done!":t.label}</b>
      </${K}>
    </div>
    ${t.kind==="work"&&t.exercises?.length?s`<div class="col gap-s" style="width:100%">${t.exercises.map($=>s`<div class="row gap small"><b class="grow">${$.name}</b><span class="mono tiny">${$.reps}</span></div>${$.cue?s`<p class="tiny faint" style="margin:-4px 0 4px">${$.cue}</p>`:null}`)}</div>`:t.cue?s`<p class="small muted">${t.cue}</p>`:null}
    <div class="row gap center">
      <${Q} icon="skip-back" title="Previous" onClick=${d.prev} disabled=${d.idx===0} />
      <button type="button" class=${`play-btn big ${d.running?"on":""}`} onClick=${d.toggle} aria-label=${d.running?"Pause":"Start"}><${M} name=${d.running?"pause":"play"} size="l" /></button>
      <${Q} icon="skip-forward" title="Next" onClick=${d.next} />
    </div>
    <div class="bar" style="width:100%"><i style=${`width:${Math.round(d.elapsed/Math.max(1,d.total)*100)}%`} /></div>
    <div class="row between" style="width:100%">
      <span class="tiny faint">${N(d.elapsed)} / ${N(d.total)}</span>
      <span class="tiny faint">${y?`Next: ${y.kind==="rest"?"Rest":y.label}`:"Last segment"}</span>
    </div>
    <div class="row gap-s">
      <${L} on=${p} icon="megaphone" onClick=${()=>r(!p)}>Voice cues</${L}>
      <${L} icon="rotate-ccw" onClick=${d.reset}>Restart</${L}>
    </div>
  </div>`}function zs({session:e}){const c=e.result||{},a=e.input?.frames||[],[l,n]=C(null),o=i=>{const d=/^(\d+):(\d{1,2})$/.exec(String(i||"").trim());return d?Number(d[1])*60+Number(d[2]):null},p=i=>i==null||!a.length?null:a.reduce((d,h,g)=>Math.abs(h.t-i)<Math.abs(a[d].t-i)?g:d,0),r=Math.max(0,Math.min(10,Number(c.score)||0));return s`<div class="col gap-l">
    <div class="glass pad-l row gap">
      <div class="score-big"><b>${r.toFixed(r%1?1:0)}</b><span class="tiny faint">/10</span></div>
      <div class="col gap-s grow"><b>${c.technique}</b><p class="small muted" style="margin:0">${c.summary}</p></div>
    </div>
    ${a.length?s`<div class="thumbs filmstrip">${a.map((i,d)=>s`<button type="button" key=${d} class=${`thumb-img ${l===d?"on":""}`} onClick=${()=>n(d)}><img src=${es(i.blobId)} alt=${`Frame at ${N(i.t)}`} /><span class="thumb-t">${N(i.t)}</span></button>`)}</div>`:null}
    ${l!=null&&a[l]?s`<img class="frame-focus" src=${es(a[l].blobId)} alt="" />`:null}
    ${c.strengths?.length?s`<div class="glass pad"><span class="caps">Strengths</span><${j} items=${c.strengths} icon="circle-check" /></div>`:null}
    ${c.issues?.length?s`<section class="col gap"><span class="caps">Fix these</span>
      ${c.issues.map((i,d)=>s`<button type="button" class="glass pad col gap-s issue-card" key=${d} onClick=${()=>n(p(o(i.t)))}>
        <div class="row gap"><${k} kind="accent">${i.t||"\u2014"}</${k}><b class="small grow">${i.issue}</b></div>
        <p class="small" style="margin:0"><${M} name="wrench" size="s" /> ${i.fix}</p>
        ${i.drill?s`<p class="tiny muted" style="margin:0"><${M} name="dumbbell" size="s" /> ${i.drill}</p>`:null}
      </button>`)}
    </section>`:null}
    ${c.drills?.length?s`<div class="glass pad"><span class="caps">Drills</span><${j} items=${c.drills} icon="dumbbell" /></div>`:null}
    ${c.limits?s`<p class="tiny faint"><${M} name="info" size="s" /> ${c.limits}</p>`:null}
  </div>`}function Ds({session:e,saveState:c}){if(e.extra?.clip||e.mode==="clip")return s`<${zs} session=${e} />`;const a=e.result||{},l=e.state?.completed||[],n=e.extra?.timeline,o=(p,r)=>r?.length?s`<div class="glass pad col gap-s"><span class="caps">${p}</span>${r.map(i=>s`<div class="row gap small"><span class="grow">${i.name}</span><span class="mono tiny">${i.seconds?N(i.seconds):""}</span></div>`)}</div>`:null;return s`<div class="col gap-l">
    <div class="row gap-s wrap">${a.discipline?s`<${k} kind="accent">${a.discipline}</${k}>`:null}${a.focus?s`<${k}>${a.focus}</${k}>`:null}${a.level?s`<${k}>${a.level}</${k}>`:null}${n?s`<${k} icon="timer">${N(n.totalSec)}</${k}>`:null}${l.length?s`<${k} icon="flame">${l.length}× done</${k}>`:null}</div>
    <${Ms} timeline=${n} keepKey=${e.id} onComplete=${()=>c({completed:[...l,{at:new Date().toISOString(),totalSec:n?.totalSec||0}].slice(-60)})} />
    ${o("Warm-up",a.warmup)}
    ${(a.blocks||[]).map((p,r)=>s`<div class="glass pad col gap-s" key=${r}>
      <div class="row between"><b class="small">${p.name}</b><span class="tiny faint mono">${p.rounds} × ${N(p.workSec)} / ${N(p.restSec)} rest</span></div>
      ${(p.exercises||[]).map(i=>s`<div class="col" style="gap:0"><div class="row gap small"><span class="grow">${i.name}</span><span class="mono tiny">${i.reps}</span></div>${i.cue?s`<span class="tiny faint">${i.cue}</span>`:null}</div>`)}
    </div>`)}
    ${o("Cool-down",a.cooldown)}
    ${a.safety?.length?s`<div class="glass pad"><span class="caps">Safety</span><${j} items=${a.safety} icon="shield-alert" /></div>`:null}
  </div>`}const ts={school:"School",training:"Training",gaming:"Gaming",building:"Building",rest:"Rest",meal:"Meals",social:"Social",other:"Other"},is=e=>{const c=/^(\d{1,2}):(\d{2})$/.exec(String(e||""));return c?Number(c[1])*60+Number(c[2]):null},Rs=()=>{const e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`};function Is({sprint:e,sprints:c}){const[a,l]=C(0),n=c[a]?.cycles||e.cycles||4,o=F(()=>{const i=[];for(let d=1;d<=n;d++)i.push({kind:"focus",label:`Focus ${d}/${n}`,seconds:e.focusMin*60}),i.push(d<n?{kind:"break",label:"Short break",seconds:e.breakMin*60}:{kind:"long",label:"Long break",seconds:e.longBreakMin*60});return i},[n,e.focusMin,e.breakMin,e.longBreakMin]),p=ls(o,{onDone:()=>R("success")}),r=p.phase;return s`<div class="glass pad-l col gap center">
    <div class="row between" style="width:100%"><span class="caps">Focus sprints</span><span class="tiny faint mono">${e.focusMin}/${e.breakMin} × ${n}</span></div>
    ${c.length?s`<select class="select" value=${a} onChange=${i=>l(Number(i.target.value))} aria-label="Sprint block">${c.map((i,d)=>s`<option value=${d}>${i.title} · ${i.start}–${i.end} (${i.cycles}×)</option>`)}</select>`:null}
    <div class="timer-face" style=${`--ring:${r.kind==="focus"?"var(--accent)":"var(--text-3)"}`}>
      <${K} value=${r.seconds?1-p.left/r.seconds:0} size=${200}>
        <span class="caps">${r.label}</span><span class="big" role="timer" style="font-size:52px">${N(Math.ceil(p.left))}</span>
      </${K}>
    </div>
    <div class="row gap center">
      <${Q} icon="rotate-ccw" title="Restart" onClick=${p.reset} />
      <button type="button" class=${`play-btn big ${p.running?"on":""}`} onClick=${p.toggle} aria-label=${p.running?"Pause":"Start"}><${M} name=${p.running?"pause":"play"} size="l" /></button>
      <${Q} icon="skip-forward" title="Skip" onClick=${p.next} />
    </div>
  </div>`}function Ts({session:e,saveState:c}){const a=e.result||{},l=e.extra||{},n=new Set(e.state?.done||[]),[,o]=C(0);T(()=>{const g=setInterval(()=>o(t=>t+1),6e4);return()=>clearInterval(g)},[]);const p=!a.date||a.date===Rs(),r=new Date().getHours()*60+new Date().getMinutes(),i=Object.entries(l.totals||{}).sort((g,t)=>t[1]-g[1]),d=Math.max(1,...i.map(([,g])=>g)),h=g=>{const t=new Set(n);t.has(g)?t.delete(g):t.add(g),R("toggle"),c({done:[...t]})};return s`<div class="col gap-l">
    ${a.summary?s`<p class="muted" style="margin:0">${a.summary}</p>`:null}
    ${a.priorities?.length?s`<div class="glass pad"><span class="caps">Top priorities</span><ol class="prio-list">${a.priorities.map(g=>s`<li>${g}</li>`)}</ol></div>`:null}
    ${l.overlaps?.length?s`<div class="glass pad small warn"><${M} name="triangle-alert" size="s" /> Overlaps: ${l.overlaps.join(" \xB7 ")}</div>`:null}
    <section class="col gap-s">
      <div class="row between"><span class="caps">Your day</span><span class="tiny faint">${n.size}/${(a.blocks||[]).length} done</span></div>
      ${(a.blocks||[]).map((g,t)=>{const y=is(g.start),$=is(g.end),v=p&&y!=null&&$!=null&&r>=y&&r<$;return s`<div class=${`lane ln-${g.lane} ${n.has(t)?"done":""} ${v?"current":""}`} key=${t}>
          <button type="button" class=${`check ${n.has(t)?"on":""}`} role="checkbox" aria-checked=${n.has(t)?"true":"false"} aria-label=${`Done: ${g.title}`} onClick=${()=>h(t)}><${M} name="check" size="s" /></button>
          <span class="mono tiny lane-time">${g.start}<br />${g.end}</span>
          <span class="grow" style="min-width:0"><b class="small">${g.title}</b>${g.notes?s`<span class="tiny faint" style="display:block">${g.notes}</span>`:null}</span>
          <span class="col" style="gap:4px;align-items:flex-end">
            <span class="tiny faint">${ts[g.lane]||g.lane}</span>
            ${g.sprint?s`<${k} icon="timer">sprints</${k}>`:null}${v?s`<${k} kind="live">now</${k}>`:null}
          </span>
        </div>`})}
    </section>
    <${Is} sprint=${a.sprint||{focusMin:25,breakMin:5,cycles:4,longBreakMin:15}} sprints=${l.sprints||[]} />
    ${i.length?s`<div class="glass pad col gap-s">
      <span class="caps">Balance</span>
      ${i.map(([g,t])=>s`<div class="balance-row ln-${g}"><span class="small">${ts[g]||g}</span><span class="bar"><i style=${`width:${t/d*100}%`} /></span><span class="mono tiny">${Math.floor(t/60)}h ${String(t%60).padStart(2,"0")}m</span></div>`)}
    </div>`:null}
    ${a.tips?.length?s`<div class="glass pad"><span class="caps">Tips</span><${j} items=${a.tips} icon="sparkle" /></div>`:null}
  </div>`}function js({session:e}){const c=e.result||{},a=e.extra?.model,l=a?.spec,n=Object.keys(l?.pivots||{}),o=(l?.parts?.length||0)+n.reduce((r,i)=>r+(l.pivots[i].parts?.length||0),0),p=()=>{const r=new Blob([JSON.stringify(a,null,2)],{type:"application/json"});ys(r,`${l?.name||"asset"}.modelkit.json`).catch(i=>{i.quiet||ss(i)})};return s`<div class="col gap-l">
    ${a?s`<${ps} model=${a} height=${340} />`:null}
    <p class="tiny faint center" style="margin-top:-8px">Drag to orbit · scroll to zoom</p>
    ${c.description?s`<p class="muted" style="margin:0">${c.description}</p>`:null}
    <div class="stats">
      <div class="stat"><span class="stat-label">Parts</span><span class="stat-value">${o}</span></div>
      <div class="stat"><span class="stat-label">Pivots</span><span class="stat-value">${n.length}</span></div>
      <div class="stat"><span class="stat-label">Height</span><span class="stat-value">${l?.height??c.height} m</span></div>
      <div class="stat"><span class="stat-label">Budget</span><span class="stat-value">${l?.budget||c.budget}</span></div>
    </div>
    <div class="glass pad col gap">
      <div class="row between"><span class="caps">Material palette</span><span class="tiny faint">${a?.style} · ${a?.lighting} light</span></div>
      <div class="swatch-roles">${Object.entries(a?.palette||{}).map(([r,i])=>s`<span><i style=${`background:${i}`} />${r}</span>`)}</div>
      ${n.length?s`<p class="tiny muted" style="margin:0"><${M} name="bone" size="s" /> Pivots for procedural animation: ${n.join(", ")}</p>`:null}
      <p class="tiny faint" style="margin:0">Built from ModelKit primitives only — one modeling method, clean single-primitive geometry.</p>
    </div>
    <div class="row">
      <${m} block icon="copy" onClick=${()=>q(JSON.stringify(a,null,2),"ModelKit spec copied")}>Copy spec</${m}>
      <${m} block icon="download" onClick=${p}>Download</${m}>
    </div>
    ${a?.shader?s`<details class="glass pad"><summary class="small"><${M} name="sparkles" size="s" /> Material shader (GLSL)</summary>
      <pre class="code mt">${a.shader}</pre><${m} size="sm" icon="copy" onClick=${()=>q(a.shader,"Shader copied")}>Copy shader</${m}></details>`:null}
  </div>`}const Ls={critical:"bad",major:"warn",minor:""};function Ns({session:e,update:c}){const a=e.result||{},l=e.extra||{},n=G(r=>r.projects.find(i=>i.id===l.projectId)),[o,p]=A(async()=>{const r=await E(`/api/side/sessions/${e.id}/apply`);c({applied:{version:r.version,at:new Date().toISOString()}}),R("success"),_(`Saved as version ${r.version}`,{kind:"success",action:{label:"Open",onClick:()=>W(`/projects/${r.projectId}`)}})},[e.id]);return s`<div class="col gap-l">
    <div class="glass pad-l col gap">
      <div class="row gap-s wrap">${a.language?s`<${k} kind="accent">${a.language}</${k}>`:null}${l.file?s`<${k} icon="file-code">${l.file}</${k}>`:null}${n?s`<${k} icon="box">${n.name}</${k}>`:null}</div>
      <p style="margin:0">${a.summary}</p>
    </div>
    ${a.issues?.length?s`<section class="col gap"><span class="caps">Bugs found</span>
      ${a.issues.map((r,i)=>s`<div class="glass pad col gap-s" key=${i}>
        <div class="row gap"><${k} kind=${Ls[r.severity]||""}>${r.severity}</${k}>${r.line?s`<span class="tiny faint mono">line ${r.line}</span>`:null}</div>
        <b class="small">${r.problem}</b>
        <p class="small muted" style="margin:0"><${M} name="wrench" size="s" /> ${r.fix}</p>
      </div>`)}
    </section>`:s`<div class="glass pad small"><${M} name="circle-check" size="s" /> No bugs found.</div>`}
    ${l.diff?.lines?.length?s`<section class="col gap">
      <div class="row between"><span class="caps">Changes</span><span class="tiny mono"><span class="ok">+${l.diff.added}</span> <span class="bad">−${l.diff.removed}</span></span></div>
      <div class="diff">${l.diff.lines.map(([r,i],d)=>s`<div key=${d} class=${r==="+"?"add":r==="-"?"del":r==="\u2026"?"skip":""}>${r==="\u2026"?`\u22EF ${i}`:`${r} ${i}`}</div>`)}</div>
    </section>`:l.diff?.truncated?s`<p class="tiny faint">The file is too large for a line-by-line diff (${l.diff.added} lines).</p>`:null}
    ${l.projectId&&l.file&&a.fixedCode?s`<div class="glass pad row gap">
      <${M} name="git-commit-horizontal" />
      <span class="grow small">${e.applied?.version?`Applied as version ${e.applied.version} \u2014 the previous version stays a restore point.`:`Write the fix into ${l.file} as a new version (you can roll back any time).`}</span>
      ${e.applied?.version?s`<${m} size="sm" icon="arrow-right" onClick=${()=>W(`/projects/${l.projectId}`)}>Open</${m}>`:s`<${m} size="sm" kind="primary" icon="check" busy=${p} onClick=${o}>Apply fix</${m}>`}
    </div>`:null}
    ${a.fixedCode?s`<details class="glass pad"><summary class="small"><${M} name="code" size="s" /> Fixed code</summary><pre class="code mt">${a.fixedCode}</pre>
      <${m} size="sm" icon="copy" onClick=${()=>q(a.fixedCode,"Fixed code copied")}>Copy</${m}></details>`:null}
    ${a.optimizations?.length?s`<section class="col gap"><span class="caps">Performance</span>
      ${a.optimizations.map((r,i)=>s`<details class="glass pad" key=${i}><summary class="small"><${k} kind=${r.impact==="high"?"accent":""}>${r.impact}</${k}> ${r.title}</summary>
        ${r.before?s`<span class="tiny faint">Before</span><pre class="code">${r.before}</pre>`:null}${r.after?s`<span class="tiny faint">After</span><pre class="code">${r.after}</pre>`:null}
      </details>`)}
    </section>`:null}
    ${a.checks?.length?s`<div class="glass pad"><span class="caps">Verify by running it</span><${j} items=${a.checks} icon="list-checks" /></div>`:null}
  </div>`}const Bs={"single-elimination":"Single elimination","double-elimination":"Double elimination","round-robin":"Round robin",swiss:"Swiss",ladder:"Ladder","challenge-series":"Challenge series"},cs={winners:0,league:0,swiss:0,losers:1,final:2};function Ps(e){const c=new Map;for(const n of e.matches||[]){if(n.pa===-1&&n.pb===-1)continue;const o=`${n.bracket}:${n.round}`;c.has(o)||c.set(o,{bracket:n.bracket,round:n.round,matches:[]}),c.get(o).matches.push(n)}const a=Math.max(0,...(e.matches||[]).filter(n=>n.bracket==="winners").map(n=>n.round)),l=n=>{if(n.bracket==="final")return n.matches[0]?.label||"Final";if(n.bracket==="losers")return`Losers \xB7 R${n.round}`;if(n.bracket==="winners"&&e.format!=="double-elimination"){const o=a-n.round;return o===0?"Final":o===1?"Semifinals":o===2?"Quarterfinals":`Round ${n.round}`}return`${n.bracket==="winners"?"Winners \xB7 ":""}Round ${n.round}`};return[...c.values()].sort((n,o)=>(cs[n.bracket]??0)-(cs[o.bracket]??0)||n.round-o.round).map(n=>({...n,title:l(n)}))}function Os({match:e,b:c,onClose:a,onSave:l}){const n=t=>t==null?"TBD":t<0?"bye":c.participants[t]?.name||"?",[o,p]=C(e.scoreA??""),[r,i]=C(e.scoreB??""),d=["single-elimination","double-elimination"].includes(c.format),h=t=>l({action:"result",matchId:e.id,scoreA:o===""?null:Number(o),scoreB:r===""?null:Number(r),winner:t}),g=o!==""&&r!==""&&(!d||Number(o)!==Number(r));return s`<${X} title="Record result" icon="trophy" onClose=${a}>
    <div class="col gap">
      <div class="score-grid">
        <b class="small ellipsis">${n(e.pa)}</b><input class="input" type="number" inputmode="numeric" min="0" value=${o} onInput=${t=>p(t.target.value)} aria-label=${`${n(e.pa)} score`} />
        <b class="small ellipsis">${n(e.pb)}</b><input class="input" type="number" inputmode="numeric" min="0" value=${r} onInput=${t=>i(t.target.value)} aria-label=${`${n(e.pb)} score`} />
      </div>
      ${g?s`<${m} block kind="primary" icon="check" onClick=${()=>h("auto")}>Save — winner by score</${m}>`:null}
      <div class="row">
        <${m} block icon="crown" onClick=${()=>h("a")}>${n(e.pa)} won</${m}>
        <${m} block icon="crown" onClick=${()=>h("b")}>${n(e.pb)} won</${m}>
      </div>
      ${d?null:s`<${m} block icon="equal" onClick=${()=>h("draw")}>Draw</${m}>`}
      ${e.result||e.winner!=null?s`<${m} block kind="ghost" icon="eraser" onClick=${()=>h(null)}>Clear result</${m}>`:null}
    </div>
  </${X}>`}function As({b:e,act:c}){const[a,l]=C(""),[n,o]=C(""),p=e.ladder||[],r=i=>e.participants[i]?.name||"?";return s`<div class="glass pad col gap">
    <span class="caps">Ladder challenge</span>
    <p class="tiny faint" style="margin:0">Beat someone ranked above you to take their place.</p>
    <div class="row gap">
      <select class="select" value=${a} onChange=${i=>l(i.target.value)} aria-label="Challenger"><option value="">Challenger</option>${p.map((i,d)=>s`<option value=${i}>#${d+1} ${r(i)}</option>`)}</select>
      <select class="select" value=${n} onChange=${i=>o(i.target.value)} aria-label="Defender"><option value="">Defender</option>${p.map((i,d)=>s`<option value=${i}>#${d+1} ${r(i)}</option>`)}</select>
    </div>
    ${a!==""&&n!==""&&a!==n?s`<div class="row">
      <${m} block icon="crown" onClick=${()=>c({action:"ladder",challenger:Number(a),defender:Number(n),winner:Number(a)})}>${r(Number(a))} won</${m}>
      <${m} block icon="shield" onClick=${()=>c({action:"ladder",challenger:Number(a),defender:Number(n),winner:Number(n)})}>${r(Number(n))} held</${m}>
    </div>`:null}
  </div>`}function Es({b:e,act:c}){const a=e.series?.challenges||[];return a.length?s`<div class="glass pad col gap">
    <span class="caps">Challenge points</span>
    <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Player</th>${a.map(l=>s`<th>${l}</th>`)}</tr></thead>
      <tbody>${e.participants.map((l,n)=>s`<tr key=${n}><td>${l.name}</td>${a.map(o=>s`<td><input class="input mini num" type="number" inputmode="numeric" value=${e.series.points?.[n]?.[o]??""}
        aria-label=${`${l.name} \u2014 ${o}`} onChange=${p=>c({action:"points",participant:n,challenge:o,points:Number(p.target.value)||0})} /></td>`)}</tr>`)}</tbody>
    </table></div>
  </div>`:null}function Fs({session:e,update:c}){const a=e.result||{},l=e.state?.bracket,[n,o]=C(null),[p,r]=C(null),[i,d]=A(async u=>{const S=await E(`/api/side/sessions/${e.id}/tournament`,u);c({state:S.state}),R(u.action==="result"?"success":"tap")},[e.id]),[h,g]=A(async()=>{const u=await E(`/api/side/sessions/${e.id}/board`);r(u),u.enabled&&c({share:{token:"on"}})},[e.id]),t=async()=>{try{await us(`/api/side/sessions/${e.id}/board`),r(null),c({share:null}),_("Live board stopped")}catch(u){ss(u)}},y=async()=>{await ds({title:"Reset the bracket?",message:"All recorded results are cleared.",confirm:"Reset",danger:!0})&&i({action:"reset"})};if(!l)return s`<div class="glass pad small muted">No bracket yet. <${m} size="sm" onClick=${()=>i({action:"reset"})}>Create it</${m}></div>`;const $=u=>u==null?"TBD":u<0?"bye":l.participants[u]?.name||"?",v=l.champion!=null&&l.champion>=0?$(l.champion):null,b=["ladder","challenge-series"].includes(l.format)?[]:Ps(l),x=Math.max(0,...(l.matches||[]).map(u=>u.round)),w=l.format==="swiss"&&x<l.rounds&&(l.matches||[]).filter(u=>u.round===x).every(u=>u.winner!=null),f=l.format!=="ladder";return s`<div class="col gap-l">
    <div class="glass pad-l col gap">
      <div class="row gap-s wrap"><${k} kind="accent" icon="trophy">${Bs[l.format]||l.format}</${k}><${k} icon="users">${l.participants.length}</${k}></div>
      ${a.intro?s`<p style="margin:0">${a.intro}</p>`:null}
      ${a.formatWhy?s`<p class="tiny muted" style="margin:0">${a.formatWhy}</p>`:null}
    </div>
    ${v?s`<div class="glass pad-l center col gap champion"><${M} name="crown" size="l" /><span class="caps">Champion</span><b class="display" style="font-size:22px">${v}</b></div>`:null}

    ${b.length?s`<section class="col gap">
      <div class="row between"><span class="caps">Bracket</span><span class="tiny faint">Tap a player to record a result</span></div>
      <div class="bracket">${b.map(u=>s`<div class="round" key=${`${u.bracket}${u.round}`}>
        <span class="tiny faint caps">${u.title}</span>
        ${u.matches.map(S=>{const I=S.pa!=null&&S.pb!=null&&S.pa>=0&&S.pb>=0,B=z=>{const D=z==="a"?S.pa:S.pb,P=S.winner!=null&&S.winner!=="draw"&&S.winner===D&&D>=0,rs=S.winner!=null&&S.winner!=="draw"&&S.winner!==D;return s`<button type="button" class=${`${P?"win":""} ${rs?"lose":""}`} disabled=${!I||d} onClick=${()=>o(S)}>
              ${P?s`<${M} name="crown" size="s" />`:null}<span class=${`ellipsis ${D==null||D<0?"faint":""}`}>${$(D)}</span>
              <span class="sc">${(z==="a"?S.scoreA:S.scoreB)??(S.winner==="draw"?"\xBD":"")}</span>
            </button>`};return s`<div class="match" key=${S.id}>${B("a")}${B("b")}</div>`})}
      </div>`)}</div>
      ${w?s`<${m} icon="arrow-right" busy=${d} onClick=${()=>i({action:"next-round"})}>Pair the next round</${m}>`:null}
    </section>`:null}

    ${l.format==="ladder"?s`<${As} b=${l} act=${i} />`:null}
    ${l.format==="challenge-series"?s`<${Es} b=${l} act=${i} />`:null}

    <section class="col gap">
      <span class="caps">${l.format==="ladder"?"Ladder":"Leaderboard"}</span>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>#</th><th class="l">Player</th>${f&&l.format!=="challenge-series"?s`<th>W</th><th>D</th><th>L</th><th>+/−</th>`:null}${f?s`<th>Pts</th>`:null}</tr></thead>
        <tbody>${(l.standings||[]).map(u=>s`<tr key=${u.index} class=${u.rank===1?"lead":""}><td>${u.rank}</td><td class="l">${u.name}${u.team?s` <span class="tiny faint">${u.team}</span>`:null}</td>
          ${f&&l.format!=="challenge-series"?s`<td>${u.wins}</td><td>${u.draws}</td><td>${u.losses}</td><td>${u.for-u.against}</td>`:null}${f?s`<td><b>${u.points}</b></td>`:null}</tr>`)}</tbody>
      </table></div>
    </section>

    <div class="glass pad col gap">
      <div class="row gap"><${M} name="radio-tower" /><span class="grow small">${e.share?.token?"The live leaderboard is on \u2014 friends on your Wi-Fi see every result as you record it.":"Share a live leaderboard friends can open on their phones."}</span></div>
      <div class="row">
        <${m} block icon="qr-code" busy=${g} onClick=${h}>${e.share?.token?"Show QR":"Share live board"}</${m}>
        ${e.share?.token?s`<${m} icon="circle-stop" onClick=${t}>Stop</${m}>`:null}
      </div>
      <${as} info=${p} title="Live leaderboard" />
    </div>

    ${a.challenges?.length?s`<section class="col gap"><span class="caps">Challenges</span>
      ${a.challenges.map((u,S)=>s`<div class="glass pad col gap-s" key=${S}><b class="small">${u.title}</b><p class="small" style="margin:0">${u.rules}</p><p class="tiny muted" style="margin:0"><${M} name="calculator" size="s" /> ${u.scoring}</p>${u.fun?s`<p class="tiny faint" style="margin:0">${u.fun}</p>`:null}</div>`)}
    </section>`:null}
    ${a.scoring?.length?s`<div class="glass pad"><span class="caps">Scoring & tiebreaks</span><${j} items=${a.scoring} icon="scale" /></div>`:null}
    ${a.schedule?.length?s`<div class="glass pad"><span class="caps">Schedule</span><${j} items=${a.schedule} icon="clock" /></div>`:null}
    ${a.prizes?.length?s`<div class="glass pad"><span class="caps">Prizes</span><${j} items=${a.prizes} icon="gift" /></div>`:null}
    <${m} kind="ghost" icon="rotate-ccw" onClick=${y}>Reset bracket</${m}>
    ${n?s`<${Os} match=${n} b=${l} onClose=${()=>o(null)} onSave=${async u=>{o(null),await i(u)}} />`:null}
  </div>`}function Ws({session:e,update:c}){const a=e.result||{},l=e.extra||{},n=a.lessons||[],[o,p]=C(()=>new Set(n.map((f,u)=>u))),[r,i]=C(!1),[d,h]=C(null),g=G(f=>d?f.runs[d]:null),[t,y]=A(async()=>{const f=await E(`/api/side/sessions/${e.id}/lessons`,{indexes:[...o]});i(!0),R("success"),_(`${f.length} lesson${f.length===1?"":"s"} saved \u2014 every matching build now follows ${f.length===1?"it":"them"}`,{kind:"success",action:{label:"Training",onClick:()=>W("/studio/training?tab=lessons")}})},[e.id,o]),[$,v]=A(async()=>{const f=await E(`/api/side/sessions/${e.id}/playbook`);c({applied:{playbook:f.name,at:new Date().toISOString()}}),R("success"),_(`Playbook \u201C${f.title||f.name}\u201D updated (Reset restores the default)`,{kind:"success"})},[e.id]),[b,x]=A(async()=>{const f=await E(`/api/side/sessions/${e.id}/tests`);h(ms(f))},[e.id]),w=g&&["queued","running","waiting"].includes(g.status);return s`<div class="col gap-l">
    <div class="glass pad-l col gap"><span class="caps">Target</span><b>${a.target}</b></div>
    ${a.diagnosis?.length?s`<section class="col gap"><span class="caps">What's holding it back</span>
      ${a.diagnosis.map((f,u)=>s`<div class="glass pad col gap-s" key=${u}><b class="small">${f.problem}</b><p class="small muted" style="margin:0">${f.why}</p></div>`)}
    </section>`:null}
    ${a.improved?s`<section class="col gap">
      <div class="row between"><span class="caps">Improved version</span><${m} size="sm" icon="copy" onClick=${()=>q(a.improved,"Prompt copied")}>Copy</${m}></div>
      <pre class="code prompt-text">${a.improved}</pre>
      ${l.playbook?s`<div class="glass pad row gap"><${M} name="book-open" /><span class="grow small">${e.applied?.playbook?`Applied to the \u201C${e.applied.playbook}\u201D playbook.`:`Replace the \u201C${l.playbook}\u201D playbook with this version.`}</span>
        ${e.applied?.playbook?s`<${m} size="sm" icon="arrow-right" onClick=${()=>W("/studio/training")}>Training</${m}>`:s`<${m} size="sm" kind="primary" icon="check" busy=${v} onClick=${$}>Apply</${m}>`}</div>`:null}
    </section>`:null}
    ${n.length?s`<section class="col gap"><span class="caps">Rules worth keeping</span>
      ${n.map((f,u)=>s`<label class="item" key=${u}>
        <button type="button" class=${`check ${o.has(u)?"on":""}`} role="checkbox" aria-checked=${o.has(u)?"true":"false"} aria-label="Keep this rule" onClick=${S=>{S.preventDefault();const I=new Set(o);I.has(u)?I.delete(u):I.add(u),p(I)}}><${M} name="check" size="s" /></button>
        <span class="grow small">${f.text}</span><${k}>${f.scope}</${k}>
      </label>`)}
      <${m} icon=${r?"check":"graduation-cap"} busy=${y} disabled=${!o.size||r} onClick=${t}>${r?"Saved as lessons":`Save ${o.size} as lessons`}</${m}>
    </section>`:null}
    ${a.tests?.length?s`<section class="col gap">
      <div class="row between"><span class="caps">Test cases</span>${e.tests?s`<span class="small mono">${e.tests.passed}/${e.tests.results.length} passed</span>`:null}</div>
      ${(e.tests?.results||a.tests).map((f,u)=>s`<details class="glass pad" key=${u}>
        <summary class="small">${f.pass===!0?s`<${M} name="circle-check" size="s" class="ok" />`:f.pass===!1?s`<${M} name="circle-x" size="s" class="bad" />`:s`<${M} name="flask-conical" size="s" />`} ${f.input}</summary>
        <p class="tiny muted mt">Expect: ${f.expect}</p>
        ${f.note?s`<p class="tiny" style="margin:0">${f.note}</p>`:null}
        ${f.output?s`<pre class="code mt">${f.output}</pre>`:null}
      </details>`)}
      <${m} icon="play" busy=${x||w} onClick=${b}>${w?`Testing\u2026 ${Math.round((g.progress||0)*100)}%`:e.tests?"Run the tests again":"Run the tests"}</${m}>
      ${g?.status==="failed"?s`<p class="small bad">${g.error||"The test run failed."}</p>`:null}
    </section>`:null}
  </div>`}function Vs(e,c,a){const l=h=>h.children?.length?h.children.reduce((g,t)=>g+l(t),0):1,n=h=>h.children?.length?1+Math.max(...h.children.map(n)):0,o=Math.max(1,n(e)),p=(Math.min(c,a)/2-34)/o,r=[],i=[],d=(h,g,t,y,$,v)=>{const b=(g+t)/2,x=y*p,w={id:h.id||"root",label:h.label,note:h.note,order:h.order,depth:y,a:b,x:c/2+Math.cos(b)*x,y:a/2+Math.sin(b)*x,branch:v};r.push(w),$&&i.push({from:$,to:w});let f=g;const u=l(h);(h.children||[]).forEach((S,I)=>{const B=(t-g)*l(S)/u;d(S,f,f+B,y+1,w,y===0?I:v),f+=B})};return d(e,-Math.PI/2,3*Math.PI/2,0,null,0),{nodes:r,links:i}}function _s({tree:e}){const c=O(null),[a,l]=C(640),[n,o]=C(null),[p,r]=C(!1);T(()=>{const t=c.current;if(!t)return;const y=new ResizeObserver(()=>l(Math.max(600,t.clientWidth)));return y.observe(t),()=>y.disconnect()},[p]);const i=Math.round(Math.min(560,Math.max(420,a*.72))),{nodes:d,links:h}=F(()=>Vs(e,a,i),[e,a,i]),g=({n:t})=>s`<li><b class="small">${t.label}</b>${t.note?s` <span class="tiny faint">— ${t.note}</span>`:null}${t.children?.length?s`<ul>${t.children.map(y=>s`<${g} n=${y} />`)}</ul>`:null}</li>`;return s`<div class="col gap">
    <div class="row between"><span class="caps">Mind map</span><${U} value=${p?"outline":"map"} onChange=${t=>r(t==="outline")} options=${[{value:"map",label:"Map",icon:"network"},{value:"outline",label:"Outline",icon:"list-tree"}]} /></div>
    ${p?s`<ul class="outline glass pad">${(e.children||[]).map(t=>s`<${g} n=${t} />`)}</ul>`:s`<div class="mindmap-wrap glass" ref=${c}>
      <svg class="mindmap" width=${a} height=${i} viewBox=${`0 0 ${a} ${i}`} role="img" aria-label=${`Mind map of ${e.label}`}>
        ${h.map((t,y)=>s`<path key=${y} class="mm-link" d=${`M${t.from.x},${t.from.y} Q${(t.from.x+t.to.x)/2+(t.to.y-t.from.y)*.12},${(t.from.y+t.to.y)/2-(t.to.x-t.from.x)*.12} ${t.to.x},${t.to.y}`} style=${`opacity:${1-t.to.depth*.16}`} />`)}
        ${d.map(t=>{if(!t.depth)return s`<g class="root" key="root"><rect x=${t.x-Math.min(150,t.label.length*4.2+22)} y=${t.y-17} width=${Math.min(300,t.label.length*8.4+44)} height="34" rx="17" class="mm-root" /><text x=${t.x} y=${t.y+4.5} text-anchor="middle">${t.label}</text></g>`;const y=Math.cos(t.a)>=0;return s`<g key=${t.id} class=${`mm-node ${n?.id===t.id?"on":""}`} onClick=${()=>o(n?.id===t.id?null:t)} role="button" tabindex="0" onKeyDown=${$=>($.key==="Enter"||$.key===" ")&&o(t)}>
            <circle cx=${t.x} cy=${t.y} r=${t.depth===1?7:5} class="mm-dot" style=${`opacity:${1-(t.depth-1)*.2}`} />
            <circle cx=${t.x} cy=${t.y} r="16" fill="transparent" />
            <text x=${t.x+(y?11:-11)} y=${t.y+4} text-anchor=${y?"start":"end"} class=${t.depth===1?"b1":""}>${t.order?`${t.order}. `:""}${t.label}</text>
          </g>`})}
      </svg>
    </div>`}
    ${n?.note?s`<div class="glass pad small"><b>${n.label}</b> — ${n.note}</div>`:p?null:s`<p class="tiny faint center" style="margin:0">Tap a node for its note.</p>`}
  </div>`}function qs({cards:e,keepKey:c=null}){const[a,l]=V(c,()=>({deck:e.map((y,$)=>$),known:0})),n=Array.isArray(a?.deck)&&a.deck.every(y=>Number.isInteger(y)&&y>=0&&y<e.length),o=n?a.deck:e.map((y,$)=>$),p=n&&a.known||0,r=y=>l($=>({...$||{},deck:y,known:n&&$?.known||0})),i=y=>l($=>({...$||{},known:y})),[d,h]=C(!1);if(!e.length)return null;const g=e[o[0]],t=y=>{R(y?"success":"tap"),h(!1),setTimeout(()=>{y?(i(p+1),r(o.slice(1))):r([...o.slice(1),o[0]])},160)};return o.length?s`<div class="col gap">
    <div class="row between"><span class="caps">Flashcards</span><span class="tiny faint">${p} learned · ${o.length} left</span></div>
    <div class=${`flash ${d?"flipped":""}`} role="button" tabindex="0" aria-label=${d?`Answer: ${g.back}`:`Question: ${g.front}. Tap to flip.`}
      onClick=${()=>{R("tap"),h(!d)}} onKeyDown=${y=>(y.key==="Enter"||y.key===" ")&&(y.preventDefault(),h(!d))}>
      <div class="flash-inner"><div class="flash-face glass">${g.front}</div><div class="flash-face back glass neon">${g.back}</div></div>
    </div>
    ${d?s`<div class="row"><${m} block icon="repeat" onClick=${()=>t(!1)}>Again</${m}><${m} block kind="primary" icon="check" onClick=${()=>t(!0)}>Got it</${m}></div>`:s`<p class="tiny faint center" style="margin:0">Tap the card to flip it.</p>`}
  </div>`:s`<div class="glass pad-l center col gap"><${M} name="party-popper" size="l" /><b>All ${e.length} cards learned</b><${m} icon="rotate-ccw" onClick=${()=>{r(e.map((y,$)=>$)),i(0)}}>Shuffle again</${m}></div>`}const os=e=>String(e||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}\s]/gu," ").replace(/\s+/g," ").trim();function Qs(e,c){const a=Array.from({length:c.length+1},(l,n)=>n);for(let l=1;l<=e.length;l++){let n=a[0];a[0]=l;for(let o=1;o<=c.length;o++){const p=a[o];a[o]=Math.min(a[o]+1,a[o-1]+1,n+(e[l-1]===c[o-1]?0:1)),n=p}}return a[c.length]}function Ks(e,c){const a=os(e),l=os(c);return!a||!l?!1:a===l||l.length>=4&&a.length>=l.length*.6&&(a.includes(l)||l.includes(a))?!0:Qs(a,l)<=Math.max(1,Math.floor(l.length*.2))}const J=e=>{const c=e.slice();for(let a=c.length-1;a>0;a--){const l=Math.floor(Math.random()*(a+1));[c[a],c[l]]=[c[l],c[a]]}return c};function Gs({item:e,onAnswer:c}){const[a,l]=C(""),[n,o]=C([]),[p,r]=C(null),[i,d]=C({}),h=F(()=>e.kind==="order"?e.answer.split(">").map($=>$.trim()).filter(Boolean):[],[e]),g=F(()=>J(h.map(($,v)=>({t:$,i:v}))),[h]),t=F(()=>e.kind==="match"?e.answer.split(";").map($=>$.split("=").map(v=>v.trim())).filter($=>$.length===2&&$[0]&&$[1]):[],[e]),y=F(()=>J(t.map(($,v)=>({t:$[1],i:v}))),[t]);if(T(()=>{l(""),o([]),r(null),d({})},[e]),e.kind==="order"&&h.length>1){const $=n.length===h.length;return s`<div class="col gap">
      <b>${e.prompt}</b>
      <div class="order-picked">${n.map((v,b)=>s`<span class="chip on" key=${b}>${b+1}. ${h[v]}</span>`)}</div>
      <div class="chips wrap">${g.filter(v=>!n.includes(v.i)).map(v=>s`<${L} key=${v.i} onClick=${()=>{const b=[...n,v.i];o(b),b.length===h.length&&c(b.every((x,w)=>x===w),e.answer)}}>${v.t}</${L}>`)}</div>
      ${!$&&n.length?s`<button type="button" class="linkish tiny" onClick=${()=>o(n.slice(0,-1))}>Undo</button>`:null}
    </div>`}if(e.kind==="match"&&t.length>1){const $=new Set(Object.values(i));return s`<div class="col gap">
      <b>${e.prompt}</b>
      <div class="match-grid">
        <div class="col gap-s">${t.map((v,b)=>s`<button type="button" key=${b} class=${`btn ${p===b?"on neon":""} ${i[b]!=null?"paired":""}`} disabled=${i[b]!=null} onClick=${()=>r(b)}>${v[0]}</button>`)}</div>
        <div class="col gap-s">${y.map(v=>s`<button type="button" key=${v.i} class=${`btn ${$.has(v.i)?"paired":""}`} disabled=${p==null||$.has(v.i)} onClick=${()=>{const b={...i,[p]:v.i};d(b),r(null),Object.keys(b).length===t.length&&c(Object.entries(b).every(([x,w])=>Number(x)===w),t.map(x=>`${x[0]} = ${x[1]}`).join(" \xB7 "))}}>${v.t}</button>`)}</div>
      </div>
    </div>`}return s`<form class="col gap" onSubmit=${$=>{$.preventDefault(),c(Ks(a,e.answer),e.answer)}}>
    <b>${e.prompt}</b>
    <input class="input" value=${a} onInput=${$=>l($.target.value)} placeholder="Your answer" autocomplete="off" autoFocus aria-label="Your answer" />
    <div class="row"><${m} block type="submit" kind="primary" icon="corner-down-left" disabled=${!a.trim()}>Check</${m}><${m} icon="skip-forward" onClick=${()=>c(!1,e.answer)}>Skip</${m}></div>
  </form>`}function Ys({items:e,best:c,history:a,onFinish:l}){const[n,o]=C("ready"),[p,r]=C([]),[i,d]=C(0),[h,g]=C(0),[t,y]=C(0),[$,v]=C(null),[,b]=C(0),x=O(!1),w=O(0);w.current=h;const f=z=>{x.current||(x.current=!0,o("done"),Y("bell"),l({score:w.current,total:z}))};T(()=>{if(n!=="play")return;const z=setInterval(()=>{Date.now()>=t?f(i):b(D=>D+1)},200);return()=>clearInterval(z)},[n,t,i]);const u=()=>{x.current=!1,r(J(e)),d(0),g(0),v(null),y(Date.now()+6e4),o("play"),R("mode")},S=(z,D)=>{R(z?"success":"error");const P=h+(z?1:0);g(P),w.current=P,v({ok:z,correct:D}),setTimeout(()=>{v(null),i+1>=p.length?f(i+1):d(i+1)},z?550:1300)},I=Math.max(0,(t-Date.now())/1e3);if(!e.length)return null;if(n==="ready"||n==="done"){const z=a.at(-1);return s`<div class="glass pad-l center col gap">
      <${M} name=${n==="done"?"medal":"timer"} size="l" />
      <b class="display" style="font-size:20px">${n==="done"?`${h} correct`:"60-second challenge"}</b>
      <p class="small muted" style="margin:0">${n==="done"?h>=(c||0)&&h>0?"New personal best!":`Best: ${c||0}`:`${e.length} rapid questions \u2014 recall, order and match. Beat your best${c?` (${c})`:""}.`}</p>
      ${a.length>1?s`<div class="spark-row">${a.slice(-12).map(D=>s`<i style=${`height:${8+D.score/Math.max(1,...a.map(P=>P.score))*36}px`} title=${`${D.score} on ${new Date(D.at).toLocaleDateString()}`} />`)}</div>`:null}
      ${z&&n==="ready"?s`<p class="tiny faint" style="margin:0">Last run ${hs(z.at)}: ${z.score}/${z.total}</p>`:null}
      <${m} kind="primary" icon="play" onClick=${u}>${n==="done"?"Go again":"Start"}</${m}>
    </div>`}const B=p[i];return s`<div class="glass pad-l col gap challenge">
    <div class="row between"><span class="mono big-time ${I<10?"bad":""}">${Math.ceil(I)}s</span><span class="small">Score <b>${h}</b> · ${i+1}/${p.length}</span></div>
    <div class="bar"><i style=${`width:${I/60*100}%`} /></div>
    ${$?s`<div class=${`answer-flash ${$.ok?"ok":"bad"}`}><${M} name=${$.ok?"circle-check":"circle-x"} size="l" />${$.ok?"Correct":s`<span>Answer: <b>${$.correct}</b></span>`}</div>`:s`<${Gs} item=${B} onAnswer=${S} />`}
  </div>`}function Hs({session:e,saveState:c}){const a=e.result||{},l=e.extra?.tree||{label:a.root||a.topic,children:[]},n=e.state||{},[o,p]=V(`memory:${e.id}:tab`,"map");return s`<div class="col gap-l">
    <${U} value=${o} onChange=${p} options=${[{value:"map",label:"Mind map",icon:"network"},{value:"cards",label:"Cards",icon:"layers"},{value:"challenge",label:"60 s",icon:"timer"}]} />
    ${o==="map"?s`<${_s} tree=${l} />`:null}
    ${o==="map"&&a.hooks?.length?s`<div class="glass pad"><span class="caps">Memory hooks</span><${j} items=${a.hooks} icon="anchor" /></div>`:null}
    ${o==="cards"?s`<${qs} cards=${a.cards||[]} keepKey=${`memory:${e.id}:deck`} />`:null}
    ${o==="challenge"?s`<${Ys} items=${a.challenge||[]} best=${n.best} history=${n.history||[]}
      onFinish=${({score:r,total:i})=>c({best:Math.max(n.best||0,r),history:[...n.history||[],{at:new Date().toISOString(),score:r,total:i}].slice(-30)})} />`:null}
  </div>`}const pe={impressive:xs,tutor:Cs,coach:Ds,planner:Ts,forge:js,beats:$s,debugger:Ns,tournament:Fs,prompt:Ws,memory:Hs};export{pe as RENDERERS,Ms as WorkoutTimer,Ks as closeEnough};
