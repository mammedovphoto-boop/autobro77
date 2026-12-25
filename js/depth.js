/* Живое фото: по карте глубины камера въезжает в снимок, дальний план дышит дымкой, кадры сменяются проходом сквозь передний план. */
window.DEPTH = function (box, names, focus) {
  const cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" }); if (!gl) return null;
  const VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  const FS = `precision highp float;varying vec2 v;uniform sampler2D tA,zA,tB,zB;uniform vec2 cA,cB,oA,oB,mv,px;uniform float k,dA,dB,t,fA,fB;
  float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){return n(p)*.5+n(p*2.1+3.)*.28+n(p*4.3+7.)*.16+n(p*8.7)*.06;}
  vec4 shot(sampler2D im,sampler2D z,vec2 c,vec2 o,float d,float fog,float b){
    vec2 p=v-.5,u=vec2(0.);float a=1.,pa=1.,zz=0.,pz=1.;
    for(int i=0;i<28;i++){u=p/(1.+d*a)-mv*(a-.25);vec2 q=u*c+o;zz=texture2D(z,vec2(q.x,1.-q.y)).r;if(zz>=a)break;pa=a;pz=zz;a-=.0357;}
    float s=clamp((pa-pz)/max(.0001,(pa-pz)+(zz-a)),0.,1.);a=mix(pa,a,s);u=p/(1.+d*a)-mv*(a-.25);vec2 q=u*c+o;q=clamp(q,.001,.999);
    float bl=smoothstep(0.,.1,b);q=mix(q,clamp(p/(1.+d*.3)*c+o,.001,.999),bl);vec3 col;if(b<.002)col=texture2D(im,vec2(q.x,1.-q.y)).rgb;else{col=vec3(0.);float w=0.,j=h(v*px+t);for(int i=0;i<18;i++){float e=(float(i)+j)/18.,g=1.-e*.6;vec2 r=clamp(o+(q-o)*(1.-b*e),.001,.999);col+=texture2D(im,vec2(r.x,1.-r.y)).rgb*g;w+=g;}col/=w;}float far=1.-smoothstep(.0,.42,zz),low=smoothstep(.78,.42,q.y)*smoothstep(.12,.36,q.y);
    float m=fbm(vec2(q.x*3.2-t*.035,q.y*5.+t*.012));col=mix(col,vec3(1.,.8,.6),(1.-bl)*fog*far*low*smoothstep(.38,.8,m)*.62);return vec4(col,zz);}
  void main(){vec4 a=shot(tA,zA,cA,oA,dA,fA,.5*smoothstep(0.,.56,k));vec3 c=a.rgb;
    if(k>.001){vec4 b=shot(tB,zB,cB,oB,dB,fB,.5*(1.-smoothstep(.44,1.,k)));float m=smoothstep(.36,.64,k);c=mix(c,b.rgb,m);c+=vec3(1.,.66,.34)*m*(1.-m)*.5;}
    c+=(h(v*px+fract(t))-.5)*.022;gl_FragColor=vec4(c,1.);}`;
  const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["tA", "zA", "tB", "zB", "cA", "cB", "oA", "oB", "mv", "px", "k", "dA", "dB", "t", "fA", "fB"].forEach(n => U[n] = gl.getUniformLocation(pr, n)); gl.uniform1i(U.tA, 0); gl.uniform1i(U.zA, 1); gl.uniform1i(U.tB, 2); gl.uniform1i(U.zB, 3);
  const tex = im => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return x; };
  const img = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
  let set = {}, mode = null, W = 0, H = 0, ready = false, mx = 0, my = 0, sx = 0, sy = 0;
  async function load(suf) { mode = suf; ready = false; try { const L = await Promise.all(names.map(async n => { const [a, b] = await Promise.all([img(`img/${n}${suf}.webp`), img(`img/${n}${suf}-z.jpg`)]); return { t: tex(a), z: tex(b), r: a.naturalWidth / a.naturalHeight }; })); if (mode !== suf) return; names.forEach((n, i) => set[n] = L[i]); ready = true; api.ready = true; requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add("on"))); } catch (e) { api.failed = true; api.onfail && api.onfail(); } }
  let qq = 1; const size = v => { qq = v || qq; const b = box.getBoundingClientRect(), D = Math.min(devicePixelRatio || 1, innerWidth < 821 ? 2 : 1.5) * qq; W = Math.round(b.width * D); H = Math.round(b.height * D); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); } const s = innerWidth < 821 ? "-m" : ""; if (s !== mode) load(s); };
  const cover = (n, s) => { const f = (focus[n] || {})[mode ? "m" : "d"] || [.5, .5], a = W / H, c = a > s.r ? [1, s.r / a] : [a / s.r, 1], z = .97; const cc = [c[0] * z, c[1] * z], o = f.map((q, i) => Math.min(1 - cc[i] / 2, Math.max(cc[i] / 2, i ? 1 - q : q))); return [cc, o]; };
  box.appendChild(cv); if (matchMedia("(hover:hover)").matches) box.addEventListener("pointermove", e => { const b = box.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - .5; my = (e.clientY - b.top) / b.height - .5; });
  const api = { ready: false, size, draw(ia, ib, k, da, db, t) {
    if (!ready || !W) return; const A = set[names[ia]], B = set[names[ib]], a = cover(names[ia], A), b = cover(names[ib], B); sx += (mx - sx) * .05; sy += (my - sy) * .05;
    [A.t, A.z, B.t, B.z].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); });
    gl.uniform2fv(U.cA, a[0]); gl.uniform2fv(U.oA, a[1]); gl.uniform2fv(U.cB, b[0]); gl.uniform2fv(U.oB, b[1]); gl.uniform2f(U.mv, sx * -.02 + Math.sin(t * .22) * .006, sy * .012 + Math.sin(t * .17) * .003); gl.uniform2f(U.px, W, H);
    gl.uniform1f(U.k, k); gl.uniform1f(U.dA, da); gl.uniform1f(U.dB, db); gl.uniform1f(U.t, t % 600); gl.uniform1f(U.fA, names[ia] === "lars" ? 1 : .32); gl.uniform1f(U.fB, names[ib] === "lars" ? 1 : .32); gl.drawArrays(gl.TRIANGLES, 0, 3);
  } }; size(); return api;
};
