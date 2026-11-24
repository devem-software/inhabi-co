<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import 'leaflet/dist/leaflet.css';
import * as XLSX from 'xlsx';

const props = defineProps({
  leadsEndpoint: {
    type: String,
    default: '/api/leads'
  },
  initialCenter: {
    type: Array,
    default: () => [4.6533, -74.0836] // Bogotá
  },
  initialZoom: {
    type: Number,
    default: 13
  },
  headerOffset: {
    type: String,
    default: '0px' // Cambia a ej. '72px' si LeadsView se renderiza debajo de un navbar
  }
});

const STORAGE_KEY = 'inhabi_leads_places_json';
const PIN_STORAGE_KEY = 'inhabi_leads_admin_pin';

// Estado reactivo
const adminPin = ref('');
const keyword = ref('');
const resultados = ref([]);
const loading = ref(false);
const errorMsg = ref('');
const menuOpen = ref(false);
const activeModal = ref(null); // null | 'resultados' | 'estadisticas'

// Referencias Leaflet (carga dinámica segura para SSR / vite-ssg)
const mapContainer = ref(null);
let L = null;
let mapInstance = null;
let markersLayer = null;

// Estadísticas computadas directamente en el front
const estadisticas = computed(() => {
  const total = resultados.value.length;
  const categoriasMap = {};
  let conTelefono = 0;
  let conWeb = 0;

  for (const item of resultados.value) {
    const cat = item.categoria || 'Sin categoría';
    categoriasMap[cat] = (categoriasMap[cat] || 0) + 1;
    if (item.telefono) conTelefono++;
    if (item.web) conWeb++;
  }

  const categorias = Object.entries(categoriasMap)
    .map(([nombre, cantidad]) => ({
      nombre,
      cantidad,
      porcentaje: total > 0 ? ((cantidad / total) * 100).toFixed(1) : '0.0'
    }))
    .sort((a, b) => b.cantidad - a.cantidad);

  return { total, conTelefono, conWeb, categorias };
});

// Persistencia JSON local
const cargarDesdeStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    resultados.value = raw ? JSON.parse(raw) : [];
  } catch {
    resultados.value = [];
  }
};

const guardarEnStorage = (datos) => {
  resultados.value = datos;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(datos));
};

// Obtener o solicitar el PIN maestro de sesión
const obtenerPin = () => {
  if (adminPin.value) return adminPin.value;
  const guardado = sessionStorage.getItem(PIN_STORAGE_KEY);
  if (guardado) {
    adminPin.value = guardado;
    return guardado;
  }
  const ingresado = window.prompt('Ingresa tu PIN de acceso para consultar leads:');
  if (ingresado) {
    adminPin.value = ingresado.trim();
    sessionStorage.setItem(PIN_STORAGE_KEY, adminPin.value);
  }
  return adminPin.value;
};

// Detectar si un número colombiano es celular (+57 3...) o fijo (+57 601...)
const esCelularColombia = (telefono) => {
  if (!telefono) return false;
  const limpio = telefono.replace(/\D/g, '');
  return /^573\d{9}$/.test(limpio) || /^3\d{9}$/.test(limpio);
};

// Construir enlace de WhatsApp con mensaje personalizado o enlace tel: para fijos
const obtenerEnlaceContacto = (item) => {
  if (!item.telefono) return null;
  const limpio = item.telefono.replace(/\D/g, '');

  if (esCelularColombia(item.telefono)) {
    const texto = encodeURIComponent(
      `Hola, equipo de ${item.nombre}. Vi su negocio en ${item.direccion} en Google Maps y me gustaría compartirles una propuesta breve.`
    );
    return {
      tipo: 'whatsapp',
      url: `https://wa.me/${limpio}?text=${texto}`,
      label: `WhatsApp (${item.telefono})`
    };
  }

  return {
    tipo: 'fijo',
    url: `tel:+${limpio}`,
    label: `Llamar (${item.telefono})`
  };
};

// Renderizar pines en Leaflet
const dibujarMarcadores = () => {
  if (!L || !markersLayer) return;
  markersLayer.clearLayers();

  resultados.value.forEach((item) => {
    if (item.lat != null && item.lng != null) {
      const contacto = obtenerEnlaceContacto(item);
      const fotoHtml = item.foto
        ? `<img src="${item.foto}" alt="${item.nombre}" style="width:100%;max-height:115px;object-fit:cover;border-radius:6px;margin-bottom:6px;" />`
        : '';
      const contactHtml = contacto
        ? `<br><a href="${contacto.url}" target="_blank" rel="noopener noreferrer">${
            contacto.tipo === 'whatsapp' ? '💬 ' : '📞 '
          }${contacto.label}</a>`
        : '';
      const webHtml = item.web
        ? `<br><a href="${item.web}" target="_blank" rel="noopener noreferrer">🌐 Visitar sitio web</a>`
        : '';
      const mapsHtml = item.maps_url
        ? `<br><a href="${item.maps_url}" target="_blank" rel="noopener noreferrer">🗺️ Ver en Google Maps</a>`
        : '';

      const popupContent = `
        <div style="min-width:210px;font-family:system-ui,sans-serif;font-size:13px;">
          ${fotoHtml}
          <strong>${item.nombre}</strong><br>
          <small style="color:#666;"><em>${item.categoria}</em></small><br>
          <span>📍 ${item.direccion}</span>
          ${contactHtml}
          ${webHtml}
          ${mapsHtml}
        </div>
      `;

      L.marker([item.lat, item.lng])
        .bindPopup(popupContent)
        .addTo(markersLayer);
    }
  });
};

