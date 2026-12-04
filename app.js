const SUPABASE_URL = "https://qgtokmgpwihioxxptwns.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_vc-qMPTc6yVNe1SZOq_hhQ_Cu6kLgh5";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
let user = null, pockets = [], chart = null, transactionsCache = [];
const $ = id => document.getElementById(id);
const rupiah = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n||0);
const today = new Date().toISOString().slice(0,10);
function show(id,on=true){const e=$(id); if(e) e.classList.toggle("hidden",!on)}
async function start(){
  const {data:{session}}=await db.auth.getSession(); user=session?.user||null; renderAuth();
  db.auth.onAuthStateChange((_e,s)=>{user=s?.user||null;renderAuth()});
}
function renderAuth(){
  show("loginView",!user); show("appView",!!user); show("logout",!!user);
  if(user){ const n=$("userName"); if(n) n.textContent=user.user_metadata?.full_name||user.email||"Pengguna"; const a=$("avatar"); if(a) a.textContent=(n?.textContent[0]||"U").toUpperCase(); loadAll(); }
}
if($("loginBtn")) $("loginBtn").onclick=async()=>{ const {error}=await db.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}}); if(error) alert(error.message); };
if($("logout")) $("logout").onclick=async()=>{ await db.auth.signOut(); };
async function loadAll(){ await loadPockets(); await loadTransactions(); }
async function loadPockets(){
  const {data,error}=await db.from("pockets").select("*").order("created_at");
  if(error){ alert(error.message); return; }
  pockets=data||[]; renderPockets(); fillPocketSelect();
}
function renderPockets(){
  const el=$("pockets"); if(!el) return;
  el.innerHTML=pockets.length?pockets.map(p=>`<article class="pocket"><div class="row"><span class="symbol">${p.type==="income"?"↗":"↘"}</span><button class="text-btn" data-del-pocket="${p.id}">⋯</button></div><b>${p.name}</b><small>${p.type==="income"?"Pemasukan":"Pengeluaran"}</small></article>`).join(""):'<div class="card empty">Belum ada kantong.</div>';
  document.querySelectorAll("[data-del-pocket]").forEach(b=>b.onclick=()=>deletePocket(b.dataset.delPocket));
}
function fillPocketSelect(){
  const sel=$("txPocket"); if(!sel) return;
  const type=$("txType")?.value||"expense";
  const list=pockets.filter(p=>p.type===type);
  sel.innerHTML=list.map(p=>`<option value="${p.id}">${p.name}</option>`).join("");
  if(!list.length) sel.innerHTML='<option value="">Buat kantong dahulu</option>';
}
if($("txType")) $("txType").onchange=fillPocketSelect;
if($("addPocketOpen")) $("addPocketOpen").onclick=()=>$("pocketDialog")?.showModal();
if($("addTxOpen")) $("addTxOpen").onclick=()=>{
  if($("txId")) $("txId").value="";
  if($("txDialogTitle")) $("txDialogTitle").textContent="Catat transaksi";
  if($("txSaveBtn")) $("txSaveBtn").textContent="Simpan transaksi";
  if($("txDeleteBtn")) $("txDeleteBtn").classList.add("hidden");
  if($("txAmount")) $("txAmount").value=""; if($("txNote")) $("txNote").value=""; if($("txDate")) $("txDate").value=today;
  fillPocketSelect(); $("txDialog")?.showModal();
};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close)?.close());
if($("pocketForm")) $("pocketForm").onsubmit=async e=>{
  e.preventDefault(); const name=$("pocketName").value.trim(), type=$("pocketType").value; if(!name) return;
  const {error}=await db.from("pockets").insert({name,type,user_id:user.id});
  if(error) alert(error.message); else{ $("pocketDialog").close(); $("pocketName").value=""; loadPockets(); }
};
async function deletePocket(id){
  if(!confirm("Hapus kantong ini?")) return;
  const {error}=await db.from("pockets").delete().eq("id",id);
  if(error) alert(error.message); else loadAll();
}
if($("txForm")) $("txForm").onsubmit=async e=>{
  e.preventDefault();
  const amount=Number($("txAmount").value), pocket_id=$("txPocket").value, id=$("txId")?.value||"";
  if(!pocket_id){ alert("Pilih kantong dulu."); return; }
  const payload={user_id:user.id,pocket_id,type:$("txType").value,amount,note:$("txNote").value.trim(),transaction_date:$("txDate").value};
  let error=null;
  if(id){ ({error}=await db.from("transactions").update(payload).eq("id",id).eq("user_id",user.id)); }
  else{ ({error}=await db.from("transactions").insert(payload)); }
  if(error) alert(error.message); else{ $("txDialog").close(); $("txAmount").value=""; $("txNote").value=""; loadTransactions(); }
};
if($("txDeleteBtn")) $("txDeleteBtn").onclick=async()=>{
  const id=$("txId")?.value; if(!id) return;
  if(!confirm("Hapus transaksi ini?")) return;
  const {error}=await db.from("transactions").delete().eq("id",id).eq("user_id",user.id);
  if(error) alert(error.message); else{ $("txDialog").close(); loadTransactions(); }
};
async function loadTransactions(){
  const {data,error}=await db.from("transactions").select("id,type,amount,note,transaction_date,pocket_id,pockets(name)").order("transaction_date",{ascending:false}).limit(100);
  if(error){ alert(error.message); return; }
  const rows=data||[]; transactionsCache=rows;
  const income=rows.filter(x=>x.type==="income").reduce((a,x)=>a+Number(x.amount),0);
  const expense=rows.filter(x=>x.type==="expense").reduce((a,x)=>a+Number(x.amount),0);
  if($("income"))
