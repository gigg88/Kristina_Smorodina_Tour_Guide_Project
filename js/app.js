/* Draws the page from data.js and planner.js. */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const euro = (n) => `€${n.toLocaleString("en-GB")}`;
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const PER = { person: "per person", group: "per group", room: "per room" };
const priceLabel = (p) => `${euro(p.amount)} ${PER[p.per]}`;

let trip = Planner.newTrip();
let cityFilter = "tashkent";
const openLists = new Set();

/* ---------- Programme as data, shared by the page and the message ---------- */
function dateOf(dayIndex) {
  if (!trip.start) return "";
  const d = new Date(`${trip.start}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dayIndex);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
function programme() {
  const rows = [];
  trip.stops.forEach((stop, s) => stop.days.forEach((ids, d) => {
    const from = d === 0 && s > 0 ? trip.stops[s - 1].city : null;
    const hotel = HOTELS.find((h) => h.id === stop.hotel);
    rows.push({
      title: `Day ${rows.length + 1}: ${CITIES[stop.city].name}`,
      date: dateOf(rows.length),
      train: from ? `Train from ${CITIES[from].name}, about ${Planner.trainHours(from, stop.city)} h` : "",
      items: ids.map((id) => Planner.activityById[id]),
      night: trip.hotels && d < Planner.nights(trip, s) ? (hotel ? hotel.name : "Hotel suggested by Kristina") : "",
    });
  }));
  return rows;
}
function costRows(c) {
  const rows = [["Kristina's company", `${plural(c.days, "day")}, ${priceLabel(PRICES.guide)}`, c.guide]];
  if (c.hotelNights) rows.push(["Hotels", `${plural(c.hotelNights, "night")}, ${priceLabel(PRICES.hotel)}`, c.hotel]);
  if (c.trains) rows.push(["Trains", `${plural(c.trains, "journey")}, ${priceLabel(PRICES.train)}`, c.train]);
  return rows;
}
const hasEntry = () => trip.stops.some((s) => s.days.flat().some((id) => Planner.activityById[id].entry));
const tripLink = () => `${location.origin}${location.pathname}#trip=${encodeURIComponent(Planner.encode(trip))}`;

function message() {
  const c = Planner.cost(trip);
  const out = ["Hello Kristina, I would like to ask about this trip:", "", `Travellers: ${trip.people}`, `First day: ${trip.start ? dateOf(0) : "flexible"}`, ""];
  programme().forEach((r) => {
    out.push(r.title + (r.date ? ` (${r.date})` : ""));
    if (r.train) out.push(`- ${r.train}`);
    r.items.forEach((a) => out.push(`- ${a.name}`));
    if (!r.items.length) out.push("- Free time");
    if (r.night) out.push(`- Night: ${r.night}`);
  });
  if (trip.returnTrain) out.push("Train back to Tashkent");
  out.push("", `Guide price: ${euro(c.total)}, without meals and entrance fees`, "", `Open my plan: ${tripLink()}`);
  return out.join("\n");
}

/* ---------- Sections that never change ---------- */
const picture = (name, src) => `<span class="pic-name" aria-hidden="true">${esc(name)}</span>${src ? `<img src="${esc(src)}" alt="${esc(name)}" loading="lazy">` : ""}`;

function drawTours() {
  $("tour-list").innerHTML = Object.entries(CITIES).map(([id, c]) => {
    const t = Planner.newTrip();
    Planner.addCity(t, id);
    const steps = t.stops[0].days[0].map((a) => Planner.activityById[a]);
    return `<div class="col-md-6"><article class="tile">
      <div class="pic">${picture(c.name, c.image)}</div>
      <div class="tile-body">
        <h3 class="card-title">${esc(c.name)} in a day</h3><p>${esc(c.intro)}</p>
        <ul class="tour-steps">${steps.map((a) => `<li><strong>${esc(a.name)}</strong><span>${esc(a.text)}</span></li>`).join("")}</ul>
        <p class="price">${priceLabel(PRICES.guide)}, about ${Planner.sumHours(steps.map((a) => a.id))} hours</p>
        <button class="btn btn-line" data-add-tour="${id}">Add ${esc(c.name)} to my trip</button>
      </div></article></div>`;
  }).join("");
}
function drawFood() {
  const meals = Object.values(Planner.activityById).filter((a) => a.food);
  $("food-list").innerHTML = meals.map((a) => `<div class="food-item"><div><strong>${esc(a.name)}, ${esc(CITIES[a.city].name)}</strong><p>${esc(a.text)}</p></div>
    <button class="btn btn-line" data-add-meal="${a.id}" aria-label="Add ${esc(a.name)}, ${esc(CITIES[a.city].name)}">Add</button></div>`).join("");
}
function drawHotels() {
  $("hotel-filter").innerHTML = Object.entries(CITIES).map(([id, c]) => `<button class="btn btn-line" data-filter="${id}" aria-pressed="${id === cityFilter}">${esc(c.name)}</button>`).join("");
  $("hotel-list").innerHTML = HOTELS.filter((h) => h.city === cityFilter).map((h) => {
    const src = h.photo || (h.video ? `https://i.ytimg.com/vi/${h.video}/hqdefault.jpg` : "");
    const chosen = trip.stops.some((s) => s.hotel === h.id);
    const pic = picture(h.name, src);
    return `<div class="col-sm-6 col-lg-4"><article class="tile">
      ${h.video ? `<a class="pic" href="https://www.youtube.com/watch?v=${h.video}" target="_blank" rel="noopener" aria-label="Watch Kristina's video about ${esc(h.name)}">${pic}<span class="play"><i class="bi bi-play-fill" aria-hidden="true"></i> Kristina's video</span></a>` : `<div class="pic">${pic}</div>`}
      <div class="tile-body">
        ${h.recommended ? `<span class="badge-rec"><i class="bi bi-star-fill" aria-hidden="true"></i> Recommended by Kristina</span>` : ""}
        <h3 class="card-title h5">${esc(h.name)}</h3>
        ${h.quote ? `<blockquote>“${esc(h.quote)}”</blockquote><p class="source">Kristina on <a href="https://t.me/revizorsmorodina/${h.post}" target="_blank" rel="noopener">Telegram</a>, translated from Russian</p>` : `<p class="source">Kristina's review is in the video, in Russian.</p>`}
        <button class="btn btn-line" data-hotel="${h.id}" aria-pressed="${chosen}">${chosen ? "In your trip" : "Choose for my trip"}</button>
      </div></article></div>`;
  }).join("");
}

/* ---------- Planner ---------- */
function drawStops() {
  let dayNo = 0;
  $("stops").innerHTML = trip.stops.map((stop, s) => {
    const c = CITIES[stop.city];
    const train = s ? `<p class="train"><i class="bi bi-train-front" aria-hidden="true"></i> Train to ${esc(c.name)}, about ${Planner.trainHours(trip.stops[s - 1].city, stop.city)} hours</p>` : "";
    const days = stop.days.map((ids, d) => {
      dayNo++;
      const left = Planner.free(trip, s, d), key = `${s}-${d}`;
      const options = Planner.unused(trip, stop.city);
      return `<div class="day"><div class="day-title">Day ${dayNo}<span>${left > 0 ? `${left} h free` : "Day is full"}</span></div>
        ${ids.map((id) => { const a = Planner.activityById[id]; return `<div class="act"><span>${esc(a.name)} <small>${a.hours} h</small></span><button class="icon-btn" data-remove="${s},${d},${id}" aria-label="Remove ${esc(a.name)}"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div>`; }).join("") || `<p class="empty mb-0">${Planner.budget(trip, s, d) ? "Free time" : "Travel day"}</p>`}
        ${options.length && left > 0 ? `<details class="more" data-key="${key}" ${openLists.has(key) ? "open" : ""}><summary>Add an activity</summary>${options.map((a) => `<button class="option" data-pick="${s},${d},${a.id}" ${a.hours > left ? "disabled" : ""}><span><strong>${esc(a.name)}</strong><small>${a.hours > left ? "Needs more time than this day has left" : esc(a.text)}</small></span><span>${a.hours} h</span></button>`).join("")}</details>` : ""}</div>`;
    }).join("");
    const hotels = trip.hotels && Planner.nights(trip, s) > 0 ? `<div class="hotel-pick"><label class="form-label" for="hotel-${s}">Hotel, ${plural(Planner.nights(trip, s), "night")}</label>
      <select class="form-select" id="hotel-${s}" data-stop-hotel="${s}"><option value="">Kristina suggests one</option>${HOTELS.filter((h) => h.city === stop.city).map((h) => `<option value="${h.id}" ${h.id === stop.hotel ? "selected" : ""}>${esc(h.name)}${h.recommended ? " (recommended)" : ""}</option>`).join("")}</select></div>` : "";
    const btn = (act, icon, label, off) => `<button class="icon-btn" id="${act}-${s}" data-act="${act},${s}" aria-label="${label}" ${off ? "disabled" : ""}><i class="bi bi-${icon}" aria-hidden="true"></i></button>`;
    return `${train}<div class="stop"><div class="stop-head"><h3>${esc(c.name)}</h3>
      ${btn("less", "dash-lg", `One day less in ${c.name}`, stop.days.length === 1)}<span class="day-count">${plural(stop.days.length, "day")}</span>${btn("more", "plus-lg", `One day more in ${c.name}`, Planner.totalDays(trip) >= MAX_DAYS)}
      ${btn("up", "arrow-up", `Move ${c.name} earlier`, s === 0)}${btn("down", "arrow-down", `Move ${c.name} later`, s === trip.stops.length - 1)}${btn("drop", "trash", `Remove ${c.name}`)}</div>${days}${hotels}</div>`;
  }).join("") || `<div class="panel empty">Your trip is empty. Start with a city below.</div>`;

  $("add-cities").innerHTML = Object.entries(CITIES).map(([id, c]) => `<button class="btn btn-line" id="add-${id}" data-add="${id}">+ ${esc(c.name)}</button>`).join("");
  $("start").value = trip.start;
  $("people").value = trip.people;
  $("opt-hotels").checked = trip.hotels;
  $("opt-last").checked = trip.lastNight;
  $("opt-return").checked = trip.returnTrain;
  const last = trip.stops[trip.stops.length - 1];
  $("options").hidden = !last;
  $("row-last").hidden = !trip.hotels;
  $("row-return").hidden = !last || last.city === "tashkent";
}
function drawSummary() {
  if (!trip.stops.length) {
    $("summary").innerHTML = `<h3>Your programme</h3><p class="empty mb-0">Add a city and your day-by-day programme and guide price appear here.</p>`;
    return;
  }
  const c = Planner.cost(trip);
  $("summary").innerHTML = `<h3>Your programme</h3>
    <p>${plural(c.days, "day")}, ${plural(trip.people, "traveller")}<br><strong>Guide price ${euro(c.total)}</strong></p>
    <ol class="prog">${programme().map((r) => `<li><strong>${esc(r.title)}</strong>${r.date ? `<p>${esc(r.date)}</p>` : ""}${r.train ? `<p>${esc(r.train)}</p>` : ""}<p>${r.items.map((a) => esc(a.name)).join(", ") || "Free time"}</p>${r.night ? `<p>Night: ${esc(r.night)}</p>` : ""}</li>`).join("")}${trip.returnTrain ? "<li><strong>Train back to Tashkent</strong><p>Kristina finds a suitable departure.</p></li>" : ""}</ol>
    <table class="costs"><tbody>${costRows(c).map(([n, d, v]) => `<tr><td>${esc(n)}<small>${esc(d)}</small></td><td>${euro(v)}</td></tr>`).join("")}<tr class="total"><td>Guide price</td><td>${euro(c.total)}</td></tr></tbody></table>
    <p class="small-note">Meals are not included.${hasEntry() ? " Entrance fees are on request." : ""} This is an enquiry, not a booking: Kristina checks hotels and trains for your group and confirms the final price.</p>
    <div class="actions no-print">
      <a class="btn btn-main btn-lg" id="send" target="_blank" rel="noopener" href="https://t.me/${CONTACT.telegram}?text=${encodeURIComponent(message())}"><i class="bi bi-telegram" aria-hidden="true"></i> Send to Kristina</a>
      <button class="btn btn-line" id="copy">Copy the enquiry</button>
      <button class="btn btn-line" id="print">Print or save as PDF</button>
    </div>`;
}
function say(text) { $("notice").textContent = text; }

function update(text) {
  const dropped = Planner.tidy(trip);
  const focus = document.activeElement && document.activeElement.id;
  drawStops(); drawSummary(); drawHotels();
  if (focus && $(focus)) $(focus).focus();
  say(dropped.length ? `No longer fits because of the train journey: ${dropped.join(", ")}. Add a day to include it.` : text || "");
  try { localStorage.setItem("trip", Planner.encode(trip)); } catch (e) { /* private mode */ }
}
const goToPlanner = () => $("planner").scrollIntoView({ behavior: "smooth" });
const FULL = `The planner covers up to ${MAX_DAYS} days. For a longer trip, write to Kristina directly.`;

document.addEventListener("click", (e) => {
  const el = e.target.closest("button");
  if (!el) return;
  const d = el.dataset;
  if (d.add) { const ok = Planner.addCity(trip, d.add); update(ok ? "" : FULL); }
  else if (d.addTour) { const ok = Planner.addCity(trip, d.addTour); update(ok ? "" : FULL); goToPlanner(); }
  else if (d.addMeal) { const r = Planner.addActivity(trip, d.addMeal); update(r === "already" ? "This meal is already in your trip." : r === "full" ? FULL : ""); goToPlanner(); }
  else if (d.filter) { cityFilter = d.filter; drawHotels(); document.querySelector(`[data-filter="${cityFilter}"]`).focus(); }
  else if (d.hotel) {
    const h = HOTELS.find((x) => x.id === d.hotel);
    const stops = trip.stops.filter((s) => s.city === h.city);
    const chosen = stops.some((s) => s.hotel === h.id);
    if (!stops.length) {
      if (!Planner.addCity(trip, h.city)) { update(FULL); goToPlanner(); return; }
      stops.push(trip.stops[trip.stops.length - 1]);
    }
    stops.forEach((s) => { s.hotel = chosen ? "" : h.id; });
    if (!chosen) {
      trip.hotels = true;
      // A hotel at the end of the trip only makes sense with a night there.
      const last = trip.stops.length - 1;
      if (stops.includes(trip.stops[last]) && Planner.nights(trip, last) === 0) trip.lastNight = true;
    }
    update();
    document.querySelector(`[data-hotel="${h.id}"]`).focus({ preventScroll: true });
  }
  else if (d.pick) { const [s, day, id] = d.pick.split(","); trip.stops[s].days[day].push(id); update(); }
  else if (d.remove) { const [s, day, id] = d.remove.split(","); trip.stops[s].days[day] = trip.stops[s].days[day].filter((x) => x !== id); update(); }
  else if (d.act) {
    const [act, i] = d.act.split(","), s = Number(i);
    openLists.clear();
    if (act === "more") Planner.addDay(trip, s);
    if (act === "less") trip.stops[s].days.pop();
    if (act === "drop") trip.stops.splice(s, 1);
    if (act === "up" || act === "down") trip.stops.splice(s + (act === "up" ? -1 : 1), 0, trip.stops.splice(s, 1)[0]);
    update();
  }
  else if (el.id === "copy") {
    navigator.clipboard.writeText(message()).then(() => { el.textContent = "Copied"; }, () => { el.textContent = "Copying is blocked in this browser"; });
  }
  else if (el.id === "print") window.print();
});
document.addEventListener("toggle", (e) => {
  const key = e.target.dataset && e.target.dataset.key;
  if (key) openLists[e.target.open ? "add" : "delete"](key);
}, true);
// If a picture cannot be loaded, the patterned panel with the name behind it stays visible.
document.addEventListener("error", (e) => { if (e.target.tagName === "IMG" && e.target.closest(".pic")) e.target.remove(); }, true);
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "start") trip.start = t.value;
  else if (t.id === "people") trip.people = Math.min(MAX_PEOPLE, Math.max(1, Math.floor(Number(t.value)) || 1));
  else if (t.id === "opt-hotels") trip.hotels = t.checked;
  else if (t.id === "opt-last") trip.lastNight = t.checked;
  else if (t.id === "opt-return") trip.returnTrain = t.checked;
  else if (t.dataset.stopHotel) trip.stops[t.dataset.stopHotel].hotel = t.value;
  else return;
  update();
});

/* ---------- Start ---------- */
function load() {
  const shared = location.hash.startsWith("#trip=");
  try {
    const text = shared ? decodeURIComponent(location.hash.slice(6)) : localStorage.getItem("trip");
    if (text) trip = Planner.decode(text);
  } catch (e) { /* damaged link: start with an empty trip */ }
  update();
  if (shared) $("planner").scrollIntoView();
}
$("start").min = new Date().toISOString().slice(0, 10);
$("people").max = MAX_PEOPLE;
$("contact-telegram").href = `https://t.me/${CONTACT.telegram}`;
drawTours(); drawFood(); load();
window.addEventListener("hashchange", () => { if (location.hash.startsWith("#trip=")) load(); });
