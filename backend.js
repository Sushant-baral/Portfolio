const ME = {
  name: "Sushant Baral",
  roles: ["I take pictures.", "I code.", "I make things I need.", "I write."],
  github: "Sushant-baral",
  links: {
    Instagram: "https://www.instagram.com/sushantbaral01",
    TikTok: "https://www.tiktok.com/@sushantbaral14",
    LinkedIn: "https://www.linkedin.com/in/sushant-baral-41349a411",
    GitHub: "https://github.com/Sushant-baral"
  },
  photos: [],
  wall: { url: "", key: "" },
  ownerEmail: "",
  secret: "Add your hidden line in script.js",
  projects: {},
  book: { percent: 15, lines: [
    "We just happen to be present in the present.",
    "Maybe I'm just a thought, maybe I'm not. No one knows, and no one will.",
    "Perhaps the freedom isn't in finding the ultimate answer, but in no longer needing one."
  ]}
};

const $ = id => document.getElementById(id);
const el = (tag, props={}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const button = (props, ...kids) => el("button", {type:"button", className:"box", ...props}, ...kids);
const link = (textContent, href) => el("a", {className:"box", textContent, href, target:"_blank", rel:"noopener"});
const say = (id, text) => $(id).textContent = text;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const root = document.documentElement;
say("name", ME.name);
say("progress", `Progress: ${ME.book.percent}%, in development`);
$("fill").style.width = ME.book.percent+"%";
document.querySelectorAll("[data-links]").forEach(box => box.append(...Object.entries(ME.links).map(([label,url]) =>
  url ? link(label, url) : el("a", {className:"box", textContent:label, href:"#contact"}))));
let ghRepos = [], myProjects = [], shown = [], visit = 0;
const cards = list => $("repos").replaceChildren(...(shown = list).map((r,i) => button({className:"card box", onclick:() => inspect(r)},
  el("b", {textContent:String(i+1).padStart(2,"0")}),
  el("h3", {textContent:r.name}),
  el("span", {textContent:ME.projects[r.name]?.about || r.description || "Open to read about it."}),
  el("small", {textContent:"Inspect" + (r.language ? " · "+r.language : "")}))));
const renderProjects = () => { const all = [...myProjects, ...ghRepos]; if (all.length) cards(all); };
const notes = new Map();
const readmeOnce = r => notes.get(r.name) || notes.set(r.name, readme(r)).get(r.name);
async function readme(r){
  try {
    const res = await fetch(`https://api.github.com/repos/${ME.github}/${r.name}/readme`);
    if (!res.ok) return {};
    const data = await res.json();
    const md = new TextDecoder().decode(Uint8Array.from(atob(data.content.replace(/\n/g,"")), ch => ch.charCodeAt(0)));
    const img = [...md.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)|<img[^>]+src=["']([^"']+)/gi)].map(m => m[1]||m[2]).find(u => !/shields\.io|badge/i.test(u));
    const text = md.replace(/```[\s\S]*?```|<[^>]+>|!\[[^\]]*\]\([^)]*\)/g,"").replace(/\[([^\]]*)\]\([^)]*\)/g,"$1")
      .replace(/^#+\s*/gm,"").replace(/[*`]/g,"").replace(/\n\s*\n+/g,"\n\n").trim();
    return { shot: img && new URL(img.replace("/blob/","/raw/"), data.download_url).href, text: text.length > 900 ? text.slice(0,900).trim()+"…" : text };
  } catch { return {}; }
}
async function inspect(r){
  const turn = ++visit;
  const own = ME.projects[r.name] || {};
  const demo = own.demo || r.homepage || (r.has_pages ? `https://${ME.github.toLowerCase()}.github.io/${r.name}/` : "");
  const picture = (src, alt) => $("pshow").append(el("img", {src, alt}));
  say("ptitle", r.name);
  say("pmeta", [r.language, r.pushed_at && "last updated "+new Date(r.pushed_at).toLocaleDateString()].filter(Boolean).join(" · "));
  say("pabout", own.about || r.description || "");
  $("pshow").replaceChildren();
  $("plinks").replaceChildren(...[demo && link("Open live", demo), r.html_url && link("See the code", r.html_url)].filter(Boolean));
  if (shown.length > 1) $("plinks").append(button({textContent:"Next project →", onclick:() => inspect(shown[(shown.indexOf(r)+1)%shown.length])}));
  if (!$("peek").open) $("peek").showModal();
  $("peek").scrollTop = 0;
  if (r.custom) return r.shot && picture(r.shot, "Picture of "+r.name);
  if (!r.html_url) return say("pabout", "Your real projects load here once the site is on GitHub Pages.");
  const found = await readmeOnce(r);
  if (turn !== visit || !$("peek").open) return;
  const shot = own.shot || found.shot;
  if (found.text && !own.about) say("pabout", found.text);
  if (!$("pabout").textContent) say("pabout", "No description written for this one yet.");
  if (shot) picture(shot, "Screenshot of "+r.name);
  else if (demo.startsWith("https://")) $("pshow").append(el("iframe", {src:demo, title:"Live preview of "+r.name, sandbox:"allow-scripts allow-same-origin allow-forms"}));
  else $("pshow").append(el("p", {className:"note", textContent:"No preview yet for this project."}));
}
$("peek").onclose = () => $("pshow").replaceChildren();
cards([{name:"Your projects", description:"They load from GitHub when the site is live."}]);
if (ME.github) fetch(`https://api.github.com/users/${ME.github}/repos?sort=updated&per_page=100`)
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(list => { const skip = [ME.github, ME.github+".github.io"].map(s => s.toLowerCase()); ghRepos = list.filter(r => !r.fork && !skip.includes(r.name.toLowerCase())); renderProjects(); })
  .catch(() => say("pnote", "Your GitHub projects can't load in this preview. They will on the live site."));
