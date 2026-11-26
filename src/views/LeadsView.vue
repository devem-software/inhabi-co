<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import SocialIcons from "@/components/atoms/SocialIcons.vue";
import "leaflet/dist/leaflet.css";
import * as XLSX from "xlsx";

const props = defineProps({
  leadsEndpoint: {
    type: String,
    default: "/api/leads",
  },
  initialCenter: {
    type: Array,
    default: () => [4.6533, -74.0836], // Bogotá
  },
  initialZoom: {
    type: Number,
    default: 13,
  },
  headerOffset: {
    type: String,
    default: "0px", // Cambia a ej. '72px' si LeadsView se renderiza debajo de un navbar
  },
});

const STORAGE_KEY = "inhabi_leads_places_json";
const ZONAS_STORAGE_KEY = "inhabi_leads_zonas_json";
const PIN_STORAGE_KEY = "inhabi_leads_admin_pin";

// Estado reactivo
const adminPin = ref("");
const keyword = ref("");
const resultados = ref([]);
const zonasConsultadas = ref([]);
const loading = ref(false);
const errorMsg = ref("");
const menuOpen = ref(false);
const activeModal = ref(null); // null | 'resultados' | 'estadisticas'

// Referencias Leaflet (carga dinámica segura para SSR / vite-ssg)
const mapContainer = ref(null);
let L = null;
let mapInstance = null;
let zonasLayer = null;
let markersLayer = null;

// Estadísticas computadas directamente en el front
const estadisticas = computed(() => {
  const total = resultados.value.length;
  const categoriasMap = {};
  let conTelefono = 0;
  let conWeb = 0;

  for (const item of resultados.value) {
    const cat = item.categoria || "Sin categoría";
    categoriasMap[cat] = (categoriasMap[cat] || 0) + 1;
    if (item.telefono) conTelefono++;
    if (item.web) conWeb++;
  }

  const categorias = Object.entries(categoriasMap)
    .map(([nombre, cantidad]) => ({
      nombre,
      cantidad,
      porcentaje: total > 0 ? ((cantidad / total) * 100).toFixed(1) : "0.0",
    }))
    .sort((a, b) => b.cantidad - a.cantidad);

  return { total, conTelefono, conWeb, categorias };
});

// Persistencia JSON local de leads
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

// Persistencia JSON local de zonas consultadas
const cargarZonasDesdeStorage = () => {
  try {
    const raw = localStorage.getItem(ZONAS_STORAGE_KEY);
    zonasConsultadas.value = raw ? JSON.parse(raw) : [];
  } catch {
    zonasConsultadas.value = [];
  }
};

const guardarZonaConsultada = (zona) => {
  zonasConsultadas.value = [...zonasConsultadas.value, zona];
  localStorage.setItem(ZONAS_STORAGE_KEY, JSON.stringify(zonasConsultadas.value));
};

// Fusionar resultados nuevos sobre los existentes sin repetir
const fusionarSinDuplicar = (actuales, nuevos, fechaCaptura) => {
  const mapa = new Map();

  for (const item of actuales) {
    const clave = item.id || `${item.nombre}__${item.direccion}`;
    mapa.set(clave, item);
  }

  for (const raw of nuevos) {
    const item = {
      ...raw,
      foto: "",
      fecha_consulta: raw.fecha_consulta || fechaCaptura,
    };
    const clave = item.id || `${item.nombre}__${item.direccion}`;
    const previo = mapa.get(clave);

    mapa.set(
      clave,
      previo
        ? {
            ...previo,
            ...item,
            telefono: item.telefono || previo.telefono,
            web: item.web || previo.web,
            maps_url: item.maps_url || previo.maps_url,
            categoria: item.categoria || previo.categoria,
            direccion: item.direccion || previo.direccion,
            lat: item.lat ?? previo.lat,
            lng: item.lng ?? previo.lng,
            foto: "",
            fecha_consulta: previo.fecha_consulta || item.fecha_consulta,
          }
        : item,
    );
  }

  return Array.from(mapa.values());
};

