// INITIAL MOCK EVENT DATA FOR BENGALURU
const initialEvents = [
  {
    id: 'ev-101',
    title: 'Kadalekai Parishe (Groundnut Festival)',
    category: 'Cultural Festival',
    location: 'Basavanagudi, Bengaluru',
    lat: 12.9422,
    lng: 77.5678,
    date: '2026-11-25',
    upvotes: 248,
    organizer: 'Bull Temple Cultural Association',
    verified: true,
    vendors: 180,
    description: 'Centuries-old annual groundnut fair around the historic Dodda Ganesha and Bull Temple. Farmers across Karnataka showcase local harvests alongside traditional handicrafts.',
    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ev-102',
    title: 'VV Puram Food Street Night Fest',
    category: 'Food & Fair',
    location: 'VV Puram Food Street',
    lat: 12.9525,
    lng: 77.5780,
    date: '2026-11-12',
    upvotes: 195,
    organizer: 'Namma Street Eats Club',
    verified: true,
    vendors: 45,
    description: 'Taste authentic South Indian street delicacies ranging from Dosa varieties, Holige, Paddus to modern fusion street bites in a buzzing pedestrian food avenue.',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ev-103',
    title: 'Chitra Kala Santhe (Street Art Bazaar)',
    category: 'Music & Art',
    location: 'Kumara Krupa Road',
    lat: 12.9863,
    lng: 77.5815,
    date: '2026-12-05',
    upvotes: 312,
    organizer: 'Karnataka Chitrakala Parishath',
    verified: true,
    vendors: 120,
    description: 'Open-air art exposition featuring over 1,000 artists displaying paintings, traditional crafts, sculptures, and live sketching demonstrations.',
    image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ev-104',
    title: 'Bengaluru Tech & Maker Fest 2026',
    category: 'Tech & College Fests',
    location: 'BIT Campus, VV Puram',
    lat: 12.9492,
    lng: 77.5753,
    date: '2026-11-18',
    upvotes: 142,
    organizer: 'BIT CSE Department',
    verified: true,
    vendors: 30,
    description: 'Annual inter-collegiate robotics, AI innovation showcases, hackathons, and open hardware project exhibitions with industry mentors.',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ev-105',
    title: 'Lalbagh Flower & Terrace Gardening Workshop',
    category: 'Community Workshop',
    location: 'Lalbagh Botanical Garden',
    lat: 12.9507,
    lng: 77.5848,
    date: '2026-11-30',
    upvotes: 98,
    organizer: 'Mysore Horticultural Society',
    verified: false,
    vendors: 15,
    description: 'Hands-on session on urban organic gardening, composting, and hydro-farming techniques by botanical experts.',
    image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80'
  }
];

// STATE VARIABLES
let eventsData = [];
let bookmarks = JSON.parse(localStorage.getItem('up_bookmarks') || '[]');
let userUpvotes = JSON.parse(localStorage.getItem('up_upvotes') || '[]');
let activeCategory = 'All';
let onlyBookmarks = false;
let leafletMap = null;
let mapMarkers = {};

// INITIALIZATION ON WINDOW LOAD
window.onload = function() {
  const storedEvents = localStorage.getItem('up_events_data');
  if (storedEvents) {
    eventsData = JSON.parse(storedEvents);
  } else {
    eventsData = initialEvents;
    saveEvents();
  }

  initMap();
  applyFilters();
};

// LOCAL STORAGE SAVER
function saveEvents() {
  localStorage.setItem('up_events_data', JSON.stringify(eventsData));
}

// INITIALIZE LEAFLET MAP WITH CARTODB TILES
function initMap() {
  leafletMap = L.map('map', {
    zoomControl: true,
  }).setView([12.9550, 77.5760], 12);

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © <a href="https://carto.com/">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(leafletMap);
}

