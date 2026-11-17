<template>
  <div :class="['card', isComplete ? 'active' : '', theme == 'dark' ? 'dark' : 'light']">
    <div class="card__title">
      <AppIcon
        icon="home"
        class="card__title_icon"
        :size="sizeIcon" />
      <div class="card__title_label">Datos Apartamento</div>
    </div>

    <div class="card__fields">
      <div
        class="card__field"
        id="direccion">
        <label>Dirección</label>
        <input
          type="text"
          v-model="apartamento.direccion"
          placeholder="Calle / Cra / Tv..." />
      </div>

      <div
        class="card__field"
        id="ciudad"
        v-if="ciudad">
        <label>Ciudad</label>
        <input
          type="text"
          v-model="apartamento.ciudad"
          placeholder="Bogotá" />
      </div>

      <!-- Campo con Slider de Área (20m² a 120m²) -->
      <div
        :class="['card__field card__field--full', !areaEnabled ? 'card__field_disabled' : '']"
        v-if="area">
        <div class="card__field_header">
          <label>Área aproximada</label>
          <span class="card__field_value">{{ apartamento.area || 20 }} m²</span>
        </div>
        <input
          type="range"
          min="20"
          max="120"
          step="1"
          v-model.number="apartamento.area"
          class="card__slider" />
        <div class="card__slider_labels">
          <span>20 m²</span>
          <span>120 m²</span>
        </div>
      </div>

      <div :class="['card__field card__field--full', !alturaEnabled ? 'card__field_disabled' : '']">
        <div class="card__field_header">
          <label>Área aproximada</label>
          <span class="card__field_value">{{ apartamento.altura || 2.4 }} m²</span>
        </div>
        <input
          type="range"
          min="2.0"
          max="4.0"
          step="0.05"
          v-model.number="apartamento.altura"
          class="card__slider" />
        <div class="card__slider_labels">
          <span>2.0 m</span>
          <span>4.0 m</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import AppIcon from '@/components/atoms/AppIcons.vue'

defineProps({
  theme: {
    type: String,
    default: 'dark',
  },
  sizeIcon: {
    type: Number,
    default: 18,
  },
  altura: {
    type: Boolean,
    default: true,
  },
  area: {
    type: Boolean,
    default: true,
  },
  direccion: {
    type: Boolean,
    default: true,
  },
  ciudad: {
    type: Boolean,
    default: true,
  },
  alturaEnabled: {
    type: Boolean,
    default: true,
  },
  areaEnabled: {
    type: Boolean,
    default: true,
  },
})

const apartamento = defineModel('apartamento', {
  type: Object,
  default: () => ({
    direccion: null,
    area: 20,
    altura: 2.4,
    ciudad: null,
  }),
})

// Inicializar valor por defecto si llega en null
onMounted(() => {
  if (!apartamento.value.area) apartamento.value.area = 20
  if (!apartamento.value.altura) apartamento.value.altura = 2.4
})

const isComplete = computed(() => {
  const { direccion, area, altura, ciudad } = apartamento.value || {}
  return Boolean(direccion?.trim() && ciudad?.trim() && altura >= 2.2 && area >= 20)
})
</script>

<style lang="scss" scoped>
.card {
  --color-text: var(--ink-muted);
  --background: var(--light);
  &.dark {
    --color-text: var(--ink-muted-accent);
    --background: var(--dark);
  }

  &.active {
    --color-text: var(--ink-dark);
    --box-shadow: 0 0 0.5rem 0 var(--accent);
    border-color: var(--accent);
    background:var(--accent);
    input[type="text"] {
      background:var(--light) ;
      color: var(--ink-dark) ;
    }
  }

  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  border-radius: 1rem;
  border: 1px solid var(--color-text);
  transition: all 0.2s ease-in-out;
  &:hover {
    border-color: var(--accent);
  }

  &__title {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--color-text);

    &_icon {
      width: 3rem;
      height: 2.5rem;
      display: flex;
      justify-content: center;
      align-items: center;
      opacity: 1;

      &:deep(path) {
        fill: var(--color-text);
      }
    }

    &_label {
      font-family: var(--font-cursive);
      font-size: clamp(1.25rem, 3vw, 2.25rem);
      color: var(--color-text);
      text-transform: capitalize;
    }
  }

  &__fields {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 1rem;
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;

    &_disabled {
      opacity: 0.5;
      pointer-events: none;
    }

    &--full {
      grid-column: 1 / -1;
    }

    &_header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    &_value {
      font-family: var(--font-mono);
      font-weight: 700;
      color: var(--color-text);
      font-size: 0.9rem;
    }

    label {
      font-family: var(--font-classic);
      font-size: .8rem;
      font-weight: 700;
      color: var(--color-text);
      text-transform: uppercase;
    }

    input[type="text"] {
      background: color-mix(in srgb, var(--background), transparent 90%);
      border-radius: 0.5rem;
      padding: 0.5rem 0.75rem;
      color: var(--color-text);
      font-weight: 700;
      font-family: var(--font-classic);
      outline: none;
      border: 1px solid var(--accent);

      &:focus {
        border: 1px solid var(--color-text);
        background: color-mix(in srgb, var(--background) 30%, transparent);
      }
    }
  }

  /* Estilos personalizados para el Slider Range */
  &__slider {
    appearance: none;
    width: 100%;
    height: 0.5rem;
    border-radius: 0.25rem;
    background: var(--ink-soft-accent);
    outline: none;
    margin-top: 0.5rem;
    cursor: pointer;

    &::-webkit-slider-thumb {
      appearance: none;
      width: 1.25rem;
      height: 1.25rem;
      border-radius: 50%;
      background: var(--color-text);
      border: 2px solid var(--background);
      cursor: pointer;
      transition: transform 0.1s ease;
    }

    &::-webkit-slider-thumb:hover {
      transform: scale(1.15);
    }

    &_labels {
      display: flex;
      justify-content: space-between;
      font-family: var(--font-classic);
      font-size: 0.7rem;
      color: var(--color-text);
      margin-top: 0.25rem;
    }
  }
}
</style>
