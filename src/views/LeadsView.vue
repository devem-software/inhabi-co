<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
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
  initialz: {
    type: Number,
    default: 13,
  },
  headerOffset: {
    type: String,
    default: "0px",
  },
});

const STORAGE_KEY = "inhabi_leads_v2_store";
const PIN_STORAGE_KEY = "inhabi_leads_admin_pin";

const CORREDORES_BOGOTA = [
  // Originales
  { id: "all", name: "Bogotá General", xy: [4.6533, -74.0836], z: 12 },
  { id: "kennedy", name: "Kennedy / Carvajal", xy: [4.6248, -74.1485], z: 17 },
  { id: "chapinero", name: "Chapinero / Teusaquillo", xy: [4.6486, -74.0628], z: 17 },
  { id: "cedritos", name: "Cedritos / Usaquén", xy: [4.7245, -74.0412], z: 17 },
  { id: "restrepo", name: "Restrepo / Antonio Nariño", xy: [4.5852, -74.1015], z: 17 },
  { id: "zonat", name: "Zona T / Chicó", xy: [4.6675, -74.0536], z: 15 },
  { id: "montevideo", name: "Montevideo / Puente Aranda", xy: [4.6435, -74.1135], z: 17 },
  { id: "centro", name: "San Victorino / La Candelaria", xy: [4.6018, -74.0761], z: 17 },
  { id: "internacional", name: "Centro Internacional / Calle 26", xy: [4.6165, -74.0705], z: 15 },
  { id: "salitre", name: "Salitre / Gran Estación / El Dorado", xy: [4.6562, -74.1068], z: 17 },
  { id: "suba", name: "Suba Centro / Plaza Imperial", xy: [4.7412, -74.0934], z: 17 },
  { id: "colina", name: "Colina Campestre / Niza / Calle 138", xy: [4.7235, -74.0645], z: 17 },
  { id: "engativa", name: "Las Ferias / Calle 80 / Engativá", xy: [4.6854, -74.0912], z: 17 },
  { id: "fontibon", name: "Fontibón Centro / Zona Franca", xy: [4.6745, -74.1442], z: 17 },
  { id: "modelia", name: "Modelia / Hayuelos", xy: [4.6648, -74.1225], z: 17 },
  { id: "barrios_unidos", name: "7 de Agosto / 12 de Octubre", xy: [4.6615, -74.0728], z: 17 },
  { id: "venecia", name: "Venecia / Autopista Sur / Tunjuelito", xy: [4.5945, -74.1362], z: 17 },
  { id: "bosa", name: "Bosa Centro / El Recreo", xy: [4.6115, -74.1885], z: 17 },
  { id: "abastos", name: "Av. Américas / Plaza de las Américas", xy: [4.6186, -74.1352], z: 17 },
  { id: "julio20", name: "20 de Julio / San Cristóbal", xy: [4.5718, -74.0882], z: 17 },
];

const PALETA_COLORES = [
  "#F44336",
  "#F50057",
  "#9C27B0",
  "#673AB7",
  "#3F51B5",
  "#2196F3",
  "#03A9F4",
  "#00BCD4",
  "#009688",
  "#4CAF50",
  "#8BC34A",
  "#CDDC39",
  "#FFEB3B",
  "#FFC107",
  "#FF9800",
  "#FF5722",
  "#795548",
  "#607D8B",
  "#757575",
  "#212121",
];

const COLORES_POR_DEFECTO = {
  // Salud y Mascotas
  veterinaria: "#4CAF50",
  veterinarias: "#4CAF50",
  petshop: "#8BC34A",
  odontologia: "#03A9F4",
  clinica: "#2196F3",
  farmacia: "#009688",
  drogueria: "#009688",

  // Alimentos y Gastronomía
  panaderia: "#795548",
  panaderias: "#795548",
  pan: "#795548",
  cafeteria: "#795548",
  restaurante: "#FF9800",
  restaurantes: "#FF9800",
  comida_rapida: "#FF5722",
  asaderos: "#FF5722",
  fruver: "#8BC34A",
  supermercado: "#4CAF50",
  tienda: "#FFC107",

  // Construcción, Hogar y Vehículos
  ferreteria: "#F44336",
  ferreterias: "#F44336",
  electricos: "#FFEB3B",
  taller: "#607D8B",
  mecanica: "#607D8B",
  lavadero: "#00BCD4",

  // Belleza, Moda y Servicios
  peluqueria: "#F50057",
  salon_belleza: "#F50057",
  barberia: "#212121",
  ropa: "#9C27B0",
  boutique: "#9C27B0",
  papeleria: "#3F51B5",
  gimnasio: "#FF5722",
  tecnologia: "#3F51B5",
  lavanderia: "#00BCD4",
  otro: "#757575",
};

const PLANTILLAS_WHATSAPP = [
  {
    id: "inhabi",
    name: "Remodelación Comercial (INHABI)",
    texto:
      "Hola, equipo de {name}. Vi su local en {direccion} en Google Maps y me llamó la atención su propuesta. Soy Edwin Marroquín, de INHABI (arquitectura y remodelación en Bogotá); ayudamos a locales comerciales a modernizar fachada e iluminación con obras rápidas por etapas. ¿Les puedo compartir unas ideas visuales?",
  },
  {
    id: "devem",
    name: "Web + Catálogo WhatsApp (devem-software)",
    texto:
      "Hola, {name}. Los encontré en Google Maps por {direccion}, pero noté que aún no tienen sitio web con su catálogo conectado directo a este WhatsApp. En devem-software creamos sitios web ligeros para negocios en Bogotá sin comisiones de apps. ¿Les gustaría ver un ejemplo rápido?",
  },
  {
    id: "seguimiento",
    name: "Seguimiento Corto",
    texto:
      "Hola, equipo de {name}. Retomo contacto sobre la propuesta que revisamos para su sede en {direccion}. ¿Tienen un espacio hoy para comentarlo en 5 minutos?",
  },
];

