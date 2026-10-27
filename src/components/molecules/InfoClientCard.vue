<template>
  <div :class="['card', isComplete ? 'active' : '']">
    <div class="card__title">
      <AppIcon
        icon="usercard"
        class="card__title_icon"
        :size="sizeIcon" />
      <div class="card__title_label">Datos Personales</div>
    </div>

    <div class="card__fields">
      <div class="card__field">
        <label>Nombre</label>
        <input
          type="text"
          v-model="personales.nombre"
          placeholder="Nombre" />
      </div>
      <div class="card__field">
        <label>Apellido</label>
        <input
          type="text"
          v-model="personales.apellido"
          placeholder="Apellido" />
      </div>
      <div class="card__field">
        <label>Teléfono</label>
        <input
          type="tel"
          v-model="personales.telefono"
          placeholder="300 000 0000" />
      </div>
      <div class="card__field">
        <label>Email</label>
        <input
          type="email"
          v-model="personales.email"
          placeholder="correo@ejemplo.com" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AppIcon from '@/components/atoms/AppIcons.vue'

defineProps({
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

  &.active {
    --color-text: var(--accent);
    --box-shadow: 0 0 0.5rem 0 var(--accent);
  }

  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  border-radius: 1rem;
  border: 1px solid var(--color-text);
  box-shadow: var(--box-shadow, none);
  transition: all 0.2s ease-in-out;
  &:hover {
    border-color: var(--accent);
  }

  &__title {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.5rem;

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
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--color-text);
      text-transform: uppercase;
    }

    input {
      background: var(--dark-soft);
      border: 1px solid var(--color-text);
      border-radius: 0.5rem;
      padding: 0.5rem 0.75rem;
      color: var(--light);
      font-family: var(--font-sans);
      outline: none;

      &:focus {
        border-color: var(--accent);
      }
    }
  }
}
</style>