// Obtener o solicitar el PIN maestro de sesión (solo se usa en producción)
const obtenerPin = () => {
  if (adminPin.value) return adminPin.value;
  const guardado = sessionStorage.getItem(PIN_STORAGE_KEY);
  if (guardado) {
    adminPin.value = guardado;
    return guardado;
  }
  const ingresado = window.prompt("Ingresa tu PIN de acceso para consultar leads:");
  if (ingresado) {
    adminPin.value = ingresado.trim();
    sessionStorage.setItem(PIN_STORAGE_KEY, adminPin.value);
  }
  return adminPin.value;
};

// Detectar si un número colombiano es celular (+57 3...) o fijo (+57 601...)
const esCelularColombia = (telefono) => {
  if (!telefono) return false;
  const limpio = telefono.replace(/\D/g, "");
  return /^573\d{9}$/.test(limpio) || /^3\d{9}$/.test(limpio);
};

// Construir enlace de WhatsApp con mensaje personalizado o enlace tel: para fijos
const obtenerEnlaceContacto = (item) => {
  if (!item.telefono) return null;
  const limpio = item.telefono.replace(/\D/g, "");

  if (esCelularColombia(item.telefono)) {
    const texto = encodeURIComponent(
      `Hola, soy Camila, de INHABI, estudio de arquitectura e interiorismo en Bogotá 👋

En 2027 las marcas que se destacan son las que tienen espacios que la gente quiere visitar, fotografiar y recomendar. Cada foto dentro de tu local es publicidad para tu marca.

Si quieres remodelar ${item.nombre} y atraer más clientes, somos el equipo para lograrlo: diseñamos y ejecutamos tu remodelación en menos de 60 días.

¿Cómo prefieres que conversemos? Respóndeme con el número 👇

1⃣ Videollamada de 15 minutos 💻
2⃣ Visita a tu local 📍
3⃣ Llamada rápida 📞`,
    );
    return {
      tipo: "whatsapp",
      url: `https://wa.me/${limpio}?text=${texto}`,
name:'Whatsapp',
      label: `WhatsApp (${item.telefono})`,
    };
  }

  return {
    tipo: "fijo",
    url: `tel:+${limpio}`,
name: 'Fijo',
    label: `Llamar (${item.telefono})`,
  };
};

// Pintar rectángulos de zonas consultadas en Leaflet
const dibujarZonasConsultadas = () => {
  if (!L || !zonasLayer) return;
  zonasLayer.clearLayers();

  zonasConsultadas.value.forEach((zona) => {
    const { south, west, north, east } = zona.bounds || {};
    if (south == null || west == null || north == null || east == null) return;

    L.rectangle(
      [
        [south, west],
        [north, east],
      ],
      {
        color: "#b45309",
        weight: 1.5,
        dashArray: "5, 5",
        fillColor: "#d97706",
        fillOpacity: 0.08,
        interactive: true,
      },
    )
      .bindPopup(
        `
        <div style="font-family:var(--font-classic);font-size:12px;">
          <strong>Zona consultada</strong><br>
          <span>Búsqueda: <em>${zona.keyword}</em></span><br>
          <span>Resultados: <strong>${zona.totalResultados}</strong></span>
        </div>
        `,
      )
      .addTo(zonasLayer);
  });
};