const ESTADOS_CRM = ["Pendiente", "Contactado", "Interesado", "Descartado"];

// Estado reactivo principal
const adminPin = ref("");
const keyword = ref("");
const selectedColor = ref("#2e7d32");
const selectedCorredor = ref("all");
const etiquetas = ref({}); // { [tagKey]: { name, color, activa } }
const consultas = ref([]); // [{ id, tagKey, termino, fecha, bounds, resultados }]
const crmData = ref({}); // { [leadKey]: { estado, nota } }
const loading = ref(false);
const errorMsg = ref("");
const menuOpen = ref(false);
const activeModal = ref(null); // null | 'resultados' | 'estadisticas'
const consultaFiltradaId = ref(null);

// Filtros CRM y plantilla activa en modal
const filtroOportunidad = ref("todos"); // 'todos' | 'whatsapp' | 'sin_web' | 'con_foto'
const filtroEstadoCrm = ref("todos");
const searchTableQuery = ref("");
const selectedTemplateId = ref("inhabi");
const customTemplateText = ref(PLANTILLAS_WHATSAPP[0].texto);

// Referencias Leaflet y archivo de respaldo
const mapContainer = ref(null);
const fileInputJson = ref(null);
let L = null;
let mapInstance = null;
let zonesLayer = null;
let markersLayer = null;

// Normalizar clave de etiqueta
const normalizarTagKey = (texto) =>
  texto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const obtenerLeadKey = (item) => item.id || `${item.name}_${item.direccion}`;

const obtenerCrmItem = (item) => {
  const key = obtenerLeadKey(item);
  return crmData.value[key] || { estado: "Pendiente", nota: "" };
};

const actualizarEstadoCrm = (item, nuevoEstado) => {
  const key = obtenerLeadKey(item);
  const actual = obtenerCrmItem(item);
  crmData.value[key] = { ...actual, estado: nuevoEstado };
  guardarEnStorage();
};

const actualizarNotaCrm = (item, nuevaNota) => {
  const key = obtenerLeadKey(item);
  const actual = obtenerCrmItem(item);
  crmData.value[key] = { ...actual, nota: nuevaNota };
  guardarEnStorage();
};

// Cambiar plantilla de WhatsApp
const seleccionarPlantilla = () => {
  const encontrada = PLANTILLAS_WHATSAPP.find((p) => p.id === selectedTemplateId.value);
  if (encontrada) {
    customTemplateText.value = encontrada.texto;
  }
};

// Saltar a corredor comercial de Bogotá
const irACorredor = () => {
  const corredor = CORREDORES_BOGOTA.find((c) => c.id === selectedCorredor.value);
  if (corredor && mapInstance) {
    mapInstance.flyTo(corredor.xy, corredor.z, { duration: 1.1 });
  }
};

// Sugerir color automáticamente al escribir el término
const actualizarColorSugerido = () => {
  const key = normalizarTagKey(keyword.value);
  if (!key) return;
  if (etiquetas.value[key]) {
    selectedColor.value = etiquetas.value[key].color;
    return;
  }
  if (COLORES_POR_DEFECTO[key]) {
    selectedColor.value = COLORES_POR_DEFECTO[key];
    return;
  }
  const usados = Object.keys(etiquetas.value).length;
  selectedColor.value = PALETA_COLORES[usados % PALETA_COLORES.length];
};

// Genera timestamp en formato yyyymmddhhmmss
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

// Lista de etiquetas para chips
const listaEtiquetas = computed(() =>
  Object.entries(etiquetas.value).map(([key, info]) => {
    const totalLeads = consultas.value
      .filter((c) => c.tagKey === key)
      .reduce((acc, c) => acc + c.resultados.length, 0);
    return {
      key,
      ...info,
      totalLeads,
    };
  }),
);

// Leads visibles según etiquetas encendidas (o filtrados por un recuadro específico), deduplicados por ID
const resultadosVisibles = computed(() => {
  const vistos = new Set();

  if (consultaFiltradaId.value) {
    const consulta = consultas.value.find((c) => c.id === consultaFiltradaId.value);
    if (!consulta) return [];
    const tagInfo = etiquetas.value[consulta.tagKey] || {
      name: consulta.termino,
      color: "#1a73e8",
    };
    return consulta.resultados.map((r) => ({
      ...r,
      tagKey: consulta.tagKey,
      tagname: tagInfo.name,
      tagColor: tagInfo.color,
    }));
  }

  const lista = [];
  for (const c of consultas.value) {
    const tagInfo = etiquetas.value[c.tagKey];
    if (tagInfo && tagInfo.activa) {
      for (const item of c.resultados) {
        const uniqueKey = item.id || `${c.tagKey}_${item.name}_${item.direccion}`;
        if (vistos.has(uniqueKey)) continue;
        vistos.add(uniqueKey);

        lista.push({
          ...item,
          tagKey: c.tagKey,
          tagname: tagInfo.name,
          tagColor: tagInfo.color,
        });
      }
    }
  }
  return lista;
});

