/*
 * Everything Kristina may want to change lives in this file:
 * prices, contact, cities, activities and hotels.
 */

// All prices are guide prices in euros.
// per: "person" = multiplied by the number of travellers
//      "group"  = charged once, however many travellers there are
//      "room"   = charged per room (hotel only, two travellers share a room)
const PRICES = {
  guide: { amount: 50, per: "person" }, // Kristina's company, per day
  hotel: { amount: 50, per: "person" }, // per night
  train: { amount: 20, per: "person" }, // per journey
};

const CONTACT = {
  telegram: "Krissilkroaduz", // enquiries open a chat with this account
};

const HOURS_PER_DAY = 8; // how much fits into one day
const MAX_DAYS = 21;
const MAX_PEOPLE = 20;

// Rough train times in hours. They shorten the programme on the travel day.
const TRAIN_HOURS = {
  "samarkand-tashkent": 2.5,
  "bukhara-tashkent": 4.5,
  "khiva-tashkent": 8,
  "bukhara-samarkand": 2,
  "khiva-samarkand": 7,
  "bukhara-khiva": 5,
};

// Activities are listed in the order in which they are suggested.
// hours: time needed, entry: true = entrance fee, food: true = meal with Kristina
const CITIES = {
  tashkent: {
    name: "Tashkent",
    image: "assets/web/tashkent.jpg",
    intro: "The capital: old town and bazaar in the morning, metro art and wide boulevards in the afternoon.",
    activities: [
      { id: "t-old", name: "Hazrati Imam and Chorsu Bazaar", hours: 3, text: "The religious heart of the old town, then spices, bread and dried fruit under the blue dome of the market." },
      { id: "t-plov", name: "Plov lunch", hours: 1.5, food: true, text: "Uzbekistan's national dish, straight from the giant kazan. Kristina explains what goes in and how it is eaten." },
      { id: "t-metro", name: "Metro stations and Amir Temur Square", hours: 2.5, text: "A ride through the most beautiful underground stations, then a walk around the central square." },
      { id: "t-romanov", name: "Romanov Palace and Independence Square", hours: 1, text: "A stroll past the former residence of Grand Duke Nikolai, seen from outside, and on to the square." },
      { id: "t-arts", name: "Museum of Applied Arts", hours: 1.5, entry: true, text: "Embroidery, ceramics and carved wood in a richly decorated former diplomat's house." },
      { id: "t-tower", name: "Tashkent TV Tower", hours: 1.5, entry: true, text: "The city from above, from the viewing platform." },
      { id: "t-craft", name: "Crafts and souvenirs", hours: 2, text: "Ikat, ceramics and jewellery, with help finding good makers and fair prices." },
      { id: "t-dinner", name: "Dinner with Kristina", hours: 2.5, food: true, text: "An evening of local cooking: Kristina picks the restaurant, orders with you and introduces the dishes." },
    ],
  },
  samarkand: {
    name: "Samarkand",
    image: "assets/web/samarkand.jpg",
    intro: "Timur's capital: Registan Square, turquoise domes and the tiled avenue of Shah-i-Zinda.",
    activities: [
      { id: "s-registan", name: "Registan Square", hours: 2, entry: true, text: "Three monumental madrasahs around one square, the landmark of the Silk Road." },
      { id: "s-gur", name: "Gur-e-Amir", hours: 1, entry: true, text: "The mausoleum of Timur with its ribbed dome and golden interior." },
      { id: "s-bibi", name: "Bibi-Khanym and Siab Bazaar", hours: 2, entry: true, text: "One of the great mosques of its time, and the market next door for Samarkand bread and halva." },
      { id: "s-shah", name: "Shah-i-Zinda", hours: 1.5, entry: true, text: "A narrow lane of mausoleums with some of the finest tilework in Central Asia." },
      { id: "s-lunch", name: "Samarkand plov lunch", hours: 1.5, food: true, text: "Here plov is served in layers rather than mixed. Taste the difference from Tashkent." },
      { id: "s-ulugh", name: "Ulugh Beg Observatory", hours: 1, entry: true, text: "The remains of the 15th-century observatory where the stars were measured with astonishing precision." },
      { id: "s-afrasiab", name: "Afrasiab Museum", hours: 1.5, entry: true, text: "Finds and murals from the ancient city that stood here before Samarkand." },
      { id: "s-paper", name: "Konigil paper workshop", hours: 2, entry: true, text: "Paper made by hand from mulberry bark, in a village outside the city." },
      { id: "s-dinner", name: "Dinner with Kristina", hours: 2.5, food: true, text: "Regional specialities in a restaurant Kristina picks for you." },
    ],
  },
  bukhara: {
    name: "Bukhara",
    image: "assets/web/bukhara.jpg",
    intro: "An old town to walk through: minarets, covered bazaars and tea by the pond of Lyabi-Hauz.",
    activities: [
      { id: "b-kalyan", name: "Po-i-Kalyan", hours: 2, entry: true, text: "The great minaret, the Friday mosque and the Mir-i-Arab Madrasah, seen from outside." },
      { id: "b-domes", name: "Lyabi-Hauz and the trading domes", hours: 2, text: "From the old pond through the covered bazaars, with carpets, knives and embroidery along the way." },
      { id: "b-ark", name: "Ark Fortress", hours: 1.5, entry: true, text: "The walled residence of the emirs of Bukhara." },
      { id: "b-samanid", name: "Samanid Mausoleum and Bolo Hauz", hours: 1.5, text: "A thousand-year-old masterpiece of brickwork and the mosque with the wooden columns." },
      { id: "b-minor", name: "Chor Minor", hours: 1, text: "The small gatehouse with four towers, hidden in the lanes of the old town." },
      { id: "b-sitorai", name: "Sitorai Mokhi-Khosa", hours: 2, entry: true, text: "The last emir's summer palace, half Russian, half oriental." },
      { id: "b-gijduvan", name: "Gijduvan ceramics", hours: 4, text: "A trip to the potters' town outside Bukhara to see the wheel, the kiln and the glazes." },
      { id: "b-dinner", name: "Dinner with Kristina", hours: 2.5, food: true, text: "Bukharan dishes and tea in the old town." },
    ],
  },
  khiva: {
    name: "Khiva",
    image: "assets/web/khiva.jpg",
    intro: "A complete walled city in the desert, small enough to explore entirely on foot.",
    activities: [
      { id: "k-itchan", name: "Walk through Itchan Kala", hours: 3, entry: true, text: "Through the west gate into the walled inner town, from courtyard to courtyard." },
      { id: "k-ark", name: "Kalta Minor and Kunya Ark", hours: 1.5, entry: true, text: "The unfinished turquoise minaret and the old fortress of the khans." },
      { id: "k-juma", name: "Juma Mosque and Islam Khoja", hours: 1.5, entry: true, text: "A forest of carved wooden columns, and the tallest minaret in the city." },
      { id: "k-tash", name: "Tash Hauli Palace", hours: 1, entry: true, text: "Blue tiles and painted ceilings in the khan's palace." },
      { id: "k-sunset", name: "Sunset over the old town", hours: 1, entry: true, text: "The best light of the day from the city walls." },
      { id: "k-wood", name: "Woodcarvers and crafts", hours: 1.5, text: "Visit the workshops where doors and columns are still carved by hand." },
      { id: "k-dinner", name: "Dinner with Kristina", hours: 2.5, food: true, text: "Try shivit oshi, the green dill noodles of Khorezm." },
    ],
  },
};