// Consulta protegida al Worker /api/leads (la API Key nunca viaja al navegador)
const buscarEnGoogleMaps = async () => {
  const query = keyword.value.trim();
  if (!query || !mapInstance) return;

  const pin = obtenerPin();
  if (!pin) {
    errorMsg.value = 'Se requiere el PIN de acceso para realizar búsquedas.';
    return;
  }

  loading.value = true;
  errorMsg.value = '';
  menuOpen.value = false;

  const bounds = mapInstance.getBounds();

  try {
    const response = await fetch(props.leadsEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Pin': pin
      },
      body: JSON.stringify({
        keyword: query,
        bounds: {
          south: bounds.getSouth(),
          west: bounds.getWest(),
          north: bounds.getNorth(),
          east: bounds.getEast()
        }
      })
    });

    const data = await response.json();

    if (response.status === 401) {
      sessionStorage.removeItem(PIN_STORAGE_KEY);
      adminPin.value = '';
      throw new Error('PIN incorrecto. Haz clic en Buscar de nuevo para ingresarlo.');
    }

    if (!response.ok) {
      throw new Error(data.error || 'Error al consultar el servicio de leads');
    }

    guardarEnStorage(data.resultados);
    dibujarMarcadores();

    if (data.resultados.length === 0) {
      errorMsg.value = 'No se encontraron coincidencias en el área visible del mapa.';
    }
  } catch (err) {
    errorMsg.value = err.message;
  } finally {
    loading.value = false;
  }
};

// Exportar a Excel (.xlsx) directamente en el cliente con columnas de seguimiento
const exportarExcel = () => {
  menuOpen.value = false;
  if (resultados.value.length === 0) {
    errorMsg.value = 'No hay datos para exportar.';
    return;
  }

  const filas = resultados.value.map((d) => {
    const contacto = obtenerEnlaceContacto(d);
    return {
      Nombre: d.nombre,
      Categoria: d.categoria,
      Direccion: d.direccion,
      Telefono: d.telefono,
      Tipo_Linea: contacto ? (contacto.tipo === 'whatsapp' ? 'Celular / WhatsApp' : 'Fijo') : 'Sin teléfono',
      Enlace_Contacto: contacto ? contacto.url : '',
      Sitio_Web: d.web,
      Google_Maps: d.maps_url,
      Correo: d.correo,
      Estado_Prospeccion: 'Pendiente',
      Notas: '',
      Latitud: d.lat,
      Longitud: d.lng
    };
  });

  const hoja = XLSX.utils.json_to_sheet(filas);
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, 'Leads');
  XLSX.writeFile(libro, 'leads_google_maps.xlsx');
};

// Limpiar consulta
const limpiarConsulta = () => {
  localStorage.removeItem(STORAGE_KEY);
  resultados.value = [];
  keyword.value = '';
  errorMsg.value = '';
  activeModal.value = null;
  menuOpen.value = false;
  if (markersLayer) markersLayer.clearLayers();
};

const cerrarMenuExterior = () => {
  menuOpen.value = false;
};

onMounted(async () => {
  window.addEventListener('click', cerrarMenuExterior);

  // Importación dinámica de Leaflet segura para SSR / vite-ssg
  const leafletModule = await import('leaflet');
  L = leafletModule.default;

  const [icon2x, icon, shadow] = await Promise.all([
    import('leaflet/dist/images/marker-icon-2x.png'),
    import('leaflet/dist/images/marker-icon.png'),
    import('leaflet/dist/images/marker-shadow.png')
  ]);

  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: icon2x.default,
    iconUrl: icon.default,
    shadowUrl: shadow.default
  });

  mapInstance = L.map(mapContainer.value).setView(props.initialCenter, props.initialZoom);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(mapInstance);

  markersLayer = L.layerGroup().addTo(mapInstance);

  cargarDesdeStorage();
  dibujarMarcadores();
});

onBeforeUnmount(() => {
  window.removeEventListener('click', cerrarMenuExterior);
  if (mapInstance) mapInstance.remove();
});
</script>

