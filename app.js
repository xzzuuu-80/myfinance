// Isi dua nilai ini dari Supabase Dashboard > Project Settings > API.
const SUPABASE_URL = "https://qgtokmgpwihioxxptwns.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_vc-qMPTc6yVNe1SZOq_hhQ_Cu6kLgh5";
const configured = !SUPABASE_URL.startsWith("ISI_") && !SUPABASE_ANON_KEY.startsWith("ISI_");
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
let user = null, pockets = [], chart = null, transactionsCache = [];
const $ = id => document.getElementById(id);
const rupiah = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n||0);
const today = new Date().toISOString().slice(0,10);
function show(id,on=true){$(id).classList.toggle("hidden",!on)}
function message(text){alert(text)}
async function start(){
  if(!configured){message("Hubungkan Supabase terlebih dahulu. Baca README.md.");return}
  const {data:{session}}=await db.auth.getSession(); user=session?.user||null; renderAuth();
  db.auth.onAuthStateChange((_e,s)=>{user=s?.user||null;renderAuth()});
}
function renderAuth(){show("loginView",!user);show("appView",!!user);show("logout",!!user);if(user){$("userName").textContent=user.user_metadata?.full_name||user.email||"Pengguna";$("avatar").textContent=($("userName").textContent[0]||"U").toUpperCase();loadAll()}}
$("loginBtn").onclick=async()=>{if(!configured)return start();const {error}=await db.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}});if(error)message(error.message)};
$("logout").onclick=async()=>{await db.auth.signOut()};
async function loadAll(){await loadPockets();await load
