const state = {
  films: [],
  locations: [],
  scenes: [],
  markers: new Map(),
  activeSceneId: null,
};

const confidenceRank = { confirmed: 0, likely: 1, uncertain: 2 };
const confidenceLabel = {
  confirmed: 'confirmed',
  likely: 'likely',
  uncertain: 'uncertain',
};

let map;
let markerLayer;

async function loadData() {
  const [films, locations, scenes] = await Promise.all([
    fetch('data/films.json').then(r => r.json()),
    fetch('data/locations.json').then(r => r.json()),
    fetch('data/scenes.json').then(r => r.json()),
  ]);
  state.films = films;
  state.locations = locations;
  state.scenes = scenes;
}

function filmById(id) { return state.films.find(f => f.id === id); }
function locationById(id) { return state.locations.find(l => l.id === id); }

function initMap() {
  map = L.map('map', { zoomControl: false }).setView([22.3193, 114.1694], 11);
  L.control.zoom({ position: 'topright' }).addTo(map);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
}

function populateFilters() {
  const filmFilter = document.getElementById('filmFilter');
  for (const film of state.films) {
    const option = document.createElement('option');
    option.value = film.id;
    option.textContent = `${film.title_zh} / ${film.title_en}`;
    filmFilter.appendChild(option);
  }

  const districts = [...new Set(state.locations.map(l => l.district))].sort();
  const districtFilter = document.getElementById('districtFilter');
  for (const district of districts) {
    const option = document.createElement('option');
    option.value = district;
    option.textContent = district;
    districtFilter.appendChild(option);
  }

  for (const id of ['filmFilter', 'confidenceFilter', 'districtFilter']) {
    document.getElementById(id).addEventListener('change', render);
  }
}

function getFilteredScenes() {
  const film = document.getElementById('filmFilter').value;
  const confidence = document.getElementById('confidenceFilter').value;
  const district = document.getElementById('districtFilter').value;

  return state.scenes
    .filter(scene => film === 'all' || scene.film_id === film)
    .filter(scene => confidence === 'all' || scene.confidence === confidence)
    .filter(scene => {
      const loc = locationById(scene.location_id);
      return district === 'all' || loc?.district === district;
    })
    .sort((a, b) => confidenceRank[a.confidence] - confidenceRank[b.confidence]);
}

function renderStats(scenes) {
  const stats = document.getElementById('stats');
  const locationCount = new Set(scenes.map(s => s.location_id)).size;
  const confirmed = scenes.filter(s => s.confidence === 'confirmed').length;
  stats.innerHTML = `
    <div class="stat"><strong>${scenes.length}</strong><span>scene cards</span></div>
    <div class="stat"><strong>${locationCount}</strong><span>locations</span></div>
    <div class="stat"><strong>${confirmed}</strong><span>confirmed</span></div>
  `;
}

function renderList(scenes) {
  const list = document.getElementById('sceneList');
  list.innerHTML = '';
  for (const scene of scenes) {
    const film = filmById(scene.film_id);
    const loc = locationById(scene.location_id);
    const card = document.createElement('article');
    card.className = `card ${state.activeSceneId === scene.id ? 'active' : ''}`;
    card.innerHTML = `
      <div class="card-top">
        <div>
          <h2>${scene.scene_title_zh}</h2>
          <div class="film">${film?.title_zh ?? scene.film_id} · ${loc?.name_zh ?? scene.location_id}</div>
        </div>
        <span class="badge ${scene.confidence}">${confidenceLabel[scene.confidence]}</span>
      </div>
      <p>${scene.scene_description_zh}</p>
      <div class="meta">
        <div><b>區域</b>: ${loc?.district ?? 'unknown'}</div>
        <div><b>鏡頭感</b>: ${scene.lens_note_zh}</div>
        <div><b>證據</b>: ${scene.evidence_type} — ${scene.evidence_notes_zh}</div>
      </div>
    `;
    card.addEventListener('click', () => focusScene(scene.id));
    list.appendChild(card);
  }
}

function renderMarkers(scenes) {
  markerLayer.clearLayers();
  state.markers.clear();

  for (const scene of scenes) {
    const film = filmById(scene.film_id);
    const loc = locationById(scene.location_id);
    if (!loc) continue;
    const marker = L.circleMarker([loc.lat, loc.lng], {
      radius: scene.confidence === 'confirmed' ? 9 : 7,
      color: scene.confidence === 'confirmed' ? '#74a57f' : scene.confidence === 'likely' ? '#7aa6c2' : '#b44a3d',
      fillColor: scene.confidence === 'confirmed' ? '#74a57f' : scene.confidence === 'likely' ? '#7aa6c2' : '#b44a3d',
      fillOpacity: 0.78,
      weight: 2,
    }).bindPopup(`
      <div class="popup">
        <h3>${loc.name_zh}</h3>
        <p>${film?.title_zh ?? ''} · ${scene.scene_title_zh}</p>
        <p>${scene.confidence}</p>
      </div>
    `);
    marker.on('click', () => focusScene(scene.id, false));
    marker.addTo(markerLayer);
    state.markers.set(scene.id, marker);
  }
}

function focusScene(sceneId, openPopup = true) {
  state.activeSceneId = sceneId;
  const scene = state.scenes.find(s => s.id === sceneId);
  const loc = locationById(scene?.location_id);
  if (loc) {
    map.flyTo([loc.lat, loc.lng], 15, { duration: 0.55 });
    const marker = state.markers.get(sceneId);
    if (marker && openPopup) marker.openPopup();
  }
  renderList(getFilteredScenes());
}

function render() {
  const scenes = getFilteredScenes();
  renderStats(scenes);
  renderList(scenes);
  renderMarkers(scenes);
  if (scenes.length) {
    const bounds = scenes
      .map(s => locationById(s.location_id))
      .filter(Boolean)
      .map(l => [l.lat, l.lng]);
    if (bounds.length > 1) map.fitBounds(bounds, { padding: [50, 50] });
  }
}

async function main() {
  await loadData();
  initMap();
  populateFilters();
  render();
}

main().catch(err => {
  console.error(err);
  document.getElementById('sceneList').innerHTML = `<div class="card">Data failed to load: ${err.message}</div>`;
});