// video: id of Kristina's own YouTube review
// quote: her words from her Telegram channel, translated from Russian; post: number of that post
// recommended: true only where she has recommended the hotel herself
// photo: path to a picture, from her Telegram channel or her video; without one a pattern is shown
const HOTELS = [
  { id: "mirluxe", city: "tashkent", name: "Mirluxe Plaza", photo: "assets/web/hotels/mirluxe.jpg", quote: "Opened at the end of 2022 and already has 4 stars. 88 rooms of different categories, even a studio with its own small kitchen.", post: 998 },
  { id: "doubletree", city: "tashkent", name: "DoubleTree by Hilton", photo: "assets/web/hotels/doubletree.jpg", video: "gXTQvp_FUQs", quote: "What I would highlight is, of course, the pool and the LUNA lounge. A sauna with a panoramic view is an incredible pleasure.", post: 2164 },
  { id: "hilton-city", city: "tashkent", name: "Hilton Tashkent City", photo: "assets/web/hotels/hilton-city.jpg", video: "4RkM2gsgK5c" },
  { id: "crowne", city: "tashkent", name: "Crowne Plaza Tashkent", photo: "assets/web/hotels/crowne.jpg", video: "7cxI17JJ2Zg" },
  { id: "courtyard", city: "tashkent", name: "Courtyard by Marriott", photo: "assets/web/hotels/courtyard.jpg", video: "CtD9UZrLi_4" },
  { id: "hampton", city: "tashkent", name: "Hampton by Hilton", photo: "assets/web/hotels/hampton.jpg", video: "J9AE1TzXaUQ" },
  { id: "inspira", city: "tashkent", name: "Inspira-S Hotel", photo: "assets/web/hotels/inspira.jpg", video: "J2ddg_jp240" },
  { id: "oscar", city: "tashkent", name: "Oscar Boutique Hotel", photo: "assets/web/hotels/oscar.jpg", video: "660FJTjI47c" },
  { id: "navruz", city: "tashkent", name: "Navruz Hotel", photo: "assets/web/hotels/navruz.jpg", video: "BRmPy4l_JDE" },
  { id: "art", city: "tashkent", name: "Art Hotel", photo: "assets/web/hotels/art.jpg", video: "0kGeHlMijXQ" },
  { id: "art-eco", city: "tashkent", name: "Art Eco Hotel", photo: "assets/web/hotels/art-eco.jpg", video: "NU7nKH4HYUM" },
  { id: "hgi", city: "samarkand", name: "Hilton Garden Inn", photo: "assets/web/hotels/hgi.jpg", recommended: true, quote: "Currently my favourite. Not economy class, but sometimes you can treat yourself. I liked the big lobby with restaurant, library and bar.", post: 1069 },
  { id: "empire", city: "samarkand", name: "Silk Road Empire", recommended: true, quote: "On my list of recommendable hotels.", post: 1663 },
  { id: "moevenpick", city: "samarkand", name: "Mövenpick Samarkand", photo: "assets/web/hotels/moevenpick.jpg", video: "7ShePA-p9Jo" },
  { id: "minzifa", city: "bukhara", name: "Minzifa Boutique Hotel", photo: "assets/web/hotels/minzifa.jpg", recommended: true, video: "Hg1GLaNgCv4", quote: "I love these hotels for their colour, their history and for showing what a boutique hotel really is.", post: 1107 },
  { id: "lyabi", city: "bukhara", name: "Lyabi House", recommended: true, quote: "On my list of recommendable hotels.", post: 1663 },
  { id: "marhaba", city: "bukhara", name: "Marhaba Boutique", photo: "assets/web/hotels/marhaba.jpg", quote: "One of three new hotels I discovered in Bukhara in 2026.", post: 2011 },
  { id: "meros", city: "bukhara", name: "Meros Hotel", photo: "assets/web/hotels/meros.jpg", quote: "One of three new hotels I discovered in Bukhara in 2026.", post: 2011 },
  { id: "sarhad", city: "bukhara", name: "Hotel Sarhad", photo: "assets/web/hotels/sarhad.jpg", quote: "One of three new hotels I discovered in Bukhara in 2026.", post: 2011 },
  { id: "orient-star", city: "khiva", name: "Orient Star Khiva", photo: "assets/web/hotels/orient-star.jpg", recommended: true, video: "1zAkqxPdSR4", quote: "One of the most interesting and authentic hotels in the region.", post: 2066 },
  { id: "bankir", city: "khiva", name: "Bankir Hotel", photo: "assets/web/hotels/bankir.jpg", recommended: true, video: "yhVLCwZuqVM", quote: "On my list of recommendable hotels.", post: 1663 },
  { id: "polvon", city: "khiva", name: "Polvon Qori Madrasah Boutique", photo: "assets/web/hotels/polvon.jpg", video: "7rR6CVHYv2Q" },
  { id: "erkin", city: "khiva", name: "Erkin Palace", photo: "assets/web/hotels/erkin.jpg", video: "1fXi1wbjEbs" },
  { id: "zarafshon", city: "khiva", name: "Zarafshon Hotel", photo: "assets/web/hotels/zarafshon.jpg", video: "Cte2qyqZ4fA" },
  { id: "farovon", city: "khiva", name: "Farovon Khiva", photo: "assets/web/hotels/farovon.jpg", video: "7DJrVP2mQl8" },
];