<template>
  <div class="leads-view" :style="{ '--header-offset': headerOffset }">
    <!-- Barra superior flotante -->
    <header class="floating-controls">
      <form class="search-box" @submit.prevent="buscarEnGoogleMaps">
        <input
          v-model="keyword"
          type="text"
          placeholder="Buscar en el área visible (ej. panaderías, odontología)..."
          autocomplete="off"
        />
        <button type="submit" :disabled="loading">
          {{ loading ? 'Buscando...' : 'Buscar' }}
        </button>
      </form>

      <!-- Menú desplegable lateral -->
      <div class="dropdown" @click.stop>
        <button type="button" class="dropdown-btn" @click="menuOpen = !menuOpen">
          Opciones ({{ resultados.length }}) ▾
        </button>

        <div v-if="menuOpen" class="dropdown-menu">
          <button type="button" @click="activeModal = 'resultados'; menuOpen = false">
            📋 Mostrar resultados (JSON)
          </button>
          <button type="button" @click="activeModal = 'estadisticas'; menuOpen = false">
            📊 Estadísticas por categoría
          </button>
          <button type="button" @click="exportarExcel">
            📥 Guardar datos en Excel
          </button>
          <hr />
          <button type="button" class="danger" @click="limpiarConsulta">
            🗑️ Limpiar consulta
          </button>
        </div>
      </div>
    </header>

    <!-- Notificación / Error flotante -->
    <div v-if="errorMsg" class="toast-alert" @click="errorMsg = ''">
      <span>⚠️ {{ errorMsg }}</span>
      <small>(clic para cerrar)</small>
    </div>

    <!-- Indicador de carga -->
    <div v-if="loading" class="loader-pill">
      Consultando Google Places en el área visible...
    </div>

    <!-- Mapa Leaflet en pantalla completa -->
    <div ref="mapContainer" class="map-canvas"></div>

    <!-- Modal: Resultados y Estadísticas -->
    <div v-if="activeModal" class="modal-backdrop" @click.self="activeModal = null">
      <div class="modal-card">
        <div class="modal-header">
          <h2>
            {{
              activeModal === 'resultados'
                ? `Resultados almacenados (${resultados.length})`
                : 'Estadísticas por categoría'
            }}
          </h2>
          <button type="button" class="close-btn" @click="activeModal = null">×</button>
        </div>

        <div class="modal-body">
          <!-- VISTA 1: TABLA DE RESULTADOS -->
          <template v-if="activeModal === 'resultados'">
            <p v-if="resultados.length === 0" class="empty-msg">
              No hay resultados almacenados en el JSON local.
            </p>
            <div v-else class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Foto</th>
                    <th>Nombre</th>
                    <th>Dirección</th>
                    <th>Contacto (WhatsApp / Fijo)</th>
                    <th>Sitio Web</th>
                    <th>Google Maps</th>
                    <th>Correo</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in resultados" :key="item.id || item.nombre">
                    <td>
                      <a v-if="item.foto" :href="item.foto" target="_blank" rel="noopener noreferrer">
                        <img :src="item.foto" :alt="item.nombre" class="thumb" loading="lazy" />
                      </a>
                      <div v-else class="no-thumb">Sin foto</div>
                    </td>
                    <td>
                      <strong>{{ item.nombre }}</strong>
                      <span class="sub-cat">{{ item.categoria }}</span>
                    </td>
                    <td>{{ item.direccion }}</td>
                    <td>
                      <template v-if="obtenerEnlaceContacto(item)">
                        <a
                          :href="obtenerEnlaceContacto(item).url"
                          target="_blank"
                          rel="noopener noreferrer"
                          :class="[
                            'badge',
                            obtenerEnlaceContacto(item).tipo === 'whatsapp' ? 'badge--wa' : 'badge--phone'
                          ]"
                        >
                          {{ obtenerEnlaceContacto(item).label }}
                        </a>
                      </template>
                      <span v-else class="muted">N/A</span>
                    </td>
                    <td>
                      <a
                        v-if="item.web"
                        :href="item.web"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="badge badge--web"
                      >
                        Abrir Web
                      </a>
                      <span v-else class="muted">N/A</span>
                    </td>
                    <td>
                      <a
                        v-if="item.maps_url"
                        :href="item.maps_url"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="badge badge--maps"
                      >
                        Ver en Maps
                      </a>
                      <span v-else class="muted">N/A</span>
                    </td>
                    <td>
                      <span class="muted">{{ item.correo || 'No disponible' }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>

          <!-- VISTA 2: ESTADÍSTICAS -->
          <template v-else-if="activeModal === 'estadisticas'">
            <p v-if="estadisticas.total === 0" class="empty-msg">
              No hay datos para calcular estadísticas.
            </p>
            <template v-else>
              <div class="stats-grid">
                <div class="stat-box">
                  <span>Total Registros</span>
                  <strong>{{ estadisticas.total }}</strong>
                </div>
                <div class="stat-box stat-box--wa">
                  <span>Con Teléfono</span>
                  <strong>{{ estadisticas.conTelefono }}</strong>
                </div>
                <div class="stat-box stat-box--web">
                  <span>Con Sitio Web</span>
                  <strong>{{ estadisticas.conWeb }}</strong>
                </div>
              </div>

              <table>
                <thead>
                  <tr>
                    <th>Categoría</th>
                    <th>Cantidad</th>
                    <th>Participación</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="cat in estadisticas.categorias" :key="cat.nombre">
                    <td>{{ cat.nombre }}</td>
                    <td><strong>{{ cat.cantidad }}</strong></td>
                    <td>{{ cat.porcentaje }}%</td>
                  </tr>
                </tbody>
              </table>
            </template>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.leads-view {
  position: relative;
  width: 100%;
  height: calc(100dvh - var(--header-offset, 0px));
  overflow: hidden;
  font-family: system-ui, -apple-system, sans-serif;
}

.map-canvas {
  width: 100%;
  height: 100%;
  z-index: 1;
}

.floating-controls {
  position: absolute;
  top: 16px;
  left: 56px;
  z-index: 1000;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

.search-box {
  display: flex;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.16);
  overflow: hidden;

  input {
    border: none;
    padding: 12px 16px;
    width: 320px;
    font-size: 14px;
    color: #202124;
    outline: none;
  }

  button {
    background: #1a73e8;
    color: #ffffff;
    border: none;
    padding: 0 20px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;

    &:hover:not(:disabled) {
      background: #1557b0;
    }

    &:disabled {
      opacity: 0.7;
      cursor: wait;
    }
  }
}

.dropdown {
  position: relative;

  &-btn {
    background: #ffffff;
    color: #202124;
    border: none;
    padding: 12px 18px;
    font-size: 14px;
    font-weight: 600;
    border-radius: 8px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.16);
    cursor: pointer;

    &:hover {
      background: #f8f9fa;
    }
  }

  &-menu {
    position: absolute;
    right: 0;
    margin-top: 6px;
    background: #ffffff;
    min-width: 240px;
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    overflow: hidden;
    z-index: 1001;

    button {
      width: 100%;
      padding: 12px 16px;
      text-align: left;
      background: none;
      border: none;
      font-size: 14px;
      color: #333333;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;

      &:hover {
        background: #f1f3f4;
      }

      &.danger {
        color: #d93025;
      }
    }

    hr {
      border: 0;
      border-top: 1px solid #eeeeee;
    }
  }
}