// RENDER EVENTS AND MAP MARKERS
function renderApp(filteredEvents) {
  const feed = document.getElementById('eventsFeed');
  const counter = document.getElementById('eventCounter');
  feed.innerHTML = '';

  counter.innerText = `${filteredEvents.length} Event${filteredEvents.length === 1 ? '' : 's'}`;

  // Clear existing markers
  Object.values(mapMarkers).forEach(m => leafletMap.removeLayer(m));
  mapMarkers = {};

  if (filteredEvents.length === 0) {
    feed.innerHTML = `
      <div class="bg-white rounded-2xl p-8 text-center border border-slate-200">
        <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">
          <i class="fa-solid fa-calendar-xmark"></i>
        </div>
        <h3 class="font-bold text-slate-700 text-base">No Events Found</h3>
        <p class="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Try resetting filters or searching for different terms.</p>
        <button onclick="resetFilters()" class="mt-4 px-4 py-2 bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-200">
          Reset All Filters
        </button>
      </div>
    `;
    return;
  }

  filteredEvents.forEach(ev => {
    const isBookmarked = bookmarks.includes(ev.id);
    const isUpvoted = userUpvotes.includes(ev.id);

    const card = document.createElement('div');
    card.className = "bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-brand-200 transition group flex flex-col sm:flex-row gap-4";

    card.innerHTML = `
      <!-- Image thumbnail -->
      <div class="relative w-full sm:w-40 h-32 sm:h-auto rounded-xl overflow-hidden bg-slate-100 shrink-0">
        <img src="${ev.image}" alt="${ev.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">
        <span class="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-900/70 text-white backdrop-blur-md">
          ${ev.category}
        </span>
      </div>

      <!-- Main Info -->
      <div class="flex-1 flex flex-col justify-between">
        <div>
          <div class="flex items-start justify-between gap-2">
            <h3 class="font-heading font-bold text-slate-900 text-base hover:text-brand-600 cursor-pointer transition line-clamp-1" onclick="openDetailModal('${ev.id}')">
              ${ev.title}
            </h3>
            <button onclick="toggleBookmark('${ev.id}')" class="text-slate-300 hover:text-amber-500 transition ${isBookmarked ? 'text-amber-500' : ''}">
              <i class="fa-solid fa-bookmark"></i>
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slate-500 mt-1.5">
            <span class="flex items-center gap-1"><i class="fa-solid fa-location-dot text-brand-500"></i> ${ev.location}</span>
            <span class="flex items-center gap-1"><i class="fa-solid fa-calendar text-brand-500"></i> ${formatDate(ev.date)}</span>
          </div>

          <p class="text-xs text-slate-500 line-clamp-2 mt-2 leading-relaxed">${ev.description}</p>
        </div>

        <!-- Footer actions & metadata -->
        <div class="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 text-xs">
          <div class="flex items-center gap-2">
            <button onclick="toggleUpvote('${ev.id}')" class="flex items-center gap-1.5 px-3 py-1 rounded-lg border font-semibold transition ${isUpvoted ? 'bg-brand-50 text-brand-600 border-brand-200' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}">
              <i class="fa-solid fa-thumbs-up"></i>
              <span>${ev.upvotes}</span>
            </button>

            ${ev.verified ? `<span class="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-2 py-1 rounded-lg border border-emerald-100"><i class="fa-solid fa-circle-check"></i> Verified</span>` : ''}
          </div>

          <button onclick="openDetailModal('${ev.id}')" class="font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            Details <i class="fa-solid fa-arrow-right text-[10px]"></i>
          </button>
        </div>
      </div>
    `;

    feed.appendChild(card);

    // Add Marker on Map
    if (ev.lat && ev.lng) {
      const marker = L.marker([ev.lat, ev.lng]).addTo(leafletMap);
      marker.bindPopup(`
        <div class="text-xs">
          <span class="font-bold text-slate-900 block">${ev.title}</span>
          <span class="text-slate-500 block text-[11px]">${ev.location}</span>
          <button onclick="openDetailModal('${ev.id}')" class="mt-2 w-full bg-brand-600 text-white text-[10px] font-bold py-1 rounded">View Event</button>
        </div>
      `);
      mapMarkers[ev.id] = marker;
    }
  });
}