// Leads filtrados dentro del modal según oportunidad comercial, estado CRM y búsqueda
const resultadosFiltradosModal = computed(() => {
  return resultadosVisibles.value.filter((item) => {
    const crm = obtenerCrmItem(item);

    if (filtroOportunidad.value === "whatsapp" && !esCelularColombia(item.telefono)) return false;
    if (filtroOportunidad.value === "sin_web" && Boolean(item.web)) return false;
    if (filtroOportunidad.value === "con_foto" && !item.foto) return false;
    if (filtroEstadoCrm.value !== "todos" && crm.estado !== filtroEstadoCrm.value) return false;

    if (searchTableQuery.value.trim()) {
      const q = searchTableQuery.value.toLowerCase();
      const matchname = (item.name || "").toLowerCase().includes(q);
      const matchDir = (item.direccion || "").toLowerCase().includes(q);
      const matchNota = (crm.nota || "").toLowerCase().includes(q);
      if (!matchname && !matchDir && !matchNota) return false;
    }

    return true;
  });
});

// Consulta activa cuando se hace clic en un recuadro del mapa
const consultaActivaDetalle = computed(() => {
  if (!consultaFiltradaId.value) return null;
  return consultas.value.find((c) => c.id === consultaFiltradaId.value) || null;
});

// Estadísticas computadas sobre los leads visibles
const estadisticas = computed(() => {
  const total = resultadosVisibles.value.length;
  const categoriasMap = {};
  let conTelefono = 0;
  let conWhatsapp = 0;
  let conWeb = 0;
  let contactados = 0;

  for (const item of resultadosVisibles.value) {
    const cat = item.tagname || item.categoria || "Sin etiqueta";
    categoriasMap[cat] = (categoriasMap[cat] || 0) + 1;
    if (item.telefono) conTelefono++;
    if (esCelularColombia(item.telefono)) conWhatsapp++;
    if (item.web) conWeb++;
    if (obtenerCrmItem(item).estado !== "Pendiente") contactados++;
  }

  const categorias = Object.entries(categoriasMap)
    .map(([name, cantidad]) => ({
      name,
      cantidad,
      porcentaje: total > 0 ? ((cantidad / total) * 100).toFixed(1) : "0.0",
    }))
    .sort((a, b) => b.cantidad - a.cantidad);

  return { total, conTelefono, conWhatsapp, conWeb, contactados, categorias };
});

// Persistencia en localStorage
const cargarDesdeStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    etiquetas.value = parsed.etiquetas || {};
    consultas.value = parsed.consultas || [];
    crmData.value = parsed.crmData || {};
  } catch {
    etiquetas.value = {};
    consultas.value = [];
    crmData.value = {};
  }
};

const guardarEnStorage = () => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      etiquetas: etiquetas.value,
      consultas: consultas.value,
      crmData: crmData.value,
    }),
  );
};

// PIN de sesión para producción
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

// Detectar celular vs fijo en Colombia
const esCelularColombia = (telefono) => {
  if (!telefono) return false;
  const limpio = telefono.replace(/\D/g, "");
  return /^573\d{9}$/.test(limpio) || /^3\d{9}$/.test(limpio);
};

const obtenerEnlaceContacto = (item) => {
  if (!item.telefono) return null;
  const limpio = item.telefono.replace(/\D/g, "");

  if (esCelularColombia(item.telefono)) {
    const mensajePersonalizado = customTemplateText.value
      .replace(/\{name\}/gi, item.name || "su negocio")
      .replace(/\{direccion\}/gi, item.direccion || "su sector");
    const texto = encodeURIComponent(mensajePersonalizado);
    return {
      tipo: "whatsapp",
      url: `https://wa.me/${limpio}?text=${texto}`,
      label: `WhatsApp (${item.telefono})`,
    };
  }

  return {
    tipo: "fijo",
    url: `tel:+${limpio}`,
    label: `Llamar (${item.telefono})`,
  };
};

