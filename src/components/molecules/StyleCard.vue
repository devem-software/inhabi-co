<template>
  <div :class="['style', customClass, selected ? 'selected' : '']">
    <div class="style__presentation">
      <img
        :src="IMG(`combos/${image}`)"
        :alt="image"
        class="style__presentation_image"
        :style="{ width: '100%', filter: store.hot >= 0 ? 'brightness(.62)' : 'none' }" />
      <div class="style__presentation_hotspots">
        <div
          v-for="(h, i) in hotspots"
          :key="i"
          :label="store.lang == 'es' ? h[3] : h[2]"
          class="style__presentation_hotspots--spot"
          :style="{
            left: `${h[0]}%`,
            top: `${h[1]}%`,
            borderColor: selected ? 'var(--dark-hover)' : '',
            background: selected ? 'color-mix(in srgb, var(--accent), transparent)' : '',
          }"></div>
      </div>
    </div>
    <div class="style__presentation_description">
      <div class="style__presentation_description--title">
        <AppIcons class="style__presentation_description--title-icon" icon="estilo" :estilo="title.toLowerCase()"/>
        {{ title }}
      </div>
      <div class="style__presentation_description--keywords">
        <div
          v-for="(k, i) in keywords"
          :key="i"
          class="style__presentation_description--keywords-keyword">
          {{ k }}
        </div>
      </div>
      <div class="style__presentation_description--content">
        {{ description }}
        <div
          :style="{
            color: selected ? 'var(--accent)' : '',
          }"
          class="style__presentation_description--content-note">
          {{ note }}
        </div>
      </div>
    </div>
    <div class="style__presentation_actions">
      <div
        :class="['style__presentation_actions--action', 'btn', 'btn__small', 'btn__outline', 'btn__outline_light', selected ? 'accent' : '']"
        v-for="(act, i) in actions"
        :key="i"
        @click.prevent="act.action ? act.action() : null">
        {{ act.label }}
      </div>
    </div>
  </div>
</template>
<script setup>
import AppIcons from '@/components/atoms/AppIcons.vue'
import { IMG, store } from '@/composables/useInhabiStore'
defineProps({
  image: {
    type: String,
    default: null,
  },
  title: {
    type: String,
    default: null,
  },
  keywords: {
    type: Array,
    default: () => [],
  },
  description: {
    type: String,
    default: null,
  },
  note: {
    type: String,
    default: null,
  },
  hotspots: {
    type: Array,
    default: () => [],
  },
  actions: {
    type: Array,
    default: () => [],
  },
  selected: {
    type: Boolean,
    default: false,
  },
  customClass: {
    type: String,
    default: null,
  },
})
</script>
<style scoped lang="scss">
.style {
  /* Tokens/Variables locales para facilitar overrides */
  --style-border: var(--ink-muted);
  --style-bg: var(--dark-soft);
  --style-accent: var(--light-accent);
  --style-img-bg: linear-gradient(var(--light), var(--dark-soft));

  position: relative;
  max-width: 30rem;
  border: 1px solid var(--style-border);
  border-radius: 1rem;
  background: var(--style-bg);
  color: white;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
  display: flex;
  flex-direction: column;

  &:hover {
    border-color: var(--style-accent);
  }

  /* Estado seleccionado: redefinimos las variables para no sobrescribir regla por regla */
  &.selected {
    --style-border: var(--accent);
    --style-bg: color-mix(in srgb, var(--accent) var(--accent-tint), var(--dark));
    --style-accent: var(--accent);
    --style-img-bg: linear-gradient(
      color-mix(in srgb, var(--accent) var(--accent-tint), var(--light)),
      color-mix(in srgb, var(--accent) var(--accent-tint), var(--dark))
    );

    box-shadow: 0 0 0.25rem 0 var(--accent);
  }

  &__presentation {
    display: flex;
    flex-direction: column;
    height: 100%;
    position: relative;
    &_image {
      aspect-ratio: 1;
      overflow: hidden;
      border-bottom: 1px solid var(--style-border);
      background: var(--style-img-bg);
      border-radius: 1rem 1rem 0 0;

      img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
    }
    &_hotspots {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      &--spot {
        position: absolute;
        width: 1.5rem;
        height: 1.5rem;
        border-radius: 50%;
        transform: translate(-50%);
        background: color-mix(in srgb, var(--dark), transparent);
        border: 2px solid var(--light);
        transition: 0.2s all ease-in-out;
        cursor: pointer;
        &:after {
          position: absolute;
          left: 0.5rem;
          top: calc(100% + 4px);
          transform: translateX(-50%);
          min-width: 4rem;
          content: attr(label);
          display: block;
          opacity: 0;
          transition: 0.2s all ease-in-out;
          background: color-mix(in srgb, var(--light-accent), transparent 25%);
          color: var(--dark-hover);
          box-shadow: 0 0.25rem 0.5rem 0 var(--dark);
          padding: 0.25rem 0.75rem;
          font-size: 0.75rem;
          font-weight: 700;
          font-family: var(--font-mono);
          text-transform: uppercase;
          text-align: center;
          border-radius: 0.5rem;
        }
        &:hover {
          &:after {
            opacity: 1;
            transition: 0.2s all ease-in-out;
          }
        }
      }
    }

    &_description {
      margin-bottom: auto;
      &--title {
        margin-bottom: 0.5rem;
        padding: 0.5rem 1rem;
        border-bottom: 1px solid var(--style-border);
        color: var(--style-accent);
        font-family: var(--font-cursive);
        font-size: 2.5rem;
        text-transform: uppercase;
        &-icon {
          :deep(path) {
            fill: var(--style-accent)
          }
        }
      }

      &--keywords {
        display: flex;
        flex-flow: row wrap;
        gap: 0.5rem;
        padding: 0.25rem 1rem;

        &-keyword {
          position: relative;
          font-family: var(--font-mono);
          font-size: 0.75rem;
          font-weight: 900;
          text-transform: uppercase;

          &:not(:last-child)::after {
            content: '•';
            display: inline-block;
            margin-left: 0.5rem;
            color: var(--style-accent);
          }
        }
      }

      &--content {
        padding: 0.25rem 1rem 1rem;
        &-note {
          margin-top: 1rem;
          font-size: 0.9rem;
          font-family: var(--font-cursive);
          font-style: italic;
          color: var(--ink-soft-accent);
        }
      }
    }

    &_actions {
      display: flex;
      flex-flow: row wrap;
      gap: 0.5rem;
      align-items: center;
      justify-content: flex-end;
      padding: 0.25rem 1rem 1rem;
      margin: auto 0 0 0;
    }
  }
}
</style>
