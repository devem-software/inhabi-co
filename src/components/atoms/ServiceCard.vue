<template>
  <div
    v-for="s in serviciosList"
    :key="s.id"
    class="card servicio-card"
    :id="s.id">
    <!-- Imagen -->
    <div class="card__media servicio-card__media">
      <img
        :src="IMG(`/servicios/${s.img}`)"
        :alt="s.title"
        loading="lazy" />
      <span class="servicio-card__num">{{ s.n }}</span>
    </div>

    <!-- Cuerpo -->
    <div class="card__body servicio-card__body">
      <div class="servicio-card__head">
        <h3 class="card__title">{{ s.title }}</h3>
      </div>
      <span class="card__kw">{{ s.kw }}</span>
      <p class="card__desc">{{ s.d }}</p>

      <!-- Lista de entregables -->
      <ul class="servicio-card__list">
        <li
          v-for="item in s.list"
          :key="item">
          <span
            class="servicio-card__dot"
            aria-hidden="true"></span>
          {{ item }}
        </li>
      </ul>
    </div>
  </div>
</template>
<script setup>
defineProps({
  image: {
    type: String,
    default: null,
  },
  title: {
    type: String,
    default: 'Title',
  },
  tags: {
    type: String,
    default: null,
  },
  description: {
    type: String,
    default: null,
  },
  services: {
    type: Object,
    defaul: new Object(),
  },
})
</script>
<style lang="scss" scoped>
.card {
  &__service {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--dark);
    border-radius: 0.5rem;
    border: 1px solid var(--dark-hover);
    transition: all 0.2s ease-in-out;
    &:hover {
      border-color: var(--light);
      transform: translateY(-0.125rem);
    }
    &_media {
      position: relative;
      aspect-ratio: 16/9;
      overflow: hidden;
    }
  }
}
</style>