// Crear icono SVG coloreado según la etiqueta
const crearIconoEtiqueta = (color) => {
  return L.divIcon({
    className: "custom-lead-pin",
    html: `<div style="
      background:${color};
      width:18px;
      height:18px;
      border-radius:50%;
      border:3px solid #ffffff;
      box-shadow:0 2px 6px rgba(0,0,0,0.45);
    "></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10],
  });
};

// Dibujar recuadros de zona y marcadores filtrados por etiquetas activas
const renderizarCapasMapa = () => {
  if (!L || !zonesLayer || !markersLayer) return;
  zonesLayer.clearLayers();
  markersLayer.clearLayers();

  // 1. Recuadros de zona
  for (const consulta of consultas.value) {
    const tagInfo = etiquetas.value[consulta.tagKey];
    if (!tagInfo || !tagInfo.activa || !consulta.bounds) continue;

    const { south, west, north, east } = consulta.bounds;
    const rectBounds = [
      [south, west],
      [north, east],
    ];

    const rectangulo = L.rectangle(rectBounds, {
      color: tagInfo.color,
      weight: 2,
      dashArray: "6, 4",
      fillColor: tagInfo.color,
      fillOpacity: 0.14,
    });

    rectangulo.bindTooltip(
      `<strong>${tagInfo.name}</strong> (${consulta.resultados.length} leads)<br><small>Clic para ver los datos de esta zona</small>`,
      { sticky: true },
    );

    rectangulo.on("click", (e) => {
      L.DomEvent.stopPropagation(e);
      consultaFiltradaId.value = consulta.id;
      filtroOportunidad.value = "todos";
      filtroEstadoCrm.value = "todos";
      activeModal.value = "resultados";
    });

    rectangulo.addTo(zonesLayer);
  }

  // 2. Marcadores
  for (const c of consultas.value) {
    const tagInfo = etiquetas.value[c.tagKey];
    if (!tagInfo || !tagInfo.activa) continue;

    const icono = crearIconoEtiqueta(tagInfo.color);

    for (const item of c.resultados) {
      if (item.lat != null && item.lng != null) {
        const contacto = obtenerEnlaceContacto(item);
        const crm = obtenerCrmItem(item);
        const fotoHtml = item.foto
          ? `<img src="${item.foto}" alt="${item.name}" style="width:100%;max-height:115px;object-fit:cover;border-radius:6px;margin-bottom:6px;" />`
          : "";
        const ratingHtml = item.rating
          ? `<span style="color:#b45309;font-weight:600;">★ ${item.rating} (${item.userRatingCount || 0})</span><br>`
          : "";
        const contactHtml = contacto
          ? `<br><a href="${contacto.url}" target="_blank" rel="noopener noreferrer">${
              contacto.tipo === "whatsapp" ? "💬 " : "📞 "
            }${contacto.label}</a>`
          : "";
        const webHtml = item.web
          ? `<br><a href="${item.web}" target="_blank" rel="noopener noreferrer">🌐 Visitar sitio web</a>`
          : "";
        const mapsHtml = item.maps_url
          ? `<br><a href="${item.maps_url}" target="_blank" rel="noopener noreferrer">🗺️ Ver en Google Maps</a>`
          : "";

        const popupContent = `
          <div style="min-width:215px;font-family:system-ui,sans-serif;font-size:13px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;">
              <span style="display:inline-block;background:${tagInfo.color};color:#fff;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;">
                ${tagInfo.name}
              </span>
              <span style="font-size:11px;color:#555;font-weight:600;">${crm.estado}</span>
            </div>
            ${fotoHtml}
            <strong>${item.name}</strong><br>
            ${ratingHtml}
            <small style="color:#666;"><em>${item.categoria}</em></small><br>
            <span>📍 ${item.direccion}</span>
            ${contactHtml}
            ${webHtml}
            ${mapsHtml}
          </div>
        `;

        L.marker([item.lat, item.lng], { icon: icono }).bindPopup(popupContent).addTo(markersLayer);
      }
    }
  }
};

// Encender / apagar etiqueta
const toggleEtiqueta = (tagKey) => {
  if (!etiquetas.value[tagKey]) return;
  etiquetas.value[tagKey].activa = !etiquetas.value[tagKey].activa;
  guardarEnStorage();
  renderizarCapasMapa();
};

// Cambiar el color de una etiqueta existente
const cambiarColorEtiqueta = (tagKey, nuevoColor) => {
  if (!etiquetas.value[tagKey]) return;
  etiquetas.value[tagKey].color = nuevoColor;
  if (normalizarTagKey(keyword.value) === tagKey) {
    selectedColor.value = nuevoColor;
  }
  guardarEnStorage();
  renderizarCapasMapa();
};

// Encender o apagar todas las etiquetas
const toggleTodasEtiquetas = (estado) => {
  for (const key of Object.keys(etiquetas.value)) {
    etiquetas.value[key].activa = estado;
  }
  guardarEnStorage();
  renderizarCapasMapa();
};

// Normalizar respuesta cruda de Google Places obteniendo la URL pública (photoUri)
const mapearResultadosGoogle = async (places, localApiKey) => {
  return Promise.all(
    (places || []).map(async (p) => {
      let fotoUrl = "";
      const fotos = p.photos || [];

      if (fotos.length > 0 && fotos[0].name) {
        try {
          const mediaRes = await fetch(
            `https://places.googleapis.com/v1/${fotos[0].name}/media?maxWidthPx=400&skipHttpRedirect=true&key=${localApiKey}`,
          );
          if (mediaRes.ok) {
            const mediaData = await mediaRes.json();
            fotoUrl = mediaData.photoUri || "";
          }
        } catch {
          fotoUrl = "";
        }
      }

      return {
        id: p.id || "",
        name: p.displayName?.text || "Sin name",
        direccion: p.formattedAddress || "Sin dirección",
        telefono: p.internationalPhoneNumber || p.nationalPhoneNumber || "",
        web: p.websiteUri || "",
        maps_url: p.googleMapsUri || "",
        foto: fotoUrl,
        correo: "",
        rating: p.rating ?? null,
        userRatingCount: p.userRatingCount ?? 0,
        categoria:
          p.primaryTypeDisplayName?.text ||
          (p.types && p.types.length > 0 ? p.types[0] : "General"),
        lat: p.location?.latitude ?? null,
        lng: p.location?.longitude ?? null,
      };
    }),
  );
};

