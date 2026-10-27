<template>
  <div class="network">
    <a
      v-for="(n, i) in NETWORK"
      :key="i"
      :href="`https://www.${n.social}/${n.user}`"
      target="_blank"
      class="network__item">
      <SocialIcons
        :social="n.icon"
        :size="32"
        fill="var(--ink-soft-accent)" />
    </a>
  </div>
</template>
<script setup>
import { NETWORK } from '@/composables/useInhabiStore'
import SocialIcons from './atoms/SocialIcons.vue'
</script>
<style scoped lang="scss">
.network {
  display: flex;
  flex-direction: row;
  gap: 0.5rem;
  &__item {
    width: 2.25rem;
    height: 2.25rem;
    overflow: hidden;
    padding: 0.125rem;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 0.5rem;
    &:hover {
      :deep(.svg__wrapper) {
        fill: var(--llight);
      }
    }
  }
}
</style>