// Renderizar pines en Leaflet (sin solicitar fotos)
const dibujarMarcadores = () => {
  if (!L || !markersLayer) return;
  markersLayer.clearLayers();

  resultados.value.forEach((item) => {
    if (item.lat != null && item.lng != null) {
      const contacto = obtenerEnlaceContacto(item);
      const contactHtml = contacto
        ? `<br><a href="${contacto.url}" class="link leaflet-popup-content-contact ${contacto.tipo}" target="_blank" rel="noopener noreferrer">${
            contacto.tipo === "whatsapp" ? "Chatear" : "Llamar"
          }</a>`
        : "";
      const webHtml = item.web
        ? `<br><a href="${item.web}" class="link leaflet-popup-content-website" target="_blank" rel="noopener noreferrer">Sitio web</a>`
        : "";
      const mapsHtml = item.maps_url
        ? `<br><a href="${item.maps_url}" class="link leaflet-popup-content-maps" target="_blank" rel="noopener noreferrer">Google Maps</a>`
        : "";

      const popupContent = `
          <div style="width:15rem;font-family:var(--font-classic)">
            <strong>${item.nombre}</strong><br>
            <small style="color:#333;"><em>${item.categoria}</em></small><br>
            <strong>${item.direccion}</strong>
            ${contactHtml}
            ${webHtml}
            ${mapsHtml}
          </div>
        `;

      L.marker([item.lat, item.lng]).bindPopup(popupContent).addTo(markersLayer);
    }
  });
};

// Normalizar respuesta cruda de Google Places sin solicitar ni guardar fotos
const mapearResultadosGoogle = (places) => {
  return (places || []).map((p) => {
    return {
      id: p.id || "",
      nombre: p.displayName?.text || "Sin nombre",
      direccion: p.formattedAddress || "Sin dirección",
      telefono: p.internationalPhoneNumber || p.nationalPhoneNumber || "",
      web: p.websiteUri || "",
      maps_url: p.googleMapsUri || "",
      foto: "",
      correo: "",
      categoria:
        p.primaryTypeDisplayName?.text || (p.types && p.types.length > 0 ? p.types[0] : "General"),
      lat: p.location?.latitude ?? null,
      lng: p.location?.longitude ?? null,
    };
  });
};

// Consulta híbrida: directa en local (.dev.vars) y vía Worker protegido /api/leads en producción
const buscarEnGoogleMaps = async () => {
  const query = keyword.value.trim();
  if (!query || !mapInstance) return;

  const localKey = typeof __LOCAL_DEV_MAPS_KEY__ !== "undefined" ? __LOCAL_DEV_MAPS_KEY__ : "";
  const isLocalDev = import.meta.env.DEV && Boolean(localKey);
  const pin = isLocalDev ? "" : obtenerPin();

  if (!isLocalDev && !pin) {
    errorMsg.value = "Se requiere el PIN de acceso para realizar búsquedas.";
    return;
  }

  loading.value = true;
  errorMsg.value = "";
  menuOpen.value = false;

  const bounds = mapInstance.getBounds();
  const boundsObj = {
    south: bounds.getSouth(),
    west: bounds.getWest(),
    north: bounds.getNorth(),
    east: bounds.getEast(),
  };
  const rectangle = {
    low: { latitude: boundsObj.south, longitude: boundsObj.west },
    high: { latitude: boundsObj.north, longitude: boundsObj.east },
  };

  try {
    let recolectados = [];

    if (isLocalDev) {
      // MODO DESARROLLO LOCAL (lee directamente desde .dev.vars sin Wrangler)
      const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": localKey,
          "X-Goog-FieldMask": [
            "places.id",
            "places.displayName",
            "places.formattedAddress",
            "places.nationalPhoneNumber",
            "places.internationalPhoneNumber",
            "places.websiteUri",
            "places.googleMapsUri",
            "places.location",
            "places.primaryTypeDisplayName",
            "places.types",
          ].join(","),
        },
        body: JSON.stringify({
          textQuery: query,
          languageCode: "es",
          pageSize: 20,
          locationRestriction: { rectangle },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || "Error al consultar Google Places en local");
      }
      recolectados = mapearResultadosGoogle(data.places);
    } else {
      // MODO PRODUCCIÓN (Cloudflare Worker protegido /api/leads)
      const response = await fetch(props.leadsEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Pin": pin,
        },
        body: JSON.stringify({
          keyword: query,
          includePhotos: false,
          bounds: boundsObj,
        }),
      });

      const rawText = await response.text();
      const data = rawText ? JSON.parse(rawText) : {};

      if (response.status === 401) {
        sessionStorage.removeItem(PIN_STORAGE_KEY);
        adminPin.value = "";
        throw new Error("PIN incorrecto. Haz clic en Buscar de nuevo para ingresarlo.");
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
            (import.meta.env.DEV
              ? "No se detectó GOOGLE_MAP_APY_KEY en .dev.vars para modo local."
              : `Error del servidor (${response.status})`),
        );
      }

      recolectados = (data.resultados || []).map((item) => ({ ...item, foto: "" }));
    }

    const fechaCaptura = obtenerTimestampActual();
    const listaFinal = fusionarSinDuplicar(resultados.value, recolectados, fechaCaptura);

    guardarEnStorage(listaFinal);
    guardarZonaConsultada({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      keyword: query,
      bounds: boundsObj,
      totalResultados: recolectados.length,
      fecha: fechaCaptura,
    });

    dibujarZonasConsultadas();
    dibujarMarcadores();

    if (recolectados.length === 0) {
      errorMsg.value = "No se encontraron coincidencias en el área visible del mapa.";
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
    errorMsg.value = "No hay datos para exportar.";
    return;
  }

  const filas = resultados.value.map((d) => {
    const contacto = obtenerEnlaceContacto(d);
    return {
      Fecha_Consulta: d.fecha_consulta || "",
      Nombre: d.nombre,
      Categoria: d.categoria,
      Direccion: d.direccion,
      Telefono: d.telefono,
      Tipo_Linea: contacto
        ? contacto.tipo === "whatsapp"
          ? "Celular / WhatsApp"
          : "Fijo"
        : "Sin teléfono",
      Enlace_Contacto: contacto ? contacto.url : "",
      Sitio_Web: d.web,
      Google_Maps: d.maps_url,
      Correo: d.correo,
      Estado_Prospeccion: "Pendiente",
      Notas: "",
      Latitud: d.lat,
      Longitud: d.lng,
    };
  });

  const hoja = XLSX.utils.json_to_sheet(filas);
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, "Leads");
  XLSX.writeFile(libro, `${obtenerTimestampActual()}_leads_inhabi.xlsx`);
};

