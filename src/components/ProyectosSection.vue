<script setup>
import { computed } from 'vue'
import { t, store, currentTipo } from '@/composables/useInhabiStore.js'
import HeroCard from '@/components/HeroCard.vue'
</script>

<template>
  <div
    id="proyectos"
    class="section light">
    <div class="head">
      <p class="eyebrow">{{ t.nav.proyectos }}</p>
      <h2 class="title">{{ t.proy.eyebrow }}</h2>
    </div>

    <div class="grid-cuadrado mt-48">
      <router-link
        v-for="(p, index) in currentTipo"
        :key="index"
        :to="`/proyectos/${index}`"
        class="project-link-wrapper">
        <HeroCard
          :image="'/' + p.img"
          :title="p.label"
          :description="p.description" />
      </router-link>
    </div>
  </div>
</template>

<style scoped>

.mt-48 {
  margin-top: 48px;
}

.grid-cuadrado {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  gap: 2rem;
}

.project-link-wrapper {
  text-decoration: none;
  display: block;
}
</style>
