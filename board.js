"use strict";
const byId = id => document.getElementById(id);
const byShopId = new Map(shops.map(shop => [shop.id, shop]));
const yen = amount => amount.toLocaleString("ja-JP") + "円";
const fullName = shop => [shop.name, shop.branch].filter(Boolean).join(" ");
const photoAlt = shop => shop.name + "の" + (shop.photoDish || shop.dish);
const photoSrc = shop => "photos/" + (shop.img || shop.id + ".webp");
const photoNote = shop => shop.kind === "own" ? "この店の写真" : shop.kind === "image" ? "イメージ写真" : "同商品の参考写真";
const creditId = shop => (shop.img || shop.id).replace(/\..*$/, "");
const baseFilter = {open:false, chain:false, price:0, walk:0, genre:""};
const filter = {...baseFilter};
const hiddenKey = "nakamozu-meshi.hidden.v1";
const photoKey = "nakamozu-meshi.include-no-photo.v1";
const dayNames = "日月火水木金土";
const jst = new Intl.DateTimeFormat("ja-JP", {
  timeZone:"Asia/Tokyo", weekday:"short", hour:"2-digit", minute:"2-digit", hourCycle:"h23"
});
function storageNotice() {
  const note = byId("storage-note");
  note.hidden = false;
  note.textContent = "このブラウザでは設定を保存できません。変更はこの画面を閉じるまで有効です。";
}
function readSetting(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    storageNotice();
    return fallback;
  }
}
function saveSetting(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { storageNotice(); }
}
function readHidden() {
  const ids = readSetting(hiddenKey, []);
  return new Set(Array.isArray(ids) ? ids.filter(id => byShopId.has(id)) : []);
}
let hiddenIds = readHidden();
byId("include-no-photo").checked = readSetting(photoKey, true) !== false;
function japanTime(date = new Date()) {
  const p = Object.fromEntries(jst.formatToParts(date).map(part => [part.type,part.value]));
  return {day:dayNames.indexOf(p.weekday), minutes:Number(p.hour)*60+Number(p.minute), clock:p.weekday+"曜 "+p.hour+":"+p.minute};
}
function minutes(clock) {
  const [h,m] = clock.split(":").map(Number);
  return h*60+m;
}
function state(shop,time) {
  if (shop.hours === "24時間") return {open:true,css:"",label:"24時間営業"};
  if (!shop.periods) return {open:false,css:"unk",label:"時間未確認"};
  for (const [days,from,to] of shop.periods) {
    const start = minutes(from);
    const end = minutes(to);
    const early = end < start && time.minutes < end;
    const day = dayNames[(time.day + (early ? 6 : 0)) % 7];
    if (days !== "毎日" && !days.includes(day)) continue;
    const now = time.minutes + (early ? 1440 : 0);
    const left = end + (end < start ? 1440 : 0) - now;
    if (now >= start && left > 0) {
      return left <= 30 ? {open:true,css:"soon",label:"まもなく終了"} : {open:true,css:"",label:"営業中"};
    }
  }
  return {open:false,css:"off",label:"営業時間外"};
}
function visibleShops(time) {
  return shops.filter(shop => !hiddenIds.has(shop.id)
    && (byId("include-no-photo").checked || shop.photo)
    && (!filter.open || state(shop,time).open)
    && (!filter.chain || shop.chain)
    && (!filter.price || shop.budget <= filter.price)
    && (!filter.walk || shop.walk <= filter.walk)
    && (!filter.genre || shop.genre === filter.genre))
    .sort((a,b) => Number(b.photo)-Number(a.photo) || a.walk-b.walk);
}
function card(shop, time) {
  const status = state(shop,time);
  const badge = `<span class="badge ${status.css}">${status.label}</span>`;
  const photo = shop.photo ? `<span class="pic"><img src="${photoSrc(shop)}" alt="${photoAlt(shop)}" loading="lazy">${badge}</span>` : "";
  return `<button class="shop ${shop.photo ? "" : "no-photo"}" data-id="${shop.id}" aria-haspopup="dialog">
    ${photo}<span class="info">${shop.photo ? "" : badge}<strong class="dish">${shop.dish}</strong>
    <span class="photo-note">${shop.photo ? photoNote(shop) : "写真なし"}</span>
    <span class="name">${shop.name}</span>${shop.branch ? `<span class="branch">${shop.branch}</span>` : ""}
    <span class="meta">一食 約${yen(shop.budget)}</span><span class="walk">徒歩 約${shop.walk}分</span></span></button>`;
}