const obtenerTimestampActual = () => {
  const ahora = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return (
    `${ahora.getFullYear()}` +
    `${pad(ahora.getMonth() + 1)}` +
    `${pad(ahora.getDate())}` +
    `${pad(ahora.getHours())}` +
    `${pad(ahora.getMinutes())}` +
    `${pad(ahora.getSeconds())}`
  );
};

// Limpiar consulta y zonas guardadas
const limpiarConsulta = () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(ZONAS_STORAGE_KEY);
  resultados.value = [];
  zonasConsultadas.value = [];
  keyword.value = "";
  errorMsg.value = "";
  activeModal.value = null;
  menuOpen.value = false;
  if (zonasLayer) zonasLayer.clearLayers();
  if (markersLayer) markersLayer.clearLayers();
};

const cerrarMenuExterior = () => {
  menuOpen.value = false;
};

onMounted(async () => {
  window.addEventListener("click", cerrarMenuExterior);

  // Importación dinámica de Leaflet segura para SSR / vite-ssg
  const leafletModule = await import("leaflet");
  L = leafletModule.default;

  const [icon2x, icon, shadow] = await Promise.all([
    import("leaflet/dist/images/marker-icon-2x.png"),
    import("leaflet/dist/images/marker-icon.png"),
    import("leaflet/dist/images/marker-shadow.png"),
  ]);

  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: icon2x.default,
    iconUrl: icon.default,
    shadowUrl: shadow.default,
  });

  mapInstance = L.map(mapContainer.value).setView(props.initialCenter, props.initialZoom);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(mapInstance);

  zonasLayer = L.layerGroup().addTo(mapInstance);
  markersLayer = L.layerGroup().addTo(mapInstance);

  cargarDesdeStorage();
  cargarZonasDesdeStorage();
  dibujarZonasConsultadas();
  dibujarMarcadores();
});

