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
  title: 'Inhabi - Consultoría',
  description: '¿Vas a recibir un apartamento VIS y no sabes por dónde empezar? Te acompañamos a recibir tu apartamento y a verificar que cumpla con lo que te prometieron; te ayudamos a tomar decisiones de diseño y a planificar tu proyecto de remodelación o renovación integral.',
  image: 'servicios-consultoria.jpg',
  keywords: 'consultoría, diseño, remodelación, funcional, moderno, acogedor, Inhabi, cotización, diseño de interiores',
})
</script>
