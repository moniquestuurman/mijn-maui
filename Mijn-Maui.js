
// ============================================================
// MIJN MAUI
// Rechtstreeks uitlezen van de achterliggende Maui databronnen
// Inclusief watermonitoring
// ============================================================

const BASE = "https://raw.githubusercontent.com/pimstolk/maui.github.io/main/data/";
const ANKER_URL = "https://raw.githubusercontent.com/pimstolk/maui.github.io/anker/data/anker.json";

const REFRESH_SECONDS = 60;

async function getJSON(url) {
  try {
    const req = new Request(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now());
    req.timeoutInterval = 20;
    return await req.loadJSON();
  } catch (e) {
    return null;
  }
}

// Eerste gegevens ophalen via Scriptable.
const [nu, anker, index] = await Promise.all([
  getJSON(BASE + "nu.json"),
  getJSON(ANKER_URL),
  getJSON(BASE + "index.json")
]);

const initial = {
  nu,
  anker,
  index,
  geladen: Date.now()
};

const initialJSON = JSON.stringify(initial);

const html = `
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">

<link rel="stylesheet"
href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>

<style>
* { box-sizing:border-box; }

body {
  margin:0;
  padding:22px;
  padding-bottom:45px;
  background:#101114;
  color:#fff;
  font-family:-apple-system,BlinkMacSystemFont,sans-serif;
}

.header {
  display:flex;
  justify-content:space-between;
  align-items:center;
  margin-bottom:18px;
}

h1 {
  font-size:30px;
  margin:0;
  letter-spacing:-1px;
}

.subtitle {
  color:#92949d;
  font-size:12px;
  margin-top:4px;
}

.status {
  font-size:11px;
  padding:7px 10px;
  border-radius:20px;
  background:#25382e;
  color:#83d9a0;
}

.status.bad {
  background:#492529;
  color:#ff8585;
}

.status.old {
  background:#493b24;
  color:#ffc66b;
}

.updated {
  color:#858894;
  font-size:11px;
  margin:12px 0 17px;
}

.section {
  margin-top:20px;
}

.section h2 {
  font-size:16px;
  margin:0 0 10px;
}

.grid {
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:9px;
}

.gps-grid {
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  gap:7px;
  width:100%;
}

.gps-grid .card {
  padding:8px 6px;
  border-radius:12px;
}

.gps-grid .value { font-size:17px; }
.gps-grid .label { font-size:10px; }

.card {
  background:#1d2027;
  border:1px solid #2b2e37;
  border-radius:15px;
  padding:10px 12px;
  min-width:0;
}

.card.wide { grid-column:1 / -1; }

.label {
  color:#969ba8;
  font-size:11px;
  margin-bottom:5px;
}

.value {
  font-size:22px;
  font-weight:700;
  letter-spacing:-.7px;
  overflow-wrap:anywhere;
}

.unit {
  font-size:12px;
  color:#a0a5b0;
  font-weight:400;
  margin-left:3px;
}

.small {
  color:#9399a5;
  font-size:11px;
  margin-top:5px;
  overflow-wrap:anywhere;
}

.blue { color:#6bbcff; }
.green { color:#70d89b; }
.orange { color:#ffc36b; }
.red { color:#ff7777; }
.teal { color:#67d6c4; }

.alert {
  border-radius:14px;
  padding:13px;
  margin-bottom:9px;
  background:#482529;
  border:1px solid #843d43;
}

.alert.warning {
  background:#463822;
  border-color:#80652f;
}

.alert.info {
  background:#202e3b;
  border-color:#365b77;
}

.alert.ok {
  background:#20382c;
  border-color:#356747;
}

.alert-title {
  font-weight:700;
  font-size:14px;
  margin-bottom:6px;
}

.alert-detail {
  font-size:12px;
  color:#d0d0d0;
  line-height:1.6;
  overflow-wrap:anywhere;
}

.tabs {
  display:flex;
  gap:8px;
  overflow-x:auto;
  padding:3px 0 13px;
  scrollbar-width:none;
}

.tab {
  flex-shrink:0;
  background:#22252d;
  color:#aeb3be;
  padding:10px 14px;
  border-radius:10px;
  border:1px solid #333742;
  font-size:12px;
}

.tab.active {
  background:#315b7c;
  color:white;
  border-color:#477ba4;
}

.page { display:none; }
.page.active { display:block; }

#map {
  width:100%;
  height:340px;
  border-radius:14px;
  background:#202630;
}

canvas {
  width:100%;
  height:190px;
  display:block;
}

.table {
  width:100%;
  border-collapse:collapse;
  font-size:12px;
}

.table td {
  padding:10px 5px;
  border-bottom:1px solid #30333b;
  vertical-align:top;
}

.table td:first-child {
  color:#a4a9b4;
  width:48%;
}

.table td:last-child {
  text-align:right;
  overflow-wrap:anywhere;
}

.button {
  background:#315b7c;
  color:white;
  border:0;
  border-radius:9px;
  padding:10px 13px;
  font-size:12px;
}

.footer {
  text-align:center;
  color:#666b75;
  font-size:10px;
  margin-top:28px;
}

.empty {
  color:#9399a5;
  font-size:12px;
  padding:15px 0;
}

/* AIS */

.ais-grid {
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  gap:9px;
  width:100%;
}

.ais-card {
  background:#1d2027;
  border:1px solid #2b2e37;
  border-radius:12px;
  padding:10px;
  min-width:0;
  overflow:hidden;
}

.ais-card .alert-title {
  font-size:12px;
  margin-bottom:5px;
  overflow-wrap:anywhere;
}

.ais-card .table {
  font-size:10px;
  table-layout:fixed;
}

.ais-card .table td {
  padding:5px 2px;
  overflow-wrap:anywhere;
  word-break:break-word;
}

.ais-card .table td:first-child { width:45%; }

/* ALLE DATA */

.data-group {
  margin-bottom:12px;
  background:#1d2027;
  border:1px solid #2b2e37;
  border-radius:12px;
  overflow:hidden;
}

.data-group-title {
  padding:9px 11px;
  background:#292d36;
  color:#78bdf0;
  font-size:12px;
  font-weight:700;
}

.data-grid {
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  column-gap:12px;
  padding:2px 9px 5px;
}

.data-row {
  display:flex;
  flex-direction:column;
  gap:3px;
  padding:7px 2px;
  border-bottom:1px solid #30333b;
  min-width:0;
}

.data-label {
  color:#9299a6;
  font-size:10px;
  line-height:1.3;
  overflow-wrap:anywhere;
}

.data-value {
  color:#ffffff;
  font-size:12px;
  line-height:1.35;
  overflow-wrap:anywhere;
  word-break:break-word;
  font-weight:600;
}

/* WATER */

.water-tank {
  background:#1d2027;
  border:1px solid #2b2e37;
  border-radius:15px;
  padding:17px;
  display:flex;
  align-items:center;
  gap:20px;
}

.water-visual {
  width:85px;
  height:145px;
  border:3px solid #7b8795;
  border-radius:12px;
  position:relative;
  overflow:hidden;
  background:#11151b;
  flex-shrink:0;
}

.water-fill {
  position:absolute;
  bottom:0;
  left:0;
  width:100%;
  transition:height .5s;
  background:linear-gradient(180deg,#65c9f5,#187bb8);
}

.water-info {
  flex:1;
  min-width:0;
}

.water-percent {
  font-size:36px;
  font-weight:700;
}

.water-litres {
  font-size:19px;
  font-weight:600;
  margin-top:5px;
}

.water-caption {
  font-size:11px;
  color:#9299a6;
  margin-top:7px;
}

@media(min-width:700px) {
  body { padding:28px; }
  .grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .card.wide { grid-column:1 / -1; }
  #map { height:450px; }
  .data-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
}
</style>
</head>

<body>

<div class="header">
  <div>
    <h1>⛵ Mijn Maui</h1>
    <div class="subtitle">Live scheepsgegevens en monitoring</div>
  </div>
  <div id="connection" class="status">Verbinden...</div>
</div>

<div id="updated" class="updated">Gegevens ophalen...</div>

<div class="tabs">
  <button class="tab active" data-page="overzicht">Overzicht</button>
  <button class="tab" data-page="navigatie">Navigatie</button>
  <button class="tab" data-page="energie">Energie</button>
  <button class="tab" data-page="water">Drinkwater</button>
  <button class="tab" data-page="wind">Wind</button>
  <button class="tab" data-page="anker">Anker</button>
  <button class="tab" data-page="ais">AIS</button>
  <button class="tab" data-page="historie">Historie</button>
  <button class="tab" data-page="data">Alle data</button>
</div>

<!-- OVERZICHT -->

<div id="overzicht" class="page active">

  <div class="section">
    <h2>⚠️ Storingen en meldingen</h2>
    <div id="alerts"></div>
  </div>

  <div class="section">
    <h2>Actuele positie en vaargedrag</h2>
    <div class="grid" id="overview"></div>
  </div>

  <div class="section">
    <h2>Energie aan boord en watervoorraad </h2>
    <div class="grid" id="energyQuick"></div>
  </div>

  <div class="section">
    <h2>Technische gezondheid</h2>
    <div class="grid" id="health"></div>
  </div>

</div>

<!-- NAVIGATIE -->

<div id="navigatie" class="page">
  <div class="section">
    <h2>GPS en navigatie</h2>
    <div class="gps-grid" id="navigation"></div>
  </div>
  <div class="section">
    <h2>Positie op de kaart</h2>
    <div id="map"></div>
    <div class="small">Kaart: OpenStreetMap. Scheepspositie en AIS uit de ruwe databron.</div>
  </div>
</div>

<!-- ENERGIE -->

<div id="energie" class="page">
  <div class="section">
    <h2>Renogy</h2>
    <div class="grid" id="renogy"></div>
  </div>
  <div class="section">
    <h2>Victron SmartSolar</h2>
    <div class="grid" id="victron"></div>
  </div>
  <div class="section">
    <h2>Totale zonneopbrengst</h2>
    <div class="grid" id="solarTotal"></div>
  </div>
</div>

<!-- WATER -->

<div id="water" class="page">

  <div class="section">
    <h2>💧 Drinkwatervoorraad</h2>
    <div id="waterTank"></div>
  </div>

  <div class="section">
    <h2>Watermetingen</h2>
    <div class="grid" id="waterData"></div>
  </div>

  <div class="section">
    <h2>Waterstatus</h2>
    <div id="waterAlerts"></div>
  </div>

</div>

<!-- WIND -->

<div id="wind" class="page">
  <div class="section">
    <h2>Windmetingen</h2>
    <div class="grid" id="windData"></div>
  </div>
  <div class="section">
    <h2>Motor en temperatuur</h2>
    <div class="grid" id="temperature"></div>
  </div>
</div>

<!-- ANKER -->

<div id="anker" class="page">
  <div class="section">
    <h2>Ankerbewaking</h2>
    <div id="anchorAlerts"></div>
    <div class="grid" id="anchorData"></div>
  </div>
</div>

<!-- AIS -->

<div id="ais" class="page">
  <div class="section">
    <h2>Schepen in de omgeving</h2>
    <div id="aisCount" class="small"></div>
    <div id="aisList"></div>
  </div>
</div>

<!-- HISTORIE -->

<div id="historie" class="page">
  <div class="section">
    <h2>Historische metingen</h2>
    <p class="small">De bron bewaart metingen in dagbestanden. De grafieken tonen alleen daadwerkelijk beschikbare meetpunten.</p>
    <button class="button" onclick="loadHistory()">Historie ophalen</button>
    <div id="historyStatus" class="small"></div>
  </div>
  <div class="section">
    <h2>Accupercentage</h2>
    <canvas id="socChart" width="800" height="250"></canvas>
  </div>
  <div class="section">
    <h2>Zonnevermogen Renogy</h2>
    <canvas id="pvChart" width="800" height="250"></canvas>
  </div>
  <div class="section">
    <h2>Windkracht</h2>
    <canvas id="windChart" width="800" height="250"></canvas>
  </div>
  <div class="section">
    <h2>Beschikbare meetpunten</h2>
    <div id="historyCount" class="small"></div>
  </div>
</div>

<!-- ALLE DATA -->

<div id="data" class="page">
  <div class="section">
    <h2>Alle beschikbare gegevens</h2>
    <p class="small">Alle bronvelden overzichtelijk gegroepeerd per onderdeel.</p>
    <div id="allData" style="margin-top:12px"></div>
  </div>
</div>

<div class="footer">MIJN MAUI · RECHTSTREEKSE DATABRONNEN</div>

<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

<script>

const BASE = "${BASE}";
const ANKER_URL = "${ANKER_URL}";

let D = ${initialJSON};
let historyData = [];
let map = null;
let mapReady = false;

const $ = id => document.getElementById(id);

// ------------------------------------------------------------
// ALGEMENE FUNCTIES
// ------------------------------------------------------------

function num(v,digits=1) {
  if (v===null || v===undefined || v==="") return "—";
  const n=Number(v);
  return Number.isFinite(n)?n.toFixed(digits):"—";
}

function esc(v) {
  return String(v ?? "—").replace(/[&<>"']/g,c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",
    '"':"&quot;","'":"&#39;"
  })[c]);
}

function time(ts) {
  if (!ts) return "—";
  return new Date(ts*1000).toLocaleString("nl-NL");
}

function age(ts) {
  if (!ts) return "onbekend";
  const sec=Math.max(0,Math.round(Date.now()/1000-ts));
  if (sec<90) return "zojuist";
  if (sec<3600) return Math.round(sec/60)+" min geleden";
  if (sec<86400) return Math.floor(sec/3600)+" uur geleden";
  return Math.floor(sec/86400)+" dagen geleden";
}

function card(label,value,unit="",sub="",color="") {
  return '<div class="card"><div class="label">'+esc(label)+
    '</div><div class="value '+color+'">'+esc(value)+
    '<span class="unit">'+esc(unit)+'</span></div>'+
    (sub?'<div class="small">'+esc(sub)+'</div>':'')+
    '</div>';
}

function wideCard(label,value,sub="",color="") {
  return '<div class="card wide"><div class="label">'+esc(label)+
    '</div><div class="value '+color+'">'+esc(value)+
    '</div><div class="small">'+esc(sub)+'</div></div>';
}

function row(label,value) {
  return '<tr><td>'+esc(label)+'</td><td>'+esc(value)+'</td></tr>';
}

function rawRow(label,value) {
  return row(label,value===null||value===undefined
    ?"—"
    :typeof value==="object"
      ?JSON.stringify(value)
      :String(value));
}

// ------------------------------------------------------------
// WATERGEGEVENS
// ------------------------------------------------------------

function findWaterValue(keys) {
  const sources=D.nu||{};

  function search(obj) {
    if (!obj || typeof obj!=="object") return undefined;

    for (const key of keys) {
      if (
        Object.prototype.hasOwnProperty.call(obj,key) &&
        obj[key]!==null &&
        obj[key]!==""
      ) {
        return obj[key];
      }
    }

    for (const value of Object.values(obj)) {
      if (value && typeof value==="object") {
        const result=search(value);
        if (result!==undefined) return result;
      }
    }

    return undefined;
  }

  return search(sources);
}

function getWater() {
  const pct=findWaterValue(["water_pct"]);
  const litres=findWaterValue(["water_l"]);

  const validPct=pct!==undefined &&
    Number.isFinite(Number(pct)) &&
    Number(pct)>=0 &&
    Number(pct)<=100;

  const validLitres=litres!==undefined &&
    Number.isFinite(Number(litres)) &&
    Number(litres)>=0;

  return {
    pct:validPct?Number(pct):null,
    litres:validLitres?Number(litres):null
  };
}

function renderWater() {
  const w=getWater();

  const percentage=w.pct;
  const amount=w.litres;

  if (percentage===null && amount===null) {
    $("waterTank").innerHTML=
      '<div class="alert warning">'+
      '<div class="alert-title">Geen watergegevens beschikbaar</div>'+
      '<div class="alert-detail">'+
      'De velden water_pct en water_l zijn niet gevonden in de actuele databron.'+
      '</div></div>';

    $("waterData").innerHTML="";
    $("waterAlerts").innerHTML=
      '<div class="alert info">Watermetingen ontbreken in de bron.</div>';

    if($("waterQuick")) $("waterQuick").innerHTML=
      card("Watervoorraad","—","","Geen meetgegevens");

    return;
  }

  let color="#65c9f5";

  if (percentage!==null && percentage<=20) {
    color="#ff7777";
  } else if (percentage!==null && percentage<=40) {
    color="#ffc36b";
  }

  const fillHeight=percentage!==null?percentage:0;

  $("waterTank").innerHTML=
    '<div class="water-tank">'+
      '<div class="water-visual">'+
        '<div class="water-fill" style="height:'+
        fillHeight+'%;background:'+color+'"></div>'+
      '</div>'+
      '<div class="water-info">'+
        '<div class="water-percent" style="color:'+color+'">'+
        (percentage!==null?num(percentage,0)+"%":"—")+
        '</div>'+
        '<div class="water-litres">'+
        (amount!==null?num(amount,1)+" liter":"—")+
        '</div>'+
        '<div class="water-caption">Drinkwatervoorraad aan boord</div>'+
      '</div>'+
    '</div>';

  $("waterData").innerHTML=
    card("Watervoorraad",
      amount!==null?num(amount,1):"—","liter")+
    card("Vulpercentage",
      percentage!==null?num(percentage,1):"—","%");

  if($("waterQuick")) $("waterQuick").innerHTML=
    card("Drinkwater",
      percentage!==null?num(percentage,0):"—","%",
      amount!==null?num(amount,1)+" liter beschikbaar":"Liters onbekend",
      color==="#ff7777"?"red":color==="#ffc36b"?"orange":"blue");

  if (percentage!==null && percentage<=20) {
    $("waterAlerts").innerHTML=
      '<div class="alert">'+
      '<div class="alert-title">🔴 Lage watervoorraad</div>'+
      '<div class="alert-detail">Nog maar '+
      num(percentage,0)+'% drinkwater beschikbaar.</div>'+
      '</div>';
  } else if (percentage!==null && percentage<=40) {
    $("waterAlerts").innerHTML=
      '<div class="alert warning">'+
      '<div class="alert-title">🟠 Watervoorraad wordt laag</div>'+
      '<div class="alert-detail">Nog '+
      num(percentage,0)+'% drinkwater beschikbaar.</div>'+
      '</div>';
  } else {
    $("waterAlerts").innerHTML=
      '<div class="alert ok">'+
      '<div class="alert-title">✓ Watervoorraad voldoende</div>'+
      '<div class="alert-detail">'+
      'Geen waarschuwing nodig.</div>'+
      '</div>';
  }
}

// ------------------------------------------------------------
// MELDINGEN
// ------------------------------------------------------------

function errorDescription(code) {
  const descriptions={
    "controller_over_temp_2":"De laadregelaar meldt overtemperatuur.",
    "controller_over_temp":"De laadregelaar meldt een te hoge temperatuur.",
    "over_temperature":"Er is een overtemperatuurmelding.",
    "overload":"Er is een overbelasting gemeld.",
    "over_voltage":"Er is een overspanningsmelding.",
    "under_voltage":"Er is een onderspanningsmelding."
  };
  return descriptions[code]||"Onbekende technische foutmelding.";
}

function renderAlerts() {
  const n=D.nu||{};
  const r=n.reading||{};
  const h=n.health||{};
  const a=n.alarm||{};

  let alerts=[];
  let codes=[];

  [r.error,h.error].forEach(v=>{
    if(v&&v!=="none"&&v!=="0"&&!codes.includes(v)) {
      codes.push(v);
    }
  });

  codes.forEach(code=>{
    alerts.push({
      type:"critical",
      title:errorDescription(code),
      detail:"Foutcode: "+code
    });
  });

  if(a.aan) {
    alerts.push({
      type:"critical",
      title:"Actief alarm",
      detail:"Alarmstatus is ingeschakeld."
    });
  }

  if(Array.isArray(a.dreigingen)) {
    a.dreigingen.forEach(x=>{
      alerts.push({
        type:"warning",
        title:"Gedetecteerde dreiging",
        detail:typeof x==="object"?JSON.stringify(x):String(x)
      });
    });
  }

  if(h.stale) {
    alerts.push({
      type:"warning",
      title:"Gegevens zijn verouderd",
      detail:"De bron meldt dat de gegevens niet actueel zijn."
    });
  }

  if(h.connected===false) {
    alerts.push({
      type:"critical",
      title:"Verbinding met apparatuur verbroken",
      detail:"De health-status meldt geen verbinding."
    });
  }

  const last=h.last_seen||r.ts||n.t;

  if(last&&Date.now()/1000-last>600) {
    alerts.push({
      type:"warning",
      title:"Geen recente metingen",
      detail:"Laatste meting: "+age(last)
    });
  }

  if(!n.health&&!n.reading) {
    alerts.push({
      type:"warning",
      title:"Technische status ontbreekt",
      detail:"De bron bevat geen health- of reading-object."
    });
  }

  if(!alerts.length) {
    $("alerts").innerHTML=
      '<div class="alert ok"><div class="alert-title">✓ Geen actieve storingen gemeld</div>'+
      '<div class="alert-detail">De beschikbare foutvelden bevatten geen actieve foutcodes.</div></div>';
    return;
  }

  $("alerts").innerHTML=alerts.map(x=>
    '<div class="alert '+(x.type==="critical"?"":"warning")+'">'+
    '<div class="alert-title">'+
    (x.type==="critical"?"🔴 ":"🟠 ")+esc(x.title)+'</div>'+
    '<div class="alert-detail">'+esc(x.detail)+'</div></div>'
  ).join("");
}

// ------------------------------------------------------------
// OVERZICHT
// ------------------------------------------------------------

function renderOverview() {
  const n=D.nu||{};
  const b=n.boat||{};
  const r=n.reading||{};

  $("overview").innerHTML=
    card("GPS positie",num(b.lat,5)+", "+num(b.lon,5),"","breedtegraad / lengtegraad","blue")+
    card("Snelheid over grond",num(b.sog_kn),"kn","SOG","blue")+
    card("Koers over grond",num(b.cog_deg),"°","COG","blue")+
    card("Kompasrichting",num(b.heading_deg),"°","Heading")+
    card("Waterdiepte",validDepth(b.depth_m),"m","Dieptemeter")+
    card("Afgelegde afstand",num(b.trip_nm),"NM","Huidige tocht")+
    card("Apparatuurstatus",n.health&&n.health.connected===false?"Verbinding weg":"Beschikbaar","","Health-status",
      n.health&&n.health.connected===false?"red":"green")+
    card("Motorruimte",num(b.engineroom_c),"°C","Temperatuur")+
    card("Uitlaat",num(b.exhaust_c),"°C","Temperatuur");

  const w=getWater();

  $("energyQuick").innerHTML=
    card("Drinkwater",
      w.pct!==null?num(w.pct,0):"—","%",
      w.litres!==null?num(w.litres,1)+" liter beschikbaar":"Liters onbekend",
      w.pct!==null&&w.pct<=20?"red":
      w.pct!==null&&w.pct<=40?"orange":"blue")+
    card("Accu",num(r.soc,0),"%","Renogy","green")+
    card("Accuspanning",num(r.battery_voltage),"V","Renogy")+
    card("Zonnevermogen",num(n.total_solar_w),"W","Totaal","orange")+
    card("Laadstroom",num(r.charge_current),"A","Renogy","green");

  const h=n.health||{};

  $("health").innerHTML=
    card("Laadregelaar",r.model||h.model||"Onbekend","","Model")+
    card("Controller temperatuur",num(r.controller_temp),"°C","Renogy",
      Number(r.controller_temp)>=70?"red":"")+
    card("Raspberry Pi",num(n.pi_temp),"°C","Computertemperatuur")+
    card("Laatste meting",age(h.last_seen||r.ts||n.t),"","Brongegevens")+
    card("Foutcode",r.error||h.error||"Geen","","Technische status",
      r.error||h.error?"red":"green");
}

function validDepth(v) {
  if(v===null||v===undefined||Number(v)>10000) return "Ongeldig";
  return num(v);
}

// ------------------------------------------------------------
// NAVIGATIE
// ------------------------------------------------------------

function renderNavigation() {
  const b=(D.nu||{}).boat||{};

  $("navigation").innerHTML=
    card("Latitude",num(b.lat,5),"°")+
    card("Longitude",num(b.lon,5),"°")+
    card("SOG",num(b.sog_kn),"kn")+
    card("STW",num(b.stw_kn),"kn")+
    card("COG",num(b.cog_deg),"°")+
    card("Heading",num(b.heading_deg),"°")+
    card("Roerstand",num(b.rudder_deg),"°")+
    card("Draaisnelheid",num(b.rot_deg_min),"°/min")+
    card("Logmeter",num(b.log_nm),"NM")+
    card("Dagafstand",num(b.trip_nm),"NM")+
    card("Diepte",validDepth(b.depth_m),"m")+
    card("MMSI",b.mmsi||"—","");

  if(!mapReady&&typeof L!=="undefined") {
    map=L.map("map").setView(
      [Number(b.lat)||0,Number(b.lon)||0],8
    );

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
      maxZoom:19,
      attribution:"© OpenStreetMap"
    }).addTo(map);

    L.tileLayer("https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png",{
      minZoom:9,
      maxZoom:18,
      attribution:"© OpenSeaMap"
    }).addTo(map);

    mapReady=true;
  }

  if(mapReady&&Number.isFinite(Number(b.lat))&&
     Number.isFinite(Number(b.lon))) {

    map.eachLayer(layer=>{
      if(layer instanceof L.Marker||layer instanceof L.Circle) {
        map.removeLayer(layer);
      }
    });

    L.marker([b.lat,b.lon]).addTo(map).bindPopup("Maui");

    const ships=(D.nu||{}).ais||[];

    ships.forEach(ship=>{
      if(Number.isFinite(Number(ship.lat))&&
         Number.isFinite(Number(ship.lon))) {
        L.circleMarker([ship.lat,ship.lon],{
          radius:6,color:"#ffc36b"
        }).addTo(map).bindPopup(
          esc(ship.name)+" · "+num(ship.sog_kn)+" kn"
        );
      }
    });

    map.setView([b.lat,b.lon],8);
    setTimeout(()=>map.invalidateSize(),300);
  }
}

// ------------------------------------------------------------
// ENERGIE
// ------------------------------------------------------------

function renderEnergy() {
  const r=(D.nu||{}).reading||{};
  const v=(D.nu||{}).victron||{};
  const s=v.SmartSolar||{};

  $("renogy").innerHTML=
    card("Accupercentage",num(r.soc,0),"%","SOC","green")+
    card("Accuspanning",num(r.battery_voltage),"V")+
    card("Laadstroom",num(r.charge_current),"A")+
    card("Accutemperatuur",num(r.battery_temp),"°C")+
    card("Accutype",r.battery_type||"—")+
    card("Paneelspanning",num(r.pv_voltage),"V")+
    card("Paneelstroom",num(r.pv_current),"A")+
    card("Zonnevermogen",num(r.pv_power),"W","Renogy","orange")+
    card("Laadstatus",r.charge_status??"—")+
    card("Controller temperatuur",num(r.controller_temp),"°C","",
      Number(r.controller_temp)>=70?"red":"")+
    card("Opbrengst vandaag",num(r.ah_today,0),"Ah")+
    card("Energie vandaag",num(r.wh_today,0),"Wh")+
    card("Piekvermogen vandaag",num(r.peak_power_today,0),"W")+
    card("Maximale accuspanning",num(r.batt_max_v_today),"V")+
    card("Model",r.model||"—");

  $("victron").innerHTML=
    card("Accuspanning",num(s.battery_voltage),"V")+
    card("Accustroom",num(s.battery_current),"A")+
    card("Zonnevermogen",num(s.solar_power),"W","Victron","orange")+
    card("Opbrengst vandaag",num(s.yield_today,0),"Wh")+
    card("Laadstatus",s.charge_state||"—")+
    card("Model",s.model||"—");

  $("solarTotal").innerHTML=
    card("Totaal zonnevermogen",num((D.nu||{}).total_solar_w),"W","","orange")+
    card("Renogy",num(r.pv_power),"W")+
    card("Victron",num(s.solar_power),"W");
}

// ------------------------------------------------------------
// WIND EN TEMPERATUREN
// ------------------------------------------------------------

function renderWind() {
  const b=(D.nu||{}).boat||{};

  $("windData").innerHTML=
    card("Apparente windsnelheid",num(b.aws_kn),"kn","AWS","teal")+
    card("Apparente windhoek",num(b.awa_deg),"°","AWA","teal")+
    card("Windrichting t.o.v. boot",windSide(b.awa_deg),"")+
    card("Koers",num(b.heading_deg),"°");

  $("temperature").innerHTML=
    card("Motorruimte",num(b.engineroom_c),"°C")+
    card("Uitlaat",num(b.exhaust_c),"°C")+
    card("Accu",num((D.nu||{}).reading?.battery_temp),"°C")+
    card("Laadregelaar",num((D.nu||{}).reading?.controller_temp),"°C")+
    card("Raspberry Pi",num((D.nu||{}).pi_temp),"°C");
}

function windSide(v) {
  if(v===null||v===undefined) return "—";
  const a=Math.round(v);
  if(a===0) return "Recht vooruit";
  if(Math.abs(a)===180) return "Recht van achteren";
  return a>0?"Stuurboord":"Bakboord";
}

// ------------------------------------------------------------
// ANKER
// ------------------------------------------------------------

function renderAnchor() {
  const a=D.anker||((D.nu||{}).anker)||{};

  const active=!!a.actief;
  const alarm=!!a.alarm;

  $("anchorAlerts").innerHTML=
    '<div class="alert '+(alarm?"":"ok")+'">'+
    '<div class="alert-title">'+
    (alarm?"🔴 ANKERALARM":active?"⚓ Ankerbewaking actief":"Ankerbewaking uit")+
    '</div><div class="alert-detail">'+
    esc(a.reden||(active?"Ankerpositie wordt bewaakt":"Er is momenteel geen actieve ankerbewaking"))+
    '</div></div>';

  $("anchorData").innerHTML=
    card("Anker actief",active?"Ja":"Nee")+
    card("Ankeralarm",alarm?"ACTIEF":"Geen","","",alarm?"red":"green")+
    card("Latitude",num(a.lat,5),"°")+
    card("Longitude",num(a.lon,5),"°")+
    card("Ingestelde straal",num(a.straal_m,0),"m")+
    card("Afstand tot anker",num(a.afstand_m,0),"m")+
    card("Maximale afstand",num(a.max_afstand_m,0),"m")+
    card("Peiling",num(a.peiling,0),"°")+
    card("Anker gezet op",time(a.gezet_op))+
    card("Alarm sinds",time(a.alarm_sinds));
}

// ------------------------------------------------------------
// AIS
// ------------------------------------------------------------

function renderAIS() {
  const ships=(D.nu||{}).ais||[];

  $("aisCount").textContent=
    ships.length+" schepen beschikbaar in de actuele meting.";

  if(!ships.length) {
    $("aisList").innerHTML=
      '<div class="empty">Geen AIS-schepen beschikbaar.</div>';
    return;
  }

  $("aisList").innerHTML=
    '<div class="ais-grid">'+
    ships.map(s=>{
      return '<div class="ais-card">'+
        '<div class="alert-title">🚢 '+
        esc(s.name||"Onbekend schip")+'</div>'+
        '<table class="table">'+
        rawRow("Afstand",num(s.dist_nm)+" NM")+
        rawRow("Snelheid",num(s.sog_kn)+" kn")+
        rawRow("Koers",num(s.cog_deg)+"°")+
        rawRow("CPA",num(s.cpa_nm)+" NM")+
        rawRow("TCPA",num(s.tcpa_min)+" min")+
        '</table></div>';
    }).join("")+
    '</div>';
}

// ------------------------------------------------------------
// HISTORIE
// ------------------------------------------------------------

async function loadHistory() {
  $("historyStatus").textContent="Historische bestanden ophalen...";

  try {
    const index=await fetch(BASE+"index.json?t="+Date.now()).then(r=>{
      if(!r.ok) throw new Error("Index niet beschikbaar");
      return r.json();
    });

    const days=(index.dagen||[]).slice(-7);

    const files=await Promise.all(days.map(async day=>{
      const response=await fetch(BASE+"dag-"+day+".jsonl");
      if(!response.ok) return "";
      const text=await response.text();

      return text.split("\\n").filter(Boolean).map(line=>{
        try { return JSON.parse(line); }
        catch(e) { return null; }
      }).filter(Boolean);
    }));

    historyData=files.flat().sort((a,b)=>a.ts-b.ts);

    drawChart("socChart","soc","#70d89b");
    drawChart("pvChart","pv_power","#ffc36b");
    drawChart("windChart","aws_kn","#67d6c4");

    $("historyCount").textContent=
      historyData.length+" meetpunten uit "+days.length+" dagbestanden.";

    $("historyStatus").textContent=
      "Historie geladen · "+days.length+" dagen.";

  } catch(e) {
    $("historyStatus").textContent=
      "Historie niet beschikbaar: "+e.message;
  }
}

function drawChart(id,key,color) {
  const canvas=$(id);
  const ctx=canvas.getContext("2d");
  const w=canvas.width,h=canvas.height;

  ctx.clearRect(0,0,w,h);

  const data=historyData.filter(x=>
    x[key]!==null&&x[key]!==undefined&&
    Number.isFinite(Number(x[key]))
  );

  if(data.length<2) {
    ctx.fillStyle="#999";
    ctx.font="20px sans-serif";
    ctx.fillText("Geen historische meetpunten",20,100);
    return;
  }

  const vals=data.map(x=>Number(x[key]));
  let min=Math.min(...vals),max=Math.max(...vals);

  if(min===max) max=min+1;

  ctx.strokeStyle="#343945";
  ctx.lineWidth=1;

  for(let i=0;i<5;i++) {
    const y=20+i*50;
    ctx.beginPath();
    ctx.moveTo(40,y);
    ctx.lineTo(w-15,y);
    ctx.stroke();
  }

  ctx.strokeStyle=color;
  ctx.lineWidth=3;
  ctx.beginPath();

  data.forEach((p,i)=>{
    const x=40+(i/(data.length-1))*(w-55);
    const y=h-25-((Number(p[key])-min)/(max-min))*(h-55);
    if(i===0) ctx.moveTo(x,y);
    else ctx.lineTo(x,y);
  });

  ctx.stroke();

  ctx.fillStyle="#aab0bb";
  ctx.font="13px sans-serif";
  ctx.fillText(max.toFixed(1),5,25);
  ctx.fillText(min.toFixed(1),5,h-25);
}

// ------------------------------------------------------------
// ALLE DATA
// ------------------------------------------------------------

const friendlyNames={
  lat:"Breedtegraad",
  lon:"Lengtegraad",
  sog_kn:"Snelheid over grond",
  stw_kn:"Snelheid door water",
  cog_deg:"Koers over grond",
  heading_deg:"Kompasrichting",
  rudder_deg:"Roerstand",
  rot_deg_min:"Draaisnelheid",
  log_nm:"Logmeter",
  trip_nm:"Afstand huidige tocht",
  depth_m:"Waterdiepte",
  mmsi:"MMSI",

  water_pct:"Drinkwatervoorraad percentage",
  water_l:"Drinkwatervoorraad liters",

  soc:"Accupercentage",
  battery_voltage:"Accuspanning",
  battery_current:"Accustroom",
  charge_current:"Laadstroom",
  battery_temp:"Accutemperatuur",
  battery_type:"Accutype",
  pv_voltage:"Paneelspanning",
  pv_current:"Paneelstroom",
  pv_power:"Zonnevermogen",
  charge_status:"Laadstatus",
  controller_temp:"Temperatuur laadregelaar",
  ah_today:"Opbrengst vandaag",
  wh_today:"Energie vandaag",
  peak_power_today:"Piekvermogen vandaag",
  batt_max_v_today:"Maximale accuspanning vandaag",
  model:"Model",

  aws_kn:"Apparente windsnelheid",
  awa_deg:"Apparente windhoek",
  engineroom_c:"Temperatuur motorruimte",
  exhaust_c:"Uitlaattemperatuur",
  pi_temp:"Temperatuur Raspberry Pi",
  ts:"Tijdstip meting",
  t:"Tijdstip",
  error:"Foutmelding",
  connected:"Verbonden",
  stale:"Gegevens verouderd",
  last_seen:"Laatste meting",
  total_solar_w:"Totaal zonnevermogen",
  solar_power:"Zonnevermogen",
  yield_today:"Opbrengst vandaag",
  charge_state:"Laadstatus",

  actief:"Ankerbewaking actief",
  alarm:"Ankeralarm",
  reden:"Reden",
  straal_m:"Ingestelde ankerstraal",
  afstand_m:"Afstand tot anker",
  max_afstand_m:"Maximale afstand",
  peiling:"Peiling",
  gezet_op:"Anker gezet op",
  alarm_sinds:"Alarm sinds",

  name:"Naam",
  dist_nm:"Afstand",
  cpa_nm:"Closest Point of Approach",
  tcpa_min:"Tijd tot dichtste nadering",
  dagen:"Dagen",
  geladen:"Gegevens opgehaald"
};

function friendlyName(key) {
  if(friendlyNames[key]) return friendlyNames[key];

  return String(key)
    .replace(/_/g," ")
    .replace(/([a-z])([A-Z])/g,"$1 $2")
    .replace(/^./,c=>c.toUpperCase());
}

function formatDataValue(value) {
  if(value===null||value===undefined) return "—";
  if(typeof value==="boolean") return value?"Ja":"Nee";
  if(typeof value==="number") return String(value);
  if(typeof value==="object") return JSON.stringify(value);
  return String(value);
}

function flattenData(value,prefix="",rows=[]) {
  if(value===null||value===undefined) {
    rows.push([prefix||"Waarde","—"]);
    return rows;
  }

  if(Array.isArray(value)) {
    if(value.length===0) {
      rows.push([prefix||"Gegevens","Geen gegevens"]);
      return rows;
    }

    if(value.every(v=>v===null||typeof v!=="object")) {
      rows.push([prefix||"Gegevens",value.map(formatDataValue).join(", ")]);
      return rows;
    }

    value.forEach((item,index)=>{
      flattenData(item,prefix+" "+(index+1),rows);
    });

    return rows;
  }

  if(typeof value==="object") {
    const entries=Object.entries(value);

    if(entries.length===0) {
      rows.push([prefix||"Gegevens","Geen gegevens"]);
      return rows;
    }

    entries.forEach(([key,val])=>{
      const label=friendlyName(key);
      const newPrefix=prefix?prefix+" · "+label:label;
      flattenData(val,newPrefix,rows);
    });

    return rows;
  }

  rows.push([prefix||"Waarde",formatDataValue(value)]);
  return rows;
}

function dataGroup(title,value) {
  if(value===undefined||value===null) return "";

  const rows=flattenData(value);
  if(!rows.length) return "";

  let html=
    '<div class="data-group">'+
    '<div class="data-group-title">'+esc(title)+'</div>'+
    '<div class="data-grid">';

  rows.forEach(([label,val])=>{
    html+=
      '<div class="data-row">'+
        '<div class="data-label">'+esc(label)+'</div>'+
        '<div class="data-value">'+esc(val)+'</div>'+
      '</div>';
  });

  html+='</div></div>';

  return html;
}

function renderRaw() {
  const container=$("allData");
  if(!container) return;

  const n=D.nu||{};
  let html="";
  const used=new Set();

  if(n.reading) {
    html+=dataGroup("⚡ Accu en Renogy",n.reading);
    used.add("reading");
  }

  if(n.boat) {
    html+=dataGroup("⛵ Boot en navigatie",n.boat);
    used.add("boat");
  }

  if(n.victron) {
    html+=dataGroup("☀️ Victron SmartSolar",n.victron);
    used.add("victron");
  }

  if(n.wind) {
    html+=dataGroup("🌬️ Windmetingen",n.wind);
    used.add("wind");
  }

  const waterData={};
  const waterPct=findWaterValue(["water_pct"]);
  const waterLitres=findWaterValue(["water_l"]);

  if(waterPct!==undefined) waterData.water_pct=waterPct;
  if(waterLitres!==undefined) waterData.water_l=waterLitres;

  if(Object.keys(waterData).length) {
    html+=dataGroup("💧 Watervoorraad",waterData);
  }

  if(n.health) {
    html+=dataGroup("🩺 Technische gezondheid",n.health);
    used.add("health");
  }

  if(n.pi_temp!==undefined) {
    html+=dataGroup("🌡️ Raspberry Pi",{pi_temp:n.pi_temp});
    used.add("pi_temp");
  }

  if(n.ais) {
    html+=dataGroup("🚢 AIS en schepen in de omgeving",n.ais);
    used.add("ais");
  }

  const anchor=D.anker||n.anker;

  if(anchor) {
    html+=dataGroup("⚓ Ankerbewaking",anchor);
  }

  used.add("anker");

  if(n.snapshot) {
    html+=dataGroup("📸 Snapshot",n.snapshot);
    used.add("snapshot");
  }

  if(n.total_solar_w!==undefined) {
    html+=dataGroup("☀️ Totale zonneopbrengst",{
      total_solar_w:n.total_solar_w
    });
    used.add("total_solar_w");
  }

  const remaining={};

  Object.entries(n).forEach(([key,value])=>{
    if(!used.has(key)) {
      remaining[key]=value;
    }
  });

  if(Object.keys(remaining).length) {
    html+=dataGroup("📊 Overige gegevens",remaining);
  }

  if(D.index) {
    html+=dataGroup("🗂️ Historie-index",D.index);
  }

  if(D.geladen) {
    html+=dataGroup("🔄 Ophaalgegevens",{
      geladen_op:new Date(D.geladen).toLocaleString("nl-NL")
    });
  }

  container.innerHTML=html||
    '<div class="empty">Geen gegevens beschikbaar.</div>';
}

// ------------------------------------------------------------
// VERVERSEN
// ------------------------------------------------------------

async function refresh() {
  try {
    const [n,a]=await Promise.all([
      fetch(BASE+"nu.json?t="+Date.now(),{cache:"no-store"}).then(r=>{
        if(!r.ok) throw new Error("nu.json niet beschikbaar");
        return r.json();
      }),
      fetch(ANKER_URL+"?t="+Date.now(),{cache:"no-store"}).then(r=>{
        if(!r.ok) throw new Error("ankerbron niet beschikbaar");
        return r.json();
      }).catch(()=>null)
    ]);

    D.nu=n;
    if(a) D.anker=a;
    D.geladen=Date.now();

    renderAll();

  } catch(e) {
    $("connection").textContent="Verbinding mislukt";
    $("connection").className="status bad";
    $("updated").textContent=
      "Laatste succesvolle meting blijft zichtbaar. "+e.message;
  }
}

function renderAll() {
  const n=D.nu||{};
  const h=n.health||{};
  const ts=h.last_seen||n.reading?.ts||n.t;

  const stale=h.stale===true||
    (ts&&Date.now()/1000-ts>600);

  $("connection").textContent=
    h.connected===false?"Offline":stale?"Verouderd":"Verbonden";

  $("connection").className="status"+
    (h.connected===false?" bad":stale?" old":"");

  $("updated").textContent=
    "Laatste bronmeting: "+time(ts)+
    " · "+age(ts)+
    " · Vernieuwd: "+new Date().toLocaleTimeString("nl-NL");

  renderAlerts();
  renderOverview();
  renderNavigation();
  renderEnergy();
  renderWater();
  renderWind();
  renderAnchor();
  renderAIS();
  renderRaw();
}

// ------------------------------------------------------------
// NAVIGATIE TUSSEN SCHERMEN + SWIPEN
// ------------------------------------------------------------

const tabButtons=[...document.querySelectorAll(".tab")];

function activateTab(index) {
  index=Math.max(0,Math.min(index,tabButtons.length-1));

  tabButtons.forEach((button,i)=>{
    button.classList.toggle("active",i===index);
  });

  document.querySelectorAll(".page").forEach(page=>{
    page.classList.remove("active");
  });

  const pageId=tabButtons[index].dataset.page;
  $(pageId).classList.add("active");

  if(pageId==="navigatie") {
    setTimeout(()=>{
      if(map) map.invalidateSize();
    },200);
  }
}

tabButtons.forEach((button,index)=>{
  button.addEventListener("click",()=>{
    activateTab(index);
  });
});

// Swipebediening

let touchStartX=0;
let touchStartY=0;

document.addEventListener("touchstart",event=>{
  if(event.target.closest(".tabs")||
     event.target.closest("#map")) {
    touchStartX=0;
    return;
  }

  touchStartX=event.changedTouches[0].screenX;
  touchStartY=event.changedTouches[0].screenY;
},{passive:true});

document.addEventListener("touchend",event=>{
  if(!touchStartX) return;

  const endX=event.changedTouches[0].screenX;
  const endY=event.changedTouches[0].screenY;

  const deltaX=endX-touchStartX;
  const deltaY=endY-touchStartY;

  touchStartX=0;

  if(Math.abs(deltaX)<60||
     Math.abs(deltaX)<Math.abs(deltaY)*1.3) {
    return;
  }

  const activeIndex=tabButtons.findIndex(button=>
    button.classList.contains("active")
  );

  if(deltaX<0) {
    activateTab(activeIndex+1);
  } else {
    activateTab(activeIndex-1);
  }
},{passive:true});

// ------------------------------------------------------------
// START
// ------------------------------------------------------------

renderAll();

setInterval(refresh,${REFRESH_SECONDS*1000});

</script>
</body>
</html>
`;

const web = new WebView();
await web.loadHTML(html);
await web.present(true);