onBeforeUnmount(() => {
  window.removeEventListener("click", cerrarMenuExterior);
  if (mapInstance) mapInstance.remove();
});
</script>

<template>
  <div class="leads-view" :style="{ '--header-offset': headerOffset }">
    <!-- Barra superior flotante -->
    <header class="floating-controls">
      <div class="floating-controls--wrapper">
        <form class="search-box" @submit.prevent="buscarEnGoogleMaps">
          <input
            v-model="keyword"
            type="text"
            placeholder="Buscar en el área visible (ej. panaderías, odontología)..."
            autocomplete="off"
          />
          <div class="actions">
            <button class="submit" type="submit" :disabled="loading">
              {{ loading ? "Buscando..." : "Buscar" }}
            </button>
            <div class="dropdown" @click.stop>
              <button type="button" class="dropdown-btn" @click="menuOpen = !menuOpen">
                RESULTADOS
              </button>

              <div v-if="menuOpen" class="dropdown-menu">
                <button
                  type="button"
                  @click="
                    activeModal = 'resultados';
                    menuOpen = false;
                  "
                >
                  Mostrar resultados (JSON)
                </button>
                <button
                  type="button"
                  @click="
                    activeModal = 'estadisticas';
                    menuOpen = false;
                  "
                >
                  Estadísticas por categoría
                </button>
                <button type="button" @click="exportarExcel">Guardar datos en Excel</button>
                <button type="button" class="danger" @click="limpiarConsulta">
                  Limpiar consulta
                </button>
              </div>
            </div>
          </div>
        </form>

        <!-- Menú desplegable lateral -->
      </div>
    </header>

    <!-- Notificación / Error flotante -->
    <div v-if="errorMsg" class="toast-alert" @click="errorMsg = ''">
      <span>⚠️ {{ errorMsg }}</span>
      <small>(clic para cerrar)</small>
    </div>

    <!-- Indicador de carga -->
    <div v-if="loading" class="loader-pill">Consultando Google Places en el área visible...</div>

    <!-- Mapa Leaflet en pantalla completa -->
    <div ref="mapContainer" class="map-canvas"></div>

    <!-- Modal: Resultados y Estadísticas -->
    <div v-if="activeModal" class="modal-backdrop" @click.self="activeModal = null">
      <div class="modal-card">
        <div class="modal-header">
          <h2>
            {{
              activeModal === "resultados"
                ? `Resultados almacenados (${resultados.length})`
                : "Estadísticas por categoría"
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
                            obtenerEnlaceContacto(item).tipo === 'whatsapp'
                              ? 'badge--wa'
                              : 'badge--phone',
                          ]"
                        >
                          {{ obtenerEnlaceContacto(item).name }}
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
                      <span class="muted">{{ item.correo || "No disponible" }}</span>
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
                    <td>
                      <strong>{{ cat.cantidad }}</strong>
                    </td>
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
  height: 100dvh;
  overflow: hidden;
  font-family:
    var(--font-classic),
    system-ui,
    -apple-system,
    sans-serif;
}

.map-canvas {
  width: 100%;
  height: 100%;
  z-index: 1;
}

.floating-controls {
  position: absolute;
  z-index: 1000;
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  align-items: center;
  padding: 1rem;
  bottom: 0;
  width: 100%;
  height: auto;
  background: #ffffff;
  justify-content: center;
}

.floating-controls--wrapper {
  width: 100%;
  max-width: 40rem;
  display: flex;
  flex-direction: row;
  gap: 0.5rem;
}

