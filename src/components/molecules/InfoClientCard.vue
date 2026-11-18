<template>
  <div :class="['card', isComplete ? 'active' : '', theme == 'dark' ? 'dark' : 'light']">
    <div class="card__title">
      <AppIcon
        icon="usercard"
        class="card__title_icon"
        :size="sizeIcon" />
      <div class="card__title_label">{{ui.title}}</div>
    </div>

    <div class="card__fields">
      <div class="card__field">
        <label>{{ui.fields.name.label}}</label>
        <input
          type="text"
          v-model="personales.nombre"
          :placeholder="ui.fields.name.placeholder" />
      </div>
      <div class="card__field">
        <label>{{ui.fields.lastName.label}}</label>
        <input
          type="text"
          v-model="personales.apellido"
          :placeholder="ui.fields.lastName.placeholder" />
      </div>
      <div class="card__field">
        <label>{{ui.fields.phone.label}}</label>
        <input
          type="tel"
          v-model="personales.telefono"
          :placeholder="ui.fields.phone.placeholder" />
      </div>
      <div class="card__field">
        <label>{{ui.fields.email.label}}</label>
        <input
          type="email"
          v-model="personales.email"
          :placeholder="ui.fields.email.placeholder" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AppIcon from '@/components/atoms/AppIcons.vue'
import {t} from '@/composables/useInhabiStore'

const ui = t.value.forms.personal

defineProps({
  theme: {
    type: String,
    default: 'dark',
  },
  sizeIcon: {
    type: Number,
    default: 18,
  },
})

const personales = defineModel('personales', {
  type: Object,
  default: () => ({
    nombre: null,
    apellido: null,
    telefono: null,
    email: null,
  }),
})

const isComplete = computed(() => {
  const { nombre, apellido, telefono, email } = personales.value || {}
  return Boolean(nombre?.trim() && apellido?.trim() && telefono?.trim() && email?.trim())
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
    background: var(--accent);
    input {
      background: var(--light);
      color: var(--ink-dark);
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

    label {
      font-family: var(--font-classic);
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--color-text);
      text-transform: uppercase;
    }

    input {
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
        background: color-mix(in srgb, var(--background) 50%, transparent);
      }
    }
  }
}
</style>