// Ejecutar búsqueda, crear/actualizar etiqueta y dibujar recuadro de zona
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

  try {
    let listaFinal = [];

    if (isLocalDev) {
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
            "places.photos",
            "places.location",
            "places.primaryTypeDisplayName",
            "places.types",
            "places.rating",
            "places.userRatingCount",
          ].join(","),
        },
        body: JSON.stringify({
          textQuery: query,
          languageCode: "es",
          locationRestriction: {
            rectangle: {
              low: { latitude: boundsObj.south, longitude: boundsObj.west },
              high: { latitude: boundsObj.north, longitude: boundsObj.east },
            },
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || "Error al consultar Google Places en local");
      }
      listaFinal = await mapearResultadosGoogle(data.places, localKey);
    } else {
      const response = await fetch(props.leadsEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Pin": pin,
        },
        body: JSON.stringify({
          keyword: query,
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
        throw new Error(data.error || `Error del servidor (${response.status})`);
      }

      listaFinal = data.resultados || [];
    }

    const fechaCaptura = obtenerTimestampActual();
    const tagKey = normalizarTagKey(query);

    etiquetas.value[tagKey] = {
      name: query,
      color: selectedColor.value,
      activa: true,
    };

    const itemsConFecha = listaFinal.map((item) => ({
      ...item,
      fecha_consulta: fechaCaptura,
    }));

    consultas.value.unshift({
      id: `${tagKey}_${fechaCaptura}`,
      tagKey,
      termino: query,
      fecha: fechaCaptura,
      bounds: boundsObj,
      resultados: itemsConFecha,
    });

    guardarEnStorage();
    renderizarCapasMapa();
    actualizarColorSugerido();

    if (itemsConFecha.length === 0) {
      errorMsg.value = "No se encontraron coincidencias en el área visible del mapa.";
    }
  } catch (err) {
    errorMsg.value = err.message;
  } finally {
    loading.value = false;
  }
};

// Abrir modal general
const abrirModalGeneral = (tipo) => {
  consultaFiltradaId.value = null;
  filtroOportunidad.value = "todos";
  filtroEstadoCrm.value = "todos";
  searchTableQuery.value = "";
  activeModal.value = tipo;
  menuOpen.value = false;
};

// Exportar leads visibles a Excel
const exportarExcel = () => {
  menuOpen.value = false;
  if (resultadosVisibles.value.length === 0) {
    errorMsg.value = "No hay datos visibles para exportar.";
    return;
  }

  const filas = resultadosVisibles.value.map((d) => {
    const contacto = obtenerEnlaceContacto(d);
    const crm = obtenerCrmItem(d);
    return {
      Etiqueta: d.tagname || "",
      Fecha_Consulta: d.fecha_consulta || "",
      name: d.name,
      Categoria: d.categoria,
      Rating: d.rating || "",
      Resenas: d.userRatingCount || 0,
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
      Estado_Prospeccion: crm.estado,
      Notas: crm.nota,
      Latitud: d.lat,
      Longitud: d.lng,
    };
  });

  const hoja = XLSX.utils.json_to_sheet(filas);
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, "Leads");
  XLSX.writeFile(libro, `leads_google_maps_${obtenerTimestampActual()}.xlsx`);
};

