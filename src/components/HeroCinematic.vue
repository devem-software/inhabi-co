<script setup>
import { computed } from 'vue'
import { t, IMG, HERO_B, FRONT_IMAGES } from '@/composables/useInhabiStore'
import MarqueeSection from '@/components/MarqueeSection.vue'

const props = defineProps({
  delay: String,
  introOn: Boolean,
})

const images = computed(() => {
  let rnd = Math.floor(Math.random() * FRONT_IMAGES.length)
  return FRONT_IMAGES[rnd]
})

const steps = computed(() => t.value.steps.map((x, i) => ({ n: '0' + (i + 1), k: x[0], v: x[1] })))

const kbDelay = computed(() => (props.introOn ? '2.4s' : '0s'))
</script>

<template>
  <header
    id="top"
    data-screen-label="Hero A"
    class="hero-a">
    <div
      v-parallax="0.25"
      class="hero-a-bg">
      <img
        :src="IMG(`front/${images}`)"
        alt=""
        class="hero-a-img"
        :style="{ animationDelay: kbDelay }" />
    </div>
    <div class="hero-a-overlay"></div>

    <div
      class="hero-a-content"
      :style="{ animationDelay: delay }">
      <div class="eyebrow">{{ t.hero.eyebrow }}</div>

      <h1 class="hero-a-title">
        {{ t.hero.h1a }}
        <em style="color: #cdd2c0; text-shadow: 0 0 2px #4d493f">{{ t.hero.h1b }}</em>
      </h1>

      <div class="hero-a-row">
        <p class="hero-a-sub">{{ t.hero.sub }}</p>
      </div>
    </div>
  </header>
</template>

<style scoped>
.hero-a {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
}
.hero-a-bg {
  position: absolute;
  inset: -1%;
}
.hero-a-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  animation: kb 3s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  filter: brightness(1.1) contrast(1.05) saturate(1.1);
}
.hero-a-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(18, 17, 14, 0.55) 0%, rgba(18, 17, 14, 0.25) 7%, rgba(18, 17, 14, 1) 100%);
}
.hero-a-content {
  position: relative;
  height: 100vh;
  padding: 0 clamp(20px, 4vw, 56px) 40px;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  animation: heroUp 1s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  top: 0;
  margin-top: 0;
}
.eyebrow {
  font-size: clamp(1.5rem, 1.5vw, 2rem);
  font-weight: 300;
  color: #cdd2c0;
  text-shadow: 0 1px var(--dark);
}

.hero-a-title {
  margin: 0;
  font-family: var(--font-cursive), serif;
  font-size: clamp(48px, min(8.4vw, 13vh), 6rem);
  font-weight: 100;
  line-height: 0.85;
  font-style: italic;
  letter-spacing: -0.25rem;
  max-width: 30rem;
  text-wrap: balance;
}
.hero-a-row {
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
  align-items: flex-end;
  justify-content: space-between;
  margin-top: 2rem;
}
.hero-a-sub {
  margin: 0;
  max-width: clamp(30ch, 50%, 46ch);
  font-size: clamp(1.25rem, 3vw, 2rem);
  color: #d8d4c8;
  text-wrap: pretty;
}
</style>
