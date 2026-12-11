(() => {
"use strict";
/* ---------------- content defaults (from zintsomi.co.za) ---------------- */
const DEFAULT_SITE = {
  heroTitle: "Leave the storytelling to us.",
  heroLead: "Stories remind people how to remember, because stories do not forget. Zintsomi brings African folk tales to today's children through performance, books, audio and the storyteller doll Khalulu.",
  phone: "+27 61 526 5356",
  email: "nomsa@zintsomi.co.za",
  location: "Midrand, Gauteng",
  shopUrl: "https://elearning.zintsomi.co.za/shop-2/",
  videoUrl: "https://www.youtube.com/watch?v=ML7vw3aRrNk",
  brand: "#e8902b",
  accent: "#c4472e",
  logoId: "",
  founderPhotoId: ""
};
const DEFAULT_PRODUCTS = [
  {id:"frog",title:"A Frog with a Problem",language:"English",price:"",kind:"Read-along book",blurb:"A picture book from Zintsomi's collection of new and old folk tales.",motif:"frog",c1:"#2f7d55",c2:"#174a37",order:1},
  {id:"son",title:"Catch Up, My Son",language:"English",price:"",kind:"Read-along book",blurb:"A folk tale retold for young readers, with an audio read-along.",motif:"run",c1:"#c4472e",c2:"#7a2618",order:2},
  {id:"pig",title:"The Woman and the Pig",language:"isiZulu · English",price:"",kind:"Read-along book",blurb:"Available in isiZulu and English editions.",motif:"pig",c1:"#d77a9a",c2:"#8a3653",order:3},
  {id:"khalulu",title:"Khalulu the Storyteller",language:"Doll",price:"",kind:"Storytelling doll",blurb:"The storytelling doll children love. Khalulu tells stories in many of South Africa's languages.",motif:"doll",c1:"#e8902b",c2:"#9c5711",order:4}
];
const DEFAULT_PEOPLE = [
  {id:"nomsa",name:"Dr Nomsa Mdlalose",role:"Founder · Folklorist",bio:"Storyteller, author and folklorist with over 20 years in storytelling, writing and publishing.",order:0},
  {id:"majesty",name:"Majesty Mnyandu",role:"Storyteller",bio:"",order:1},
  {id:"malefu",name:"Malefu J. Mahloane",role:"Storyteller",bio:"",order:2},
  {id:"nokuthula",name:"Nokuthula Nozi",role:"Storyteller",bio:"",order:3},
  {id:"rotondwa",name:"Rotondwa Netshidane",role:"Storyteller",bio:"",order:4}
];
const GREETINGS = [["Sawubona","isiZulu"],["Molo","isiXhosa"],["Dumela","Sesotho"],["Thobela","Sepedi"],["Avuxeni","Xitsonga"],["Ndaa","Tshivenda"],["Lotjhani","isiNdebele"],["Dumelang","Setswana"],["Sawubona","siSwati"],["Goeie môre","Afrikaans"],["Hello","English"]];


/* ---------------- storage adapters ----------------
   On claude.ai the page uses the platform's shared store (window.claude).
   Anywhere else (GitHub Pages, local file) it falls back to DEMO MODE:
   content is saved in this browser's localStorage only. Swap localDB()/localAssets()
   for a real backend (Supabase, Firebase, a CMS API) before going live. */
const rid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function localDB(){
  const KEY="zintsomi:db";
  const load=()=>{ try{ return JSON.parse(localStorage.getItem(KEY))||null }catch{ return null } };
  let data=load();
  if(!data){
    data={site:{settings:{...DEFAULT_SITE}},products:{},storytellers:{},events:{},gallery:{},messages:{}};
    DEFAULT_PRODUCTS.forEach(p=>{const {id,...r}=p; data.products[id]=r});
    DEFAULT_PEOPLE.forEach(p=>{const {id,...r}=p; data.storytellers[id]=r});
    try{ localStorage.setItem(KEY,JSON.stringify(data)) }catch{}
  }
  const subs=new Set();
  const notify=()=>subs.forEach(f=>f());
  const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(data)) }catch(e){ throw new Error("Browser storage is full. Remove some photos and try again.") } notify() };
  addEventListener("storage",e=>{ if(e.key===KEY){ data=load()||data; notify() } });
  const split=p=>{ const i=p.lastIndexOf("/"); return [p.slice(0,i),p.slice(i+1)] };
  const snap=(id,v)=>({id,exists:!!v,data:()=>v?{...v}:undefined,metadata:{fromCache:false,hasPendingWrites:false}});
  const doc=path=>{ const [c,id]=split(path); return {
    get:async()=>snap(id,(data[c]||{})[id]),
    set:async v=>{ (data[c]=data[c]||{})[id]={...v}; save() },
    update:async v=>{ data[c]=data[c]||{}; data[c][id]={...(data[c][id]||{}),...v}; save() },
    delete:async()=>{ if(data[c]) delete data[c][id]; save() },
    onSnapshot:fn=>{ const f=()=>fn(snap(id,(data[c]||{})[id])); subs.add(f); setTimeout(f); return ()=>subs.delete(f) }
  }};
  const collection=c=>({
    doc:id=>doc(c+"/"+(id||rid())),
    add:async v=>{ const id=rid(); (data[c]=data[c]||{})[id]={...v}; save(); return doc(c+"/"+id) },
    onSnapshot:fn=>{ const f=()=>{ const docs=Object.entries(data[c]||{}).map(([id,v])=>snap(id,v)); fn({docs,size:docs.length,empty:!docs.length}) }; subs.add(f); setTimeout(f); return ()=>subs.delete(f) }
  });
  return {doc,collection};
}
function localAssets(){
  const shrink=file=>new Promise((res,rej)=>{
    if(file.type==="image/svg+xml"){ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(file); return }
    const img=new Image(), url=URL.createObjectURL(file);
    img.onload=()=>{ const m=1400, k=Math.min(1,m/Math.max(img.width,img.height)); const c=document.createElement("canvas");
      c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url); res(c.toDataURL(file.type==="image/png"?"image/png":"image/jpeg",.82)) };
    img.onerror=()=>rej(new Error("That file isn't an image this browser can read. Try a JPG or PNG."));
    img.src=url;
  });
  return { upload: async file=>{ const d=await shrink(file); const id="local-"+rid();
    try{ localStorage.setItem("zintsomi:img:"+id,d) }catch{ throw new Error("Browser storage is full. Use smaller photos or remove some first.") }
    return {id,url:d} } };
}

/* ---------------- state ---------------- */
const S = { site:{...DEFAULT_SITE}, products:null, people:null, events:null, gallery:null, messages:null,
  db:null, assets:null, isAdmin:false, dbState:"loading", adminTab:"overview", editing:null, confirm:null, notice:null };

