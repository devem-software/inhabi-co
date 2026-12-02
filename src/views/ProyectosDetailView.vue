<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'

import { URLS_POR_MODO, store, t, IMG } from '@/composables/useInhabiStore.js'
import { usePageSeo } from '@/composables/usePageSeo.js'
import { useUtilSlug } from '@/composables/useInhabiUtils.js'

import AppNavClean from '@/components/AppNavClean.vue'
import AppBreadcrumbs from '@/components/AppBreadcrumbs.vue'
import ContactButton from '@/components/atoms/ContactButton.vue'
import SocialShare from '@/components/molecules/SocialShare.vue'

const route = useRoute()
const categoria = computed(() => route.params.categoria)
const proyectoSlug = computed(() => route.params.proyecto)

const link = `${URLS_POR_MODO.production}proyectos/${categoria.value}/${proyectoSlug.value}.html`

const showBreadcrumbs = computed(() => route.name !== 'home')

// 1. Carga de archivos JSON
const archivosProyectos = import.meta.glob('@/data/proyectos/*.json', {
  eager: true,
  import: 'default',
})

// 2. Computed robusto para encontrar el proyecto
const proyecto = computed(() => {
  const idioma = store.lang || 'es'

  // Intentar encontrar el archivo JSON del idioma activo
  const archivo =
    archivosProyectos[`/src/data/proyectos/${idioma}.json`] ||
    archivosProyectos[`./src/data/proyectos/${idioma}.json`] ||
    archivosProyectos[`@/data/proyectos/${idioma}.json`] ||
    Object.values(archivosProyectos).find((v) => v?.proyectos)

  if (!archivo?.proyectos) {
    console.error('[ProyectosDetailView] No se encontró el archivo JSON o no tiene proyectos')
    return null
  }

  // ✅ Buscar el proyecto cuyo slug coincida con la URL
  const slugBuscado = proyectoSlug.value ? proyectoSlug.value.toLowerCase() : ''

  return (
    archivo.proyectos.find((p) => {
      const slugProyecto = useUtilSlug(p.titulo).toLowerCase()
      return slugProyecto === slugBuscado
    }) || null
  )
})

// 3. SEO Reactivo y Seguro (Sin acceder a .value prematuramente)
usePageSeo({
  title: computed(() =>
    proyecto.value ? `${proyecto.value.titulo} | Proyectos Inhabi` : 'Proyecto no encontrado | Inhabi',
  ),
  description: computed(() =>
    proyecto.value
      ? `Conoce el proyecto ${proyecto.value.titulo} (${proyecto.value.intervencion || 'Diseño e interiorismo'}). Un espacio transformado por Inhabi con altos estándares de calidad y acabados arquitectónicos en Bogotá.`
      : 'Explora nuestros proyectos de arquitectura, remodelación y diseño de interiores en Bogotá con Inhabi.',
  ),
  keywords: computed(() =>
    proyecto.value
      ? `${proyecto.value.titulo}, ${proyecto.value.intervencion || 'diseño de interiores'}, proyectos Inhabi, remodelación, arquitectura, Bogotá`
      : 'proyectos Inhabi, arquitectura, remodelación, diseño de interiores, Bogotá',
  ),
  type: 'CreativeWork',
  image: computed(() => (proyecto.value?.imagenes?.[0] ? `${proyecto.value.imagenes[0]}.jpg` : 'inhabi-proyectos.jpg')),
  url: computed(() => `/proyectos/${categoria.value || ''}/${useUtilSlug(proyectoSlug.value)}`.replace(/\/+/g, '/')),
  review: computed(() => {
    if (!proyecto.value?.resena || !proyecto.value?.cliente) return undefined
    return {
      rating: 5,
      author: proyecto.value.cliente,
      authorType: 'Person',
      body: proyecto.value.resena,
    }
  }),
})

// --- LÓGICA DEL CARRUSEL ---
const currentImgIndex = ref(0)

// Reiniciar el índice si cambia el proyecto (al navegar entre proyectos)
watch(proyecto, () => {
  currentImgIndex.value = 0
})

const prevImage = () => {
  if (!proyecto.value?.imagenes) return
  const total = proyecto.value.imagenes.length
  currentImgIndex.value = (currentImgIndex.value - 1 + total) % total
}

const nextImage = () => {
  if (!proyecto.value?.imagenes) return
  const total = proyecto.value.imagenes.length
  currentImgIndex.value = (currentImgIndex.value + 1) % total
}
</script>

