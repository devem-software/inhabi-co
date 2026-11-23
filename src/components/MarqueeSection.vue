<script setup>
import { computed } from 'vue'
import { t, IMG } from '@/composables/useInhabiStore'

const props = defineProps({
  images: { type: Array, default: () => [] },
  duration: { type: Number, default: 35 },
  gap: { type: Number, default: 64 },
  itemWidth: { type: Number, default: 120 },
  itemHeight: { type: Number, default: 50 },
  altPrefix: { type: String, default: 'Cliente' },
  repeat: { type: Number, default: 2 },
  pauseOnHover: { type: Boolean, default: true },
  respectReducedMotion: { type: Boolean, default: true },
})

const items = computed(() =>
  props.images.map((item, i) => {
    const isObj = item && typeof item === 'object'
    const raw = isObj ? item.src : item
    const alt = (isObj && item.alt) || `${props.altPrefix} ${i + 1}`
    return { src: raw ? IMG(`/logos/${raw}`) : '', alt }
  }),
)

const loop = computed(() => {
  const out = []
  for (let r = 0; r < props.repeat; r++) {
    for (let i = 0; i < items.value.length; i++) {
      out.push({
        ...items.value[i],
        _index: i,
        _copy: r > 0,
        _key: `${r}-${i}`,
      })
    }
  }
  return out
})

const rootStyle = computed(() => ({
  '--marquee-gap': `${props.gap}px`,
  '--marquee-item-w': `${props.itemWidth}px`,
  '--marquee-item-h': `${props.itemHeight}px`,
  '--marquee-duration': `${props.duration}s`,
}))

</script>

<template>
  <div
    v-if="items.length"
    class="marquee-section"
    :style="rootStyle">
    <div class="marquee-title">{{ t.ag.trustLine }}</div>
    <div
      class="marquee"
      :class="{ 'is-accessible': '' }"
      role="region"
      aria-label="Logos de clientes">
      <div
        ref="trackRef"
        class="marquee-track"
        :style="{animationDuration: `${loop.length}s`}">
          <div
            v-for="item in loop"
            :key="item._key"
            class="marquee-item"
            :data-index="item._index"
            :aria-hidden="item._copy ? 'true' : undefined"
          >
            <img
              :src="item.src"
              :alt="item.alt"
              decoding="async"
              draggable="false"
            />
          </div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.marquee-section {
  width: 100%;
  font-family: var(--font-cursive);
  font-size: clamp(1rem, 5.4vw, 3rem);
  font-weight: 500;
  font-style: italic;
  text-align: left;
  line-height: 1;
  color: color-mix(in srgb, transparent, white);
  padding: 3rem clamp(20px, 4vw, 56px) 2rem clamp(20px, 4vw, 56px);
}

.marquee-title {
  margin-bottom: 1rem;
  text-align: center;
}

.marquee {
  position: relative;
  overflow: hidden;
  padding: 1.2rem 0;
}

.marquee::before,
.marquee::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: clamp(48px, 10vw, 180px);
  z-index: 2;
  pointer-events: none;
}

.marquee::before {
  left: 0;
  background: linear-gradient(to right, var(--dark) 0%, transparent 100%);
}

.marquee::after {
  right: 0;
  background: linear-gradient(to left, var(--dark) 0%, transparent 100%);
}

.marquee-track {
  display: flex;
  align-items: center;
  width: max-content;
  animation: aliScroll 25s linear infinite;
}

.marquee-track:hover {
  animation-play-state: paused;
}

@keyframes aliScroll {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

.marquee-item {
  flex-shrink: 0;
  width: 180px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 2rem;
  margin-right: var(--marquee-gap, 64px);
}

.marquee-item img {
  max-width: 130px;
  max-height: 52px;
  width: auto;
  height: auto;
  object-fit: contain;
  opacity: 0.15;
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.marquee-track:hover .marquee-item img {
  opacity: 0.15;
}

.marquee-track .marquee-item:hover img {
  opacity: 1;
  transform: scale(1.1);
}

/* Tono crema suave para los logos 1 al 4 (índices 0 a 3) */
/*.marquee-item[data-index="0"] img,
.marquee-item[data-index="1"] img,
.marquee-item[data-index="2"] img,
.marquee-item[data-index="3"] img {
  filter: brightness(0) saturate(100%) invert(94%) sepia(16%) saturate(520%) hue-rotate(348deg) brightness(103%) contrast(96%);
}*/

/* Mantener el hover sin perder el color crema */
/*.marquee-track .marquee-item[data-index="0"]:hover img,
.marquee-track .marquee-item[data-index="1"]:hover img,
.marquee-track .marquee-item[data-index="2"]:hover img,
.marquee-track .marquee-item[data-index="3"]:hover img {
  opacity: 1;
  transform: scale(1.18);
  filter: brightness(0) saturate(100%) invert(94%) sepia(14%) saturate(20%) hue-rotate(348deg) brightness(106%) contrast(98%);
}*/

.marquee-item:nth-child(2n-1) img{
  opacity: .75;
  filter: brightness(0) saturate(100%) invert(94%) sepia(16%) saturate(520%) hue-rotate(348deg) brightness(103%) contrast(96%);
}
.marquee-item:nth-child(2n-1):hover img{
  opacity: 1;
  transform: scale(1.25);
  filter: brightness(0) saturate(100%) invert(94%) sepia(20%) saturate(20%) hue-rotate(348deg) brightness(106%) contrast(98%);
}
</style>
