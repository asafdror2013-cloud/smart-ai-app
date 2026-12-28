import{useEffect as p,useRef as f}from"preact/hooks";import{html as v}from"./kit.js";const m={idle:{split:0,speed:.22,morph:.35,pulse:0,lock:0,scan:0,err:0,energy:.35,orbit:.5},thinking:{split:0,speed:.7,morph:.65,pulse:0,lock:0,scan:0,err:0,energy:.6,orbit:.8},debating:{split:1,speed:1.3,morph:.45,pulse:0,lock:0,scan:0,err:0,energy:.95,orbit:2.4},parallel:{split:1,speed:1.9,morph:.9,pulse:0,lock:0,scan:0,err:0,energy:1,orbit:3.3},coding:{split:0,speed:1.7,morph:1,pulse:0,lock:0,scan:0,err:0,energy:.85,orbit:1},testing:{split:0,speed:.8,morph:1,pulse:0,lock:0,scan:1,err:0,energy:.7,orbit:1},healing:{split:0,speed:.55,morph:.7,pulse:1,lock:0,scan:0,err:0,energy:.85,orbit:1},waiting:{split:0,speed:.12,morph:.4,pulse:.3,lock:0,scan:0,err:0,energy:.4,orbit:.3},done:{split:0,speed:0,morph:1,pulse:0,lock:1,scan:0,err:0,energy:.7,orbit:0},error:{split:0,speed:.04,morph:.2,pulse:0,lock:0,scan:0,err:1,energy:.3,orbit:0}},x={idle:"Standing by",thinking:"Thinking",debating:"Agents debating",parallel:"Parallel sub-agents at work",coding:"Writing code",testing:"Testing in a headless browser",healing:"Self-healing",waiting:"Waiting for you",done:"Ready",error:"Stopped"},y="attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }",b=`precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uZoom;
uniform float uSplit, uOrbit, uMorph, uPulse, uScan, uErr, uEnergy, uFlash, uLight;
uniform vec3 uTX, uTZ, uA, uB;
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
float sdOct(vec3 p, float s){ p=abs(p); return (p.x+p.y+p.z-s)*0.57735027; }
float sdBox(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.0))+min(max(q.x,max(q.y,q.z)),0.0); }
float sdGem(vec3 p, float s){ float o=sdOct(p,s); float t=max(o, sdBox(p, vec3(s*0.6))); return mix(o,t,uMorph); }
float sdTorus(vec3 p, float R, float r){ vec2 q=vec2(length(p.xz)-R, p.y); return length(q)-r; }
vec3 ringSpace(vec3 p, float tx, float tz){ p.yz = rot(tx)*p.yz; p.xy = rot(tz)*p.xy; return p; }
float coreDist(vec3 p){
  float s = 0.56*(1.0+0.05*uPulse*sin(uTime*6.0));
  vec3 q = p;
  if (uSplit < 0.02) { q.xz = rot(uTime*0.4)*q.xz; q.xy = rot(0.55)*q.xy; return sdGem(q, s); }
  float r = 0.62*uSplit; float sz = s*(1.0-0.5*uSplit); float d = 1e5;
  for (int i=0;i<4;i++){
    float fi=float(i); float a=uOrbit+fi*1.5707963;
    vec3 c = vec3(cos(a)*r, 0.22*uSplit*sin(uOrbit*1.7+fi*2.1), sin(a)*r);
    q = p-c; q.xz = rot(uTime*1.1+fi)*q.xz; q.xy = rot(uTime*0.7+fi*1.3)*q.xy;
    d = min(d, sdGem(q, sz));
  }
  return d;
}
float ringsDist(vec3 p){
  float th=0.028;
  float d = sdTorus(ringSpace(p,uTX.x,uTZ.x),1.02,th);
  d = min(d, sdTorus(ringSpace(p,uTX.y,uTZ.y),0.93,th));
  d = min(d, sdTorus(ringSpace(p,uTX.z,uTZ.z),0.84,th));
  return d;
}
vec2 map(vec3 p){ float c=coreDist(p); float r=ringsDist(p); return c<r ? vec2(c,1.0) : vec2(r,2.0); }
vec3 calcNormal(vec3 p){ const vec2 e=vec2(1.0,-1.0)*0.0015;
  return normalize(e.xyy*map(p+e.xyy).x + e.yyx*map(p+e.yyx).x + e.yxy*map(p+e.yxy).x + e.xxx*map(p+e.xxx).x); }
vec3 env(vec3 d){
  float y=d.y*0.5+0.5;
  vec3 base = mix(vec3(0.015,0.017,0.025), vec3(0.10,0.11,0.14), smoothstep(0.0,1.0,y));
  base = mix(base, vec3(0.78,0.76,0.73)*mix(0.35,1.0,y), uLight);
  float k1=pow(max(dot(d,normalize(vec3(0.6,0.7,0.4))),0.0),18.0);
  float k2=pow(max(dot(d,normalize(vec3(-0.7,0.2,0.5))),0.0),10.0);
  float k3=pow(max(dot(d,normalize(vec3(0.0,-0.8,0.6))),0.0),6.0);
  return base + vec3(1.0)*k1*1.6 + uA*k2*1.3 + uB*k3*0.9;
}
vec3 tone(vec3 c){ c = c/(1.0+c*0.6); return pow(c, vec3(0.4545)); }
void main(){
  vec2 uv=(gl_FragCoord.xy-0.5*uRes)/min(uRes.x,uRes.y)*uZoom;
  vec3 ro=vec3(0.0,0.15,3.3);
  vec3 ww=normalize(-ro); vec3 uu=normalize(cross(ww,vec3(0.0,1.0,0.0))); vec3 vv=cross(uu,ww);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+1.9*ww);
  float b=dot(ro,rd); float h=b*b-(dot(ro,ro)-1.38*1.38);
  vec3 obj=vec3(0.0); float objA=0.0; float glow=0.0;
  if (h>0.0){
    float sq=sqrt(h); float t=max(0.0,-b-sq); float tmax=-b+sq; float hit=-1.0; float mat=0.0;
    for (int i=0;i<80;i++){
      vec3 p=ro+rd*t; vec2 m=map(p);
      glow += exp(-m.x*14.0)*0.012*(m.y>1.5?0.55:1.0);
      if (m.x<0.0012){ hit=t; mat=m.y; break; }
      t += m.x*0.9; if (t>tmax) break;
    }
    if (hit>0.0){
      vec3 p=ro+rd*hit; vec3 n=calcNormal(p); vec3 r=reflect(rd,n);
      float fre=pow(1.0-max(dot(n,-rd),0.0),3.0);
      vec3 c3;
      if (mat<1.5){
        vec3 refl=env(r);
        vec3 inner=mix(uA,uB,0.5+0.5*sin(uTime*0.8+p.y*3.0))*(0.10+0.25*uEnergy);
        c3 = vec3(0.012,0.014,0.02) + refl*(0.05+0.85*fre) + inner*(1.0-fre)*0.6;
        float sy=sin(uTime*1.8)*0.6;
        c3 += uB*exp(-pow((p.y-sy)*14.0,2.0))*uScan*1.6;
        c3 += mix(uA,vec3(1.0),0.65)*(0.5+0.5*sin(uTime*5.0))*uPulse*0.5*(0.4+fre);
        c3 = mix(c3, vec3(0.03,0.03,0.035)+refl*0.2*fre, uErr*0.6);
        c3 += uA*fre*uFlash*1.5;
      } else {
        vec3 tint=mix(vec3(0.95,0.96,1.0),uB,0.18);
        c3 = env(r)*tint*(0.55+0.45*fre) + tint*0.04;
        c3 = mix(c3, c3*0.42, uErr*0.5);
        c3 += uB*uFlash*0.9*fre;
      }
      obj=tone(c3); objA=1.0;
    }
  }
  vec3 gcol = mix(uA,uB,0.35)*(0.6+0.8*uEnergy);
  gcol = tone(mix(gcol, vec3(0.3,0.3,0.32), uErr*0.7));
  float g = clamp(glow*(0.8+uEnergy+uFlash*2.0),0.0,1.0)*0.85;
  gl_FragColor = vec4(obj*objA + gcol*g*(1.0-objA), objA + g*(1.0-objA));
}`;function d(l,r){const i=getComputedStyle(document.documentElement).getPropertyValue(l).trim(),n=/^#([0-9a-f]{6})$/i.exec(i);if(!n)return r;const t=parseInt(n[1],16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}const g=()=>matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.hasAttribute("data-reduce-motion");class T{constructor(r,{quality:i=1,zoom:n=1}={}){this.canvas=r,this.quality=i,this.zoom=n;const t=r.getContext("webgl",{premultipliedAlpha:!0,alpha:!0,antialias:!1,powerPreference:"low-power"});if(!t)throw new Error("no webgl");this.gl=t;const s=(c,h)=>{const u=t.createShader(c);if(t.shaderSource(u,h),t.compileShader(u),!t.getShaderParameter(u,t.COMPILE_STATUS))throw new Error(t.getShaderInfoLog(u));return u},e=t.createProgram();if(t.attachShader(e,s(t.VERTEX_SHADER,y)),t.attachShader(e,s(t.FRAGMENT_SHADER,b)),t.linkProgram(e),!t.getProgramParameter(e,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(e));t.useProgram(e);const o=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,o),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);const a=t.getAttribLocation(e,"aPos");t.enableVertexAttribArray(a),t.vertexAttribPointer(a,2,t.FLOAT,!1,0,0),this.u={};for(const c of["uRes","uTime","uZoom","uSplit","uOrbit","uMorph","uPulse","uScan","uErr","uEnergy","uFlash","uLight","uTX","uTZ","uA","uB"])this.u[c]=t.getUniformLocation(e,c);this.cur={...m.idle},this.target=m.idle,this.state="idle",this.time=Math.random()*100,this.orbit=0,this.ringA=[.3,1.9,3.7],this.lockTargets=null,this.flash=0,this.readColors(),this.visible=!0,this.frameTimes=[],this.loop=this.loop.bind(this),this.raf=requestAnimationFrame(this.loop)}readColors(){this.colA=d("--accent",[.83,.69,.22]),this.colB=d("--accent-2",[.83,.83,.85]),this.light=document.documentElement.dataset.theme==="alabaster"?1:0}setState(r){if(!m[r]||r===this.state)return;const i=this.state;if(this.state=r,this.target=m[r],r==="done"&&i!=="done"){this.flash=g()?.4:1;const n=[[0,0],[Math.PI/2,0],[0,Math.PI/2]];this.lockTargets=this.ringAngles().map(([t,s],e)=>[n[e][0]+Math.PI*Math.round((t-n[e][0])/Math.PI),n[e][1]+Math.PI*Math.round((s-n[e][1])/Math.PI)])}}ringAngles(){return this.ringA.map((r,i)=>[r+i*.9,.65*Math.sin(r*.6+i*1.7)])}resize(){const r=this.canvas.getBoundingClientRect(),i=Math.min(window.devicePixelRatio||1,1.75)*this.quality,n=Math.max(16,Math.round(r.width*i)),t=Math.max(16,Math.round(r.height*i));(this.canvas.width!==n||this.canvas.height!==t)&&(this.canvas.width=n,this.canvas.height=t)}loop(r){if(this.raf=requestAnimationFrame(this.loop),!this.visible||document.hidden){this.last=r;return}const i=Math.min(.05,(r-(this.last||r))/1e3||.016);this.last=r;const n=g()?.3:1,t=1-Math.exp(-i*3);for(const a of Object.keys(this.cur))this.cur[a]+=(this.target[a]-this.cur[a])*t;this.time+=i*n,this.orbit+=this.cur.orbit*i*n,this.ringA=this.ringA.map((a,c)=>a+this.cur.speed*i*n*(1+c*.37)),this.flash*=Math.exp(-i*2.2);let s=this.ringAngles();if(this.lockTargets&&this.cur.lock>.001){const a=this.cur.lock;s=s.map(([c,h],u)=>[c+(this.lockTargets[u][0]-c)*a,h+(this.lockTargets[u][1]-h)*a])}this.state!=="done"&&this.cur.lock<.01&&(this.lockTargets=null),this.resize();const e=this.gl,o=this.u;e.viewport(0,0,this.canvas.width,this.canvas.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.uniform2f(o.uRes,this.canvas.width,this.canvas.height),e.uniform1f(o.uTime,this.time),e.uniform1f(o.uZoom,this.zoom),e.uniform1f(o.uSplit,this.cur.split),e.uniform1f(o.uOrbit,this.orbit),e.uniform1f(o.uMorph,this.cur.morph),e.uniform1f(o.uPulse,this.cur.pulse),e.uniform1f(o.uScan,this.cur.scan),e.uniform1f(o.uErr,this.cur.err),e.uniform1f(o.uEnergy,this.cur.energy),e.uniform1f(o.uFlash,this.flash),e.uniform1f(o.uLight,this.light),e.uniform3f(o.uTX,s[0][0],s[1][0],s[2][0]),e.uniform3f(o.uTZ,s[0][1],s[1][1],s[2][1]),e.uniform3fv(o.uA,this.colA),e.uniform3fv(o.uB,this.colB),e.drawArrays(e.TRIANGLES,0,3),this.frameTimes.push(i),this.frameTimes.length>=45&&(this.frameTimes.filter(c=>c>.034).length>30&&this.quality>.45&&(this.quality=Math.round((this.quality-.15)*100)/100),this.frameTimes=[])}destroy(){cancelAnimationFrame(this.raf),this.gl.getExtension("WEBGL_lose_context")?.loseContext()}}function S({state:l="idle",class:r="",quality:i=1,zoom:n=1,label:t=!0}){const s=f(null),e=f(null),o=f(!1);return p(()=>{try{e.current=new T(s.current,{quality:i,zoom:n})}catch{o.current=!0,s.current.style.display="none",s.current.nextElementSibling?.classList.remove("hidden");return}const a=new IntersectionObserver(([h])=>{e.current&&(e.current.visible=h.isIntersecting)});a.observe(s.current);const c=new MutationObserver(()=>setTimeout(()=>e.current?.readColors(),60));return c.observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme","data-mode","data-purpose"]}),()=>{a.disconnect(),c.disconnect(),e.current?.destroy(),e.current=null}},[]),p(()=>{e.current?.setState(l)},[l]),v`<div class=${`core-wrap ${r}`} role=${t?"img":void 0} aria-label=${t?`Kinetic Core: ${x[l]||l}`:void 0}>
    <canvas class="core-canvas" ref=${s} />
    <div class="core-css hidden"><i /><i /><i /></div>
  </div>`}export{x as CORE_LABELS,S as KineticCore};
