const categories = [
  ["sneakers","スニーカー"],["streetwear","ストリートファッション"],
  ["designer","デザイナーズブランド"],["general_fashion","一般ファッション（ZARAなど）"],
  ["collaboration","限定コラボ商品"],["hotel","ホテル"],["camping","キャンプ場"],
  ["other_reservation","その他の予約"]
];
const $ = id => document.getElementById(id);
const storeKey = "auto-buy-mvp-v1";
let state = JSON.parse(localStorage.getItem(storeKey) || '{"searchRules":[],"watchRules":[],"logs":[]}');
function save(){localStorage.setItem(storeKey,JSON.stringify(state));render();}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
function log(msg){state.logs.unshift({msg,time:new Date().toLocaleString("ja-JP")});state.logs=state.logs.slice(0,12);}
function renderCategories(){
  $("categoryGrid").innerHTML=categories.map(([id,label])=>`<label class="category-option"><input type="checkbox" name="category" value="${id}" ${["sneakers","streetwear","designer","general_fashion","collaboration"].includes(id)?"checked":""}>${label}</label>`).join("");
}
function render(){
  $("watchCount").textContent=state.watchRules.length;
  $("searchCount").textContent=state.searchRules.length;
  $("discoveryCount").textContent=state.logs.filter(x=>x.msg.includes("発見")).length;
  $("watchList").innerHTML=state.watchRules.length?state.watchRules.map(x=>`<div class="item-card"><div><strong>${escapeHtml(x.name)}</strong><small>${escapeHtml(x.type)} · ${x.url?escapeHtml(x.url):"URL未登録"} · 上限 ${x.limit?Number(x.limit).toLocaleString()+"円":"未設定"}</small></div><button class="delete-btn" data-delete="${x.id}">削除</button></div>`).join(""):'<div class="empty-state">監視対象はまだありません。</div>';
  $("activityLog").innerHTML=state.logs.length?state.logs.map(x=>`<div class="log-entry">${escapeHtml(x.msg)}<time>${escapeHtml(x.time)}</time></div>`).join(""):'<div class="empty-state">まだ更新はありません。探索ルールを登録してみましょう。</div>';
  document.querySelectorAll("[data-delete]").forEach(btn=>btn.addEventListener("click",()=>{state.watchRules=state.watchRules.filter(x=>x.id!==btn.dataset.delete);log("監視対象を削除しました");save();toast("監視対象を削除しました");}));
}
$("searchForm").addEventListener("submit",e=>{
  e.preventDefault();
  const selected=[...document.querySelectorAll('input[name="category"]:checked')].map(x=>x.value);
  if(!selected.length){toast("ジャンルを1つ以上選択してください");return;}
  const rule={id:crypto.randomUUID(),keywords:$("keywords").value.trim(),categories:selected,budget:$("budget").value,frequency:$("frequency").value};
  state.searchRules.push(rule);log(`探索ルールを登録：${rule.keywords}（${selected.length}ジャンル）`);save();e.target.reset();renderCategories();toast("探索ルールを保存しました");
});
$("watchForm").addEventListener("submit",e=>{
  e.preventDefault();
  const url=$("itemUrl").value.trim();
  if(url && !/^https:\/\//i.test(url)){toast("URLはhttps://から入力してください");return;}
  const item={id:crypto.randomUUID(),name:$("itemName").value.trim(),url,type:$("itemType").value,limit:$("itemLimit").value,sale:$("saleWatch").checked,restock:$("restockWatch").checked};
  state.watchRules.push(item);log(`監視対象を登録：${item.name}`);save();e.target.reset();$("saleWatch").checked=true;$("restockWatch").checked=true;toast("監視リストに追加しました");
});
$("settingsBtn").addEventListener("click",()=>toast("設定機能は次の開発段階で追加します"));
document.querySelectorAll("[data-nav]").forEach(a=>a.addEventListener("click",()=>{document.querySelectorAll("[data-nav]").forEach(x=>x.classList.remove("active"));a.classList.add("active");}));
renderCategories();render();
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