const campus = {id:"campus",short:"B7棟（出発点）",coords:[34.5454641,135.5028575]};
const map = L.map("map",{zoomControl:false,zoomSnap:0.25,minZoom:8,maxZoom:19,scrollWheelZoom:false});
L.control.zoom({position:"bottomleft",zoomInTitle:"拡大",zoomOutTitle:"縮小"}).addTo(map);
const attribution = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · 地図 <a href="https://openstreetmap.jp/">OSMFJ</a>';
const tiles = L.tileLayer("https://tile.openstreetmap.jp/styles/osm-bright-ja/{z}/{x}/{y}.png", {
  maxNativeZoom:18,maxZoom:19,attribution
}).addTo(map);
tiles.on("tileerror", () => { byId("tile-error").hidden = false; });
tiles.on("tileload", () => { byId("tile-error").hidden = true; });

const markers = L.layerGroup().addTo(map);
let shown = [];
let lastMapIds = null;
const mapExpanded = () => !byId("map-shell").hidden;
// 最初はB7棟から徒歩12分以内の店に合わせる。「全体を表示」で全店
function fitMap(all = false) {
  if (!mapExpanded()) return;
  map.invalidateSize({pan:false});
  const near = shown.filter(shop => shop.walk <= 12);
  const list = all === true || near.length < 3 ? shown : near;
  map.fitBounds([campus,...list].map(shop => shop.coords),{padding:[30,30],maxZoom:17,animate:false});
}
// Displace only symbols that touch. Their dots and leader lines retain the mapped locations.
function markerPosition(origin, size, occupied, view) {
  const onScreen = origin.x >= 0 && origin.x <= view.x && origin.y >= 0 && origin.y <= view.y;
  // ずらすのは近く（56px以内）だけ。置き場所がなければ重ねて置き、ホバーで前に出す
  for (let radius=0; radius<=56; radius+=8) {
    const samples = radius ? Math.max(8, Math.ceil(radius/3)) : 1;
    for (let i=0; i<samples; i++) {
      const a = 2*Math.PI*i/samples;
      const p = origin.add([Math.round(radius*Math.cos(a)),Math.round(radius*Math.sin(a))]);
      const box = L.bounds(p.subtract(size.divideBy(2)),p.add(size.divideBy(2)));
      if (onScreen && (box.min.x<2 || box.min.y<2 || box.max.x>view.x-2 || box.max.y>view.y-6)) continue;
      if (!occupied.some(other => box.pad(0.05).intersects(other))) {
        occupied.push(box);
        return p;
      }
    }
  }
  return origin;
}
function drawMarkers() {
  if (!mapExpanded()) return;
  markers.clearLayers();
  const occupied = [], view = map.getSize();
  for (const shop of [...shown,campus]) {
    const isCampus = shop === campus;
    const side = view.x < 520 ? 38 : 48;
    const size = shop.photo ? L.point(side,side) : isCampus ? L.point(120,26) : L.point(14,14);
    const actual = map.latLngToContainerPoint(shop.coords);
    const label = shop.photo || isCampus ? markerPosition(actual,size,occupied,view) : actual;
    const offset = label.subtract(actual);
    if (offset.x || offset.y) {
      const end = map.containerPointToLatLng(label);
      L.polyline([shop.coords,end],{color:"#fff",weight:6,opacity:.95,interactive:false}).addTo(markers);
      L.polyline([shop.coords,end],{color:"#c2412d",weight:2.5,interactive:false}).addTo(markers);
    }
    if (shop.photo && (offset.x || offset.y)) {
      L.circleMarker(shop.coords,{radius:4,color:"#fff",weight:2,fillColor:"#c2412d",fillOpacity:1,interactive:false}).addTo(markers);
    }
    const title = isCampus ? campus.short : `${fullName(shop)}・${shop.dish}・一食 約${yen(shop.budget)}`;
    const icon = L.divIcon({
      className:shop.photo ? "food-marker" : isCampus ? "campus-marker" : "dot-marker",
      iconSize:size,iconAnchor:size.divideBy(2).subtract(offset),
      html:shop.photo ? `<div class="fm"><img src="${photoSrc(shop)}" alt=""><span class="fm-label">${shop.short}<b>約${yen(shop.budget)}</b></span></div>`
        : isCampus ? "B7棟（出発点）" : `<span class="dm">${shop.short}</span>`
    });
    const marker = L.marker(shop.coords,{icon,title,keyboard:!isCampus,interactive:!isCampus}).addTo(markers);
    if (!isCampus) {
      const element = marker.getElement();
      element.dataset.mapId = shop.id;
      element.setAttribute("aria-label",title);
      element.setAttribute("aria-haspopup","dialog");
      marker.on("click",() => openShop(shop));
    }
  }
}
map.once("load",() => map.on("moveend",drawMarkers));
byId("fit").addEventListener("click",() => fitMap(true));
byId("map-toggle").addEventListener("click",() => {
  const wasOpen = mapExpanded();
  byId("map-shell").hidden = wasOpen;
  byId("fit").hidden = wasOpen;
  byId("map-toggle").setAttribute("aria-expanded",String(!wasOpen));
  if (!wasOpen) { fitMap(); drawMarkers(); }
});
let lastGrid = "";
function render() {
  const time = japanTime();
  shown = visibleShops(time);
  byId("clock").textContent = time.clock;
  byId("count").textContent = `${shown.length} / ${shops.length} 店`;
  byId("manage").textContent = `非表示の店（${hiddenIds.size}）`;
  const html = shown.length ? shown.map(shop => card(shop,time)).join("") :
    '<div class="empty"><p>条件に合う店がありません。</p><button class="chip" id="reset">絞り込みを解除</button></div>';
  if (html !== lastGrid) { byId("grid").innerHTML = html; lastGrid = html; }
  const listKey = shown.map(shop => shop.id).join("|");
  if (lastMapIds !== listKey) { lastMapIds = listKey; fitMap(); drawMarkers(); }
  byId("random").disabled = !shown.some(shop => state(shop,time).open);
  byId("random").title = byId("random").disabled ? "条件に合う営業中の店がありません" : "条件に合う営業中の店から選びます";
  for (const button of document.querySelectorAll("[data-key]")) {
    const {key,value} = button.dataset;
    button.setAttribute("aria-pressed",value === undefined ? filter[key] : String(filter[key]) === value);
  }
}
function openShop(shop) {
  const dialog = byId("detail");
  const route = new URL("https://www.google.com/maps/dir/");
  route.search = new URLSearchParams({api:"1",travelmode:"walking",origin:campus.coords.join(","),destination:shop.coords.join(",")});
  const photo = shop.photo ? `<img src="${photoSrc(shop)}" alt="${photoAlt(shop)}">` : "";
  const credit = !shop.photo ? "" : shop.kind === "own"
    ? ""
    : shop.kind === "image"
    ? `<p class="credit">イメージ写真（この店の料理ではありません） · <a href="photo-credits.html#${creditId(shop)}">撮影元・ライセンス</a></p>`
    : `<p class="credit">${shop.photoDish || shop.dish}の参考写真（別の店舗で撮影） · <a href="photo-credits.html#${creditId(shop)}">撮影元・ライセンス</a></p>`;
  dialog.innerHTML = `${photo}<div class="details"><div class="detail-top"><h2 id="detail-title">${shop.dish}</h2>
    <button class="action" data-close autofocus>閉じる</button></div><h3>${fullName(shop)}</h3>${credit}
    <dl><dt>一食の予算</dt><dd><strong>約${yen(shop.budget)}</strong></dd><dt>注文例</dt><dd>${shop.meal}${shop.priceSource ? ` <a href="${shop.priceSource}" target="_blank" rel="noopener">値段の出典</a>` : ""}</dd>
    <dt>営業時間</dt><dd>${shop.hours}（${state(shop,japanTime()).label}）</dd>
    ${shop.address ? `<dt>住所</dt><dd>堺市${shop.address}</dd>` : ""}<dt>徒歩の目安</dt><dd>B7棟から約${shop.walk}分（道のり約${(shop.walkM/1000).toFixed(1)}km）</dd>
    ${shop.r ? `<dt>Google 評価</dt><dd>★${shop.r.toFixed(1)}</dd>` : ""}</dl>
    ${shop.note ? `<p class="note">${shop.note}</p>` : ""}
    <div class="actions"><a class="action primary" href="${route.href}" target="_blank" rel="noopener">徒歩ルート</a>
    ${shop.gmap ? `<a class="action" href="${shop.gmap}" target="_blank" rel="noopener">Google マップ</a>` : ""}
    ${shop.source !== shop.gmap ? `<a class="action" href="${shop.source}" target="_blank" rel="noopener">店舗情報</a>` : ""}
    ${shop.locationSource ? `<a class="action" href="${shop.locationSource}" target="_blank" rel="noopener">位置の出典</a>` : ""}</div>
    <button class="text-btn" data-hide="${shop.id}">この店を非表示にする</button></div>`;
  dialog.showModal();
}
function renderHidden() {
  const list = shops.filter(shop => hiddenIds.has(shop.id));
  byId("restore-content").innerHTML = !list.length ? "<p>非表示にした店はありません。</p>" :
    `<ul class="restore-list">${list.map(shop => `<li><span>${fullName(shop)}</span><button class="action" data-restore="${shop.id}" aria-label="${fullName(shop)}を再表示">再表示</button></li>`).join("")}</ul>`;
}
function changeHidden(id, hide) {
  if (hide) hiddenIds.add(id); else hiddenIds.delete(id);
  saveSetting(hiddenKey,[...hiddenIds]);
  renderHidden();
  render();
}
byId("genres").innerHTML = [...new Set(shops.map(shop => shop.genre))].map(genre =>
  `<button class="chip" data-key="genre" data-value="${genre}">${genre}</button>`).join("");