// FILTER LOGIC
function applyFilters() {
  const query = document.getElementById('searchInput').value.toLowerCase();
  const sortBy = document.getElementById('sortBy').value;

  let filtered = eventsData.filter(ev => {
    const matchesCategory = (activeCategory === 'All') || (ev.category === activeCategory);
    const matchesSearch = ev.title.toLowerCase().includes(query) ||
                          ev.location.toLowerCase().includes(query) ||
                          ev.description.toLowerCase().includes(query);
    const matchesBookmark = onlyBookmarks ? bookmarks.includes(ev.id) : true;

    return matchesCategory && matchesSearch && matchesBookmark;
  });

  if (sortBy === 'popular') {
    filtered.sort((a, b) => b.upvotes - a.upvotes);
  } else if (sortBy === 'upcoming') {
    filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
  } else if (sortBy === 'newest') {
    filtered.reverse();
  }

  renderApp(filtered);
}

function setCategory(cat) {
  activeCategory = cat;
  const btns = document.querySelectorAll('.cat-btn');
  btns.forEach(btn => {
    if (btn.innerText.includes(cat) || (cat === 'All' && btn.innerText.includes('All'))) {
      btn.className = "cat-btn active px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition border bg-brand-600 text-white border-brand-600";
    } else {
      btn.className = "cat-btn px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition border bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200";
    }
  });
  applyFilters();
}

function toggleBookmarkFilter() {
  onlyBookmarks = !onlyBookmarks;
  const btn = document.getElementById('bookmarkFilterBtn');
  if (onlyBookmarks) {
    btn.className = "w-10 h-10 rounded-xl bg-amber-50 border border-amber-300 text-amber-600 flex items-center justify-center transition";
    showToast("Filtering saved bookmarks", "🔖");
  } else {
    btn.className = "w-10 h-10 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center transition";
  }
  applyFilters();
}

function resetFilters() {
  activeCategory = 'All';
  onlyBookmarks = false;
  document.getElementById('searchInput').value = '';
  document.getElementById('mobileSearchInput').value = '';
  setCategory('All');
}

function syncMobileSearch(val) {
  document.getElementById('searchInput').value = val;
  applyFilters();
}

// UPVOTE & BOOKMARK HANDLERS
function toggleUpvote(id) {
  const ev = eventsData.find(e => e.id === id);
  if (!ev) return;

  if (userUpvotes.includes(id)) {
    userUpvotes = userUpvotes.filter(uId => uId !== id);
    ev.upvotes--;
    showToast("Upvote removed");
  } else {
    userUpvotes.push(id);
    ev.upvotes++;
    showToast("Event upvoted!", "👍");
  }

  localStorage.setItem('up_upvotes', JSON.stringify(userUpvotes));
  saveEvents();
  applyFilters();
}

function toggleBookmark(id) {
  if (bookmarks.includes(id)) {
    bookmarks = bookmarks.filter(bId => bId !== id);
    showToast("Removed from bookmarks");
  } else {
    bookmarks.push(id);
    showToast("Saved to bookmarks", "🔖");
  }
  localStorage.setItem('up_bookmarks', JSON.stringify(bookmarks));
  applyFilters();
}

// CREATE NEW EVENT FORM HANDLER
function handleCreateEvent(e) {
  e.preventDefault();

  const newEv = {
    id: 'ev-' + Date.now(),
    title: document.getElementById('formTitle').value,
    category: document.getElementById('formCategory').value,
    location: document.getElementById('formLocation').value,
    lat: parseFloat(document.getElementById('formLat').value),
    lng: parseFloat(document.getElementById('formLng').value),
    date: document.getElementById('formDate').value,
    organizer: document.getElementById('formOrganizer').value || 'Community Member',
    description: document.getElementById('formDescription').value || 'No detailed description provided.',
    image: document.getElementById('formImage').value || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80',
    upvotes: 1,
    verified: false,
    vendors: Math.floor(Math.random() * 20) + 5
  };

  eventsData.unshift(newEv);
  userUpvotes.push(newEv.id);
  saveEvents();

  closeModal('addModal');
  document.getElementById('addEventForm').reset();
  showToast("Event published successfully!", "🚀");

  applyFilters();
  leafletMap.setView([newEv.lat, newEv.lng], 14);
}

