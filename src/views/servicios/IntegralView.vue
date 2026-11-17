<template>
  <CleanLayout badge="renovar">
    <template #eyebrow>Descubre el potencial de tu espacio</template>
    <template #title>Inhabi - Renovación Integral</template>
    <template #content> </template>
  </CleanLayout>
</template>

<script setup>
import CleanLayout from '@/layouts/CleanLayout.vue'
import { usePageSeo } from '@/composables/usePageSeo.js'
usePageSeo({
  title: 'Inhabi - Renovación Integral',
  description:
    'Cotiza tu proyecto de renovación integral con Inhabi. Acompáñanos a renovar tu hogar, oficina o apartamento; descubre con nuestro equipo de profesionales el potencial de tu espacio y transforma tu entorno con estilo y funcionalidad.',
  image: 'servicios-renovacion.png',
  keywords: 'renovación, remodelación integral, diseño, profesional, oficina, apartamento, hogar, Inhabi, cotización, diseño de interiores',
})
</script>