document.querySelector(".filters").addEventListener("click",event => {
  const button = event.target.closest("[data-key]");
  if (!button) return;
  const {key,value} = button.dataset;
  if (value === undefined) filter[key] = !filter[key];
  else if (key === "genre") filter.genre = filter.genre === value ? "" : value;
  else filter[key] = filter[key] === Number(value) ? 0 : Number(value);
  render();
});
byId("include-no-photo").addEventListener("change",() => {
  saveSetting(photoKey,byId("include-no-photo").checked);
  render();
});
function highlight(id, on) {
  const el = document.querySelector(`#map [data-map-id="${id}"]`);
  if (el) el.classList.toggle("hl", on);
}
byId("grid").addEventListener("mouseover",event => { const b = event.target.closest("[data-id]"); if (b) highlight(b.dataset.id,true); });
byId("grid").addEventListener("mouseout",event => { const b = event.target.closest("[data-id]"); if (b) highlight(b.dataset.id,false); });
byId("grid").addEventListener("click",event => {
  if (event.target.closest("#reset")) {
    Object.assign(filter,baseFilter);
    byId("include-no-photo").checked = true;
    saveSetting(photoKey,true);
    render();
  }
  const button = event.target.closest("[data-id]");
  if (button) openShop(byShopId.get(button.dataset.id));
});
byId("random").addEventListener("click",() => {
  const time = japanTime();
  const list = visibleShops(time).filter(shop => state(shop,time).open);
  if (list.length) openShop(list[Math.floor(Math.random()*list.length)]);
});
byId("manage").addEventListener("click",() => { renderHidden(); byId("management").showModal(); });
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("click",event => {
    if (event.target === dialog || event.target.closest("[data-close]")) { dialog.close(); return; }
    const hide = event.target.closest("[data-hide]");
    if (hide) { dialog.close(); changeHidden(hide.dataset.hide,true); byId("manage").focus({preventScroll:true}); }
    const restore = event.target.closest("[data-restore]");
    if (restore) { changeHidden(restore.dataset.restore,false); dialog.querySelector("[data-restore], [data-close]").focus(); }
  });
}
window.addEventListener("storage",event => {
  if (event.key === hiddenKey || event.key === null) { hiddenIds = readHidden(); renderHidden(); }
  if (event.key === photoKey || event.key === null) byId("include-no-photo").checked = readSetting(photoKey,true) !== false;
  render();
});
render();
new ResizeObserver(() => { if (mapExpanded()) { fitMap(); drawMarkers(); } }).observe(byId("map"));
setInterval(render,30000);