.loader-pill,
.toast-alert {
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 14px;
  color: #ffffff;
}

.loader-pill {
  background: rgba(32, 33, 36, 0.92);
}

.toast-alert {
  background: #d93025;
  cursor: pointer;
  display: flex;
  gap: 8px;
  align-items: center;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 2000;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.modal-card {
  background: #ffffff;
  color: #202124;
  width: 100%;
  max-width: 1120px;
  max-height: 85vh;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
}

.modal-header {
  padding: 16px 24px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h2 {
    font-size: 18px;
    margin: 0;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 26px;
    cursor: pointer;
    color: #666666;
  }
}

.modal-body {
  padding: 20px 24px;
  overflow-y: auto;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;

  th,
  td {
    padding: 10px 12px;
    text-align: left;
    border-bottom: 1px solid #eeeeee;
  }

  th {
    background: #f8f9fa;
    font-weight: 600;
  }
}

.thumb {
  width: 72px;
  height: 54px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid #e0e0e0;
  display: block;
}

.no-thumb {
  width: 72px;
  height: 54px;
  background: #f1f3f4;
  color: #80868b;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
}

.sub-cat {
  display: block;
  font-size: 12px;
  color: #666666;
}

.muted {
  color: #999999;
  font-size: 13px;
}

.badge {
  display: inline-block;
  color: #ffffff;
  padding: 4px 10px;
  border-radius: 12px;
  text-decoration: none;
  font-weight: 600;
  font-size: 12px;
  white-space: nowrap;

  &--wa {
    background: #25d366;
  }

  &--phone {
    background: #0f766e;
  }

  &--web {
    background: #1a73e8;
  }

  &--maps {
    background: #ea4335;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-box {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid #1a73e8;

  &--wa {
    border-left-color: #25d366;
  }

  &--web {
    border-left-color: #fbbc04;
  }

  span {
    display: block;
    font-size: 13px;
    color: #666666;
    margin-bottom: 4px;
  }

  strong {
    font-size: 24px;
    color: #202124;
  }
}
</style>