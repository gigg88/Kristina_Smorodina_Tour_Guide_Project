/* Trip planner logic without any page access, so it can be tested on its own. */
const Planner = (() => {
  const activityById = {};
  Object.entries(CITIES).forEach(([city, c]) => c.activities.forEach((a) => { activityById[a.id] = { ...a, city }; }));

  const sumHours = (ids) => ids.reduce((s, id) => s + activityById[id].hours, 0);
  const trainHours = (a, b) => TRAIN_HOURS[[a, b].sort().join("-")] || 0;
  const totalDays = (t) => t.stops.reduce((s, x) => s + x.days.length, 0);
  const newTrip = () => ({ start: "", people: 2, hotels: true, lastNight: false, returnTrain: false, stops: [] });

  // Hours available on a given day: the train takes its share of the first day in a new city.
  function budget(t, s, d) {
    if (d > 0 || s === 0) return HOURS_PER_DAY;
    return Math.max(0, HOURS_PER_DAY - trainHours(t.stops[s - 1].city, t.stops[s].city));
  }
  const free = (t, s, d) => budget(t, s, d) - sumHours(t.stops[s].days[d]);

  function unused(t, city) {
    const used = new Set(t.stops.flatMap((s) => s.days.flat()));
    return CITIES[city].activities.filter((a) => !used.has(a.id));
  }
  function suggest(t, s, d) {
    for (const a of unused(t, t.stops[s].city)) if (a.hours <= free(t, s, d)) t.stops[s].days[d].push(a.id);
  }

  // Keeps the trip consistent after any change. Returns activities that no longer fit anywhere.
  function tidy(t) {
    for (let i = t.stops.length - 1; i > 0; i--) {
      if (t.stops[i].city === t.stops[i - 1].city) {
        t.stops[i - 1].days.push(...t.stops[i].days);
        t.stops[i - 1].hotel = t.stops[i - 1].hotel || t.stops[i].hotel;
        t.stops.splice(i, 1);
      }
    }
    const dropped = [];
    t.stops.forEach((stop, s) => {
      const over = [];
      stop.days.forEach((day, d) => { while (day.length && free(t, s, d) < 0) over.unshift(day.pop()); });
      over.forEach((id) => {
        const d = stop.days.findIndex((_, i) => activityById[id].hours <= free(t, s, i));
        if (d >= 0) stop.days[d].push(id); else dropped.push(activityById[id].name);
      });
    });
    const last = t.stops[t.stops.length - 1];
    if (!last || last.city === "tashkent") t.returnTrain = false;
    return dropped;
  }

  function addDay(t, s) {
    if (totalDays(t) >= MAX_DAYS) return false;
    t.stops[s].days.push([]);
    suggest(t, s, t.stops[s].days.length - 1);
    return true;
  }
  function addCity(t, city) {
    if (totalDays(t) >= MAX_DAYS) return false;
    const last = t.stops.length - 1;
    if (last >= 0 && t.stops[last].city === city) return addDay(t, last);
    t.stops.push({ city, hotel: "", days: [[]] });
    suggest(t, last + 1, 0);
    return true;
  }
  // A single meal with Kristina: joins an existing day if there is room, otherwise gets its own day.
  function addActivity(t, id) {
    const { city, hours } = activityById[id];
    if (t.stops.some((s) => s.days.flat().includes(id))) return "already";
    for (let s = 0; s < t.stops.length; s++) {
      if (t.stops[s].city !== city) continue;
      const d = t.stops[s].days.findIndex((_, i) => hours <= free(t, s, i));
      if (d >= 0) { t.stops[s].days[d].push(id); return "added"; }
    }
    if (totalDays(t) >= MAX_DAYS) return "full";
    const last = t.stops.length - 1;
    if (last >= 0 && t.stops[last].city === city) { t.stops[last].days.push([id]); return "added"; }
    t.stops.push({ city, hotel: "", days: [[]] });
    if (hours > free(t, last + 1, 0)) t.stops[last + 1].days.push([]);
    t.stops[last + 1].days[t.stops[last + 1].days.length - 1].push(id);
    return "added";
  }

  const nights = (t, s) => t.stops[s].days.length - (s === t.stops.length - 1 && !t.lastNight ? 1 : 0);

  function units(price, people) {
    if (price.per === "group") return 1;
    if (price.per === "room") return Math.ceil(people / 2);
    return people;
  }
  function cost(t) {
    const days = totalDays(t);
    const hotelNights = t.hotels ? t.stops.reduce((n, _, s) => n + nights(t, s), 0) : 0;
    const trains = Math.max(0, t.stops.length - 1) + (t.returnTrain ? 1 : 0);
    const line = (p, n) => p.amount * units(p, t.people) * n;
    const guide = line(PRICES.guide, days), hotel = line(PRICES.hotel, hotelNights), train = line(PRICES.train, trains);
    return { days, hotelNights, trains, guide, hotel, train, total: guide + hotel + train };
  }

  // The whole trip fits into the address of the page, so Kristina can open exactly what the guest built.
  function encode(t) {
    const flags = (t.hotels ? 1 : 0) + (t.lastNight ? 2 : 0) + (t.returnTrain ? 4 : 0);
    return [t.start, t.people, flags, ...t.stops.map((s) => [s.city, s.hotel, ...s.days.map((d) => d.join("."))].join("~"))].join("!");
  }
  function decode(text) {
    const [start, people, flags, ...stops] = text.split("!");
    const t = newTrip();
    if (/^\d{4}-\d{2}-\d{2}$/.test(start) && !isNaN(Date.parse(start))) t.start = start;
    t.people = Math.min(MAX_PEOPLE, Math.max(1, parseInt(people, 10) || 2));
    const f = parseInt(flags, 10) || 0;
    t.hotels = !!(f & 1); t.lastNight = !!(f & 2); t.returnTrain = !!(f & 4);
    const seen = new Set();
    for (const raw of stops) {
      const [city, hotel, ...days] = raw.split("~");
      if (!Object.hasOwn(CITIES, city)) continue;
      const room = MAX_DAYS - totalDays(t);
      if (room <= 0 || !days.length) continue;
      t.stops.push({
        city,
        hotel: HOTELS.some((h) => h.id === hotel && h.city === city) ? hotel : "",
        days: days.slice(0, room).map((d) => d.split(".").filter((id) => {
          if (!Object.hasOwn(activityById, id) || activityById[id].city !== city || seen.has(id)) return false;
          seen.add(id); return true;
        })),
      });
    }
    tidy(t);
    return t;
  }

  return { activityById, newTrip, budget, free, unused, tidy, addDay, addCity, addActivity, nights, cost, encode, decode, trainHours, totalDays, sumHours };
})();
if (typeof module !== "undefined") module.exports = Planner;
