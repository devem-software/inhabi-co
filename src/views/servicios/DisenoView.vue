<template>
  <CleanLayout badge="diseño">
    <template #eyebrow>Visualiza el potencial de tu espacio</template>
    <template #title>Inhabi - Diseño</template>
    <template #content> </template>
  </CleanLayout>
</template>

<script setup>
import CleanLayout from '@/layouts/CleanLayout.vue'
import { usePageSeo } from '@/composables/usePageSeo.js'
usePageSeo({
  title: 'Inhabi - Diseño',
  description:
    'Cotiza tu proyecto de diseño con Inhabi, acompañanos para renovar tu hogar, oficina o apartamento. Descubre con nuestro equipo de profesionales el potencial de tu espacio y transforma tu entorno con estilo y funcionalidad.',
  image: 'servicios-diseno.png',
  keywords: 'diseño, profesional, oficina, apartamento, hogar, Inhabi, cotización, diseño de interiores',
})
</script>