const art = [
  "M5 95 L35 50 L52 75 L68 45 L96 95 Z M70 22 a9 9 0 1 0 .1 0",
  "M50 50 c-8-22 -34-4 -12 8 c-24 8 -2 34 12 12 c12 24 38 2 14-12 c24-12 -4-32 -14-8 M50 72 C46 90 56 100 50 115",
  "M18 45 h64 v45 h-64 Z M36 45 l6-11 h16 l6 11 M50 55 a12 12 0 1 0 .1 0",
  "M10 70 q10-14 20 0 t20 0 t20 0 t20 0 M12 90 q10-14 20 0 t20 0 t20 0 M35 40 a15 15 0 0 1 30 0",
  "M20 100 V55 L50 30 L80 55 V100 Z M42 100 V75 h16 v25 M68 45 V30 h8 v22"
];
const blanks = [1,2,3,4,5].map(n => ({caption:"Photo "+n, story:"The story of this picture goes here."}));
let dbPhotos = [], top_ = 1;
const photoList = () => { const real = [...ME.photos, ...dbPhotos]; return real.length ? real : blanks; };
const picture = (p,i) => {
  if (p.src) return el("img", {src:p.src, alt:p.caption||"", draggable:false});
  const d = el("div");
  d.innerHTML = `<svg viewBox="0 0 100 120"><path d="${art[i%art.length]}"/></svg>`;
  return d.firstChild;
};
function openPhoto(p,i){ $("pbig").replaceChildren(picture(p,i)); say("pcap", p.caption||""); say("pstory", p.story||""); $("photo").showModal(); }
function addPhoto(p,i){
  const card = button({className:"shot box"}, picture(p,i), el("span", {textContent:p.caption||""}));
  const area = $("gallery");
  const clamp = (v,max) => Math.max(0, Math.min(max, v))+"px";
  card.style.left = `calc((100% - 190px) * ${(i*.37)%1})`;
  card.style.top = (20 + (i*173)%330)+"px";
  let start = null, moved = false;
  card.onpointerdown = e => { start = {x:e.clientX-card.offsetLeft, y:e.clientY-card.offsetTop, px:e.clientX, py:e.clientY}; moved = false; card.style.zIndex = ++top_; card.setPointerCapture(e.pointerId); };
  card.onpointermove = e => {
    if (!start) return;
    moved ||= Math.hypot(e.clientX-start.px, e.clientY-start.py) > 6;
    if (!moved) return;
    card.style.left = clamp(e.clientX-start.x, area.clientWidth-card.offsetWidth);
    card.style.top = clamp(e.clientY-start.y, area.clientHeight-card.offsetHeight);
  };
  card.onpointerup = card.onpointercancel = () => start = null;
  card.onclick = () => { if (moved) return moved = false; openPhoto(p,i); };
  area.append(card);
}
const renderGallery = () => { $("gallery").replaceChildren(); photoList().forEach(addPhoto); };
renderGallery();
$("openarchive").onclick = () => {
  $("agrid").replaceChildren(...photoList().map((p,i) => button({onclick:() => openPhoto(p,i)}, picture(p,i), el("span", {textContent:p.caption||""}))));
  $("archive").showModal();
};
let role = 0, chars = 0, back = false;
function type(){
  const word = ME.roles[role];
  chars += back ? -1 : 1;
  say("type", word.slice(0,chars));
  let wait = back ? 35 : 75;
  if (!back && chars === word.length) { back = true; wait = 1600; }
  else if (back && chars === 0) { back = false; role = (role+1)%ME.roles.length; }
  setTimeout(type, wait);
}
if (!calm) type();
const cv = $("pad"), g = cv.getContext("2d");
let trail = [];
(function draw(now=0){
  trail = trail.filter(p => now-p.t < 900);
  g.clearRect(0,0,cv.width,cv.height);
  g.strokeStyle = getComputedStyle(document.body).color; g.lineWidth = 2.5; g.lineCap = "round";
  g.beginPath();
  trail.forEach((p,i) => g[i ? "lineTo" : "moveTo"](p.x+(i ? Math.random()*2 : 0), p.y+(i ? Math.random()*2 : 0)));
  g.stroke();
  requestAnimationFrame(draw);
})();
const P = d => new Path2D(d);
const glyphs = [
  {s:P("M20 20c4-3 8 2 4 6s-13 1-12-7 10-13 18-9 9 17 0 23-24 4-27-9")},
  {f:P("M20 3C34 2 38 18 32 30S8 40 5 26 8 4 20 3Z"), w:P("M11 17a4 4 0 1 0 8 0 4 4 0 1 0-8 0M23 17a4 4 0 1 0 8 0 4 4 0 1 0-8 0M13 27q8 7 15 0")},
  {s:P("M6 34C4 14 16 4 34 6C36 24 24 36 6 34ZM8 32L30 10")},
  {f:P("M20 2l5 12 13 1-10 9 4 13-12-7-12 7 4-13L2 15l13-1Z")},
  {s:P("M3 12q6-9 12 0t12 0 10 0M3 22q6-9 12 0t12 0 10 0M3 32q6-9 12 0t12 0 10 0")},
  {s:P("M8 36V14Q8 3 20 3t12 11v22l-6-6-6 6-6-6ZM15 14v3M25 14v3M15 24h10")},
  {f:P("M20 6a14 14 0 1 0 .1 0Z"), w:P("M20 13a7 7 0 1 0 .1 0"), s:P("M20 0v3M20 37v3M0 20h3M37 20h3M6 6l3 3M31 31l3 3M34 6l-3 3M6 34l3-3")},
  {s:P("M4 36L34 6M22 5h13v13M4 28l8 8M9 23l8 8")},
  {s:P("M3 20Q20 2 37 20Q20 38 3 20ZM3 6l5 5M20 2v5M37 6l-5 5"), f:P("M20 14a6 6 0 1 0 .1 0Z")},
  {f:P("M15 38V26C2 27 3 14 5 8h6c0 9 1 11 4 11V3h10v22c5 0 4-6 4-13h6c1 14-2 20-10 20v6Z")},
  {s:P("M8 8l24 24M32 8L8 32"), f:P("M20 1a3 3 0 1 0 .1 0M20 33a3 3 0 1 0 .1 0M3 17a3 3 0 1 0 .1 0M37 17a3 3 0 1 0 .1 0")},
  {s:P("M5 22q0-19 16-19t14 17q0 8-6 9v8H12v-8q-7-2-7-7M17 37v-5M24 37v-5"), f:P("M13 15a4 5 0 1 0 .1 0M28 15a4 5 0 1 0 .1 0")},
  {s:P("M4 30L12 8l8 22 8-22 8 22M6 37h28")},
  {s:P("M20 4a16 16 0 1 0 .1 0M20 11a9 9 0 1 0 .1 0"), f:P("M20 17a3 3 0 1 0 .1 0Z")}
];
const swirls = [
  {s:P("M20 20c3-3 7 1 4 4s-11 2-11-5 9-12 16-8 8 16-1 22-22 5-27-5")},
  {s:P("M6 34C4 16 18 4 34 6C36 22 24 36 6 34ZM9 31L28 12")},
  {s:P("M4 14q8-10 16 0t16 0M4 27q8-10 16 0t16 0")},
  {s:P("M3 30C12 30 24 8 16 6S8 30 22 30 36 8 30 8 24 28 38 30")},
  {s:P("M6 34L32 8M18 7h15v15")},
  {s:P("M12 6a7 7 0 1 0 .1 0M28 24a5 5 0 1 0 .1 0"), f:P("M31 7a3 3 0 1 0 .1 0M10 28a3 3 0 1 0 .1 0")},
  {s:P("M5 20C12 4 28 4 35 20M11 26c5-10 13-10 18 0M18 32q2-4 4 0")},
  {s:P("M20 6L36 32H4Z")}
];
const bg = $("bg"), bx = bg.getContext("2d"), still = el("canvas"), sx = still.getContext("2d");
let cells = [], ink = "#fff", paper = "#000", mouse = {x:-999,y:-999}, bursts = [], busy = false;
function swirlTile(){
  const t = el("canvas", {width:192, height:192}), x = t.getContext("2d");
  x.strokeStyle = x.fillStyle = ink; x.lineWidth = 3.6; x.lineCap = x.lineJoin = "round";
  for (let i=0; i<64; i++) {
    const shape = swirls[(i*5+(i>>3))%swirls.length], cx = (i%8)*24+12, cy = (i>>3)*24+12+(i%2)*6;
    for (const dx of [-192,0,192]) for (const dy of [-192,0,192]) {
      x.save(); x.translate(cx+dx,cy+dy); x.rotate(i*2.4); x.scale(.62,.62); x.translate(-20,-20);
      if (shape.s) x.stroke(shape.s);
      if (shape.f) x.fill(shape.f);
      x.restore();
    }
  }
  return t.toDataURL();
}
function doodle(x,c,scale,turn,alpha){
  x.save(); x.translate(c.x,c.y); x.rotate(c.a+turn); x.scale(scale,scale); x.translate(-20,-20);
  x.globalAlpha = alpha; x.lineCap = x.lineJoin = "round"; x.lineWidth = 3.6; x.strokeStyle = x.fillStyle = ink;
  const shape = c.set[c.k];
  if (shape.f) x.fill(shape.f);
  if (shape.s) x.stroke(shape.s);
  if (shape.w) { x.strokeStyle = paper; x.stroke(shape.w); }
  x.restore();
}
function layout(){
  const css = getComputedStyle(root);
  ink = css.getPropertyValue("--ink").trim(); paper = css.getPropertyValue("--bg").trim();
  bg.width = still.width = cv.width = innerWidth; bg.height = still.height = cv.height = innerHeight;
  root.style.setProperty("--swirl", `url(${swirlTile()})`);
  const sub = !!document.body.dataset.page, set = sub ? swirls : glyphs, gap = sub ? 30 : 44;
  cells = [];
  for (let y=18, row=0, n=0; y<innerHeight+40; y+=gap-2, row++) for (let x=(row%2)*gap/2; x<innerWidth+40; x+=gap, n++)
    cells.push({set, x:x+(n*37%9)-4, y:y+(n*53%9)-4, k:(n*5+row*3)%set.length, a:(n*2.4)%6.28, s:(sub ? .6 : .8)+(n%4)*.05});
  cells.forEach(c => doodle(sx,c,c.s,0,.55));
  frame();
}
function frame(now=performance.now()){
  busy = false; bx.clearRect(0,0,bg.width,bg.height); bx.drawImage(still,0,0);
  const pop = (c,size,turn,dy=0) => { const d = {...c, y:c.y+dy}; bx.fillStyle = paper; bx.beginPath(); bx.arc(d.x,d.y,23*size,0,7); bx.fill(); doodle(bx,d,size,turn,1); };
  for (const c of cells) { const near = 1-Math.hypot(c.x-mouse.x, c.y-mouse.y)/110; if (near > 0) pop(c, c.s+near*.9, near*.6); }
  bursts = bursts.filter(b => now-b.t < 900);
  for (const {c,t,mode} of bursts) { const q = (now-t)/900, up = Math.sin(q*Math.PI); pop(c, c.s+up*1.8, mode===0 ? q*6.28 : mode===1 ? Math.sin(q*18)*.5 : 0, mode===2 ? -up*60 : 0); }
  if (bursts.length) ask();
}
const ask = () => { if (!busy) { busy = true; requestAnimationFrame(frame); } };
if (!calm) {
  addEventListener("pointermove", e => { trail.push({x:e.clientX, y:e.clientY, t:performance.now()}); mouse = {x:e.clientX, y:e.clientY}; ask(); });
  addEventListener("pointerdown", e => {
    if (e.target.closest("header,section,nav,dialog")) return;
    cells.filter(c => Math.hypot(c.x-e.clientX, c.y-e.clientY) < 90).forEach((c,i) => bursts.push({c, t:performance.now()+i*20, mode:(c.k+i)%3}));
    ask();
  });
}
addEventListener("resize", layout);
const shut = d => { if (calm) d.close(); else d.classList.add("closing"); };
document.querySelectorAll("dialog").forEach(d => {
  d.oncancel = e => { e.preventDefault(); shut(d); };
  d.addEventListener("close", () => d.classList.remove("closing"));
  d.addEventListener("animationend", e => { if (e.animationName === "popout") d.close(); });
});
document.querySelectorAll("dialog .close, #pclose").forEach(x => x.onclick = () => shut(x.closest("dialog")));
let line = 0;
function showLine(){ $("lines").replaceChildren(el("p", {textContent:ME.book.lines[line]})); say("next", line === ME.book.lines.length-1 ? "Start again" : "Next line"); }
$("openbook").onclick = () => { line = 0; $("critic").showModal(); showLine(); };
$("next").onclick = () => { line = (line+1)%ME.book.lines.length; showLine(); };
let typed = "", taps = 0;
const reveal = () => { say("hidden", ME.secret); if (!document.querySelector("dialog[open]")) $("secret").showModal(); };
addEventListener("keydown", e => { if (e.target.tagName === "INPUT" || e.key.length !== 1) return; typed = (typed+e.key.toLowerCase()).slice(-6); if (typed === "critic") reveal(); });
$("eye").onclick = () => { if (++taps === 3) { taps = 0; reveal(); } };
const store = { get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const online = ME.wall.url && ME.wall.key;
let token = "", mine = [], cur = null;
const call = (path,opts={}) => fetch(ME.wall.url+path, {...opts, headers:{apikey:ME.wall.key, "Content-Type":"application/json", ...(token && {Authorization:"Bearer "+token}), ...opts.headers}}).catch(() => null);
const read = async path => { const res = await call(path); return res?.ok ? res.json() : []; };
const drawn = list => list.filter(d => Array.isArray(d.strokes));
function paint(canvas, strokes, trim){
  const x = canvas.getContext("2d"), lines = strokes.filter(Array.isArray), points = lines.flat();
  let ox = 0, oy = 0;
  if (trim && points.length) {
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    ox = Math.min(...xs)-6; oy = Math.min(...ys)-6;
    canvas.width = Math.min(412, Math.max(...xs)-ox+6); canvas.height = Math.min(272, Math.max(...ys)-oy+6);
  }
  x.clearRect(0,0,canvas.width,canvas.height);
  x.strokeStyle = getComputedStyle(document.body).color; x.lineWidth = 4; x.lineCap = x.lineJoin = "round";
  for (const s of lines) { x.beginPath(); s.forEach((p,i) => x[i ? "lineTo" : "moveTo"](p[0]-ox, p[1]-oy)); x.stroke(); }
}
function mark(d){ const canvas = el("canvas"), f = el("figure", {strokes:d.strokes}, canvas); if (d.name) f.append(el("figcaption", {textContent:d.name})); paint(canvas, d.strokes, true); return f; }
async function loadWall(){
  const list = online ? await read("/rest/v1/doodles?select=name,strokes&approved=is.true&order=created_at.desc&limit=60") : store.get("marks") || [];
  $("marks").replaceChildren(...drawn(list).map(mark));
}
const sk = $("sketch");
const at = e => { const q = sk.getBoundingClientRect(); return [Math.round((e.clientX-q.x)*sk.width/q.width), Math.round((e.clientY-q.y)*sk.height/q.height)]; };
const total = () => mine.reduce((t,s) => t+s.length, 0);
const wipe = () => { mine = []; paint(sk,mine); };
sk.onpointerdown = e => { sk.setPointerCapture(e.pointerId); cur = [at(e)]; mine.push(cur); paint(sk,mine); };
sk.onpointermove = e => { if (cur && total() < 1500) { cur.push(at(e)); paint(sk,mine); } };
sk.onpointerup = sk.onpointercancel = () => cur = null;
$("wipe").onclick = wipe;
$("pin").onclick = async () => {
  const typedName = $("who").value;
  if (!mine.length && typedName && online && ME.ownerEmail) {
    const res = await call("/auth/v1/token?grant_type=password", {method:"POST", body:JSON.stringify({email:ME.ownerEmail, password:typedName})});
    if (res?.ok) { token = (await res.json()).access_token; $("who").value = ""; say("wmsg", ""); $("owner").showModal(); return refreshOwner(); }
  }
  if (total() < 3) return say("wmsg", "Draw something first.");
  if (store.get("pinned")) return say("wmsg", "You've already left your doodle. Thank you!");
  const d = {name:typedName.trim().slice(0,30), strokes:mine};
  $("pin").disabled = true;
  if (online) {
    const res = await call("/rest/v1/doodles", {method:"POST", headers:{Prefer:"return=minimal"}, body:JSON.stringify(d)});
    if (!res?.ok) { $("pin").disabled = false; return say("wmsg", "That didn't save. Please try again."); }
    say("wmsg", "Thank you! It will appear on the wall once I approve it.");
  } else { store.set("marks", [d]); loadWall(); say("wmsg", "Saved on this device only. The shared wall isn't connected yet."); }
  store.set("pinned", true); wipe(); $("pin").disabled = false;
};
const baseLines = [...ME.book.lines];
async function loadItems(){
  if (!online) return [];
  const list = await read("/rest/v1/items?select=*&order=created_at.asc");
  const only = kind => list.filter(i => i.kind === kind);
  myProjects = only("project").map(i => ({custom:true, name:i.title||"Untitled", description:i.body, html_url:/^https?:/.test(i.link||"") ? i.link : "", shot:i.image_url}));
  dbPhotos = only("photo").filter(i => i.image_url).map(i => ({src:i.image_url, caption:i.title, story:i.body}));
  ME.book.lines = [...baseLines, ...only("line").map(i => i.body).filter(Boolean)];
  renderProjects();
  renderGallery();
  return list;
}
async function change(path,opts){
  const res = await call(path, {...opts, headers:{Prefer:"return=representation"}});
  const rows = res?.ok ? await res.json() : [];
  say("amsg", rows.length ? "Done." : "That didn't work. Log in again and check the setup.");
  await refreshOwner();
}
const action = (textContent, path, method, body) => button({textContent, onclick:() => change(path, {method, body})});
async function refreshOwner(){
  const items = await loadItems();
  $("mine").replaceChildren(...items.map(i => el("li", {}, `${i.kind}: ${i.title||i.body||""} `, action("Remove", `/rest/v1/items?id=eq.${i.id}`, "DELETE"))));
  const all = await read("/rest/v1/doodles?select=*&order=created_at.desc&limit=200");
  $("queue").replaceChildren(...drawn(all).map(d => {
    const f = mark(d), path = `/rest/v1/doodles?id=eq.${d.id}`;
    if (!d.approved) f.append(action("Approve", path, "PATCH", JSON.stringify({approved:true})));
    f.append(action("Remove", path, "DELETE"));
    return f;
  }));
  loadWall();
}
$("add").onsubmit = async e => {
  e.preventDefault();
  const kind = $("kind").value, file = $("afile").files[0];
  const item = {kind, title:$("atitle").value.trim(), body:$("atext").value.trim(), link:$("alink").value.trim()};
  if (kind === "photo" && !file) return say("amsg", "Choose a picture first.");
  if (kind === "project" && !item.title) return say("amsg", "Give the project a title.");
  if (kind === "line" && !item.body) return say("amsg", "Write the line first.");
  say("amsg", "Saving…");
  if (file) {
    const path = `/storage/v1/object/media/${Date.now()}-${file.name.replace(/[^\w.]+/g,"-")}`;
    const up = await call(path, {method:"POST", headers:{"Content-Type":file.type}, body:file});
    if (!up?.ok) return say("amsg", "The picture didn't upload. Keep it under 5 MB.");
    item.image_url = ME.wall.url+path.replace("/object/","/object/public/");
  }
  await change("/rest/v1/items", {method:"POST", body:JSON.stringify(item)});
  e.target.reset();
};
$("logout").onclick = () => { token = ""; shut($("owner")); };
loadWall(); loadItems();
const repaint = () => { layout(); paint(sk,mine); document.querySelectorAll("#marks figure").forEach(f => paint(f.querySelector("canvas"), f.strokes, true)); };
$("flip").onclick = () => { root.dataset.theme = getComputedStyle(root).getPropertyValue("--bg").trim() === "#fff" ? "light" : "dark"; repaint(); };
matchMedia("(prefers-color-scheme:dark)").addEventListener("change", repaint);
function route(){
  const name = location.hash.slice(1), page = ["projects","photos","book","contact"].includes(name) ? name : "";
  document.querySelectorAll("dialog[open]").forEach(d => d.close());
  if (page) document.body.dataset.page = page; else delete document.body.dataset.page;
  document.querySelectorAll("nav a").forEach(a => a.toggleAttribute("aria-current", a.hash === "#"+(page||name||"home")));
  layout();
  if (name === "wall") $("wall").scrollIntoView(); else scrollTo({top:0, behavior:"instant"});
}
addEventListener("hashchange", route);
route();