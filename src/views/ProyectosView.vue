<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { t, currentProyectos } from '@/composables/useInhabiStore.js'
import { useInhabiMetrics } from '@/composables/useInhabiMetrics'

import CleanLayout from '@/layouts/CleanLayout.vue'
import AppBreadcrumbs from '@/components/AppBreadcrumbs.vue'
import HeroCard from '@/components/HeroCard.vue'
import ContactButton from '@/components/atoms/ContactButton.vue'
import AppMetrics from '@/components/AppMetrics.vue'
import { useUtilSlug } from '@/composables/useInhabiUtils'

const route = useRoute()
// Si la ruta es solo /proyectos, categoriaActual será una cadena vacía ""
const categoriaActual = computed(() => route.params.categoria || '')

const showBreadcrumbs = computed(() => route.name !== 'home')

const data = currentProyectos()

// Extraer categorías únicas de forma dinámica desde los datos
const categoriasDisponibles = computed(() => [...new Set(data.value.proyectos.map((p) => p.tipo))])

// Filtrar proyectos según si hay una categoría seleccionada en la URL o no
const proyectosFiltrados = computed(() => {
  if (!categoriaActual.value) {
    return data.value.proyectos // Si estamos en /proyectos, muestra todos
  }
  return data.value.proyectos.filter((p) => p.tipo.toLowerCase() === categoriaActual.value.toLowerCase())
})

const { experiencia, cantidadProyectos, metrosPorCategoria, metrosTotales, ciudades, cantidadCiudades, stats } = useInhabiMetrics(data)

const values = computed(() => [
  `+${experiencia.value} años`,
  `${metrosTotales.value.toLocaleString()} <span style="color:var(--ink-soft-accent); font-size:.75em">m<sup>2</sup></span>`,
  cantidadProyectos.value,
  cantidadCiudades.value,
])

const labels = ['Cumpliendo', 'Intervenidos', 'Proyectos', 'Ciudades']

// SEO para HOME
import { usePageSeo } from '@/composables/usePageSeo.js'

usePageSeo({
  title: 'Inhabi - Portafolio de Proyectos de Arquitectura y Remodelación',
  description:
    'La satisfacción de nuestros clientes respalda nuestra calidad. Explora el portafolio de proyectos de diseño, construcción y remodelación entregados por Inhabi en Bogotá.',
  image: 'inhabi-proyectos.jpg',
  keywords: 'proyectos Inhabi, portafolio de remodelación, arquitectura, diseño de interiores, apartamentos VIS, renovación integral, Bogotá',
})
</script>

<template>
  <CleanLayout badge="proyectos">
    <template #eyebrow>{{ t.nav.proyectos }}</template>
    <template #title>Arquitectura que genera valor.</template>
    <template #breadcrumbs>
      <AppBreadcrumbs
        v-if="showBreadcrumbs"
        class="breads" />
    </template>
    <template #content>
      <AppMetrics
        class="section__metrics"
        :values="values"
        :labels="labels" />
      <div class="filter-bar">
        <router-link
          to="/proyectos"
          class="btn btn__small"
          :class="{ active: !categoriaActual }">
          Todos
        </router-link>
        <router-link
          v-for="cat in categoriasDisponibles"
          :key="cat"
          :to="`/proyectos/${cat.toLowerCase()}`"
          class="btn btn__small btn__outline"
          :class="{ btn__outline_light: categoriaActual.toLowerCase() === cat.toLowerCase() }">
          {{ cat }}
        </router-link>
      </div>
      <div class="proyectos">
        <HeroCard
          class="proyectos__proyecto"
          v-for="(p, index) in proyectosFiltrados"
          :key="index"
          :image="p.imagenes[0]"
          :title="p.titulo"
          :link="`/proyectos/${p.tipo.toLowerCase()}/${useUtilSlug(p.titulo)}`"
          labelLink="VER PROYECTO"
          :tag="p.tipo" />
      </div>
      <div
        v-if="proyectosFiltrados.length === 0"
        class="empty-state">
        <p>No hay proyectos disponibles en esta categoría actualmente.</p>
      </div>
    </template>
    <template #contact>
      <ContactButton :message="encodeURIComponent(t.hola)" />
    </template>
  </CleanLayout>
</template>

<style scoped lang="scss">
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 2rem 0;
}

.proyectos {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: space-around;
  &__proyecto {
    transition: all 0.3s ease;
    max-width: 30rem;
    min-width: 15rem;
    flex: 0 1 40rem;

  }
}

</style>
