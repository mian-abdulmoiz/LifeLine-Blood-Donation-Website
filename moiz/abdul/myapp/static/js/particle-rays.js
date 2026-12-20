/* LifeLine ParticleRays — vanilla JavaScript + WebGL2 adaptation.
   No React, npm package, or external dependency required. */
(function () {
  'use strict';
  const VERT = `#version 300 es
  void main(){
    vec2 p=vec2(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0);
    gl_Position=vec4(p,0.0,1.0);
  }`;
  const FRAG = `#version 300 es
  precision highp float;
  uniform vec2 u_res; uniform float u_time; uniform vec2 u_origin;
  uniform float u_angle; uniform float u_spread; uniform float u_intro;
  uniform vec3 u_color; uniform vec3 u_particle;
  uniform vec4 u_ripples[4]; uniform int u_rippleCount;
  out vec4 outColor;
  float hash(float n){return fract(sin(n*127.1)*43758.5453);}
  float bell(float x){return exp(-x*x);}
  void main(){
    vec2 uv=gl_FragCoord.xy/u_res; uv.y=1.0-uv.y;
    vec2 p=uv-u_origin;
    float c=cos(u_angle),s=sin(u_angle); p=mat2(c,-s,s,c)*p;
    p.x/=max(.35,u_spread); p.y*=1.35;
    float y=max(0.0,p.y);
    float center=bell(p.x/(.10+.16*y))*bell((y-.25)*1.7);
    float shafts=0.0;
    for(int i=-7;i<=7;i++){
      float fi=float(i); float wobble=.012*sin(u_time*.45+fi*1.7);
      float x=fi*.055+wobble;
      shafts+=bell((p.x-x)/(.009+.018*y))*(.38+.62*hash(fi+9.0));
    }
    float fan=bell(p.x/(.32+.2*y));
    float beam=(.40*center+.16*shafts*fan)*smoothstep(-.08,.08,p.y)*(1.0-smoothstep(.72,1.12,p.y));
    float intro=smoothstep(-.12,.72,u_intro-p.y*.55);
    float ripple=0.0;
    for(int i=0;i<4;i++){ if(i>=u_rippleCount) break;
      vec2 d=uv-u_ripples[i].xy; float r=length(d);
      float ring=bell((r-(u_time-u_ripples[i].z)*.48)*48.0);
      ripple+=ring*exp(-r*3.0)*u_ripples[i].w;
    }
    float grain=hash(gl_FragCoord.x+gl_FragCoord.y*u_res.x)-.5;
    vec3 col=u_color*(beam*1.65+ripple*.18);
    col=mix(col,vec3(1.0,.76,.68),clamp(beam*.62,0.0,.6));
    float alpha=clamp(beam*1.2+ripple*.18+max(0.0,grain)*.003,0.0,.78)*intro;
    outColor=vec4(col,alpha);
  }`;
  const PVERT = `#version 300 es
  precision highp float;
  uniform vec2 u_res; uniform float u_time; uniform float u_intro;
  uniform vec2 u_origin; uniform float u_spread; uniform vec2 u_pointer;
  uniform float u_hover; uniform float u_size;
  out float v_alpha; out float v_seed;
  float hash(float n){return fract(sin(n*127.1)*43758.5453);}
  void main(){
    float id=float(gl_VertexID)+1.0;
    float a=hash(id*2.31)*6.28318;
    float r=sqrt(hash(id*7.17));
    float y=fract(hash(id*4.19)+u_time*(.012+hash(id)*.018));
    float x=cos(a)*r*(.12+.24*y)*u_spread;
    x+=.025*sin(u_time*.22+id*.13);
    vec2 pos=u_origin+vec2(x,y*.68-.04);
    vec2 delta=pos-u_pointer;
    float near=1.0-smoothstep(0.0,.22,length(delta));
    pos+=normalize(delta+vec2(.0001))*.025*near*u_hover;
    gl_Position=vec4(pos.x*2.0-1.0,1.0-pos.y*2.0,0.0,1.0);
    gl_PointSize=u_size*(1.0+hash(id*9.1)*2.0)*(1.0+near*u_hover*1.8)*(u_res.y/700.0);
    v_seed=hash(id*11.7);
    v_alpha=(.14+.68*hash(id*5.7))*(.5+.5*sin(u_time*1.8+id))*smoothstep(-.05,.08,u_intro-y*.35);
  }`;
  const PFRAG = `#version 300 es
  precision highp float; uniform vec3 u_particle; in float v_alpha; in float v_seed; out vec4 outColor;
  void main(){float d=length(gl_PointCoord-.5); float a=(1.0-smoothstep(.12,.5,d))*v_alpha;
  vec3 c=mix(u_particle,vec3(1.0,.86,.78),v_seed*.48); outColor=vec4(c*a,a);}`;
  function shader(gl,type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('ParticleRays shader:',gl.getShaderInfoLog(s));gl.deleteShader(s);return null;}return s;}
  function program(gl,vs,fs){const v=shader(gl,gl.VERTEX_SHADER,vs),f=shader(gl,gl.FRAGMENT_SHADER,fs);if(!v||!f)return null;const p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn('ParticleRays program:',gl.getProgramInfoLog(p));gl.deleteProgram(p);return null;}return p;}
  function hex(h){const n=parseInt(h.replace('#',''),16);return [((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255];}
  function init(canvas){
    if(canvas.dataset.particleReady)return; canvas.dataset.particleReady='1';
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});
    if(!gl){canvas.classList.add('particle-rays-fallback');return;}
    const beam=program(gl,VERT,FRAG),dust=program(gl,PVERT,PFRAG);if(!beam||!dust)return;
    const count=matchMedia('(max-width: 700px)').matches?6500:16500;
    const color=hex(canvas.dataset.color||'#ff4d3d'),particle=hex(canvas.dataset.particleColor||'#ff9270');
    const angle=(Number(canvas.dataset.angle)||0)*Math.PI/180,spread=Number(canvas.dataset.spread)||1;
    const ripples=[];let pointer=[-2,-2],hover=0,time=0,last=0,raf=0,visible=true;
    const loc=(p,n)=>gl.getUniformLocation(p,n);
    const b={res:loc(beam,'u_res'),time:loc(beam,'u_time'),origin:loc(beam,'u_origin'),angle:loc(beam,'u_angle'),spread:loc(beam,'u_spread'),intro:loc(beam,'u_intro'),color:loc(beam,'u_color'),ripples:loc(beam,'u_ripples[0]'),rippleCount:loc(beam,'u_rippleCount')};
    const d={res:loc(dust,'u_res'),time:loc(dust,'u_time'),intro:loc(dust,'u_intro'),origin:loc(dust,'u_origin'),spread:loc(dust,'u_spread'),pointer:loc(dust,'u_pointer'),hover:loc(dust,'u_hover'),size:loc(dust,'u_size'),particle:loc(dust,'u_particle')};
    function resize(){const r=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.max(1,Math.round(r.width*ratio));canvas.height=Math.max(1,Math.round(r.height*ratio));gl.viewport(0,0,canvas.width,canvas.height);}
    const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
    function move(e){const r=canvas.getBoundingClientRect();pointer=[(e.clientX-r.left)/r.width, (e.clientY-r.top)/r.height];hover=1;}
    function leave(){hover=0;}
    function click(e){const r=canvas.getBoundingClientRect();ripples.push([(e.clientX-r.left)/r.width, (e.clientY-r.top)/r.height,time,1]);if(ripples.length>4)ripples.shift();wake();}
    canvas.addEventListener('pointermove',move,{passive:true});canvas.addEventListener('pointerleave',leave);canvas.addEventListener('pointerdown',click);
    const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();else cancelAnimationFrame(raf);});io.observe(canvas);
    function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw);}
    function draw(now){raf=0;if(!visible||document.hidden)return;const dt=Math.min(.05,(now-last)/1000||0);last=now;time+=dt;
      const w=canvas.width,h=canvas.height;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(beam);gl.uniform2f(b.res,w,h);gl.uniform1f(b.time,time);gl.uniform2f(b.origin,.5,.03);gl.uniform1f(b.angle,angle);gl.uniform1f(b.spread,spread);gl.uniform1f(b.intro,canvas.dataset.intro==='false'?3:Math.min(3,time/1.6));gl.uniform3fv(b.color,color);gl.uniform1i(b.rippleCount,ripples.length);
      if(ripples.length){const arr=new Float32Array(16);ripples.forEach((v,i)=>arr.set(v,i*4));gl.uniform4fv(b.ripples,arr);}gl.drawArrays(gl.TRIANGLES,0,3);
      gl.useProgram(dust);gl.uniform2f(d.res,w,h);gl.uniform1f(d.time,time);gl.uniform1f(d.intro,canvas.dataset.intro==='false'?3:Math.min(3,time/1.6));gl.uniform2f(d.origin,.5,.03);gl.uniform1f(d.spread,spread);gl.uniform2f(d.pointer,pointer[0],pointer[1]);gl.uniform1f(d.hover,hover);gl.uniform1f(d.size,Number(canvas.dataset.particleSize)||2.2);gl.uniform3fv(d.particle,particle);gl.drawArrays(gl.POINTS,0,count);
      while(ripples.length&&time-ripples[0][2]>2.2)ripples.shift();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)wake();
    }
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();});wake();
  }
  function scan(root){(root||document).querySelectorAll('canvas[data-particle-rays]').forEach(init);}
  window.initLifeLineParticleRays=scan;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>scan());else scan();
  new MutationObserver(()=>scan()).observe(document.documentElement,{childList:true,subtree:true});
})();
