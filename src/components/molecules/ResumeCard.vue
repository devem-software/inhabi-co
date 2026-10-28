<template>
  <div class="resume">
    <div class="resume__head">
      <LogoComponent
        class="resume__head_logo"
        icon
        text />
      <div class="resume__head_title">Resumen</div>
      <div class="resume__head_actions">
        <div
          class="btn btn__small"
          @click="show = false">
          Cerrar
        </div>
      </div>
    </div>

    <div class="resume__content">
      <div
        class="resume__content_images"
        :class="{ 'is-hidden-mobile': activeTab !== 'resumen' }">
        <div class="resume__content_images--title">
          <AppIcons
            size="24"
            icon="combos"
            :combo="data.combo"
            fill="var(--accent)" />
          {{ data.combo }} <strong style="margin: 0 0.5rem">|</strong>
          <AppIcons
            size="24"
            icon="estilo"
            :estilo="data.estilo"
            fill="var(--accent)" />
          {{ data.estilo }}
        </div>
        <div class="resume__content_images--wrapper">
          <div class="resume__content_images--img">
            <img
              :src="IMG(`combos/${data.estilo}/bano/${data.combo}`)"
              alt="Vista Baño" />
          </div>
          <div class="resume__content_images--img">
            <img
              :src="IMG(`combos/${data.estilo}/cocina/${data.combo}`)"
              alt="Vista Cocina" />
          </div>
        </div>
      </div>

      <div
        class="resume__content_ambients"
        :class="{ 'is-hidden-mobile': activeTab !== 'resumen' }">
        <div
          class="resume__content_ambients_ambient"
          v-for="espacio in activeEspacios"
          :key="espacio.key">
          <AppIcons
            class="resume__content_ambients_ambient--icon"
            :icon="espacio.nombre"
            size="20" />
          <span>{{ espacio.count }} {{ espacio.label }}</span>
        </div>
      </div>

      <div
        class="resume__content_message"
        :class="{ 'is-hidden-mobile': activeTab !== 'mensaje' }">
        <pre class="message_preview">{{ message }}</pre>
      </div>
    </div>

    <div class="resume__tabs">
      <button
        type="button"
        class="resume__tabs_btn"
        :class="{ 'resume__tabs_btn--active': activeTab === 'resumen' }"
        @click="activeTab = 'resumen'">
        Resumen
      </button>
      <button
        type="button"
        class="resume__tabs_btn"
        :class="{ 'resume__tabs_btn--active': activeTab === 'mensaje' }"
        @click="activeTab = 'mensaje'">
        Detalle
      </button>
    </div>

    <!-- Botón de Confirmación Fijo -->
    <div class="resume__footer">
      <div class="resume__terms_check">
        <input 
          type="checkbox" 
          id="acceptedTerms" 
          v-model="acceptedTerms" 
        />
        <label for="acceptedTerms">
          Acepto los 
          <button type="button" class="btn__link" @click="showTermsModal = true">
            Términos, Condiciones y Tratamiento de Datos
          </button>
        </label>
      </div>

      <a
        :href="acceptedTerms ? whatsappUrl : 'javascript:void(0)'"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn__success"
        :class="{ 'btn__disabled': !acceptedTerms }"
      >
        Confirmar cotización vía WhatsApp
      </a>
    </div>
    <!-- Componente Modal Importado -->
    <TermsModal v-model:show="showTermsModal" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { IMG } from '@/composables/useInhabiStore'
import AppIcons from '@/components/atoms/AppIcons.vue'
import LogoComponent from '@/components/LogoComponent.vue'
import TermsModal from '@/components/molecules/TermsAndConditions.vue'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
})

// Pestaña activa en dispositivos móviles ('resumen' | 'mensaje')
const activeTab = ref('resumen')

const acceptedTerms = ref(false)
const showTermsModal = ref(false)

// Mapeo dinámico y filtrado de ambientes activos
const activeEspacios = computed(() => {
  if (!props.data?.espacios) return []

  return Object.entries(props.data.espacios)
    .filter(([_, count]) => count > 0)
    .map(([nombre, count]) => {
      let sufijo = ''
      if (count > 1) {
        sufijo = nombre === 'habitacion' ? 'es' : 's'
      }

      const label = `${nombre}${sufijo}`
      return {
        key: nombre,
        nombre,
        count,
        label,
        string: `${count} ${label}`,
      }
    })
})

// Generación del mensaje formateado
const message = computed(() => {
  const p = props.data?.datos?.personales || {}
  const a = props.data?.datos?.apartamento || {}

  return `Hola, mi nombre es *${p.nombre || ''}*
Estoy interesad@ en realizar una cotización con inhabi.co

Quisiera que revisaran esta cotización para iniciar con nuestro proyecto:

*Combo:* ${props.data?.combo || 'N/A'}
*Estilo:* ${props.data?.estilo || 'N/A'}

*Los ambientes son los siguientes:*
${activeEspacios.value.map((e) => e.string).join('\n')}

*Datos personales:*
Apellidos: ${p.apellido || ''}
Nombre: ${p.nombre || ''}
Teléfono: ${p.telefono || ''}
Correo: ${p.email || ''}

*Datos del Apartamento:*
Dirección: ${a.direccion || ''}
Ciudad: ${a.ciudad || ''}
Área: ${a.area || 0} m²
Altura: ${a.altura || ''}`
})

