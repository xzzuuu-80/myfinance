const SUPABASE_URL = "https://qgtokmgpwihioxxptwns.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_vc-qMPTc6yVNe1SZOq_hhQ_Cu6kLgh5";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
let user = null, pockets = [], chart = null;
const $ = id => document.getElementById(id);
const rupiah = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n||0);
const today = new Date().toISOString().slice(0,10);
function show(id,on=true){$(id).classList.toggle("hidden",!on)}
async function start(){
  const {data:{session}}=await db.auth.getSession(); user=session?.user||null; renderAuth();
  db.auth.onAuthStateChange((_e,s)=>{user=s?.user||null;renderAuth()});
}
function renderAuth(){show("loginView",!user);show("appView",!!user);show("logout",!!user);if(user){$("userName").textContent=user.user_metadata?.full_name||user.email||"Pengguna";$("avatar").textContent=($("userName").textContent[0]||"U").toUpperCase();loadAll()}}
$("loginBtn").onclick=async()=>{const {error}=await db.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}});if(error)alert(error.message)};
$("logout").onclick=async()=>{await db.auth.signOut()};
async function loadAll(){await loadPockets();await loadTransactions()}
async function loadPockets(){
 const {data,error}=await db.from("pockets").select("*").order("created_at");
 if(error){alert(error.message);return}
 pockets=data||[];renderPockets();fillPocketSelect();
}
function renderPockets(){
 $("pockets").innerHTML=pockets.length?pockets.map(p=>`<article class="pocket"><div class="row"><span class="symbol">${p.type==="income"?"↗":"↘"}</span><button class="text-btn" data-del-pocket="${p.id}">⋯</button></div><b>${p.name}</b><small>${p.type==="income"?"Pemasukan":"Pengeluaran"}</small></article>`).join(""):'<div class="card empty">Belum ada kantong.</div>';
 document.querySelectorAll("[data-del-pocket]").forEach(b=>b.onclick=()=>deletePocket(b.dataset.delPocket));
}
function fillPocketSelect(){const type=$("txType").value;const list=pockets.filter(p=>p.type===type);$("txPocket").innerHTML=list.map(p=>`<option value="${p.id}">${p.name}</option>`).join("");if(!list.length)$("txPocket").innerHTML='<option value="">Buat kantong dahulu</option>'}
$("txType").onchange=fillPocketSelect;
$("addPocketOpen").onclick=()=>$("pocketDialog").showModal();
$("addTxOpen").onclick=()=>{ $("txDate").value=today;fillPocketSelect();$("txDialog").showModal()};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$("pocketForm").onsubmit=async e=>{e.preventDefault();const name=$("pocketName").value.trim(),type=$("pocketType").value;if(!name)return;const {error}=await db.from("pockets").insert({name,type,user_id:user.id});if(error)alert(error.message);else{$("pocketDialog").close();$("pocketName").value="";loadPockets()}};
async function deletePocket(id){if(!confirm("Hapus kantong ini?"))return;const {error}=await db.from("pockets").delete().eq("id",id);if(error)alert(error.message);else loadAll()}
$("txForm").onsubmit=async e=>{e.preventDefault();const amount=Number($("txAmount").value),pocket_id=$("txPocket").value;if(!pocket_id){alert("Pilih kantong dulu.");return}const {error}=await db.from("transactions").insert({user_id:user.id,pocket_id,type:$("txType").value,amount,note:$("txNote").value.trim(),transaction_date:$("txDate").value});if(error)alert(error.message);else{$("txDialog").close();$("txAmount").value="";$("txNote").value="";loadTransactions()}};
async function loadTransactions(){
 const {data,error}=await db.from("transactions").select("id,type,amount,note,transaction_date,pocket_id,pockets(name)").order("transaction_date",{ascending:false}).limit(100);
 if(error){alert(error.message);return}const rows=data||[];const income=rows.filter(x=>x.type==="income").reduce((a,x)=>a+Number(x.amount),0),expense=rows.filter(x=>x.type==="expense").reduce((a,x)=>a+Number(x.amount),0);
 $("income").textContent=rupiah(income);$("expense").textContent=rupiah(expense);$("balance").textContent=rupiah(income-expense);
 $("transactions").innerHTML=rows.length?rows.map(x=>`<div class="tx"><div><strong>${x.note||x.pockets?.name||"Transaksi"}</strong><small>${x.pockets?.name||"Kantong"} · ${x.transaction_date}</small></div><div class="amount ${x.type==="income"?"positive":"negative"}">${x.type==="income"?"+":"−"}${rupiah(x.amount)}</div></div>`).join(""):'<div class="empty">Belum ada transaksi.</div>';
 drawChart(income,expense);
}
function drawChart(income,expense){
  if(chart) chart.destroy();
  chart = new Chart($("financeChart"), { type: "doughnut", data: { labels: ["Pemasukan", "Pengeluaran"], datasets: [{ data: [income, expense], backgroundColor: ["#22c55e", "#ef4444"], borderWidth: 0 }] }, options: { cutout: "70%", plugins: { legend: { position: "bottom", labels: { color: "#ffffff", boxWidth: 12 } } } } });
}
start();
