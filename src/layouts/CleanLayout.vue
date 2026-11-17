<template>
  <div class="view--clean">
    <AppNavClean
      :cotizar="cotizar"
      :badge="badge" />
    <main :class="['section', $slots.contact ? 'contact' : '', theme == 'dark' ? 'dark' : 'light']">
      <header class="section__head">
        <span class="section__head-eyebrow">
          <slot name="eyebrow" />
        </span>
        <h1 class="section__head-title">
          <slot name="title" />
        </h1>
        <p class="section_head-subtitle">
          <slot name="subtitle"/>
        </p>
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
  theme: {
    type: String,
    default: 'dark',
    validator: (theme) => ['dark', 'light'].includes(theme),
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

  --color-text-eyebrow: var(--ink-soft-accent);
  --colot-text-title: var(--light)
  width: 100%;
  margin: 0 auto;
  padding: 4rem clamp(20px, 4vw, 56px) 1rem clamp(20px, 4vw, 56px);
  flex: 1;
  height: calc(100vh - 5rem);
  display: flex;
  flex-direction: column;
  &.light{
    --color-text-eyebrow:var(--ink-dark);
    --color-text-title:var(--dark-hover);
  }

  &__head {
    display: flex;
    flex-direction: column;

    &-eyebrow {
      color: var(--color-text-eyebrow);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-top: 1rem;
      font-weight: 500;
    }

    &-title {
      font-family: var(--font-cursive);
      font-size: clamp(40px, 5.4vw, 88px);
      font-weight: 300;
      letter-spacing: -0.01em;
      line-height: 1;
      color: var(--color-text-title);
      margin: 0.25rem 0 0 0;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid var(--ink-soft-accent);
    }
  }

  &__breadcrumbs {
    margin: 1rem 0;
  }
  &__content {
  max-width: 90rem;
  margin:auto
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