// Enlace codificado para la API de WhatsApp
const whatsappUrl = computed(() => {
  const phone = '573142670224'
  return `https://wa.me/${phone}?text=${encodeURIComponent(message.value)}`
})

// Control de visibilidad mediante v-model:show
const show = defineModel('show', { type: Boolean, default: false })
</script>

<style lang="scss" scoped>
.resume {
  $head: 4rem;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
  width: 100%;
  height: calc(100dvh);
  background: var(--dark);
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem 1rem;
    background: var(--accent);
    color: var(--dark-hover);
    font-weight: 900;
    flex-shrink: 0;
    height: 3.5rem;
    &_logo {
      height: 1.1rem;
      :deep(*){
        fill:var(--dark-hover);
      }
    }
  }

  &__content {
    flex: 1;
    overflow-y: auto;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;

    /* Estructura CSS Grid para escritorio */
    @media (min-width: 42rem) {
      display: grid;
      grid-template-areas:
        'images ambients'
        'images message';
      grid-template-columns: 1.2fr 1fr;
      grid-template-rows: auto 1fr;
      max-width: 1440px;
      margin: 0 auto;
      width: 100%;
    }

    /* Ocultamiento condicional exclusivo de Mobile */
    @media (max-width: 41.98rem) {
      .is-hidden-mobile {
        display: none !important;
      }
    }

    &_images {
      border: 1px solid var(--accent);
      border-radius: var(--radius-md);
      overflow: hidden;
      display: flex;
      flex-direction: column;

      @media (min-width: 42rem) {
        grid-area: images;
      }

      &--title {
        text-transform: capitalize;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        min-height: 3rem;
        background: var(--accent);
        padding: 0 1rem;
        color: var(--dark-hover);
        font-weight: 900;
        font-family: var(--font-cursive);
        font-size: 1.25rem;
        font-style: italic;

        :deep(path) {
          fill: var(--dark-hover);
        }
      }

      &--wrapper {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 1rem;
        width: calc(100% - 2rem);
        margin: auto;

        @media (min-width: 42rem) {
          flex-direction: column;
          width: 35rem;
          margin: auto;
        }
      }

      &--img {
        position: relative;
        aspect-ratio: 16/9;
        width: 100%;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 0.5rem;
        }
      }
    }

    &_ambients {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      width: 100%;
      justify-content: flex-start;
      align-items: center;

      @media (min-width: 42rem) {
        grid-area: ambients;
      }

      &_ambient {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        background: rgba(255, 255, 255, 0.05);
        padding: 0.5rem 0.75rem;
        border-radius: 2rem;
        text-transform: capitalize;
        border: 1px solid var(--accent);

        &--icon {
          border-radius: 2rem;
          background: var(--accent);
          height: 2rem;
          width: 2rem;
          padding: 0.25rem;

          :deep(path) {
            fill: var(--dark-hover);
          }
        }
      }
    }

    &_message {
      display: flex;
      flex-direction: column;
      height: 100%;

      @media (min-width: 42rem) {
        grid-area: message;
      }

      .message_preview {
        white-space: pre-wrap;
        font-family: var(--font-mono);
        background: rgba(0, 0, 0, 0.3);
        padding: 1rem;
        border-radius: var(--radius-md);
        border: 1px solid var(--accent);
        color: var(--accent);
        font-size: 0.85rem;
        margin: 0;
        height: 100%;
        overflow-y: auto;
      }
    }
  }

  /* Pestañas de navegación Mobile */
  &__tabs {
    overflow: hidden;
    display: flex;
    background: var(--dark-hover);
    flex-shrink: 0;
    width: calc(100% - 2rem);
    margin: auto;
    border-radius: var(--radius-md);

    @media (min-width: 42rem) {
      display: none; // Se oculta en pantallas grandes
    }

    &_btn {
      flex: 1;
      padding: 0.75rem;
      background: transparent;
      border: none;
      color: var(--text-muted, #ccc);
      font-family: var(--font-mono);
      font-weight: 700;
      text-transform: uppercase;
      cursor: pointer;
      transition: all 0.2s ease;

      &--active {
        color: var(--dark-hover);
        background: var(--accent);
      }
    }
  }

  /* Footer con botón de acción */
  &__footer {
    padding: 0.75rem 1rem;
    padding-bottom: 2rem;
    flex-shrink: 0;
    display:flex;
    flex-direction: column;
    justify-content:center;
    align-items:center;
  }
}

// Estilos adicionales para el checkbox en ResumeCard.vue
.resume__terms_check {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  font-size: 0.825rem;
  color: var(--text-muted, #ccc);

  input[type="checkbox"] {
    accent-color: var(--accent);
    width: 1.1rem;
    height: 1.1rem;
    cursor: pointer;
  }

  .btn__link {
    background: none;
    border: none;
    color: var(--accent);
    text-decoration: underline;
    cursor: pointer;
    padding: 0;
    font-size: inherit;
  }
}

</style>