// Exportar e importar respaldo JSON
const exportarRespaldoJson = () => {
  menuOpen.value = false;
  const payload = JSON.stringify(
    {
      version: "2.0",
      exportado: obtenerTimestampActual(),
      etiquetas: etiquetas.value,
      consultas: consultas.value,
      crmData: crmData.value,
    },
    null,
    2,
  );
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `respaldo_leads_inhabi_${obtenerTimestampActual()}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

const dispararImportarJson = () => {
  menuOpen.value = false;
  if (fileInputJson.value) {
    fileInputJson.value.value = "";
    fileInputJson.value.click();
  }
};

const importarRespaldoJson = (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (parsed.etiquetas && parsed.consultas) {
        etiquetas.value = parsed.etiquetas;
        consultas.value = parsed.consultas;
        crmData.value = parsed.crmData || {};
        guardarEnStorage();
        renderizarCapasMapa();
      } else {
        errorMsg.value = "El archivo JSON no tiene una estructura válida de respaldo.";
      }
    } catch {
      errorMsg.value = "Error al leer el archivo JSON de respaldo.";
    }
  };
  reader.readAsText(file);
};

// Limpiar todo el historial
const limpiarConsulta = () => {
  localStorage.removeItem(STORAGE_KEY);
  etiquetas.value = {};
  consultas.value = [];
  crmData.value = {};
  consultaFiltradaId.value = null;
  keyword.value = "";
  errorMsg.value = "";
  activeModal.value = null;
  menuOpen.value = false;
  if (zonesLayer) zonesLayer.clearLayers();
  if (markersLayer) markersLayer.clearLayers();
};

const cerrarMenuExterior = () => {
  menuOpen.value = false;
};

onMounted(async () => {
  window.addEventListener("click", cerrarMenuExterior);

  const leafletModule = await import("leaflet");
  L = leafletModule.default;

  mapInstance = L.map(mapContainer.value).setView(props.initialCenter, props.initialz);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(mapInstance);

  zonesLayer = L.layerGroup().addTo(mapInstance);
  markersLayer = L.layerGroup().addTo(mapInstance);

  cargarDesdeStorage();
  renderizarCapasMapa();
});

onBeforeUnmount(() => {
  window.removeEventListener("click", cerrarMenuExterior);
  if (mapInstance) mapInstance.remove();
});
</script>

<template>
  <div class="leads-view" :style="{ '--header-offset': headerOffset }">
    <!-- Input oculto para importar respaldo JSON -->
    <input
      ref="fileInputJson"
      type="file"
      accept=".json,application/json"
      style="display: none"
      @change="importarRespaldoJson"
    />

    <!-- Barra superior flotante -->
    <header class="floating-controls">
      <div class="top-row">
        <!-- Selector rápido de corredores comerciales -->
        <select
          v-model="selectedCorredor"
          class="corridor-select"
          title="Saltar a zona comercial de Bogotá"
          @change="irACorredor"
        >
          <option v-for="c in CORREDORES_BOGOTA" :key="c.id" :value="c.id">📍 {{ c.name }}</option>
        </select>

        <form class="search-box" @submit.prevent="buscarEnGoogleMaps">
          <input
            v-model="keyword"
            type="text"
            placeholder="Ej. veterinaria, panadería..."
            autocomplete="off"
            @input="actualizarColorSugerido"
          />
          <label class="color-picker-wrap" title="Color de la etiqueta y zona">
            <input v-model="selectedColor" type="color" />
            <span class="color-dot" :style="{ backgroundColor: selectedColor }"></span>
          </label>
          <button type="submit" :disabled="loading">
            {{ loading ? "Buscando..." : "Buscar" }}
          </button>
        </form>

        <!-- Menú desplegable lateral -->
        <div class="dropdown" @click.stop>
          <button type="button" class="dropdown-btn" @click="menuOpen = !menuOpen">
            Opciones ({{ resultadosVisibles.length }}) ▾
          </button>

          <div v-if="menuOpen" class="dropdown-menu">
            <button type="button" @click="abrirModalGeneral('resultados')">
              📋 Mostrar resultados visibles ({{ resultadosVisibles.length }})
            </button>
            <button type="button" @click="abrirModalGeneral('estadisticas')">
              📊 Estadísticas por etiqueta
            </button>
            <button type="button" @click="exportarExcel">📥 Guardar visibles en Excel</button>
            <hr />
            <button type="button" @click="exportarRespaldoJson">💾 Exportar respaldo JSON</button>
            <button type="button" @click="dispararImportarJson">📂 Restaurar respaldo JSON</button>
            <hr />
            <button type="button" class="danger" @click="limpiarConsulta">
              🗑️ Limpiar historial y zonas
            </button>
          </div>
        </div>
      </div>

      <!-- Barra de Etiquetas (Encendido / Apagado y edición de color) -->
      <div v-if="listaEtiquetas.length > 0" class="tags-bar">
        <div class="tags-actions">
          <button type="button" class="mini-toggle" @click="toggleTodasEtiquetas(true)">
            Encender todas
          </button>
          <button type="button" class="mini-toggle" @click="toggleTodasEtiquetas(false)">
            Apagar todas
          </button>
        </div>

        <div class="tags-list">
          <div
            v-for="tag in listaEtiquetas"
            :key="tag.key"
            :class="['tag-chip', { 'tag-chip--off': !tag.activa }]"
            :style="{
              borderColor: tag.color,
              backgroundColor: tag.activa ? tag.color : '#ffffff',
              color: tag.activa ? '#ffffff' : '#444444',
            }"
          >
            <label class="tag-color-edit" title="Cambiar color de etiqueta" @click.stop>
              <input
                type="color"
                :value="tag.color"
                @input="cambiarColorEtiqueta(tag.key, $event.target.value)"
              />
              <span
                class="tag-swatch"
                :style="{ backgroundColor: tag.activa ? '#ffffff' : tag.color }"
              ></span>
            </label>

            <button type="button" class="tag-toggle-btn" @click="toggleEtiqueta(tag.key)">
              <span>{{ tag.name }}</span>
              <span class="tag-count">{{ tag.totalLeads }}</span>
              <span class="tag-state">{{ tag.activa ? "ON" : "OFF" }}</span>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Notificación / Error flotante -->
    <div v-if="errorMsg" class="toast-alert" @click="errorMsg = ''">
      <span>⚠️ {{ errorMsg }}</span>
      <small>(clic para cerrar)</small>
    </div>

    <!-- Indicador de carga -->
    <div v-if="loading" class="loader-pill">Consultando Google Places y trazando zona...</div>

    <!-- Mapa Leaflet en pantalla completa -->
    <div ref="mapContainer" class="map-canvas"></div>

    <!-- Modal: Resultados (de zona clicada o generales) y Estadísticas -->
    <div v-if="activeModal" class="modal-backdrop" @click.self="activeModal = null">
      <div class="modal-card">
        <div class="modal-header">
          <div class="modal-title-group">
            <h2>
              <template v-if="activeModal === 'resultados'">
                <span v-if="consultaActivaDetalle">
                  Zona: <strong>{{ consultaActivaDetalle.termino }}</strong> ({{
                    resultadosFiltradosModal.length
                  }}
                  de {{ resultadosVisibles.length }} leads)
                </span>
                <span v-else>
                  Resultados visibles ({{ resultadosFiltradosModal.length }} de
                  {{ resultadosVisibles.length }})
                </span>
              </template>
              <template v-else> Estadísticas por etiqueta </template>
            </h2>

            <span v-if="consultaActivaDetalle" class="zone-meta">
              Consulta: <code>{{ consultaActivaDetalle.fecha }}</code>
              <button type="button" class="ver-todos-btn" @click="consultaFiltradaId = null">
                Ver todas las etiquetas activas
              </button>
            </span>
          </div>

          <button type="button" class="close-btn" @click="activeModal = null">×</button>
        </div>

        <div class="modal-body">
          <!-- VISTA 1: TABLA DE RESULTADOS + CRM + PLANTILLAS -->
          <template v-if="activeModal === 'resultados'">
            <!-- Barra de filtros comerciales y plantillas de WhatsApp -->
            <div v-if="resultadosVisibles.length > 0" class="crm-toolbar">
              <div class="crm-filters">
                <button
                  type="button"
                  :class="['filter-pill', { active: filtroOportunidad === 'todos' }]"
                  @click="filtroOportunidad = 'todos'"
                >
                  Todos ({{ resultadosVisibles.length }})
                </button>
                <button
                  type="button"
                  :class="['filter-pill', { active: filtroOportunidad === 'whatsapp' }]"
                  @click="filtroOportunidad = 'whatsapp'"
                >
                  💬 Con WhatsApp
                </button>
                <button
                  type="button"
                  :class="['filter-pill', { active: filtroOportunidad === 'sin_web' }]"
                  @click="filtroOportunidad = 'sin_web'"
                >
                  🌐 Sin Sitio Web
                </button>
                <button
                  type="button"
                  :class="['filter-pill', { active: filtroOportunidad === 'con_foto' }]"
                  @click="filtroOportunidad = 'con_foto'"
                >
                  📷 Con Foto
                </button>

                <select v-model="filtroEstadoCrm" class="crm-select">
                  <option value="todos">Estado: Todos</option>
                  <option v-for="est in ESTADOS_CRM" :key="est" :value="est">
                    Estado: {{ est }}
                  </option>
                </select>

                <input
                  v-model="searchTableQuery"
                  type="text"
                  class="crm-search"
                  placeholder="Filtrar name, dirección o nota..."
                />
              </div>

              <div class="template-bar">
                <label>Plantilla WhatsApp:</label>
                <select
                  v-model="selectedTemplateId"
                  class="crm-select"
                  @change="seleccionarPlantilla"
                >
                  <option v-for="tpl in PLANTILLAS_WHATSAPP" :key="tpl.id" :value="tpl.id">
                    {{ tpl.name }}
                  </option>
                </select>
                <input
                  v-model="customTemplateText"
                  type="text"
                  class="template-input"
                  placeholder="Usa {name} y {direccion}..."
                />
              </div>
            </div>

            <p v-if="resultadosVisibles.length === 0" class="empty-msg">
              No hay resultados visibles. Activa al menos una etiqueta o realiza una nueva búsqueda.
            </p>
            <p v-else-if="resultadosFiltradosModal.length === 0" class="empty-msg">
              Ningún lead coincide con los filtros seleccionados.
            </p>
            <div v-else class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Etiqueta</th>
                    <th>Foto</th>
                    <th>name</th>
                    <th>Dirección</th>
                    <th>Contacto (WhatsApp / Fijo)</th>
                    <th>Sitio Web</th>
                    <th>Google Maps</th>
                    <th>Estado CRM</th>
                    <th>Notas</th>
                    <th>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(item, idx) in resultadosFiltradosModal"
                    :key="`${item.id}-${item.fecha_consulta}-${idx}`"
                  >
                    <td>
                      <span class="badge" :style="{ backgroundColor: item.tagColor || '#1a73e8' }">
                        {{ item.tagname }}
                      </span>
                    </td>
                    <td>
                      <a
                        v-if="item.foto"
                        :href="item.foto"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img :src="item.foto" :alt="item.name" class="thumb" loading="lazy" />
                      </a>
                      <div v-else class="no-thumb">Sin foto</div>
                    </td>
                    <td>
                      <strong>{{ item.name }}</strong>
                      <span v-if="item.rating" class="rating-tag">
                        ★ {{ item.rating }} ({{ item.userRatingCount || 0 }})
                      </span>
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
                      <span v-else class="muted">Sin web</span>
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
                      <select
                        :value="obtenerCrmItem(item).estado"
                        class="status-select"
                        @change="actualizarEstadoCrm(item, $event.target.value)"
                      >
                        <option v-for="est in ESTADOS_CRM" :key="est" :value="est">
                          {{ est }}
                        </option>
                      </select>
                    </td>
                    <td>
                      <input
                        type="text"
                        class="note-input"
                        :value="obtenerCrmItem(item).nota"
                        placeholder="Añadir nota..."
                        @change="actualizarNotaCrm(item, $event.target.value)"
                      />
                    </td>
                    <td>
                      <code class="timestamp-cell">{{ item.fecha_consulta || "N/A" }}</code>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>

          <!-- VISTA 2: ESTADÍSTICAS -->
          <template v-else-if="activeModal === 'estadisticas'">
            <p v-if="estadisticas.total === 0" class="empty-msg">
              No hay datos visibles para calcular estadísticas.
            </p>
            <template v-else>
              <div class="stats-grid">
                <div class="stat-box">
                  <span>Total Visibles</span>
                  <strong>{{ estadisticas.total }}</strong>
                </div>
                <div class="stat-box stat-box--wa">
                  <span>Con WhatsApp / Teléfono</span>
                  <strong>{{ estadisticas.conWhatsapp }} / {{ estadisticas.conTelefono }}</strong>
                </div>
                <div class="stat-box stat-box--web">
                  <span>Con Sitio Web</span>
                  <strong>{{ estadisticas.conWeb }}</strong>
                </div>
                <div class="stat-box">
                  <span>Gestionados en CRM</span>
                  <strong>{{ estadisticas.contactados }}</strong>
                </div>
              </div>

              <table>
                <thead>
                  <tr>
                    <th>Etiqueta</th>
                    <th>Cantidad</th>
                    <th>Participación</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="cat in estadisticas.categorias" :key="cat.name">
                    <td>{{ cat.name }}</td>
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
  height: calc(100dvh - var(--header-offset, 0px));
  overflow: hidden;
  font-family:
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
  top: 16px;
  left: 56px;
  right: 16px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}

.top-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
  pointer-events: auto;
}

.corridor-select {
  background: #ffffff;
  color: #202124;
  border: none;
  padding: 12px 14px;
  font-size: 13px;
  font-weight: 600;
  border-radius: 8px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.16);
  cursor: pointer;
  outline: none;
}

.search-box {
  display: flex;
  align-items: center;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.16);
  overflow: hidden;

  input[type="text"] {
    border: none;
    padding: 12px 14px;
    width: 250px;
    font-size: 14px;
    color: #202124;
    outline: none;
  }

  button {
    background: #1a73e8;
    color: #ffffff;
    border: none;
    padding: 12px 20px;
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

.color-picker-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 10px;
  cursor: pointer;

  input[type="color"] {
    position: absolute;
    opacity: 0;
    width: 24px;
    height: 24px;
    cursor: pointer;
  }

  .color-dot {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 2px solid #e0e0e0;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  }
}

.tags-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(6px);
  padding: 8px 12px;
  border-radius: 10px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14);
  width: fit-content;
  max-width: 100%;
  pointer-events: auto;
}

.tags-actions {
  display: flex;
  gap: 6px;
  padding-right: 8px;
  border-right: 1px solid #e0e0e0;
}

.mini-toggle {
  background: #f1f3f4;
  border: none;
  color: #3c4043;
  font-size: 11px;
  font-weight: 600;
  padding: 5px 9px;
  border-radius: 6px;
  cursor: pointer;

  &:hover {
    background: #e2e6ea;
  }
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-chip {
  display: inline-flex;
  align-items: center;
  border: 2px solid;
  border-radius: 20px;
  padding: 2px 10px 2px 6px;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.18s ease;

  &--off {
    opacity: 0.65;
  }
}

.tag-color-edit {
  position: relative;
  display: inline-flex;
  align-items: center;
  margin-right: 6px;
  cursor: pointer;

  input[type="color"] {
    position: absolute;
    opacity: 0;
    width: 14px;
    height: 14px;
    cursor: pointer;
  }

  .tag-swatch {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 1px solid rgba(0, 0, 0, 0.25);
  }
}

.tag-toggle-btn {
  background: none;
  border: none;
  color: inherit;
  font: inherit;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 2px 0;
}

.tag-count {
  background: rgba(0, 0, 0, 0.16);
  padding: 1px 6px;
  border-radius: 10px;
  font-size: 11px;
}

.tag-state {
  font-size: 10px;
  letter-spacing: 0.4px;
  opacity: 0.85;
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
    min-width: 250px;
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
  max-width: 1280px;
  max-height: 88vh;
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

.modal-title-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.zone-meta {
  font-size: 12px;
  color: #5f6368;
  display: flex;
  align-items: center;
  gap: 10px;
}

.ver-todos-btn {
  background: #e8f0fe;
  color: #1967d2;
  border: none;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: #d2e3fc;
  }
}

.modal-body {
  padding: 20px 24px;
  overflow-y: auto;
}

.crm-toolbar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: #f8f9fa;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  margin-bottom: 16px;
}

.crm-filters,
.template-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.filter-pill {
  background: #ffffff;
  color: #3c4043;
  border: 1px solid #dadce0;
  padding: 5px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;

  &.active {
    background: #1a73e8;
    color: #ffffff;
    border-color: #1a73e8;
  }
}

.crm-select,
.crm-search,
.template-input,
.status-select,
.note-input {
  border: 1px solid #dadce0;
  border-radius: 6px;
  padding: 5px 10px;
  font-size: 12px;
  color: #202124;
  background: #ffffff;
  outline: none;

  &:focus {
    border-color: #1a73e8;
  }
}

.crm-search {
  min-width: 210px;
}

.template-input {
  flex: 1;
  min-width: 240px;
}

.note-input {
  width: 140px;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th,
  td {
    padding: 10px 10px;
    text-align: left;
    border-bottom: 1px solid #eeeeee;
  }

  th {
    background: #f8f9fa;
    font-weight: 600;
    white-space: nowrap;
  }
}

.thumb {
  width: 68px;
  height: 50px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid #e0e0e0;
  display: block;
}

.no-thumb {
  width: 68px;
  height: 50px;
  background: #f1f3f4;
  color: #80868b;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
}

.rating-tag {
  display: inline-block;
  margin-left: 6px;
  font-size: 11px;
  font-weight: 600;
  color: #b45309;
}

.sub-cat {
  display: block;
  font-size: 12px;
  color: #666666;
}

.timestamp-cell {
  font-size: 11px;
  color: #5f6368;
}

.muted {
  color: #999999;
  font-size: 12px;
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