const $ = (s,r=document)=>r.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl = u => (typeof u==="string" && /^https:\/\//.test(u)) ? u : "";
const blob = id => { if(!id) return ""; if(String(id).startsWith("local-")){ try{ return localStorage.getItem("zintsomi:img:"+id)||"" }catch{ return "" } } return "/_blob/"+encodeURIComponent(id) };
const isHex = v => /^#[0-9a-f]{6}$/i.test(v||"");
const products = () => (S.products && S.products.length ? S.products : DEFAULT_PRODUCTS).slice().sort((a,b)=>(a.order??99)-(b.order??99));
const people = () => (S.people && S.people.length ? S.people : DEFAULT_PEOPLE).slice().sort((a,b)=>(a.order??99)-(b.order??99));
const initials = n => String(n||"?").replace(/^Dr\.?\s+/,"").split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();
const today = () => new Date().toISOString().slice(0,10);
const fmtDate = d => { try{ return new Date(d+"T12:00:00").toLocaleDateString("en-ZA",{day:"numeric",month:"short",year:"numeric"}) }catch{ return d } };

/* ---------------- brand + logo ---------------- */
const FLAME = `<svg class="flame" viewBox="0 0 28 34" aria-hidden="true"><path d="M14 1c2 6 9 9 9 18a9 9 0 0 1-18 0c0-4 2-7 4-9 0 3 1 5 3 6-1-6 0-11 2-15z" fill="var(--brand)"/><path d="M14 16c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 1 1 2 2 2-1-2-1-4 0-6z" fill="var(--accent)"/></svg>`;
function applyBrand(){
  const r=document.documentElement.style;
  if(isHex(S.site.brand)) r.setProperty("--brand",S.site.brand);
  if(isHex(S.site.accent)) r.setProperty("--accent",S.site.accent);
  $("#logo").innerHTML = S.site.logoId ? `<img src="${blob(S.site.logoId)}" alt="Zintsomi">` : `${FLAME}<span>Zintsomi</span>`;
  document.querySelectorAll("[data-bind]").forEach(el=>{ el.textContent = S.site[el.dataset.bind]||"" });
}

/* ---------------- book cover art ---------------- */
const MOTIFS = {
  frog:`<svg class="motif" viewBox="0 0 200 160"><ellipse cx="100" cy="120" rx="80" ry="34" fill="rgba(0,0,0,.18)"/><path d="M30 120c0-40 30-70 70-70s70 30 70 70z" fill="#8fd18a"/><circle cx="68" cy="56" r="20" fill="#8fd18a"/><circle cx="132" cy="56" r="20" fill="#8fd18a"/><circle cx="68" cy="54" r="9" fill="#fff"/><circle cx="132" cy="54" r="9" fill="#fff"/><circle cx="70" cy="56" r="4" fill="#1d1a24"/><circle cx="130" cy="56" r="4" fill="#1d1a24"/><path d="M70 96q30 18 60 0" stroke="#174a37" stroke-width="5" fill="none" stroke-linecap="round"/><text x="150" y="30" font-size="40" font-weight="800" fill="#fff" font-family="sans-serif">?</text></svg>`,
  run:`<svg class="motif" viewBox="0 0 200 160"><circle cx="150" cy="40" r="26" fill="#f5c26b"/><path d="M0 140q100-40 200 0v20H0z" fill="rgba(0,0,0,.2)"/><g stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"><circle cx="78" cy="46" r="10" fill="#fff"/><path d="M76 60l-8 36 22 26M70 96l-24 24M74 70l26 10M74 70l-22 4"/></g><g stroke="rgba(255,255,255,.5)" stroke-width="4" stroke-linecap="round"><path d="M10 70h26M4 90h30M14 110h20"/></g></svg>`,
  pig:`<svg class="motif" viewBox="0 0 200 160"><ellipse cx="110" cy="100" rx="70" ry="48" fill="#ffc2d1"/><circle cx="60" cy="84" r="34" fill="#ffc2d1"/><ellipse cx="38" cy="90" rx="14" ry="11" fill="#f59ab4"/><circle cx="34" cy="90" r="3" fill="#8a3653"/><circle cx="43" cy="90" r="3" fill="#8a3653"/><circle cx="62" cy="72" r="4" fill="#1d1a24"/><path d="M66 52l12-18 6 22z" fill="#f59ab4"/><path d="M178 92q16-6 8 10" stroke="#f59ab4" stroke-width="5" fill="none"/><rect x="80" y="136" width="12" height="20" rx="4" fill="#f59ab4"/><rect x="140" y="136" width="12" height="20" rx="4" fill="#f59ab4"/></svg>`,
  doll:`<svg class="motif" viewBox="0 0 200 160"><path d="M60 160c0-50 18-74 40-74s40 24 40 74z" fill="#3a3f86"/><path d="M60 160c0-50 18-74 40-74s40 24 40 74" fill="none" stroke="#f5c26b" stroke-width="5" stroke-dasharray="8 8"/><circle cx="100" cy="62" r="30" fill="#7a4a2a"/><path d="M68 52q32-40 64 0q-8-26-32-26t-32 26z" fill="#c4472e"/><circle cx="90" cy="64" r="4" fill="#fff"/><circle cx="110" cy="64" r="4" fill="#fff"/><path d="M90 78q10 8 20 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#fff" opacity=".9"><circle cx="160" cy="40" r="4"/><circle cx="176" cy="60" r="3"/><circle cx="150" cy="18" r="2.5"/></g></svg>`,
  book:`<svg class="motif" viewBox="0 0 200 160"><path d="M30 40q35-14 70 0v100q-35-14-70 0z" fill="rgba(255,255,255,.85)"/><path d="M100 40q35-14 70 0v100q-35-14-70 0z" fill="rgba(255,255,255,.7)"/></svg>`
};
function coverHTML(p){
  if(p.imageId) return `<div class="cover"><img src="${blob(p.imageId)}" alt="${esc(p.title)} cover" loading="lazy"><div class="shine"></div></div>`;
  const c1 = isHex(p.c1)?p.c1:"var(--brand)", c2 = isHex(p.c2)?p.c2:"var(--accent)";
  return `<div class="cover" style="background:linear-gradient(150deg,${c1},${c2})">${MOTIFS[p.motif]||MOTIFS.book}<div class="art"><span class="by">Zintsomi Stories</span><h4>${esc(p.title)}</h4></div><div class="shine"></div></div>`;
}
function bookCard(p){
  const shop = safeUrl(p.link) || safeUrl(S.site.shopUrl);
  return `<article class="book reveal">${coverHTML(p)}
    <div class="row"><span class="tag">${esc(p.kind||"Book")}</span>${p.price?`<span class="price">${esc(p.price)}</span>`:""}</div>
    <h3>${esc(p.title)}</h3><p class="muted" style="font-size:15px">${esc(p.blurb||"")} ${p.language?`<br><b style="color:var(--ink)">${esc(p.language)}</b>`:""}</p>
    ${shop?`<a class="btn btn-ghost btn-sm" href="${esc(shop)}" target="_blank" rel="noopener">Buy online <span class="arr">→</span></a>`:""}
  </article>`;
}
function personCard(p){
  return `<article class="person reveal"><div class="ph">${esc(initials(p.name))}${p.photoId?`<img src="${blob(p.photoId)}" alt="${esc(p.name)}" loading="lazy">`:""}</div>
    <div><h3>${esc(p.name)}</h3><span class="eyebrow">${esc(p.role||"Storyteller")}</span></div>${p.bio?`<p class="muted">${esc(p.bio)}</p>`:""}</article>`;
}
function eventRows(list){
  if(S.events===null && S.dbState==="loading") return `<p class="muted">Loading events…</p>`;
  if(!list.length) return `<div class="empty"><h3>No sessions on the calendar right now</h3><p class="muted">New storytelling sessions, festivals and workshops are announced here first. Want Zintsomi at your school or event?</p><a class="btn btn-fire btn-sm" href="#contact">Book a storyteller <span class="arr">→</span></a></div>`;
  return `<div class="events">${list.map(e=>{
    const d=new Date((e.date||today())+"T12:00:00");
    const link=safeUrl(e.link);
    return `<article class="event reveal"><div class="date"><b>${d.getDate()||"–"}</b><span>${esc(d.toLocaleDateString("en-ZA",{month:"short",year:"numeric"}))}</span></div>
      <div style="min-width:0"><h3>${esc(e.title)}</h3><p class="where muted">${esc([e.time,e.venue].filter(Boolean).join(" · "))}</p>${e.description?`<p style="margin-top:6px;font-size:15px">${esc(e.description)}</p>`:""}</div>
      <div class="act">${link?`<a class="btn btn-ink btn-sm" href="${esc(link)}" target="_blank" rel="noopener">Details <span class="arr">→</span></a>`:`<a class="btn btn-ghost btn-sm" href="#contact">Enquire</a>`}</div></article>`}).join("")}</div>`;
}
const upcoming = () => (S.events||[]).filter(e=>(e.date||"")>=today()).sort((a,b)=>a.date<b.date?-1:1);
function galleryHTML(){
  const g=(S.gallery||[]).filter(x=>x.imageId).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  if(!g.length) return `<div class="empty"><h3>Photos from our sessions are coming</h3><p class="muted">Pictures from storytelling sessions, festivals and workshops appear here once the Zintsomi team adds them.</p></div>`;
  return `<div class="gallery">${g.map(x=>`<figure class="reveal"><img src="${blob(x.imageId)}" alt="${esc(x.caption||"Zintsomi event photo")}" loading="lazy">${x.caption?`<figcaption>${esc(x.caption)}</figcaption>`:""}</figure>`).join("")}</div>`;
}

/* ---------------- icons ---------------- */
const IC = {
  voice:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M19 11a7 7 0 0 1-14 0M12 18v3"/></svg>`,
  kids:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 19V6a2 2 0 0 1 2-2h12v15H6a2 2 0 0 0-2 2"/><path d="M8 8h6M8 12h4"/></svg>`,
  cal:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>`,
  bag:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 8h14l-1 13H6z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>`,
  play:`<svg width="30" height="30" viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z" fill="var(--night)"/></svg>`
};

/* ---------------- views ---------------- */
function heroTitleHTML(t){
  const words=String(t).split(/\s+/);
  return words.map((w,i)=>{ const last=i===words.length-1; return `<span class="w" style="animation-delay:${120+i*90}ms">${last?`<em>${esc(w)}</em>`:esc(w)}</span>` }).join(" ");
}
const V = {};
V.home = () => `
<section class="hero night">
  <canvas id="embers" aria-hidden="true"></canvas><div class="glow"></div>
  <div class="wrap">
    <span class="eyebrow">Storytelling · Publishing · Since 2007</span>
    <h1 style="margin-top:18px">${heroTitleHTML(S.site.heroTitle)}</h1>
    <p class="lead">${esc(S.site.heroLead)}</p>
    <div class="ctas"><a class="btn btn-fire magnet" href="#contact">Book a storyteller <span class="arr">→</span></a><a class="btn btn-ghost magnet" href="#shop">Browse books & Khalulu</a></div>
    <div class="meta"><div><b data-count="20">0</b>+ years telling stories</div><div><b data-count="8">0</b>+ countries reached</div><div><b data-count="2015">0</b>Imbokodo Award</div></div>
  </div>
</section>
<div class="marquee" aria-label="Greetings in South Africa's languages"><div class="track">${[...GREETINGS,...GREETINGS].map(([g,l])=>`<span>${esc(g)}<small>${esc(l)}</small></span>`).join("")}</div></div>

<section class="band"><div class="wrap">
  <div class="sec-head"><div><span class="eyebrow">What we do</span><h2>Old stories, told for children growing up now.</h2></div>
  <p class="muted">Zintsomi professionalises the art of storytelling, starts conversations around stories and makes traditional tales entertaining and accessible through new products.</p></div>
  <div class="pillars">
    <a class="pillar reveal" href="#storytellers"><span class="ic">${IC.voice}</span><h3>Storytellers</h3><p class="muted">Trained storytellers who hold the stories and share them in creative, entertaining ways.</p><span class="go">Meet them →</span></a>
    <a class="pillar reveal" href="#shop"><span class="ic">${IC.kids}</span><h3>Kidz Corner</h3><p class="muted">Books, toys and music in many of South Africa's official languages.</p><span class="go">Explore →</span></a>
    <a class="pillar reveal" href="#events"><span class="ic">${IC.cal}</span><h3>What's on</h3><p class="muted">Storytelling sessions, festivals, book fairs and workshops.</p><span class="go">See events →</span></a>
    <a class="pillar reveal" href="#shop"><span class="ic">${IC.bag}</span><h3>Shop</h3><p class="muted">Read-along books, audio stories and Khalulu the storytelling doll.</p><span class="go">Shop now →</span></a>
  </div>
</div></section>

<section class="band" style="background:var(--paper-2)"><div class="wrap">
  <div class="sec-head"><div><span class="eyebrow">From the shelf</span><h2>Books & Khalulu</h2></div><a class="btn btn-ink" href="#shop">All products <span class="arr">→</span></a></div>
  <div class="shelf">${products().slice(0,4).map(bookCard).join("")}</div>
</div></section>

<section class="band night"><div class="wrap founder">
  <div class="portrait reveal">${S.site.founderPhotoId?`<img src="${blob(S.site.founderPhotoId)}" alt="Dr Nomsa Mdlalose">`:`<div class="ph">NM</div>`}</div>
  <div>
    <span class="eyebrow">Founder</span>
    <blockquote style="margin-top:18px">Stories remind people how to remember, because stories do not forget.</blockquote>
    <p class="muted" style="margin-top:22px;max-width:56ch">Dr Nomsa Mdlalose is a folklorist, researcher, author and storyteller. She founded Zintsomi to nurture storytelling as a profession and to keep African oral literature alive for the next generation.</p>
    <div class="creds"><div><b>PhD in Folklore</b><span class="muted">University of the Witwatersrand</span></div><div><b>Master's in Storytelling</b><span class="muted">Tennessee State University, USA</span></div><div><b>Imbokodo Award</b><span class="muted">2015, for African languages and storytelling</span></div></div>
    <a class="btn btn-fire" href="#about" style="margin-top:32px">Read our story <span class="arr">→</span></a>
  </div>
</div></section>

<section class="band"><div class="wrap">
  <div class="sec-head"><div><span class="eyebrow">Coming up</span><h2>Sessions & festivals</h2></div><a class="btn btn-ghost" href="#events">Full calendar <span class="arr">→</span></a></div>
  ${eventRows(upcoming().slice(0,3))}
</div></section>

<section class="band" style="background:var(--paper-2)"><div class="wrap watch">
  <a class="vid reveal" href="${esc(safeUrl(S.site.videoUrl)||DEFAULT_SITE.videoUrl)}" target="_blank" rel="noopener" aria-label="Watch the Zintsomi video on YouTube"><span class="ring"></span><span class="play">${IC.play}</span></a>
  <div><span class="eyebrow">Watch</span><h2 style="font-size:clamp(32px,4vw,52px);margin-top:10px">New and old folk tales from around the country.</h2><p class="muted" style="margin-top:16px">See a Zintsomi storyteller at work, then bring the experience to your school, library or festival.</p><a class="btn btn-ink" style="margin-top:24px" href="#contact">Bring us to your school <span class="arr">→</span></a></div>
</div></section>`;

V.about = () => `
<section class="phead night"><div class="orb"></div><div class="wrap" style="position:relative"><span class="eyebrow">About Zintsomi</span><h1>A home for African stories and storytellers.</h1><p class="muted">Founded by Dr Nomsa Mdlalose in 2007, Zintsomi is a Midrand-based storytelling and publishing company working to make storytelling a recognised profession in South Africa.</p></div></section>
<section class="band"><div class="wrap">
  <div class="timeline">
    <div class="tl reveal"><b>Origins</b><h4>A folklorist's vision</h4><p>Born from a passion for African oral literature and a wish to nurture storytelling as a career.</p></div>
    <div class="tl reveal"><b>Early years</b><h4>Training storytellers</h4><p>Training and mentoring new storytellers, and making the first products for children and adults.</p></div>
    <div class="tl reveal"><b>Growth</b><h4>Schools & partners</h4><p>Partnerships with schools and cultural groups, with National Arts Council support creating jobs for women and youth.</p></div>
    <div class="tl reveal"><b>Products</b><h4>Khalulu & read-alongs</h4><p>The storytelling doll Khalulu, read-along books, and digital and audio stories.</p></div>
    <div class="tl reveal"><b>Next</b><h4>Animation, VR & AR</h4><p>Animated stories and immersive VR and AR storytelling, shared with international partners.</p></div>
  </div>
</div></section>
<section class="band" style="background:var(--paper-2);padding-top:72px"><div class="wrap founder" style="align-items:start">
  <div class="portrait reveal">${S.site.founderPhotoId?`<img src="${blob(S.site.founderPhotoId)}" alt="Dr Nomsa Mdlalose">`:`<div class="ph">NM</div>`}</div>
  <div class="prose">
    <span class="eyebrow">Dr Nomsa Mdlalose</span>
    <h2 style="font-size:clamp(32px,4vw,52px)">Folklorist, author, storyteller, social entrepreneur.</h2>
    <p>Dr Mdlalose has told stories in South Africa and internationally for many years. She has published several children's books, academic articles and poetry, and is a founding member of the Kwesukela Storytelling Academy.</p>
    <p>She designs storytelling programmes for companies and individuals, and mentors community groups in both the art and the business of storytelling. She holds a Master's degree in Storytelling from Tennessee State University in the United States and a Doctorate in Folklore from Wits University, specialising in African oral literature and linguistics.</p>
    <p>She won the 2015 Imbokodo Award for the promotion of African languages and storytelling, has served on the literature panels of the National Arts Council and the Freedom Park council, and sits on the board of the Southern African Folklore Society. Her first cultural knowledge came from her mother, S'bongile Dlamini.</p>
    <h3>The first storytelling course of its kind in Africa</h3>
    <p>Zintsomi created a storytelling course to bring wider recognition to African storytelling traditions and techniques. It is now taught through the Zintsomi Storytelling College.</p>
    <div><a class="btn btn-fire" href="https://zintsomistorytellingcollege.co.za/" target="_blank" rel="noopener">Visit the Storytelling College <span class="arr">↗</span></a></div>
  </div>
</div></section>`;

V.storytellers = () => `
<section class="phead night"><div class="orb"></div><div class="wrap" style="position:relative"><span class="eyebrow">Our storytellers</span><h1>The people who hold the stories.</h1><p class="muted">Every Zintsomi storyteller is trained in the art form. Book one for a school visit, festival, library session or corporate programme.</p></div></section>
<section class="band"><div class="wrap"><div class="people">${people().map(personCard).join("")}</div>
<div style="margin-top:56px"><a class="btn btn-fire" href="#contact">Book a storyteller <span class="arr">→</span></a></div></div></section>`;

V.shop = () => `
<section class="phead night"><div class="orb"></div><div class="wrap" style="position:relative"><span class="eyebrow">Kidz Corner & shop</span><h1>Stories to take home.</h1><p class="muted">Read-along books, audio stories and Khalulu the storytelling doll, in many of South Africa's official languages.</p></div></section>
<section class="band"><div class="wrap"><div class="shelf">${products().map(bookCard).join("")}</div>
<div class="empty" style="margin-top:56px"><h3>Looking for something else?</h3><p class="muted">The full catalogue, including audio stories, is in the Zintsomi online shop.</p><a class="btn btn-ink" href="${esc(safeUrl(S.site.shopUrl)||DEFAULT_SITE.shopUrl)}" target="_blank" rel="noopener">Open the online shop <span class="arr">↗</span></a></div></div></section>`;

V.events = () => {
  const past=(S.events||[]).filter(e=>(e.date||"")<today()).sort((a,b)=>a.date<b.date?1:-1);
  return `
<section class="phead night"><div class="orb"></div><div class="wrap" style="position:relative"><span class="eyebrow">What's new</span><h1>Sessions, festivals & workshops.</h1><p class="muted">Where to hear a Zintsomi storyteller next.</p></div></section>
<section class="band"><div class="wrap"><div class="sec-head"><h2 style="font-size:36px">Upcoming</h2></div>${eventRows(upcoming())}
${past.length?`<div class="sec-head" style="margin-top:72px"><h2 style="font-size:36px">Past events</h2></div>${eventRows(past.slice(0,8))}`:""}</div></section>`;
};

V.gallery = () => `
<section class="phead night"><div class="orb"></div><div class="wrap" style="position:relative"><span class="eyebrow">Gallery</span><h1>Moments around the fire.</h1></div></section>
<section class="band"><div class="wrap">${galleryHTML()}</div></section>`;

V.contact = () => `
<section class="phead night"><div class="orb"></div><div class="wrap" style="position:relative"><span class="eyebrow">Contact</span><h1>Let's tell a story together.</h1><p class="muted">Bookings for schools, libraries, festivals and corporate programmes, stock enquiries and storytelling training.</p></div></section>
<section class="band"><div class="wrap contact">
  <div class="cards">
    <div class="ccard"><div><div class="k">Phone</div><div class="v">${esc(S.site.phone)}</div></div><button class="btn btn-ghost btn-sm" data-copy="${esc(S.site.phone)}">Copy</button></div>
    <div class="ccard"><div><div class="k">Email</div><div class="v">${esc(S.site.email)}</div></div><button class="btn btn-ghost btn-sm" data-copy="${esc(S.site.email)}">Copy</button></div>
    <div class="ccard"><div><div class="k">Based in</div><div class="v">${esc(S.site.location)}</div></div></div>
  </div>
  <form class="f" id="contactForm" novalidate>
    <div class="fld"><label for="c-name">Your name</label><input id="c-name" name="name" autocomplete="name" required><span class="err" hidden></span></div>
    <div class="fld"><label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required><span class="err" hidden></span></div>
    <div class="fld"><label for="c-phone">Phone <span class="muted">(optional)</span></label><input id="c-phone" name="phone" type="tel" autocomplete="tel"></div>
    <div class="fld"><label for="c-topic">What is it about?</label><select id="c-topic" name="topic"><option>Book a storyteller</option><option>School or library visit</option><option>Storytelling training</option><option>Shop or stock enquiry</option><option>Something else</option></select></div>
    <div class="fld full"><label for="c-msg">Message</label><textarea id="c-msg" name="message" rows="6" required placeholder="Date, venue, audience age and size help us plan"></textarea><span class="err" hidden></span></div>
    <div class="fld full"><button class="btn btn-fire" type="submit" id="c-send">Send message <span class="arr">→</span></button><div id="c-note" class="note" hidden></div></div>
  </form>
</div></section>`;

/* ---------------- admin ---------------- */
const TABS = [["overview","Overview"],["messages","Messages"],["events","Events"],["products","Shop"],["people","Storytellers"],["gallery","Gallery"],["site","Site & brand"]];
V.admin = () => {
  if(!S.db) return `<div class="wrap gate"><h1 style="font-size:40px">Admin dashboard</h1><p class="muted">${S.dbState==="loading"?"Connecting to the content store…":"The dashboard needs the live site data, which this view can't reach. Open the page on claude.ai while signed in."}</p></div>`;
  if(!S.isAdmin && S.local) return `<div class="wrap gate"><span class="eyebrow">Demo mode</span><h1 style="font-size:40px">Admin dashboard</h1><p class="muted">This copy of the site isn't connected to a backend yet. Changes you make are saved in this browser only, and the dashboard has no login. Connect a real backend before launch.</p><button class="btn btn-fire" data-act="demoAdmin">Open the dashboard</button></div>`;
  if(!S.isAdmin) return `<div class="wrap gate"><h1 style="font-size:40px">Editors only</h1><p class="muted">The admin dashboard is for the Zintsomi team. Ask the site owner to give you editor access.</p><a class="btn btn-ink" href="#home">Back to the site</a></div>`;
  const unread=(S.messages||[]).filter(m=>!m.read).length;
  return `<div class="admin"><aside class="aside" aria-label="Admin sections">${TABS.map(([k,l])=>`<button data-tab="${k}" class="${S.adminTab===k?"on":""}">${l}${k==="messages"&&unread?`<span class="badge">${unread}</span>`:""}</button>`).join("")}</aside>
  <div class="amain">${(A[S.adminTab]||A.overview)()}</div></div>`;
};
const A = {};
A.overview = () => {
  const unread=(S.messages||[]).filter(m=>!m.read).length;
  const next=upcoming()[0];
  return `<div class="ahead"><div><span class="eyebrow">Dashboard</span><h2>Sawubona, welcome back.</h2></div><a class="btn btn-ghost btn-sm" href="#home">View site ↗</a></div>
  <div class="kpis">
    <div class="kpi ${unread?"alert":""}"><div class="k">Unread messages</div><div class="v">${unread}</div></div>
    <div class="kpi"><div class="k">Upcoming events</div><div class="v">${upcoming().length}</div></div>
    <div class="kpi"><div class="k">Products</div><div class="v">${(S.products||[]).length}</div></div>
    <div class="kpi"><div class="k">Gallery photos</div><div class="v">${(S.gallery||[]).length}</div></div>
  </div>
  <div class="editor"><h3>Next up</h3>${next?`<p><b>${esc(next.title)}</b> · ${esc(fmtDate(next.date))}${next.venue?` · ${esc(next.venue)}`:""}</p>`:`<p class="muted">No upcoming events. <button class="btn btn-ink btn-sm" data-tab="events">Add an event</button></p>`}</div>
  <div class="editor"><h3>Latest messages</h3>${(S.messages||[]).length?`<div class="msgs">${sortedMsgs().slice(0,3).map(msgCard).join("")}</div>`:`<p class="muted">Messages sent from the contact form appear here.</p>`}</div>`;
};
const sortedMsgs = () => (S.messages||[]).slice().sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
function msgCard(m){
  return `<div class="msg ${m.read?"":"unread"}"><div class="who"><div><b>${esc(m.name)}</b> <span class="muted">· ${esc(m.email)}${m.phone?` · ${esc(m.phone)}`:""}</span></div><span class="pill ${m.read?"read":"new"}">${m.read?"Read":"New"}</span></div>
  <div class="muted" style="font-size:13px">${esc(m.topic||"")} · ${m.createdAt?esc(new Date(m.createdAt).toLocaleString("en-ZA",{dateStyle:"medium",timeStyle:"short"})):""}</div>
  <p style="white-space:pre-wrap">${esc(m.message)}</p>
  <div class="acts" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-act="toggleRead" data-id="${esc(m.id)}">${m.read?"Mark as unread":"Mark as read"}</button><button class="btn btn-ghost btn-sm" data-copy="${esc(m.email)}">Copy email</button>${delBtn("messages",m.id)}</div></div>`;
}
function delBtn(col,id){
  if(S.confirm===col+"/"+id) return `<span class="confirm">Delete for good? <button class="btn btn-danger btn-sm" data-act="del" data-col="${col}" data-id="${esc(id)}">Delete</button><button class="btn btn-ghost btn-sm" data-act="cancelDel">Keep</button></span>`;
  return `<button class="btn btn-ghost btn-sm" data-act="askDel" data-col="${col}" data-id="${esc(id)}">Delete</button>`;
}
A.messages = () => `<div class="ahead"><div><span class="eyebrow">Inbox</span><h2>Messages</h2></div></div>${(S.messages||[]).length?`<div class="msgs">${sortedMsgs().map(msgCard).join("")}</div>`:`<div class="empty"><h3>No messages yet</h3><p class="muted">Enquiries from the contact page land here.</p></div>`}`;

/* generic collection editors */
const SCHEMAS = {
  events:{label:"event",fields:[["title","Event name","text",true],["date","Date","date",true],["time","Time","text"],["venue","Venue","text"],["link","Ticket or info link (https://)","url"],["description","Description","textarea"]]},
  products:{label:"product",fields:[["title","Title","text",true],["kind","Type (e.g. Read-along book)","text"],["language","Language(s)","text"],["price","Price (e.g. R150)","text"],["link","Buy link (https://)","url"],["order","Display order","number"],["blurb","Short description","textarea"],["imageId","Cover photo","image"]]},
  people:{label:"storyteller",fields:[["name","Full name","text",true],["role","Role","text"],["order","Display order","number"],["bio","Short bio","textarea"],["photoId","Photo","image"]]},
  gallery:{label:"photo",fields:[["imageId","Photo","image",true],["caption","Caption","text"]]}
};
const COLL = {events:"events",products:"products",people:"storytellers",gallery:"gallery"};
function editorForm(tab){
  const sc=SCHEMAS[tab], e=S.editing&&S.editing.tab===tab?S.editing:null; if(!e) return "";
  const v=e.data;
  return `<div class="editor" id="editor"><h3>${e.id?"Edit":"Add"} ${sc.label}</h3><form class="f" id="adminForm" novalidate>${sc.fields.map(([k,l,t,req])=>{
    const id="a-"+k, val=v[k]??"";
    if(t==="textarea") return `<div class="fld full"><label for="${id}">${l}</label><textarea id="${id}" name="${k}" rows="3">${esc(val)}</textarea></div>`;
    if(t==="image") return `<div class="fld full"><label for="${id}">${l}</label><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${val?`<img src="${blob(val)}" alt="" class="thumb" style="width:72px;height:72px;border-radius:10px;object-fit:cover">`:""}<input id="${id}" type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-img="${k}"><input type="hidden" name="${k}" value="${esc(val)}"></div><span class="muted" style="font-size:13px" id="${id}-st">${S.assets?"JPG, PNG or WebP. Large photos are fine.":"Photo uploads are available to editors on claude.ai."}</span></div>`;
    return `<div class="fld"><label for="${id}">${l}${req?"":" <span class='muted'>(optional)</span>"}</label><input id="${id}" name="${k}" type="${t}" value="${esc(val)}" ${req?"required":""}><span class="err" hidden></span></div>`;
  }).join("")}<div class="btns"><button class="btn btn-fire" type="submit">Save ${sc.label}</button><button class="btn btn-ghost" type="button" data-act="cancelEdit">Cancel</button></div><div id="a-note" class="note fld full" hidden></div></form></div>`;
}
function listTable(tab){
  const rows=(S[tab==="people"?"people":tab]||[]).slice();
  if(tab==="events") rows.sort((a,b)=>a.date<b.date?1:-1);
  else rows.sort((a,b)=>(a.order??99)-(b.order??99)||(b.createdAt||0)-(a.createdAt||0));
  const sc=SCHEMAS[tab];
  if(!rows.length) return `<div class="empty"><h3>No ${sc.label}s yet</h3><button class="btn btn-fire btn-sm" data-act="new" data-tab="${tab}">Add the first ${sc.label}</button></div>`;
  const cols = {events:["date","title","venue"],products:["title","kind","price"],people:["name","role"],gallery:["caption"]}[tab];
  const imgKey = {products:"imageId",people:"photoId",gallery:"imageId"}[tab];
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${imgKey?"<th></th>":""}${cols.map(c=>`<th>${c}</th>`).join("")}${tab==="events"?"<th>Status</th>":""}<th></th></tr></thead><tbody>${rows.map(r=>`<tr>${imgKey?`<td>${r[imgKey]?`<img class="thumb" src="${blob(r[imgKey])}" alt="">`:`<span class="thumb" style="display:inline-block"></span>`}</td>`:""}${cols.map(c=>`<td>${esc(c==="date"?fmtDate(r[c]):r[c]||"–")}</td>`).join("")}${tab==="events"?`<td><span class="pill ${(r.date||"")>=today()?"up":"past"}">${(r.date||"")>=today()?"Upcoming":"Past"}</span></td>`:""}<td><div class="acts"><button class="btn btn-ghost btn-sm" data-act="edit" data-tab="${tab}" data-id="${esc(r.id)}">Edit</button>${delBtn(COLL[tab],r.id)}</div></td></tr>`).join("")}</tbody></table></div>`;
}
const colTab = (tab,title,lead) => () => `<div class="ahead"><div><span class="eyebrow">${lead}</span><h2>${title}</h2></div><button class="btn btn-fire btn-sm" data-act="new" data-tab="${tab}">Add ${SCHEMAS[tab].label}</button></div>${editorForm(tab)}${listTable(tab)}`;
A.events = colTab("events","Events","Calendar");
A.products = colTab("products","Shop products","Kidz Corner");
A.people = colTab("people","Storytellers","Team");
A.gallery = colTab("gallery","Gallery","Photos");
A.site = () => {
  const s=S.site;
  return `<div class="ahead"><div><span class="eyebrow">Settings</span><h2>Site & brand</h2></div></div>
  <div class="editor"><h3>Logo & brand colours</h3><form class="f" id="siteForm" novalidate>
    <div class="fld full"><label for="s-logo">Logo</label><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:var(--night);padding:14px;border-radius:10px;color:var(--on-night)">${s.logoId?`<img src="${blob(s.logoId)}" alt="Current logo" style="height:48px">`:`${FLAME}<b style="font-family:var(--f-display);font-size:22px">Zintsomi</b> <span style="font-size:13px;color:var(--on-night-soft)">(placeholder until the real logo is uploaded)</span>`}</div><input id="s-logo" type="file" accept="image/png,image/svg+xml,image/webp,image/jpeg" data-img="logoId"><input type="hidden" name="logoId" value="${esc(s.logoId)}"><span class="muted" style="font-size:13px" id="s-logo-st">A transparent PNG or SVG works best on the dark header.</span></div>
    <div class="fld"><label for="s-brand">Primary colour</label><div class="swatch"><input type="color" id="s-brand-pick" value="${esc(isHex(s.brand)?s.brand:DEFAULT_SITE.brand)}" data-mirror="s-brand"><input id="s-brand" name="brand" value="${esc(s.brand)}" pattern="#[0-9a-fA-F]{6}"></div></div>
    <div class="fld"><label for="s-accent">Secondary colour</label><div class="swatch"><input type="color" id="s-accent-pick" value="${esc(isHex(s.accent)?s.accent:DEFAULT_SITE.accent)}" data-mirror="s-accent"><input id="s-accent" name="accent" value="${esc(s.accent)}" pattern="#[0-9a-fA-F]{6}"></div></div>
    <div class="fld full"><label for="s-founder">Founder photo</label><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${s.founderPhotoId?`<img src="${blob(s.founderPhotoId)}" alt="" style="width:72px;height:72px;border-radius:10px;object-fit:cover">`:""}<input id="s-founder" type="file" accept="image/png,image/jpeg,image/webp" data-img="founderPhotoId"><input type="hidden" name="founderPhotoId" value="${esc(s.founderPhotoId)}"></div><span class="muted" style="font-size:13px" id="s-founder-st"></span></div>
    <h3 class="fld full" style="margin-top:12px">Homepage & contact</h3>
    <div class="fld full"><label for="s-heroTitle">Hero headline</label><input id="s-heroTitle" name="heroTitle" value="${esc(s.heroTitle)}"></div>
    <div class="fld full"><label for="s-heroLead">Hero introduction</label><textarea id="s-heroLead" name="heroLead" rows="3">${esc(s.heroLead)}</textarea></div>
    <div class="fld"><label for="s-phone">Phone</label><input id="s-phone" name="phone" value="${esc(s.phone)}"></div>
    <div class="fld"><label for="s-email">Email</label><input id="s-email" name="email" type="email" value="${esc(s.email)}"></div>
    <div class="fld"><label for="s-location">Location</label><input id="s-location" name="location" value="${esc(s.location)}"></div>
    <div class="fld"><label for="s-shopUrl">Online shop link</label><input id="s-shopUrl" name="shopUrl" type="url" value="${esc(s.shopUrl)}"></div>
    <div class="fld full"><label for="s-videoUrl">Featured video link (YouTube)</label><input id="s-videoUrl" name="videoUrl" type="url" value="${esc(s.videoUrl)}"></div>
    <div class="btns"><button class="btn btn-fire" type="submit">Save site settings</button></div><div id="s-note" class="note fld full" hidden></div>
  </form></div>`;
};

/* ---------------- router + render ---------------- */
const ROUTES = ["home","about","storytellers","shop","events","gallery","contact","admin"];
let route = "home";
function render(keepScroll){
  const y=window.scrollY;
  $("#app").innerHTML = (V[route]||V.home)();
  document.querySelectorAll("nav.main a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+route));
  document.title = route==="home"?"Zintsomi":"Zintsomi";
  applyBrand(); wire();
  if(keepScroll) window.scrollTo(0,y);
}
function go(){
  const h=(location.hash||"#home").slice(1);
  route = ROUTES.includes(h)?h:"home";
  $("#nav").classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded","false");
  render(); window.scrollTo({top:0,behavior:"instant"});
}
window.addEventListener("hashchange",go);
$("#menuBtn").addEventListener("click",()=>{const n=$("#nav");n.classList.toggle("open");$("#menuBtn").setAttribute("aria-expanded",n.classList.contains("open"))});
$("#yr").textContent=new Date().getFullYear();

/* ---------------- motion ---------------- */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let io;
function wire(){
  // reveal entrances (content is visible at rest)
  if(!reduce && "IntersectionObserver" in window){
    io && io.disconnect();
    io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("play"); io.unobserve(e.target) } }),{rootMargin:"0px 0px -8% 0px"});
    document.querySelectorAll(".reveal").forEach((el,i)=>{ const r=el.getBoundingClientRect(); if(r.top>innerHeight){ el.style.animationDelay=(i%4)*80+"ms"; io.observe(el) } });
  }
  // count-up
  document.querySelectorAll("[data-count]").forEach(el=>{
    const end=+el.dataset.count; if(reduce){el.textContent=end;return}
    const t0=performance.now(), from=end>1000?end-40:0;
    const step=t=>{const p=Math.min(1,(t-t0)/1600), e=1-Math.pow(1-p,3); el.textContent=Math.round(from+(end-from)*e); if(p<1) requestAnimationFrame(step)};
    requestAnimationFrame(step);
  });
  // book tilt + shine
  document.querySelectorAll(".book .cover").forEach(c=>{
    if(reduce) return;
    c.addEventListener("pointermove",ev=>{const r=c.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;
      c.style.transform=`perspective(800px) rotateY(${(x-.5)*14}deg) rotateX(${(.5-y)*10}deg) translateY(-6px)`; c.style.setProperty("--mx",x*100+"%"); c.style.setProperty("--my",y*100+"%")});
    c.addEventListener("pointerleave",()=>{c.style.transform=""});
  });
  // magnetic buttons
  document.querySelectorAll(".magnet").forEach(b=>{
    if(reduce || matchMedia("(pointer:coarse)").matches) return;
    b.addEventListener("pointermove",ev=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(ev.clientX-r.left-r.width/2)*.18}px,${(ev.clientY-r.top-r.height/2)*.3}px)`});
    b.addEventListener("pointerleave",()=>{b.style.transform=""});
  });
  startEmbers();
  // forms
  const cf=$("#contactForm"); if(cf) cf.addEventListener("submit",sendContact);
  const af=$("#adminForm"); if(af) af.addEventListener("submit",saveItem);
  const sf=$("#siteForm"); if(sf) sf.addEventListener("submit",saveSite);
  document.querySelectorAll("input[data-img]").forEach(inp=>inp.addEventListener("change",uploadImg));
  document.querySelectorAll("input[data-mirror]").forEach(inp=>inp.addEventListener("input",()=>{ $("#"+inp.dataset.mirror).value=inp.value; document.documentElement.style.setProperty(inp.dataset.mirror==="s-brand"?"--brand":"--accent",inp.value) }));
  document.querySelectorAll("form input[required], form textarea[required]").forEach(i=>{ i.addEventListener("blur",()=>validate(i)); i.addEventListener("input",()=>{ const e=i.parentElement.querySelector(".err"); if(e&&!e.hidden) validate(i) }) });
}
// ember field
let emberRaf=0;
function startEmbers(){
  cancelAnimationFrame(emberRaf);
  const cv=$("#embers"); if(!cv) return;
  const ctx=cv.getContext("2d"); let w,h,dpr=Math.min(2,devicePixelRatio||1);
  const size=()=>{ w=cv.clientWidth; h=cv.clientHeight; cv.width=w*dpr; cv.height=h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0) };
  size(); addEventListener("resize",size,{passive:true});
  const brand=getComputedStyle(document.documentElement).getPropertyValue("--brand").trim()||"#e8902b";
  const stars=Array.from({length:110},()=>({x:Math.random(),y:Math.random()*.7,r:Math.random()*1.3+.2,t:Math.random()*6}));
  const N=reduce?0:Math.round(Math.min(120,w/10));
  const mk=()=>({x:w*(.3+Math.random()*.4)+ (Math.random()-.5)*w*.3,y:h+Math.random()*40,vy:.4+Math.random()*1.3,vx:(Math.random()-.5)*.4,r:Math.random()*2.4+.6,life:0,max:200+Math.random()*260,ph:Math.random()*6});
  const em=Array.from({length:N},()=>{const e=mk();e.y=Math.random()*h;return e});
  let mx=0;
  cv.parentElement.addEventListener("pointermove",ev=>{mx=(ev.clientX/innerWidth-.5)},{passive:true});
  const frame=t=>{
    if(!document.body.contains(cv)) return;
    ctx.clearRect(0,0,w,h);
    for(const s of stars){ const a=.35+.35*Math.sin(t/900+s.t); ctx.fillStyle=`rgba(246,238,223,${a})`; ctx.beginPath(); ctx.arc(s.x*w - mx*10,s.y*h,s.r,0,7); ctx.fill() }
    ctx.globalCompositeOperation="lighter";
    for(const e of em){
      e.life++; e.y-=e.vy; e.x+=e.vx+Math.sin(e.life/30+e.ph)*.35+mx*.4;
      const k=1-e.life/e.max;
      if(k<=0||e.y<-10){ Object.assign(e,mk()); continue }
      const g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,e.r*4);
      g.addColorStop(0,brand); g.addColorStop(1,"rgba(0,0,0,0)");
      ctx.globalAlpha=Math.max(0,k)*.9; ctx.fillStyle=g; ctx.beginPath(); ctx.arc(e.x,e.y,e.r*4,0,7); ctx.fill();
    }
    ctx.globalAlpha=1; ctx.globalCompositeOperation="source-over";
    if(!reduce) emberRaf=requestAnimationFrame(frame);
  };
  emberRaf=requestAnimationFrame(frame);
}
// header + progress
addEventListener("scroll",()=>{
  const p=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
  $("#progress").style.transform=`scaleX(${p})`;
  $("header.site").classList.toggle("solid",scrollY>20);
},{passive:true});

