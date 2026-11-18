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
  title: 'Inhabi - Renovación y Remodelación Integral en Bogotá',
  description:
    'Cotiza tu proyecto de renovación integral con Inhabi. Te acompañamos a transformar tu hogar, oficina o apartamento con diseño, estilo y funcionalidad.',
  image: 'servicios-renovacion.png',
  keywords: 'renovación, remodelación integral, diseño de interiores, oficina, apartamento, hogar, Inhabi, cotización, Bogotá',
})
</script>
