const SUPABASE_URL = "https://qgtokmgpwihioxxptwns.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_vc-qMPTc6yVNe1SZOq_hhQ_Cu6kLgh5";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
let user = null, pockets = [], chart = null, transactionsCache = [];
const $ = id => document.getElementById(id);
const rupiah = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n||0);
const today = new Date().toISOString().slice(0,10);
function show(id,on=true){const e=$(id); if(e) e.classList.toggle("hidden",!on)}
function message(text){alert(text)}
async function start(){
  const {data:{session}}=await db.auth.getSession(); user=session?.user||null; renderAuth();
  db.auth.onAuthStateChange((_e,s)=>{user=s?.user||null;renderAuth()});
}
function renderAuth(){show("loginView",!user);show("appView",!!user);show("logout",!!user);if(user){const n=$("userName"); if(n) n.textContent=user.user_metadata?.full_name||user.email||"Pengguna"; const a=$("avatar"); if(a) a.textContent=(n?.textContent[0]||"U").toUpperCase();loadAll()}}
if($("loginBtn")) $("loginBtn").onclick=async()=>{const {error}=await db.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}});if(error)message(error.message)};
if($("logout")) $("logout").onclick=async()=>{await db.auth.signOut()};
async function loadAll(){await loadPockets();await loadTransactions()}
async function loadPockets(){
 const {data,error}=await db.from("pockets").select("*").order("created_at");
 if(error){message("Gagal memuat kantong: "+error.message);return}
 pockets=data||[];renderPockets();fillPocketSelect();
}
function renderPockets(){
 const el=$("pockets"); if(!el) return;
 el.innerHTML=pockets.length?pockets.map(p=>`<article class="pocket"><div class="row"><span class="symbol">${p.type==="income"?"↗":"↘"}</span><button class