.search-box {
  display: flex;
  flex-direction: row;
  overflow: hidden;
  flex: 1;
  width: 100%;
  max-width: 40rem;
  gap: 0.5rem;

  input {
    border-radius: 0.5rem;
    box-shadow: inset 0 0 0 1px var(--dark-soft);
    border: none;
    padding: 0.5rem 0.75rem;
    color: #202124;
    outline: none;
    background: none;
    font-size: 0.75rem;
    flex: 1;
  }

  .actions {
    border-radius: 0.5rem;
    display: flex;
    flex-direction: row;
    overflow: hidden;
    min-width: 10rem;
    outline: none;
  }

  button {
    border: none;
    font-size: 0.825rem;
    font-weight: 900;
    cursor: pointer;
    text-transform: uppercase;
    outline: none;
    padding: 0.75rem 1rem;
    width: fit-content;
  }

  button.submit {
    background: var(--dark-hover);
    color: var(--bg-whatsapp);
    border-radius: 0.5rem 0 0 0.5rem;

    &:disabled {
      opacity: 0.5;
      cursor: wait;
    }
  }
}

.dropdown {
  position: relative;

  &-btn {
    color: #202124;
    border-radius: 0 0.5rem 0.5rem 0;
    cursor: pointer;
    background: color-mix(in srgb, var(--bg-whatsapp) 80%, #ffffff);

    &:hover {
      background: var(--bg-whatsapp);
    }
  }

  &-menu {
    position: fixed;
    bottom: 5rem;
    width: 100%;
    max-width: 20rem;
    left: 50%;
    transform: translateX(-50%);
    border-radius: 0.5rem;
    overflow: hidden;
    z-index: 1001;
    box-shadow: 0 0.5rem 0.5rem -0.5rem var(--dark);

    button {
      background: #ffffff;
      text-transform: uppercase;
      width: 100%;
      padding: 1rem;
      border: none;
      font-size: 1rem;
      color: #333333;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 500;

      &:hover {
        background: #f1f3f4;
      }

      &.danger {
        color: crimson;
        font-weight: 900;
        border-top: 1px solid silver;
      }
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
  font-size: 0.75rem;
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
  padding: 1rem;
}

.modal-card {
  background: #ffffff;
  color: #202124;
  width: 100%;
  max-width: 1120px;
  max-height: calc(100dvh - 2rem);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
}

.modal-header {
  padding: 1rem 24px;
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
  overflow-y: auto;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.75rem;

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

.sub-cat {
  display: block;
  font-size: 0.75rem;
  color: #666666;
}

.muted {
  color: #999999;
  font-size: 0.75rem;
}

.badge {
  display: inline-block;
  color: #ffffff;
  padding: 0.75rem;
  border-radius: 0.5rem;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.75rem;
  white-space: nowrap;
  width: 100%;

  &--wa {
    background: #00e676;
  }

  &--phone {
    background: #673ab7;
  }

  &--web {
    background: #2979ff;
  }

  &--maps {
    background: #ff3d00;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.5rem;
  padding: 0.5rem 1rem;
}

.stat-box {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 8px;
  border-left: 4px solid #ff3d00;

  &--wa {
    border-left-color: #00e676;
  }

  &--web {
    border-left-color: #2979ff;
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

:deep(.link) {
  padding: 0.315rem 0.5rem;
  margin-top: 0.25rem;
  display: inline-block;
  background: whitesmoke;
  border-radius: 0.5rem;
  width: 100%;
  text-transform: uppercase;
  font-size: 0.75rem;
  font-weight: bold;

  &.leaflet-popup-content {
    &-contact {
      &.whatsapp {
        background: #00e676;
        color: #ffffff;
      }
      &.fijo {
        background: #673ab7;
        color: #ffffff;
      }
    }
    &-website {
      background: #2979ff;
      color: #ffffff;
    }
    &-maps {
      background: #ff3d00;
      color: #ffffff;
    }
  }
}
:deep(.leaflet-popup-content) {
  max-width: 10rem;
  display: flex;
  padding: 0;
  margin: 1.5rem .75rem .75rem;
  strong{
    font-weight: 900;
  }
}
:deep(.leaflet-popup-close-button){
  border-radius: .5rem !important;
  height:1.25rem !important;
  width:1.25rem !important;
  background:whitesmoke !important;
  display:flex;
  justify-content: center;
  align-items:center;
  color: crimson !important;
  border:1px solid !important;
  top:.25rem !important;
  right:.25rem !important;
  font-weight: 900 !important;
  
}
</style>
