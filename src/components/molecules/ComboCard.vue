<template>
  <div :class="['card', selected ? 'selected' : '']">
    <div class="card__presentation">
      <div class="card__presentation_image">
        <img :src="IMG(`combos/${image}`)" />
      </div>
      <div class="card__presentation_description">
        <div :class="['card__presentation_description--title', selected ? 'select' : '']">
          {{ title }}
        </div>
        <div class="card__presentation_description--keywords">
          <div
            class="card__presentation_description--keywords-keyword"
            v-for="(k, i) in keywords"
            :key="i"
          >
            {{ k }}
          </div>
        </div>
        <div class="card__presentation_description--content">
          {{ description }}
        </div>
      </div>
      <div class="card__presentation_actions">
        <div
          @click="viewList = true"
          class="card__presentation_actions--action btn btn__small btn__outline btn__outline_light"
        >
          ver detalles
        </div>
        <div
          v-for="(act, i) in actions"
          :key="i"
          @click.prevent="act.action ? act.action() : null"
          :class="[
            'card__presentation_actions--action',
            'btn',
            'btn__small',
            'btn__outline',
            'btn__outline_light',
            selected ? 'accent' : '',
          ]"
        >
          {{ act.label }}
        </div>
      </div>
    </div>
    <div :class="['card__list', viewList ? 'active' : '']" @click="viewList = false">
      <div class="card__list_title">
        <div></div>
        {{ listTitle }}
      </div>
      <div class="card__list_items">
        <div class="card__list_items--item" v-for="(it, idx) in items" :key="idx">
          <span class="card__list_items--item-number"> {{ 1 + idx }}</span>
          <p class="card__list_items--item-title">
            {{ it.item }}
          </p>
          <span class="card__list_items--item-description">
            {{ it.description }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from "vue";
import { IMG } from "@/composables/useInhabiStore";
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
  listTitle: {
    type: String,
    default: "",
  },
  items: {
    type: Array,
    default: () => [],
  },
  action: {
    type: Function,
    default: () => {},
  },
  labelAction: {
    type: String,
    default: null,
  },
  actions: {
    type: Array,
    default: () => [],
  },
  selected: {
    type: Boolean,
    default: false,
  },
});
const viewList = ref(false);
</script>
<style scoped lang="scss">
.card {
  /* Tokens/Variables locales para facilitar overrides */
  --card-border: var(--ink-muted);
  --card-bg: var(--dark-soft);
  --card-accent: var(--light-accent);
  --card-img-bg: linear-gradient(var(--light), var(--dark-soft));

  position: relative;
  max-width: 30%;
  overflow: hidden;
  border: 1px solid var(--card-border);
  border-radius: 1rem;
  background: var(--card-bg);
  color: white;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  display:flex;
  flex-direction:column;

  &:hover {
    border-color: var(--card-accent);
  }

  /* Estado seleccionado: redefinimos las variables para no sobrescribir regla por regla */
  &.selected {
    --card-border: var(--accent);
    --card-bg: color-mix(in srgb, var(--accent) var(--accent-tint), var(--dark));
    --card-accent: var(--accent);
    --card-img-bg: linear-gradient(
      color-mix(in srgb, var(--accent) var(--accent-tint), var(--light)),
      color-mix(in srgb, var(--accent) var(--accent-tint), var(--dark))
    );

    box-shadow: 0 0 0.5rem 0 var(--accent);
  }

  &__presentation {
    display:flex;
    flex-direction:column;
    height:100%;
    &_image {
      position: relative;
      aspect-ratio: 5 / 3;
      overflow: hidden;
      border-bottom: 1px solid var(--card-border);
      background: var(--card-img-bg);

      img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        padding: 1rem;
        object-fit: contain;
      }
    }

    &_description {
      margin-bottom: auto;
      &--title {
        margin-bottom: 0.5rem;
        padding: 0.5rem 1rem;
        border-bottom: 1px solid var(--card-border);
        color: var(--card-accent);
        font-family: var(--font-cursive);
        font-size: 2.5rem;
        text-transform: uppercase;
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
            content: "•";
            display: inline-block;
            margin-left: 0.5rem;
            color: var(--card-accent);
          }
        }
      }

      &--content {
        padding: 0.25rem 1rem 1rem;
      }
    }

    &_actions {
      display: flex;
      flex-flow: row wrap;
      gap: 0.5rem;
      align-items: center;
      justify-content: flex-end;
      padding: 0.25rem 1rem 1rem;
      margin:auto 0 0 0;
    }
  }

  &__list {
    position: absolute;
    top: 0;
    left: 100%;
    z-index: 2;
    width: 100%;
    height: 100%;
    padding-bottom: 3rem;
    overflow: hidden;
    background: var(--dark);
    transition: left 0.2s ease-in-out;

    &.active {
      left: 0;
    }

    &_title {
      display: flex;
      gap: 1rem;
      align-items: center;
      padding: 0.5rem 1rem;
      background: var(--card-accent);
      color: var(--dark-hover);
      font-family: var(--font-cursive);
      font-size: 2rem;
      font-style: italic;
      font-weight: 700;
    }

    &_items {
      display: flex;
      flex: 1;
      flex-direction: column;
      height: 100%;
      margin: 0;
      overflow-y: auto;

      &--item {
        position: relative;
        width: 100%;
        min-height: 6rem;
        padding: 0.5rem 1rem 0.5rem 5rem;
        margin: 0;
        overflow: hidden;
        border-bottom: 1px solid var(--dark-hover);
        list-style: none;

        &-number {
          position: absolute;
          top: 50%;
          left: 0.5rem;
          z-index: -1;
          display: flex;
          width: 6rem;
          height: 100%;
          justify-content: center;
          color: var(--card-accent);
          font-family: var(--font-cursive);
          font-size: 7rem;
          font-style: italic;
          line-height: 0;
          opacity: 0.25;
        }

        &:nth-child(odd) [class*="-number"] {
          color: var(--card-accent);
        }

        &-title {
          margin: 0;
          padding: 0;
          color: var(--card-accent);
          font-family: var(--font-cursive);
          font-size: 1.25rem;
          font-weight: 900;
        }

        &-description {
          display: block;
          margin-top: 0.25rem;
          color: var(--light);
          font-family: var(--font-classic);
          font-size: 1rem;
        }
      }
    }
  }
}
</style>
