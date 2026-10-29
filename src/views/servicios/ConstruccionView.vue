<template>
  <CleanLayout badge="Constructor">
    <template #content>
      <h1></h1>
    </template>
    <template #contact> </template>
  </CleanLayout>
</template>
<script setup>
import CleanLayout from '@/layouts/CleanLayout.vue'
import { usePageSeo } from '@/composables/usePageSeo.js'
usePageSeo({
  title: 'Inhabi - Construcción',
  description:
    'Quieres empezar un nuevo sueño?, contactanos y te ayudaremos a construir tu proyecto de vivienda, oficina o apartamento. Nuestro equipo de profesionales te acompañará en cada paso del proceso de construcción, asegurando que tu proyecto se realice con calidad y eficiencia.',
  image: 'servicios-construccion.jpg',
  keywords: 'construcción, profesional, oficina, apartamento, hogar, Inhabi, cotización, diseño de interiores',
})
</script>