<template>
  <div
    class="detail-page"
    v-if="proyecto">
    <!-- Header temático fijo -->
    <AppNavClean cotizar />

    <main class="container detail-content section">
      <AppBreadcrumbs
        v-if="showBreadcrumbs"
        class="breads" />
      <SocialShare :url="link" />
      <!-- Título principal compacto -->
      <h1 class="project-title">{{ proyecto.titulo }}</h1>

      <!-- Layout en dos columnas adaptado a 100vh -->
      <div class="detail-grid">
        <!-- Izquierda: Carrusel interactivo -->
        <div class="gallery-col">
          <div class="carousel-track">
            <img
              :src="IMG(proyecto.imagenes[currentImgIndex])"
              :alt="`${proyecto.titulo} - ${currentImgIndex + 1}`" />

            <!-- Controles superpuestos en el carrusel -->
            <div
              class="carousel-ctrls"
              v-if="proyecto.imagenes.length > 1">
              <span
                class="carousel-ctrls__ctrl"
                @click="prevImage"
                aria-label="Anterior"></span>
              <span class="counter">{{ currentImgIndex + 1 }} / {{ proyecto.imagenes.length }}</span>
              <span
                class="carousel-ctrls__ctrl"
                @click="nextImage"
                aria-label="Siguiente"></span>
            </div>
          </div>
        </div>

        <!-- Derecha: Información y Reseña -->
        <div class="info-col">
          <div class="info-box">
            <span class="eyebrow">{{ t.proy.inter }}</span>
            <p class="body-text">{{ proyecto.intervencion }}</p>
          </div>
          <div class="info-box">
            <span class="eyebrow">{{ proyecto.uso }}</span>
            <p class="body-text">Area construida: {{ proyecto.area.construida }}</p>
            <p class="body-text">Area privada: {{ proyecto.area.privada }}</p>
          </div>

          <div class="info-box">
            <span class="eyebrow">{{ proyecto.tipo }}</span>
            <p class="body-text">Localizacion: {{ proyecto.ubicacion }}</p>
          </div>

          <div
            class="info-box"
            v-if="proyecto.resena">
            <span class="eyebrow">{{ t.proy.resena }}</span>
            <blockquote class="review-box">{{ proyecto.resena }}</blockquote>
          </div>
        </div>
      </div>
    </main>
  </div>

  <div
    class="detail-page not-found"
    v-else>
    <div
      class="container"
      style="text-align: center; padding-top: 150px">
      <h2>Proyecto no encontrado</h2>
      <router-link
        to="/proyectos/vivienda"
        class="nav-cta"
        style="display: inline-block; margin-top: 20px"
        >Ver proyectos</router-link
      >
    </div>
  </div>
  <ContactButton :message="t.hola" />
</template>

<style scoped lang="scss">
/* ============================================================
   MIXINS TIPOGRÁFICOS
   ============================================================ */
@mixin mono-label($size: 11px, $weight: 500, $tracking: 0.16em) {
  font-family: var(--font-mono);
  font-size: $size;
  font-weight: $weight;
  line-height: 1;
  letter-spacing: $tracking;
  text-transform: uppercase;
}

/* ============================================================
   DETAIL PAGE
   ============================================================ */
.detail-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow-y: auto;
  background: var(--light);
  color: var(--dark);
  padding-top: 4rem;
  padding-bottom: 4rem;
}

/* ============================================================
   PAGE NAV
   ============================================================ */
.page-nav {
  position: relative;
  z-index: 60;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem clamp(20px, 4vw, 56px);
  background: rgba(18, 17, 14, 0.88);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(243, 240, 233, 0.1);
}

/* ============================================================
   CONTAINER
   ============================================================ */
.container {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0.5rem clamp(20px, 4vw, 56px);
  box-sizing: border-box;
}

.project-title {
  width: 100%;
  margin: 0 0 20px 0;
  padding-bottom: 16px;
  font-family: 'Instrument Serif', serif;
  font-weight: 400;
  font-size: clamp(28px, 4vw, 56px);
  line-height: 1;
  color: var(--ink-dark);
}

/* ============================================================
   DETAIL GRID
   ============================================================ */
.detail-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  width: 100%;
  max-width: 100%;
  margin-bottom: auto;
}

/* ---------- Carrusel ---------- */
.gallery-col {
  width: 100%;
}

.carousel-track {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  max-height: 45vh;
  overflow: hidden;
  background: #1b1a16;
  border-radius: 1rem;
  box-shadow:0 1rem .5rem -1rem black;

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.carousel-ctrls {
  position: absolute;
  right: 1rem;
  bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 7rem;
  height: 2rem;
  padding: 0 0.25rem;
  background: color-mix(in srgb, var(--ink-muted), transparent);
  backdrop-filter: blur(0.5rem);
  border-radius: 2rem;

  &__ctrl {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 1.5rem;
    font-size: 2rem;
    background: var(--dark);
    border-radius: 2rem;
    cursor: pointer;
    &::before {
      content: '';
      display: block;
      width: 0;
      height: 0;

      /* triángulo apuntando hacia abajo ▼ */
      border-left: 0.4rem solid transparent;
      border-right: 0.4rem solid transparent;
      border-top: 0.5rem solid var(--light);
    }
    &:nth-child(1) {
      &::before {
        margin-right: 2px;
        transform: rotate(90deg);
      }
    }
    &:nth-child(3) {
      &::before {
        margin-left: 2px;
        transform: rotate(-90deg);
      }
    }
  }

  .counter {
    @include mono-label($weight: 500);
    color: var(--ink-dark);
  }
}

/* ---------- Info ---------- */
.info-col {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
}

.eyebrow {
  @include mono-label($size: 10px, $tracking: 0.2em);
  display: block;
  margin-bottom: 6px;
  color: var(--ink-dark);
}

.body-text {
  margin: 1rem 0;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.5;
  color: var(--dark);
}

.review-box {
  margin: 0;
  padding-left: 1rem;
  border-left: 4px solid var(--ink-accent);
  font-family: var(--font-cursive);
  font-size: 1.25rem;
  line-height: 1.3;
  color: var(--ink-dark);
}

/* ============================================================
   BREADCRUMBS
   ============================================================ */
.breads {
  margin: 0 0 0rem 0;
}

/* ============================================================
   RESPONSIVE — Laptop (2 columnas)
   ============================================================ */
@media (min-width: 1024px) {
  .detail-grid {
    grid-template-columns: 1.2fr 1fr;
    gap: 48px;
    align-items: flex-start;
  }

  .carousel-track {
    max-height: 55vh;
  }
}
</style>
