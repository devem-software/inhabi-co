<template>
  <div :class="['ambient', customClass, count !== 0 ? 'active' : '']">
    <div class="ambient__title">
      <AppIcon
        :icon="label"
        class="ambient__title_icon"
        :size="sizeIcon" />
      <div class="ambient__title_label">{{ label }}</div>
      <div class="ambient__title_count">{{ count }}</div>
    </div>
    <div class="ambient__actions">
      <AppIcon
        icon="plus"
        @click="increment"
        :size="sizeIcon"
        class="ambient__actions_action" />
      <AppIcon
        icon="minus"
        @click="decrement"
        :size="sizeIcon"
        class="ambient__actions_action" />
    </div>
  </div>
</template>
<script setup>
import AppIcon from '@/components/atoms/AppIcons.vue'

defineProps({
  label: { type: String, default: null },
  sizeIcon: {
    type: Number,
    default: 18,
  },
  customClass: { type: String, default: null },
})

const count = defineModel('count', { type: Number, default: 0 })

const increment = () => (count.value < 10 ? count.value++ : 10)
const decrement = () => (count.value > 0 ? count.value-- : 0)
</script>

<style scoped lang="scss">
.ambient {
  --color-text: var(--ink-muted);
  &.active {
    --color-text: var(--accent);
    --box-shadow: 0 0 0.5rem 0 var(--accent);
  }
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  &__actions {
    height: 3rem;
    display: flex;
    justify-content: center;
    align-items: center;
    color: var(--dark-hover);
    cursor: pointer;
    border-radius: 1rem;
    overflow: hidden;
    gap: 0.125rem;
    &_action {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100%;
      background: var(--light);
      width: 4rem;
      padding: 0.5rem;
      &:deep(path) {
        fill: var(--dark-hover);
      }
    }
  }
  &__title {
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 100%;
    height: 100%;
    border-radius: 1rem;
    border: 1px solid var(--color-text);
    box-shadow: var(--box-shadow, none);
    &_icon {
      width: 5rem;
      height: 3rem;
      display: flex;
      justify-content: stretch;
      align-items: stretch;
      padding: 0.5rem;
      &:deep(path) {
        fill: var(--color-text);
      }
    }
    &_label {
      display: flex;
      flex: 1;
      font-family: var(--font-cursive);
      font-size: clamp(1rem, 3vw, 2rem);
      text-transform: capitalize;
      width: 100%;
      height: 100%;
      justify-content: center;
      align-items: center;
      color: var(--color-text);
    }
    &_count {
      flex: 1;
      display: flex;
      height: 100%;
      width: 3rem;
      justify-content: center;
      align-items: center;
      color: var(--light);
      font-weight: 700;
      font-size: 1.5rem;
    }
  }
}
</style>
