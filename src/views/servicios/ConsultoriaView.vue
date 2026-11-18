<template>
  <CleanLayout badge="Consultor">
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
  title: 'Inhabi - Consultoría y Recibo de Apartamentos VIS',
  description:
    '¿Vas a recibir un apartamento VIS y no sabes por dónde empezar? Te acompañamos en la entrega, verificamos acabados y planificamos tu proyecto de diseño y remodelación integral en Bogotá.',
  image: 'servicios-consultoria.jpg',
  keywords: 'consultoría, recibo de apartamento VIS, diseño de interiores, remodelación, renovación integral, Inhabi, cotización, Bogotá',
})
</script>
