import{useEffect as A,useState as f}from"preact/hooks";import{html as s,Icon as I,IconButton as L,Button as b,Badge as k,Segmented as V,Field as w,Switch as y,useAsync as O,useAction as R,toast as C,toastError as F,confirmDialog as G}from"../ui/kit.js";import{get as x,put as P,patch as N,del as W}from"../lib/api.js";import{useStore as E,setState as S}from"../lib/store.js";import{back as _}from"../lib/router.js";import{applyLook as j}from"../lib/live.js";import{MODES as q}from"../lib/util.js";import{InstallCard as z}from"../ui/install.js";import{fx as T}from"../lib/sound.js";import{IN_BROWSER as B}from"../lib/base.js";import{loadVoices as K,speakText as U,pickVoice as Q,talkSupport as J,onDeviceStatus as Y,installOnDevice as X}from"../lib/speech.js";import{toggleArmed as Z}from"../lib/jarvis.js";import{DEFAULT_NAME as H}from"../lib/voice-intents.js";const D=[{id:"anthropic",label:"Claude (Anthropic)",icon:"brain-circuit",uses:"Reasoning, research with web search, architecture, code, reviews \u2014 the default for every role.",placeholder:"sk-ant-\u2026",get:"https://platform.claude.com/keys/api-keys"},{id:"openai",label:"OpenAI",icon:"sparkles",uses:"Can run every step of a build. Also Whisper transcription and image generation for Special Art.",placeholder:"sk-\u2026",get:"https://platform.openai.com/api-keys"},{id:"gemini",label:"Google Gemini",icon:"gem",uses:"Can run every step of a build, with a small free tier. Also image and video generation (Imagen / Veo) for Special Art.",placeholder:"AIza\u2026",get:"https://aistudio.google.com/apikey"}],ee=["low","medium","high","xhigh","max"],M=[["","Automatic (browser language)"],["en-US","English (US)"],["en-GB","English (UK)"],["he-IL","\u05E2\u05D1\u05E8\u05D9\u05EA \xB7 Hebrew"],["es-ES","Espa\xF1ol"],["fr-FR","Fran\xE7ais"],["de-DE","Deutsch"],["it-IT","Italiano"],["pt-BR","Portugu\xEAs (BR)"],["ru-RU","\u0420\u0443\u0441\u0441\u043A\u0438\u0439"],["ar-SA","\u0627\u0644\u0639\u0631\u0628\u064A\u0629"],["ja-JP","\u65E5\u672C\u8A9E"],["zh-CN","\u4E2D\u6587"],["ko-KR","\uD55C\uAD6D\uC5B4"],["nl-NL","Nederlands"]];function te({v:t,save:l}){const r=t.language||navigator.language||"en-US",[i,n]=f("checking"),[c,p]=f(!1),h=()=>Y(r).then(n);A(()=>{h()},[r]);const d=async()=>{p(!0);const u=await X(r);p(!1),await h(),u?(l({voice:{onDevice:!0}},"Speech is now recognized on this device"),T("success")):C("This browser could not set up on-device speech for that language",{kind:"warn"})},e={checking:"Checking this browser\u2026",available:t.onDevice?"On: what the microphone hears stays on this computer":"Ready on this device. Turn on to keep the audio on this computer",downloadable:"Chrome can download a speech pack for this language, so the audio stays on this computer",downloading:"Chrome is downloading the speech pack\u2026",unavailable:"Not available for this language in this browser, so Chrome's online recognition is used",unsupported:"This browser can't recognize speech on the device, so Chrome's online recognition is used"}[i]||"";return s`<${o} title="On-device speech" hint=${e}>
    ${i==="available"?s`<${y} on=${!!t.onDevice} onChange=${u=>l({voice:{onDevice:u}})} />`:i==="downloadable"||i==="downloading"?s`<${b} size="sm" icon="download" busy=${c||i==="downloading"} onClick=${d}>Set up</${b}>`:s`<${k}>${i==="checking"?"\u2026":"Online"}</${k}>`}
  </${o}>`}function se({v:t,save:l}){const r=E(a=>!!a.jarvis?.armed),[i,n]=f([]);A(()=>{K().then(n)},[]);const c=(t.language||navigator.language||"en").split("-")[0].toLowerCase(),p=[...i].sort((a,v)=>v.lang.toLowerCase().startsWith(c)-a.lang.toLowerCase().startsWith(c)||a.name.localeCompare(v.name)),h=Number(t.rate)||1,d=String(t.assistantName||"").trim()||H,e=J(),u=Q(i,"",t.language||"",{persona:/^jarvis$/i.test(d)?"butler":""}),g=()=>U(c==="he"?`\u05E9\u05DC\u05D5\u05DD, \u05D0\u05E0\u05D9 ${d}. \u05E1\u05E4\u05E8 \u05DC\u05D9 \u05E8\u05E2\u05D9\u05D5\u05DF \u05D5\u05D0\u05E9\u05DE\u05D5\u05E8 \u05D0\u05D5\u05EA\u05D5.`:`Hello, I'm ${d}. Tell me an idea and I'll save it.`,{voiceName:t.voiceName||"",rate:h,lang:t.language||"",persona:/^jarvis$/i.test(d)?"butler":""});return s`
    <h4 class="small mt">${d}, your voice assistant</h4>
    <p class="tiny faint">The golden ring beside the dock, on every screen. Tap it (or press J) and speak: it saves ideas, starts builds, opens screens and models, switches the theme and other settings, and starts a round timer in the Martial Arts Coach. It does what you ask straight away and says what it did; “cancel the build” stops a build. Press and hold the ring (or Shift+J) for hands-free.</p>
    <${o} title="Hands-free" hint=${e.listen?`Listens for \u201C${d}\u201D on every screen while the studio is open and in front. The ring circles in gold while it listens; say \u201Cstop listening\u201D to turn it off.`:"Needs Chrome or Edge"}>
      <${y} on=${r} disabled=${!e.listen} onChange=${()=>Z({gesture:!0})} /></${o}>
    ${e.listen?s`<${te} v=${t} save=${l} />`:null}
    <${o} title="Read replies aloud" hint="Uses the voices built into your browser and device"><${y} on=${t.speak!==!1} onChange=${a=>l({voice:{speak:a}})} /></${o}>
    <${o} title="Keep listening in the panel" hint="In the conversation panel it listens again after each reply, so you can keep talking"><${y} on=${t.keepListening!==!1} onChange=${a=>l({voice:{keepListening:a}})} /></${o}>
    <${o} title="Voice" hint=${i.length?`Automatic picks ${u?u.name:"the device default"}${/^jarvis$/i.test(d)?", a calm British voice where the device has one":""}`:"This browser has no voices to choose from"}>
      <select class="select" style="width:auto;max-width:200px" value=${t.voiceName||""} onChange=${a=>l({voice:{voiceName:a.target.value}})} disabled=${!i.length}>
        <option value="">Automatic</option>${p.map(a=>s`<option key=${a.name} value=${a.name}>${a.name} (${a.lang})</option>`)}</select></${o}>
    <${o} title=${`Speaking speed \xB7 ${h.toFixed(1)}\xD7`}><input type="range" min="0.7" max="1.6" step="0.1" style="width:140px" value=${h} onChange=${a=>l({voice:{rate:Number(a.target.value)}})} /></${o}>
    <${o} title="Its name" hint="What you call it, and the word it listens for hands-free"><input class="input" style="width:150px" maxlength="30" placeholder=${H} value=${t.assistantName||""} onChange=${a=>l({voice:{assistantName:a.target.value}})} /></${o}>
    <div class="row gap-s"><${b} size="sm" icon="volume-2" disabled=${!("speechSynthesis"in window)} onClick=${g}>Test the voice</${b}></div>
    <p class="tiny faint">Listening uses your browser's speech recognition. With on-device speech the audio stays on this computer; otherwise Chrome may send it to Google to turn it into text. What you say is then sent to your AI provider like any other request. In Demo mode, or without a key, ${d} understands commands such as “save an idea for…”, “game mode”, “dark theme”, “three rounds of two minutes”, “what’s building?” and “open settings”, in English and Hebrew.</p>`}function $({id:t,title:l,icon:r,children:i,open:n=!1}){const[c,p]=f(n);return s`<section class="glass pad-l" id=${`s-${t}`}>
    <button type="button" class="row gap-s" style="width:100%;background:none;border:0;color:inherit;cursor:pointer;padding:0;text-align:left" onClick=${()=>{T("tap"),p(!c)}} aria-expanded=${c}>
      <${I} name=${r} /><h3 class="grow">${l}</h3><${I} name=${c?"chevron-up":"chevron-down"} size="s" /></button>
    ${c?s`<div class="col gap mt-l">${i}</div>`:null}
  </section>`}function o({title:t,hint:l,children:r}){return s`<div class="setting"><div class="grow" style="min-width:0"><b class="small">${t}</b>${l?s`<div class="tiny faint">${l}</div>`:null}</div>${r}</div>`}function oe({p:t,settings:l,status:r}){const[i,n]=f(""),c=l?.keysSet?.[t.id],p=r?.ai?.providers?.[t.id]?.configured&&!c,h=r?.ai?.providers?.[t.id]?.source==="profile"?"signed in with ant":"from environment",[d,e]=R(async()=>{const g=await P(`/api/settings/keys/${t.id}`,{key:i});S({settings:g}),n(""),T("success"),C(`${t.label} connected`,{kind:"success"})},[i]),[u]=R(async()=>{await G({title:`Remove the ${t.label} key?`,confirm:"Remove",danger:!0})&&S({settings:await W(`/api/settings/keys/${t.id}`)})},[]);return s`<div class="glass pad col gap-s">
    <div class="row gap-s"><${I} name=${t.icon} /><b class="small grow">${t.label}</b>
      ${c?s`<${k} kind="ok" icon="check">${l.keys[t.id]}</${k}>`:p?s`<${k} kind="ok" icon="check">${h}</${k}>`:s`<${k}>not set</${k}>`}</div>
    <p class="tiny faint">${t.uses}</p>
    <div class="row gap-s"><input class="input mono grow" type="password" autocomplete="off" placeholder=${c?"Replace key\u2026":t.placeholder} value=${i} onInput=${g=>n(g.target.value)} />
      <${b} kind="primary" busy=${e} disabled=${i.trim().length<12} onClick=${d}>Save</${b}>
      ${c?s`<${L} icon="trash-2" title="Remove key" onClick=${u} />`:null}</div>
    <a class="tiny" href=${t.get} target="_blank" rel="noopener noreferrer">Get a key ↗</a>
  </div>`}function ae({settings:t,status:l}){const[r,i]=f(t.roles||{}),[n,c]=f({}),[p,h]=f(!1);A(()=>{for(const a of D)l?.ai?.providers?.[a.id]?.configured&&x(`/api/models/${a.id}`).then(v=>c(m=>({...m,[a.id]:v.models||[]}))).catch(()=>{})},[l?.ai]);const d=(a,v)=>{i({...r,[a]:{...r[a],...v}}),h(!0)},[e,u]=R(async()=>{S({settings:await N("/api/settings",{roles:r})}),h(!1),C("Role models saved",{kind:"success"})},[r]),g=l?.roles||{};return s`<div class="col gap-s">
    <p class="tiny faint">Each studio role can run on a different provider and model. A role whose provider has no key runs on the AI you connected, with a model picked for it. Claude calls use server-side model fallbacks, so a run continues on a fallback model if the chosen one is unavailable.</p>
    ${Object.entries(r).map(([a,v])=>s`<div class="glass pad col gap-s" key=${a}>
      <div class="row between"><b class="small">${g[a]?.label||a}</b><span class="tiny faint ellipsis" style="max-width:60%">${g[a]?.description||""}</span></div>
      <div class="row gap-s wrap">
        <select class="select" style="width:auto" value=${v.provider} onChange=${m=>d(a,{provider:m.target.value})}>${D.map(m=>s`<option key=${m.id} value=${m.id}>${m.label}</option>`)}</select>
        <input class="input mono grow" style="min-width:160px" list=${`models-${v.provider}`} value=${v.model} onInput=${m=>d(a,{model:m.target.value})} />
        <select class="select" style="width:auto" value=${v.effort} onChange=${m=>d(a,{effort:m.target.value})}>${ee.map(m=>s`<option key=${m} value=${m}>${m}</option>`)}</select>
      </div>
    </div>`)}
    ${D.map(a=>s`<datalist id=${`models-${a.id}`} key=${a.id}>${(n[a.id]||[]).map(v=>s`<option key=${v} value=${v} />`)}</datalist>`)}
    <div class="row"><span class="grow" /><${b} kind="primary" icon="save" busy=${u} disabled=${!p} onClick=${e}>Save role models</${b}></div>
  </div>`}function ie(){const[t]=O(()=>x("/api/phone"),[]);return s`<div class="col gap">
    <p class="small muted">Sharing creations with friends over Wi-Fi needs the desktop version of the studio (<code>npm start</code> on your computer). Here, everything you make lives in this browser.</p>
    <div class="divider" />
    <b class="small">Open the studio on another device</b>
    ${t?.available?s`<div class="col center gap-s"><div class="qr" dangerouslySetInnerHTML=${{__html:t.qr}} /><code class="tiny mono">${t.url}</code><p class="tiny faint center">${t.howTo}</p></div>`:s`<p class="small muted">…</p>`}
  </div>`}function ne({settings:t}){if(B)return s`<${ie} />`;const[l,{reload:r}]=O(()=>x("/api/share"),[]),[i]=O(()=>x("/api/phone"),[]),[n,c]=f({port:t.share?.port||4302,host:t.share?.host||"",publicBase:t.share?.publicBase||""}),[p,h]=R(async(d={})=>{S({settings:await N("/api/settings",{share:{...n,...d}})}),r(),C("Sharing updated",{kind:"success"})},[n]);return s`<div class="col gap">
    <${o} title="LAN sharing" hint="Friends on your Wi-Fi can scan a QR code to play your creations instantly"><${y} on=${t.share?.lan} onChange=${d=>p({lan:d})} /></${o}>
    ${l?s`<p class="tiny faint">${l.running?`Sharing server running at ${l.base}`:l.enabled?"Starting\u2026":"Off"}${l.https?" \xB7 https (installable)":""}</p>`:null}
    <div class="grid-2">
      <${w} label="Port"><input class="input" type="number" min="1024" max="65535" value=${n.port} onInput=${d=>c({...n,port:Number(d.target.value)})} /></${w}>
      <${w} label="Address override"><input class="input mono" placeholder="auto" value=${n.host} onInput=${d=>c({...n,host:d.target.value})} /></${w}>
    </div>
    <${w} label="Public https base (optional)" hint="An https tunnel to the share port (e.g. Tailscale Serve or a Cloudflare Tunnel) lets friends install shared apps."><input class="input mono" placeholder="https://your-tunnel.example.com" value=${n.publicBase} onInput=${d=>c({...n,publicBase:d.target.value})} /></${w}>
    <div class="row"><span class="grow" /><${b} icon="save" busy=${h} onClick=${()=>p()}>Save</${b}></div>
    <div class="divider" />
    <b class="small">Open the studio on your phone</b>
    ${i?.available?s`<div class="col center gap-s"><div class="qr" dangerouslySetInnerHTML=${{__html:i.qr}} /><code class="tiny mono">${i.url}</code><p class="tiny faint center">${i.howTo}</p></div>`:s`<p class="small muted">${i?.howTo||"\u2026"}</p>`}
  </div>`}function ke({query:t={}}){const l=E(e=>e.settings),r=E(e=>e.status),i=t.section,n=async(e,u)=>{try{const g=await N("/api/settings",e);S({settings:g}),j(),u&&C(u,{kind:"success"})}catch(g){F(g)}};if(A(()=>{i&&setTimeout(()=>document.getElementById(`s-${i}`)?.scrollIntoView({behavior:"smooth",block:"start"}),120)},[i]),!l)return s`<div class="view"><div class="skeleton" style="height:60vh" /></div>`;const c=l.ui||{},p=l.build||{},h=l.voice||{},d=l.media||{};return s`<div class="view">
    <div class="topbar"><${L} icon="arrow-left" title="Back" onClick=${()=>_("/")} /><h1>Settings</h1></div>
    <div class="col gap">
      <${$} id="look" title="Appearance" icon="palette" open=${!i||i==="look"}>
        <div class="grid-2">
          ${[["obsidian","Obsidian","Matte black glass, titanium hairlines","moon"],["alabaster","Alabaster","Gallery white, graphite ink","sun"]].map(([e,u,g,a])=>s`<button type="button" key=${e}
            class=${`theme-card ${e} ${c.theme===e?"on":""}`} onClick=${()=>{T("toggle"),n({ui:{theme:e}})}}>
            <span class="tc-preview"><i /><i /><i /></span><span class="row gap-s"><${I} name=${a} size="s" /><b>${u}</b></span><span class="tiny">${g}</span></button>`)}
        </div>
        <${o} title="Follow the system" hint="Switch between Obsidian and Alabaster with your device’s dark mode"><${y} on=${c.theme==="auto"} onChange=${e=>n({ui:{theme:e?"auto":"obsidian"}})} /></${o}>
        <${o} title="Tactile sounds" hint="Subtle synthesized feedback for taps, recording and finished builds"><${y} on=${c.sound!==!1} onChange=${e=>n({ui:{sound:e}})} /></${o}>
        <${o} title="Haptics" hint="Light vibration on supported phones"><${y} on=${c.haptics!==!1} onChange=${e=>n({ui:{haptics:e}})} /></${o}>
        <${o} title="Reduce motion" hint="Calmer transitions; the Kinetic Core keeps its states but moves less"><${y} on=${!!c.reduceMotion} onChange=${e=>n({ui:{reduceMotion:e}})} /></${o}>
      </${$}>

      <${$} id="ai" title="AI providers" icon="brain-circuit" open=${i==="ai"}>
        ${r?.demo?s`<div class="glass pad small" style="border-color:color-mix(in srgb,var(--warn) 40%,transparent)"><b>Demo mode is on.</b> Builds use built-in templates so you can try the whole studio without a key. To build for real, ${B?"add an AI key below":s`connect an AI below (for Claude you can also run <code>ant auth login</code>)`}, then switch Demo mode off.</div>`:null}
        <p class="small muted">Connect any one of them and every step of a build uses it. Claude is the default.</p>
        ${D.map(e=>s`<${oe} key=${e.id} p=${e} settings=${l} status=${r} />`)}
        ${B?s`<p class="tiny faint">Keys are stored only in this browser, on this device, and never sent to generated apps. AI calls go straight from this browser to the provider. Give the studio its own key with a monthly spend limit, and remove it before you hand this device to someone else.</p>`:s`<p class="tiny faint">Keys are stored only on this computer (data/settings.json) and never sent to generated apps. For Claude you can also sign in from a terminal with <code>ant auth login</code> or set ANTHROPIC_API_KEY.</p>`}
        <${o} title="Demo mode" hint="Use built-in templates instead of AI calls"><${y} on=${!!l.demoMode} onChange=${e=>n({demoMode:e},e?"Demo mode on":"Demo mode off")} /></${o}>
      </${$}>

      <${$} id="roles" title="Role models" icon="users" open=${i==="roles"}>
        <${ae} settings=${l} status=${r} />
      </${$}>

      <${$} id="build" title="Build quality" icon="shield-check" open=${i==="build"}>
        <${o} title="Research depth" hint="Deep research uses more web searches before designing"><${V} value=${p.researchDepth||"standard"} onChange=${e=>n({build:{researchDepth:e}})} options=${[{value:"standard",label:"Standard"},{value:"deep",label:"Deep"}]} /></${o}>
        <${o} title=${`Self-healing rounds \xB7 ${p.qaRounds??2}`} hint="How many QA → fix loops run before delivery"><input type="range" min="0" max="5" step="1" style="width:140px" value=${p.qaRounds??2} onChange=${e=>n({build:{qaRounds:Number(e.target.value)}})} /></${o}>
        <${o} title="Headless browser QA" hint=${r?.chrome?.inBrowser?"Every build is opened in a hidden sandbox in this tab and clicked through \u2014 keep the studio in front while it builds":r?.chrome?.available?"Chrome found \u2014 every build is clicked through in a real browser":"Chrome not found \u2014 set CHROME_PATH to enable browser QA"}><${y} on=${p.browserQA!==!1} onChange=${e=>n({build:{browserQA:e}})} /></${o}>
        <${o} title="Default model for new ideas"><select class="select" style="width:auto" value=${p.defaultMode||"app"} onChange=${e=>n({build:{defaultMode:e.target.value}})}>${Object.entries(q).map(([e,u])=>s`<option key=${e} value=${e}>${u.label}</option>`)}</select></${o}>
      </${$}>

      <${$} id="voice" title="Voice" icon="mic" open=${i==="voice"}>
        <${o} title="Language" hint="The language you speak in, for voice ideas and for Jarvis">
          <select class="select" style="width:auto;max-width:210px" value=${h.language||""} onChange=${e=>n({voice:{language:e.target.value}})}>
            ${(M.some(([e])=>e===(h.language||""))?M:[...M,[h.language,h.language]]).map(([e,u])=>s`<option key=${e} value=${e}>${u}</option>`)}</select></${o}>
        <${o} title="Transcription" hint="Browser is instant and free (Chrome may send the audio to Google to turn it into text); Whisper (OpenAI key) is more accurate and works in every browser"><${V} value=${h.transcription||"browser"} onChange=${e=>n({voice:{transcription:e}})} options=${[{value:"browser",label:"Browser"},{value:"whisper",label:"Whisper"}]} /></${o}>
        <${se} v=${h} save=${n} />
      </${$}>

      <${$} id="media" title="Special Art media" icon="clapperboard" open=${i==="media"}>
        <${o} title="Generator" hint="Auto picks Gemini or OpenAI when a key exists; procedural renders shaders and canvas art without any key">
          <select class="select" style="width:auto" value=${d.provider||"auto"} onChange=${e=>n({media:{provider:e.target.value}})}>${[["auto","Auto"],["gemini","Gemini (Imagen/Veo)"],["openai","OpenAI images"],["procedural","Procedural only"]].map(([e,u])=>s`<option key=${e} value=${e}>${u}</option>`)}</select></${o}>
        <div class="grid-2">
          <${w} label="Image model"><input class="input mono" placeholder="default" value=${d.imageModel||""} onChange=${e=>n({media:{imageModel:e.target.value}})} /></${w}>
          <${w} label="Video model"><input class="input mono" placeholder="default" value=${d.videoModel||""} onChange=${e=>n({media:{videoModel:e.target.value}})} /></${w}>
        </div>
        <${o} title=${`Max video length \xB7 ${d.maxVideoSeconds||8}s`}><input type="range" min="2" max="20" step="1" style="width:140px" value=${d.maxVideoSeconds||8} onChange=${e=>n({media:{maxVideoSeconds:Number(e.target.value)}})} /></${o}>
      </${$}>

      <${$} id="share" title="Sharing & phone" icon="share-2" open=${i==="share"}>
        <${ne} settings=${l} />
      </${$}>

      <${$} id="install" title="Install & about" icon="download" open=${i==="install"}>
        <${z} />
        <dl class="kv small">
          <dt>Version</dt><dd>${r?.version||"\u2014"}</dd>
          ${B?s`<dt>Runs in</dt><dd>this browser (GitHub Pages)</dd><dt>Your data</dt><dd>on this device only</dd>`:s`<dt>Studio</dt><dd class="mono">:${r?.ports?.studio}</dd><dt>Apps host</dt><dd class="mono">:${r?.ports?.apps}</dd>`}
          <dt>Browser QA</dt><dd>${r?.chrome?.inBrowser?"in this browser":r?.chrome?.available?"available":"unavailable"}</dd>
          <dt>Creations</dt><dd>${r?.counts?.projects??"\u2014"} · ideas ${r?.counts?.ideas??"\u2014"}</dd>
        </dl>
        <${b} kind="ghost" icon="sparkles" onClick=${()=>{n({onboarded:!1}),C("The welcome tour will show on the home screen")}}>Show the welcome tour again</${b}>
      </${$}>
    </div>
  </div>`}export{ke as Settings};
