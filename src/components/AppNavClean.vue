<template>
  <nav class="nav">
    <router-link to="/" class="nav__brand">
      <LogoComponent class="nav__brand_logo" icon text />
      <div v-if="badge !== null" class="nav__brand_badge">
        {{ badge }}
      </div>
    </router-link>

    <div class="nav__actions">
      <!-- <router-link to="/" class="nav__actions_action btn btn__outline btn__small">{{
        t.nav.return
      }}</router-link> -->
      <router-link v-if="props.cotizar" to="/cotiza" class="nav__actions_action btn btn__small">
        {{ t.nav.cotizar }}
      </router-link>
    </div>
  </nav>
</template>
<script setup>
import LogoComponent from "@/components/LogoComponent.vue";
import { t } from "@/composables/useInhabiStore";
const props = defineProps({
  cotizar: {
    type: Boolean,
    default: false,
  },
  badge: {
    type: String,
    default: null,
  },
});
</script>
<style scoped lang="scss">
.nav {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem clamp(0.5rem, 3vw, 3rem);
  background: var(--dark-soft);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(243, 240, 233, 0.05);
  min-height: 4rem;
  &__brand {
    display: flex;
    align-items: center;
    &_badge {
      position: relative;
      top: 1rem;
      left: -20%;
      font-size: 0.75rem;
      font-family: var(--font-cursive);
      font-weight: 300;
      font-style: italic;
      color: var(--ink-accent);
      letter-spacing: 1px;
      text-transform: lowercase;
    @media(min-width:42rem){
      letter-spacing:2px;
      font-size:.85rem;
      top:calc(1rem + 2px)
    }
    }
    &_logo {
      height: 1.1rem;
      width: auto;
      display: block;
      @media (min-width: 42rem) {
        height: 1.4rem;
      }
    }
  }
  &__actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    &_action {
      margin: initial;
    }
  }
}
</style>
