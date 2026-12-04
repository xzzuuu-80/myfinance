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
async function loadAll(){await loadPockets();await loadTransactions()}
async function loadPockets(){
 const {data,error}=await db.from("pockets").select("*").order("created_at");
 if(error){message("Gagal memuat kantong: "+error.message);return}
 pockets=data||[];renderPockets();fillPocketSelect();
}
function renderPockets(){
 $("pockets").innerHTML=pockets.length?pockets.map(p=>`<article class="pocket"><div class="row"><span class="symbol">${p.type==="income"?"↗":"↘"}</span><button class="text-btn" data-del-pocket="${p.id}" title="Hapus">⋯</button></div><b>${escapeHtml(p.name)}</b><small>${p.type==="income"?"Pemasukan":"Pengeluaran"}</small></article>`).join(""):'<div class="card empty">Belum ada kantong. Tambahkan kantong pertamamu.</div>';
 document.querySelectorAll("[data-del-pocket]").forEach(b=>b.onclick=()=>deletePocket(b.dataset.delPocket));
}
function fillPocketSelect(){const type=$("txType").value;const list=pockets.filter(p=>p.type===type);$("txPocket").innerHTML=list.map(p=>`<option value="${p.id}">${escapeHtml(p.name)}</option>`).join("");if(!list.length)$("txPocket").innerHTML='<option value="">Buat kantong dengan jenis ini dahulu</option>'}
$("txType").onchange=fillPocketSelect;
$("addPocketOpen").onclick=()=>$("pocketDialog").showModal();

// BUKA MODE TAMBAH BARU
$("addTxOpen").onclick=()=>{
  $("txId").value=""; $("txDialogTitle").textContent="Catat transaksi";
  $("txSaveBtn").textContent="Simpan transaksi";
  $("txDeleteBtn").classList.add("hidden");
  $("txAmount").value=""; $("txNote").value=""; $("txDate").value=today;
  fillPocketSelect(); $("txDialog").showModal();
};

document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$("pocketForm").onsubmit=async e=>{e.preventDefault();const name=$("pocketName").value.trim(),type=$("pocketType").value;if(!name)return;const {error}=await db.from("pockets").insert({name,type,user_id:user.id});if(error)message(error.message);else{$("pocketDialog").close();$("pocketName").value="";loadPockets()}};
async function deletePocket(id){if(!confirm("Hapus kantong ini? Transaksi yang memakai kantong ini bisa terpengaruh."))return;const {error}=await db.from("pockets").delete().eq("id",id);if(error)message(error.message);else loadAll()}

// SIMPAN - BISA TAMBAH BARU ATAU EDIT
$("txForm").onsubmit=async e=>{
  e.preventDefault();
  const amount=Number($("txAmount").value), pocket_id=$("txPocket").value, id=$("txId").value;
  if(!pocket_id){message("Pilih atau buat kantong terlebih dahulu.");return}
  const payload={user_id:user.id,pocket_id,type:$("txType").value,amount,note:$("txNote").value.trim(),transaction_date:$("txDate").value};
  let error=null;
  if(id){
    ({error}=await db.from("transactions").update(payload).eq("id",id).eq("user_id",user.id));
  } else {
    ({error}=await db.from("transactions").insert(payload));
  }
  if(error)message(error.message);
  else{$("txDialog").close();$("txAmount").value="";$("txNote").value="";loadTransactions()}
};

// HAPUS TRANSAKSI DARI DALAM DIALOG EDIT
$("txDeleteBtn").onclick=async()=>{
  const id=$("txId").value; if(!id) return;
  if(!confirm("Hapus transaksi ini?")) return;
  const {error}=await db.from("transactions").delete().eq("id",id).eq("user_id",user.id);
  if(error) message(error.message);
  else{$("txDialog").close(); loadTransactions()}
};

async function loadTransactions(){
 const {data,error}=await db.from("transactions").select("id,type,amount,note,transaction_date,pocket_id,pockets(name)").order("transaction_date",{ascending:false}).limit(100);
 if(error){message(error.message);return}
 const rows=data||[]; transactionsCache=rows;
 const income=rows.filter(x=>x.type==="income").reduce((a,x)=>a+Number(x.amount),0),expense=rows.filter(x=>x.type==="expense").reduce((a,x)=>a+Number(x.amount),0);
 $("income").textContent=rupiah(income);$("expense").textContent=rupiah(expense);$("balance").textContent=rupiah(income-expense);
 $("transactions").innerHTML=rows.length?rows.map(x=>`<div class="tx"><div><strong>${escapeHtml(x.note||x.pockets?.name||"Transaksi")}</strong><small>${escapeHtml(x.pockets?.name||"Kantong")} · ${x.transaction_date}</small></div><div style="display:flex;align-items:center;gap:6px"><div class="amount ${x.type==="income"?"positive":"negative"}">${x.type==="income"?"+":"−"}${rupiah(x.amount)}</div><button class="text-btn" data-edit-tx="${x.id}" title="Edit">✏️</button><button class="text-btn" data-del-tx="${x.id}" title="Hapus">🗑️</button></div></div>`).join(""):'<div class="empty">Belum ada transaksi.</div>';
 // Pasang tombol Edit & Hapus
 document.querySelectorAll("[data-edit-tx]").forEach(b=>b.onclick=()=>openEditTx(b.dataset.editTx));
 document.querySelectorAll("[data-del-tx]").forEach(b=>b.onclick=()=>deleteTx(b.dataset.delTx));
 drawChart(income,expense);
}

function openEditTx(id){
  const x=transactionsCache.find(t=>String(t.id)===String(id)); if(!x) return;
  $("txId").value=x.id; $("txDialogTitle").textContent="Edit transaksi";
  $("txSaveBtn").textContent="Simpan perubahan";
  $("txDeleteBtn").classList.remove("hidden");
  $("txType").value=x.type; fillPocketSelect();
  $("txPocket").value=x.pocket_id; $("txAmount").value=x.amount;
  $("txNote").value=x.note||""; $("txDate").value=x.transaction_date;
  $("txDialog").showModal();
}
async function deleteTx(id){
  if(!confirm("Hapus transaksi ini?")) return;
  const {error}=await db.from("transactions").delete().eq("id",id).eq("user_id",user.id);
  if(error) message(error.message); else loadTransactions();
}
function drawChart(income,expense){if(chart)chart.destroy();chart=new Chart($("financeChart"),{type:"doughnut",data:{labels:["Pemasukan","Pengeluaran"],datasets:[{data:[income,expense],backgroundColor:["#20d66b","#435148"],borderWidth:0}]},options:{maintainAspectRatio:false,plugins:{legend:{labels:{color:"#dce5de",usePointStyle:true,padding:22}}}}})}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
start();
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(console.error));
}