// REAL NOMINATIM GEOCODING FOR BENGALURU
async function geocodeLocation(btnEl) {
  const locInput = document.getElementById('formLocation');
  const rawLoc = locInput.value.trim();

  if (!rawLoc) {
    showToast("Enter a location first!", "⚠️");
    locInput.focus();
    return;
  }

  const searchQuery = /bengaluru|bangalore/i.test(rawLoc)
    ? rawLoc
    : `${rawLoc}, Bengaluru, Karnataka, India`;

  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('q', searchQuery);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '1');
  url.searchParams.set('countrycodes', 'in');
  url.searchParams.set('viewbox', '77.45,12.80,77.78,13.15');
  url.searchParams.set('bounded', '0');

  const originalText = btnEl ? btnEl.innerHTML : null;
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerHTML = '⏳ Locating...';
  }

  try {
    const res = await fetch(url.toString(), {
      headers: { 'Accept': 'application/json' }
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const results = await res.json();

    if (!results || results.length === 0) {
      showToast("Place not found in Bengaluru. Try adding a landmark.", "⚠️");
      return;
    }

    const place = results[0];
    const lat = parseFloat(place.lat).toFixed(4);
    const lng = parseFloat(place.lon).toFixed(4);

    document.getElementById('formLat').value = lat;
    document.getElementById('formLng').value = lng;

    if (leafletMap) {
      leafletMap.setView([parseFloat(lat), parseFloat(lng)], 14);
    }

    showToast(`Pinned: ${place.display_name.split(',')[0]}`, "📍");
  } catch (err) {
    console.error('Geocoding error:', err);
    showToast("Couldn't fetch coordinates. Check connection or enter manually.", "⚠️");
  } finally {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.innerHTML = originalText;
    }
  }
}

// OPEN EVENT DETAIL MODAL
function openDetailModal(id) {
  const ev = eventsData.find(e => e.id === id);
  if (!ev) return;

  const content = document.getElementById('detailModalContent');
  content.innerHTML = `
    <div class="relative h-52 bg-slate-200">
      <img src="${ev.image}" alt="${ev.title}" class="w-full h-full object-cover">
      <button onclick="closeModal('detailModal')" class="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white flex items-center justify-center transition">
        <i class="fa-solid fa-xmark"></i>
      </button>
      <span class="absolute bottom-4 left-4 text-xs font-bold px-3 py-1 rounded-full bg-brand-600 text-white shadow">
        ${ev.category}
      </span>
    </div>

    <div class="p-6 space-y-4">
      <div class="flex items-start justify-between gap-3">
        <h3 class="font-heading font-bold text-xl text-slate-900">${ev.title}</h3>
        ${ev.verified ? `<span class="shrink-0 text-xs bg-emerald-50 text-emerald-600 font-bold px-2.5 py-1 rounded-lg border border-emerald-100"><i class="fa-solid fa-circle-check"></i> Verified</span>` : ''}
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
        <div class="flex items-center gap-2"><i class="fa-solid fa-location-dot text-brand-600"></i> <span>${ev.location}</span></div>
        <div class="flex items-center gap-2"><i class="fa-solid fa-calendar text-brand-600"></i> <span>${formatDate(ev.date)}</span></div>
        <div class="flex items-center gap-2"><i class="fa-solid fa-user-tie text-brand-600"></i> <span>${ev.organizer}</span></div>
        <div class="flex items-center gap-2"><i class="fa-solid fa-store text-brand-600"></i> <span>~${ev.vendors || 10} Stalls / Vendors</span></div>
      </div>

      <p class="text-sm text-slate-600 leading-relaxed">${ev.description}</p>

      <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
        <a href="https://www.google.com/maps/search/?api=1&query=${ev.lat},${ev.lng}" target="_blank" rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition">
          <i class="fa-solid fa-diamond-turn-right text-brand-600"></i> Open in Google Maps
        </a>
        <button onclick="closeModal('detailModal')" class="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl transition">
          Close
        </button>
      </div>
    </div>
  `;

  openModal('detailModal');
  if (ev.lat && ev.lng && leafletMap) {
    leafletMap.setView([ev.lat, ev.lng], 14);
  }
}

// MODAL HELPERS
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

// DATE FORMATTER
function formatDate(dateStr) {
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  return new Date(dateStr).toLocaleDateString('en-IN', options);
}

// TOAST NOTIFICATION
let toastTimer = null;
function showToast(msg, icon = '✨') {
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').innerText = msg;
  document.getElementById('toastIcon').innerText = icon;

  toast.classList.remove('translate-y-20', 'opacity-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 2500);
}