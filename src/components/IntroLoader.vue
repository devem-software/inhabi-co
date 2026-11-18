<script setup>
import { onMounted, ref } from 'vue'
import LogoComponent from '@/components/LogoComponent.vue'

const emit = defineEmits(['finished'])

const phase = ref('init')
const isVisible = ref(true)

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

onMounted(async () => {
  // Primer frame limpio con persianas en height: 0px
  await new Promise((resolve) => requestAnimationFrame(resolve))
  await new Promise((resolve) => requestAnimationFrame(resolve))

  // 1. Persianas cerradas crecen verticalmente desde el centro hasta 100%
  phase.value = 'grow'
  await wait(1000)

  // 2. Persianas se abren hacia los lados revelando el logo detrás (escala 50% -> 100%)
  phase.value = 'open'
  await wait(800)

  // 3. Pausa breve con el logo al 100%
  await wait(300)

  // 4. Desvanecimiento suave revelando la página
  phase.value = 'reveal'
  await wait(500)

  isVisible.value = false
  emit('finished')
})
</script>

<template>
  <div
    v-if="isVisible"
    class="preloader"
    :class="`is-${phase}`"
    aria-hidden="true"
  >
    <!-- Capa 1 (Debajo de las persianas): Logo centrado que escala de 50% a 100% -->
    <div class="preloader__stage">
      <div class="preloader__logo">
        <LogoComponent icon text/>
      </div>
    </div>

    <!-- Capa 2 (Encima del logo): Persianas con bordes internos crimson -->
    <div class="preloader__blinds">
      <div class="preloader__blind preloader__blind--left" style="border-right:1px solid var(--color-border)"></div>
      <div class="preloader__blind preloader__blind--right" style="border-left:1px solid var(--color-border)"></div>
    </div>
  </div>
</template>

<style scoped lang="scss">


.preloader {
  --color-border: var(--ink-accent);
  position: fixed;
  inset: 0;
  z-index: 9999;
  overflow: hidden;
  background-color: var(--dark);
  pointer-events: all;
  opacity: 1;
  transition: opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1);

  &.is-reveal {
    opacity: 0;
    pointer-events: none;
  }
}

/* Capa trasera: z-index 1 para estar siempre debajo de las persianas */
.preloader__stage {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--dark);
  visibility: hidden;
}

/* Se hace visible justo cuando las persianas ya cubrieron el 100% y empiezan a abrirse */
.preloader.is-open .preloader__stage,
.preloader.is-reveal .preloader__stage {
  visibility: visible;
}

.preloader__logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: clamp(15rem, 26vw, 50%);
  min-height: 80px;
  transform: scale(0.5);
  transform-origin: center center;
  will-change: transform;
  transition: transform 1s cubic-bezier(0.22, 1, 0.36, 1);

  :deep(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
}

.preloader.is-open .preloader__logo,
.preloader.is-reveal .preloader__logo {
  transform: scale(1);
}

/* Capa delantera: z-index 2 para tapar el logo mientras crecen y revelarlo al abrirse */
.preloader__blinds {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.preloader__blind {
  width: 50%;
  height: 0px;
  background-color: var(--dark-muted);
  transform: translateX(0);
  transition:
    height 1s cubic-bezier(0.76, 0, 0.24, 1),
    transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
}

.preloader.is-open .preloader__blind--left,
.preloader.is-reveal .preloader__blind--left {
  border-right: 1px solid var(--color-border);
}

.preloader.is-open .preloader__blind--right,
.preloader.is-reveal .preloader__blind--right {
  border-left: 1px solid var(--color-border);
}

/* Paso 1: Crecen verticalmente hasta el 100% */
.preloader.is-grow .preloader__blind,
.preloader.is-open .preloader__blind,
.preloader.is-reveal .preloader__blind {
  height: 100%;
}

/* Paso 2: Se abren lateralmente revelando el logo debajo */
.preloader.is-open .preloader__blind--left,
.preloader.is-reveal .preloader__blind--left {
  transform: translateX(-100%);
}

.preloader.is-open .preloader__blind--right,
.preloader.is-reveal .preloader__blind--right {
  transform: translateX(100%);
}
</style>
