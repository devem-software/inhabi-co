<template>
  <div class="view--clean">
    <AppNavClean
      :cotizar="cotizar"
      :badge="badge" />
    <main :class="['section', $slots.contact ? 'contact' : '']">
      <header class="section__head">
        <span class="section__head-eyebrow">
          <slot name="eyebrow" />
        </span>
        <h1 class="section__head-title">
          <slot name="title" />
        </h1>
      </header>

      <nav
        v-if="$slots.breadcrumbs"
        class="section__breadcrumbs">
        <slot name="breadcrumbs" />
      </nav>

      <section class="section__content">
        <slot name="content" />
      </section>

      <footer
        v-if="$slots.contact"
        class="section__contact">
        <slot name="contact" />
      </footer>
    </main>
  </div>
</template>

<script setup>
import AppNavClean from '@/components/AppNavClean.vue'
defineProps({
  badge: {
    type: String,
    default: null,
  },
  cotizar: {
    type: Boolean,
    default: true,
  },
})
</script>

<style scoped lang="scss">
.view--clean {
  color: var(--cream, #f3f0e9);
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.section {
  width: 100%;
  margin: 0 auto;
  padding: 4rem clamp(20px, 4vw, 56px) 1rem clamp(20px, 4vw, 56px);
  flex: 1;
  height: calc(100vh - 5rem);
  display: flex;
  flex-direction: column;

  &__head {
    display: flex;
    flex-direction: column;

    &-eyebrow {
      color: var(--ink-soft-accent, blue);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-top: 1rem;
    }

    &-title {
      font-family: var(--font-cursive);
      font-size: clamp(40px, 5.4vw, 88px);
      font-weight: 300;
      letter-spacing: -0.01em;
      line-height: 1;
      color: var(--light);
      margin: 0.125rem 0 0 0;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid var(--ink-soft-accent);
    }
  }

  &__breadcrumbs {
    margin: 1rem 0;
  }
  &__content {
  }
  &__contact {
    position: absolute;
    bottom: 1rem;
    right: 1rem;
    z-index: 60;
  }
}
.contact {
  padding-bottom: 5rem;
}
</style>