/* ---------------- interactions ---------------- */
function validate(i){
  const e=i.parentElement.querySelector(".err"); let msg="";
  if(!i.value.trim()) msg="Fill this in so we can reply.";
  else if(i.type==="email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) msg="Check the email address, for example name@school.co.za.";
  if(e){ e.textContent=msg; e.hidden=!msg } return !msg;
}
async function sendContact(ev){
  ev.preventDefault();
  const f=ev.target, ok=[...f.querySelectorAll("[required]")].map(validate).every(Boolean);
  const note=$("#c-note"); if(!ok) return;
  const btn=$("#c-send"); btn.disabled=true; btn.textContent="Sending…";
  const data=Object.fromEntries(new FormData(f)); data.createdAt=Date.now(); data.read=false;
  try{
    if(!S.db) throw new Error("no-db");
    await S.db.collection("messages").add(data);
    f.reset(); note.className="note ok"; note.textContent=S.local?"Saved to the demo inbox in this browser (demo mode: no email is sent yet).":"Message sent. The Zintsomi team will reply by email.";
  }catch(err){
    note.className="note bad"; note.textContent=`Your message couldn't be sent from this page. Email ${S.site.email} or call ${S.site.phone} and we'll help you directly.`;
  }
  note.hidden=false; btn.disabled=false; btn.innerHTML='Send message <span class="arr">→</span>';
}
document.addEventListener("click",async ev=>{
  const c=ev.target.closest("[data-copy]");
  if(c){ const v=c.dataset.copy; try{ await navigator.clipboard.writeText(v); c.textContent="Copied" }catch{ const s=getSelection(),r=document.createRange(); const t=c.parentElement.querySelector(".v")||c; r.selectNodeContents(t); s.removeAllRanges(); s.addRange(r); c.textContent="Selected" } setTimeout(()=>c.textContent=c.textContent==="Copied"||c.textContent==="Selected"?"Copy":c.textContent,1800); return }
  const t=ev.target.closest("[data-tab]:not([data-act])");
  if(t && route==="admin"){ S.adminTab=t.dataset.tab; S.editing=null; S.confirm=null; render(true); return }
  const a=ev.target.closest("[data-act]"); if(!a) return;
  const act=a.dataset.act;
  if(act==="new"){ S.editing={tab:a.dataset.tab,id:null,data:{}}; render(true); $("#editor")?.scrollIntoView({behavior:"smooth",block:"start"}) }
  else if(act==="edit"){ const tab=a.dataset.tab, row=(S[tab]||[]).find(r=>r.id===a.dataset.id); S.editing={tab,id:a.dataset.id,data:{...row}}; render(true); $("#editor")?.scrollIntoView({behavior:"smooth",block:"start"}) }
  else if(act==="demoAdmin"){ S.isAdmin=true; try{ sessionStorage.setItem("zintsomi:demoAdmin","1") }catch{} S.assets=localAssets(); listenMessages(); render(true) }
  else if(act==="cancelEdit"){ S.editing=null; render(true) }
  else if(act==="askDel"){ S.confirm=a.dataset.col+"/"+a.dataset.id; render(true) }
  else if(act==="cancelDel"){ S.confirm=null; render(true) }
  else if(act==="del"){ try{ await S.db.doc(a.dataset.col+"/"+a.dataset.id).delete() }catch(e){} S.confirm=null; if(S.editing&&S.editing.id===a.dataset.id) S.editing=null; render(true) }
  else if(act==="toggleRead"){ const m=(S.messages||[]).find(x=>x.id===a.dataset.id); if(m){ try{ await S.db.doc("messages/"+m.id).update({read:!m.read}) }catch(e){} } }
});
async function uploadImg(ev){
  const inp=ev.target, key=inp.dataset.img, st=$("#"+inp.id+"-st"), file=inp.files[0];
  if(!file) return;
  if(!S.assets){ st.textContent="Photo uploads need editor access on claude.ai."; return }
  st.textContent="Uploading…";
  try{
    const r=await S.assets.upload(file);
    inp.parentElement.querySelector(`input[type=hidden][name="${key}"]`).value=r.id;
    st.textContent="Uploaded. Save to publish it.";
  }catch(e){ st.textContent=(e&&e.message)||"That file didn't upload. Try a JPG or PNG under 30 MB." }
}
async function saveItem(ev){
  ev.preventDefault();
  const f=ev.target, e=S.editing, sc=SCHEMAS[e.tab], note=$("#a-note");
  const okFields=[...f.querySelectorAll("input[required]")].map(validate).every(Boolean);
  const data=Object.fromEntries(new FormData(f));
  for(const [k,,t,req] of sc.fields){ if(t==="number") data[k]=data[k]===""?99:Number(data[k]); if(t==="image"&&req&&!data[k]){ note.className="note bad"; note.textContent="Add a photo first."; note.hidden=false; return } }
  if(!okFields) return;
  if(data.link && !safeUrl(data.link)){ note.className="note bad"; note.textContent="Links must start with https://"; note.hidden=false; return }
  const body={...(e.id?e.data:{}),...data,updatedAt:Date.now()}; delete body.id;
  if(!e.id) body.createdAt=Date.now();
  try{
    if(e.id) await S.db.doc(COLL[e.tab]+"/"+e.id).set(body); else await S.db.collection(COLL[e.tab]).add(body);
    S.editing=null; render(true);
  }catch(err){ note.className="note bad"; note.textContent="That didn't save. Check your connection and try again."; note.hidden=false }
}
async function saveSite(ev){
  ev.preventDefault();
  const data=Object.fromEntries(new FormData(ev.target)), note=$("#s-note");
  for(const k of ["brand","accent"]) if(data[k] && !isHex(data[k])){ note.className="note bad"; note.textContent="Colours need the #RRGGBB format, for example #e8902b."; note.hidden=false; return }
  try{ await S.db.doc("site/settings").set({...S.site,...data,updatedAt:Date.now()}); note.className="note ok"; note.textContent="Saved. The live site is updated."; }
  catch(e){ note.className="note bad"; note.textContent="That didn't save. Check your connection and try again." }
  note.hidden=false;
}

/* ---------------- data ---------------- */
let listenMessages=()=>{};
go();
(async()=>{
  let db=null;
  if(window.claude?.use){ try{ db = await window.claude.use("db") }catch(e){} }
  if(!db){ db=localDB(); S.local=true }
  S.db=db; S.dbState="on";
  const rerender=()=>{ const active=document.activeElement; if(active && /INPUT|TEXTAREA|SELECT/.test(active.tagName)) return; const dirty=[...document.querySelectorAll("#app form input, #app form textarea")].some(i=>!["file","hidden","color"].includes(i.type)&&i.value!==i.defaultValue); if(dirty) return; render(true) };
  const listen=(path,key)=>db.collection(path).onSnapshot(snap=>{ S[key]=snap.docs.map(d=>({id:d.id,...d.data()})); rerender() },()=>{ S[key]=S[key]||[]; rerender() });
  let msgListening=false;
  listenMessages=()=>{ if(msgListening) return; msgListening=true; listen("messages","messages") };
  db.doc("site/settings").onSnapshot(snap=>{ if(snap.exists) S.site={...DEFAULT_SITE,...snap.data()}; rerender() },()=>{});
  listen("events","events"); listen("products","products"); listen("storytellers","people"); listen("gallery","gallery");
  if(S.local){
    let flag=false; try{ flag=sessionStorage.getItem("zintsomi:demoAdmin")==="1" }catch{}
    S.isAdmin=flag; if(flag){ S.assets=localAssets(); listenMessages() }
    $("#adminLink").hidden=false;
  }else{
    try{ const user=await window.claude.use("user"); S.isAdmin=!!(user && await user.canEdit()) }catch(e){}
    $("#adminLink").hidden=!S.isAdmin;
    if(S.isAdmin){ listenMessages(); try{ S.assets=await window.claude.use("assets") }catch(e){} }
  }
  render(true);
})();
})();
