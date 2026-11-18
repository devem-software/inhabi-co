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
  title: 'Inhabi - Construcción de Vivienda y Oficinas',
  description:
    '¿Quieres empezar un nuevo sueño? Contáctanos y te ayudaremos a hacer realidad tu proyecto de vivienda, oficina o apartamento. Nuestro equipo de profesionales te acompañará en cada etapa de la obra, garantizando calidad y eficiencia.',
  image: 'servicios-construccion.jpg',
  keywords: 'construcción, arquitectura, oficina, apartamento, vivienda, Inhabi, cotización, diseño de interiores, Bogotá',
})
</script>
