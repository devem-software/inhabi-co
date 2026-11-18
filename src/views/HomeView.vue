<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { t, WA, LOGOS } from '@/composables/useInhabiStore'

import IntroLoader from '@/components/IntroLoader.vue'
import AppNav from '@/components/AppNav.vue'
import HeroCinematic from '@/components/HeroCinematic.vue'
import EstudioSection from '@/components/EstudioSection.vue'
import ProyectosSection from '@/components/ProyectosSection.vue'
import ServiciosSection from '@/components/ServiciosSection.vue'
import AppFooter from '@/components/AppFooter.vue'
import MarqueeSection from '@/components/MarqueeSection.vue'
import ContactButton from '@/components/atoms/ContactButton.vue'

// SEO para HOME
import { usePageSeo } from '@/composables/usePageSeo.js'

usePageSeo({
  title: 'Inhabi | Diseño de Interiores, Arquitectura y Remodelación en Bogotá',
  description:
    'Transformamos espacios con diseño de interiores, arquitectura, construcción y remodelación integral de apartamentos VIS y residenciales en Bogotá. ¡Cotiza tu proyecto con Inhabi!',
  image: 'inhabi-home.jpg',
  keywords: 'Inhabi, diseño de interiores, arquitectura, remodelación de apartamentos, acabados VIS, renovación integral, construcción, Bogotá',
})

/* Control del intro de la página */
const STORAGE_INTRO_KEY = 'inhabi_intro_show'

// Iniciamos en false por defecto para evitar errores en Node.js (SSG)
const showIntro = ref(false)

const introOn = computed(() => showIntro.value)
const heroDelay = computed(() => (showIntro.value ? '1s' : '0s'))

const handleIntroDone = () => {
  showIntro.value = false
  // Guardar marca para no volver a mostrarlo en la sesión actual
  if (typeof window !== 'undefined') {
    sessionStorage.setItem(STORAGE_INTRO_KEY, 'true')
  }
}

/* ── Scroll del nav & Verificación de Client-Side ──────────────── */
const scrolled = ref(false)
const onScroll = () => {
  scrolled.value = window.scrollY > 120
}

onMounted(() => {
  // Comprobamos el sessionStorage solo cuando ya estamos en el navegador
  // const hasSeenIntro = sessionStorage.getItem(STORAGE_INTRO_KEY) === 'true'
  // showIntro.value = !hasSeenIntro
  showIntro.value = true

  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', onScroll)
  }
})

const waHello = computed(() => `https://wa.me/${WA}?text=${encodeURIComponent(t.value.hola)}`)
</script>

<template>
  <div style="background: #12110e; color: #f3f0e9; min-height: 100vh; overflow-x: clip">
    <IntroLoader
      v-if="showIntro"
      @done="handleIntroDone" />

    <AppNav :scrolled="scrolled" />

    <HeroCinematic
      :delay="heroDelay"
      :intro-on="introOn" />

    <MarqueeSection
      :images="LOGOS"
      :duration="300"
      :repeat="10"
      :gap="16" />
    <ProyectosSection />

    <ServiciosSection />
    <EstudioSection />
    <AppFooter />

    <ContactButton :message="waHello" />
  </div>
</template>
