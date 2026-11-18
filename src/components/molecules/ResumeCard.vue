<template>
  <div class="resume">
    <div class="resume__head">
      <LogoComponent
        class="resume__head_logo"
        icon
        text
      />
      <div class="resume__head_title">{{ui.title}}</div>
      <div class="resume__head_actions">
        <div
          class="btn btn__small"
          @click="show = false"
        >
          {{ui.return}}
        </div>
      </div>
    </div>

    <div class="resume__content">
      <!-- VISTA A: REMODELACIÓN (Carrusel de Imágenes Combo + Estilo) -->
      <div
        v-if="type === 'remodelacion'"
        class="resume__content_images"
        :class="{ 'is-hidden-mobile': activeTab !== 'resumen' }"
      >
        <div class="resume__content_images--title">
          <AppIcons
            size="24"
            icon="combos"
            :combo="data.combo"
            fill="var(--accent)"
          />
          {{ data.combo }} <strong style="margin: 0 0.5rem">|</strong>
          <AppIcons
            size="24"
            icon="estilo"
            :estilo="data.estilo"
            fill="var(--accent)"
          />
          {{ data.estilo }}
        </div>

        <div class="resume__content_images--wrapper">
          <!-- Visor de imagen activa -->
          <div class="carousel__viewport">
            <Transition name="slide" mode="out-in">
              <div :key="currentImageIndex" class="carousel__slide">
                <img
                  :src="imagesList[currentImageIndex]?.src"
                  :alt="imagesList[currentImageIndex]?.alt"
                />
                <span class="carousel__tag">{{ imagesList[currentImageIndex]?.label }}</span>
              </div>
            </Transition>

            <!-- Botones de navegación (solo se muestran si hay más de 1 imagen) -->
            <template v-if="imagesList.length > 1">
              <button
                type="button"
                class="carousel__btn carousel__btn--prev"
                @click="prevImage"
                :aria-label="ui.previousImage"
              >
                ‹
              </button>
              <button
                type="button"
                class="carousel__btn carousel__btn--next"
                @click="nextImage"
                :aria-label="ui.bextImage"
              >
                ›
              </button>

              <!-- Indicadores de puntos (dots) -->
              <div class="carousel__dots">
                <button
                  v-for="(_, idx) in imagesList"
                  :key="idx"
                  type="button"
                  class="carousel__dot"
                  :class="{ 'carousel__dot--active': idx === currentImageIndex }"
                  @click="currentImageIndex = idx"
                ></button>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- VISTA B: DISEÑO (Entregables Incluidos) -->
      <div
        v-else-if="type === 'diseno'"
        class="resume__content_deliverables"
        :class="{ 'is-hidden-mobile': activeTab !== 'resumen' }"
      >
        <div class="resume__content_deliverables--title">
          {{ data.proyectoNombre || 'Proyecto de Diseño' }}
          <strong style="margin: 0 0.5rem">|</strong>
          {{ data.planNombre || 'Integral' }}
        </div>
        <div class="resume__content_deliverables--wrapper">
          <div class="deliverables_card">
            <div class="deliverables_card_header">{{ui.includedDeliverables }}</div>
            <ul class="deliverables_list">
              <li
                v-for="(item, idx) in (data.entregables || [])"
                :key="idx"
              >
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- SECCIÓN LATERAL: AMBIENTES O ESPECIFICACIONES -->
      <div
        v-if="type === 'remodelacion'"
        class="resume__content_ambients"
        :class="{ 'is-hidden-mobile': activeTab !== 'resumen' }"
      >
        <div
          class="resume__content_ambients_ambient"
          v-for="espacio in activeEspacios"
          :key="espacio.key"
        >
          <AppIcons
            class="resume__content_ambients_ambient--icon"
            :icon="espacio.nombre"
            size="20"
          />
          <span>{{ espacio.count }} {{ espacio.label }}</span>
        </div>
      </div>

      <div
        v-else-if="type === 'diseno'"
        class="resume__content_specs"
        :class="{ 'is-hidden-mobile': activeTab !== 'resumen' }"
      >
        <div class="spec_item">
          <span class="spec_label">{{ui.location}}</span>
          <strong class="spec_value">{{ data.datos?.apartamento?.ciudad || 'N/A' }}</strong>
        </div>
        <div class="spec_item">
          <span class="spec_label">{{ui.projectArea}}</span>
          <strong class="spec_value">{{ data.area || 0 }} m²</strong>
        </div>
        <div class="spec_item highlight">
          <span class="spec_label">{{ui.estimatedInvestment}}</span>
          <strong class="spec_value">{{ data.costoFormateado }}</strong>
        </div>
      </div>

      <!-- PREVISUALIZACIÓN DEL MENSAJE -->
      <div
        class="resume__content_message"
        :class="{ 'is-hidden-mobile': activeTab !== 'mensaje' }"
      >
        <pre class="message_preview">{{ message }}</pre>
      </div>
    </div>

    <!-- PESTAÑAS MOBILE -->
    <div class="resume__tabs">
      <button
        type="button"
        class="resume__tabs_btn"
        :class="{ 'resume__tabs_btn--active': activeTab === 'resumen' }"
        @click="activeTab = 'resumen'"
      >
        {{ui.tabs.summary}}
      </button>
      <button
        type="button"
        class="resume__tabs_btn"
        :class="{ 'resume__tabs_btn--active': activeTab === 'mensaje' }"
        @click="activeTab = 'mensaje'"
      >
        {{ui.tabs.detail}}
      </button>
    </div>

    <!-- FOOTER Y ACCIONES -->
    <div class="resume__footer">
      <div class="resume__terms_check">
        <input
          type="checkbox"
          id="acceptedTerms"
          v-model="acceptedTerms"
        />
        <label for="acceptedTerms">
          {{ui.terms.accept}}
          <button
            type="button"
            class="btn__link"
            @click="showTermsModal = true"
          >
            {{ui.terms.link}}
          </button>
        </label>
      </div>

      <a
        :href="acceptedTerms ? whatsappUrl : 'javascript:void(0)'"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn__success"
        :class="{ 'btn__disabled': !acceptedTerms }"
        @click="handleConfirm"
      >
        {{ui.confirm}}
      </a>
    </div>

    <TermsModal v-model:show="showTermsModal" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { t, IMG, WA } from '@/composables/useInhabiStore'
import AppIcons from '@/components/atoms/AppIcons.vue'
import LogoComponent from '@/components/LogoComponent.vue'
import TermsModal from '@/components/molecules/TermsAndConditions.vue'


const props = defineProps({
  data: {
    type: Object,
    default: () => [],
  },
  type: {
    type: String,
    default: 'remodelacion',
    validator: (val) => ['remodelacion', 'diseno'].includes(val),
  },
})

const ui = t.value.resume.ui
const spaces = t.value.resume.spaces
const fallback = t.value.resume.fallback
const whatsapp  = t.value.resume.whatsapp

const emit = defineEmits(['select'])

const show = defineModel('show', { type: Boolean, default: false })
const activeTab = ref('resumen')
const acceptedTerms = ref(false)
const showTermsModal = ref(false)

// Estado del carrusel de imágenes
const currentImageIndex = ref(0)

const imagesList = computed(() => {
  if (props.type !== 'remodelacion' || !props.data?.combo || !props.data?.estilo) return []
  return [
    {
      src: IMG(`combos/${props.data.estilo}/bano/${props.data.combo}`),
      alt: ui.bathroom  ,
      label: ui.bathroom  ,
    },
    {
      src: IMG(`combos/${props.data.estilo}/cocina/${props.data.combo}`),
      alt: ui.kitchen ,
      label: ui.kitchen ,
    },
  ]
})

const nextImage = () => {
  if (imagesList.value.length === 0) return
  currentImageIndex.value = (currentImageIndex.value + 1) % imagesList.value.length
}

const prevImage = () => {
  if (imagesList.value.length === 0) return
  currentImageIndex.value =
    (currentImageIndex.value - 1 + imagesList.value.length) % imagesList.value.length
}

const clienteNombreCompleto = computed(() => {
  const p = props.data?.datos?.personales || {}
  const nombre = p.nombre || ''
  const apellido = p.apellido || ''
  return `${nombre} ${apellido}`.trim() || fallback.client
})

const activeEspacios = computed(() => {
  if (!props.data?.espacios) return []

  return Object.entries(props.data.espacios)
    .filter(([_, count]) => count > 0)
    .map(([nombre, count]) => {
      let sufijo = ''
      sufijo = spaces[nombre].singular

      if (count > 1) {
        sufijo = spaces[nombre].plural
      }

      const label = `${sufijo}`
      return {
        key: nombre,
        nombre,
        count,
        label,
        string: `${count} ${label}`,
      }
    })
})

const message = computed(() => {
  const p = props.data?.datos?.personales || {}
  const a = props.data?.datos?.apartamento || {}

  if (props.type === 'diseno') {
    return `Hola, mi nombre es *${p.nombre || ''} ${p.apellido || ''}*
Estoy interesad@ en realizar un proyecto de diseño con inhabi.co

Quisiera que revisaran esta cotización para iniciar con nuestro proyecto:

*Proyecto:* ${props.data?.proyectoNombre || 'N/A'}
*Plan:* ${props.data?.planNombre || 'N/A'}
*Inversión Estimada:* ${props.data?.costoFormateado || 'N/A'}

*Datos Personales:*
Nombre: ${p.nombre || ''} ${p.apellido || ''}
Teléfono: ${p.telefono || ''}
Correo: ${p.email || ''}

*Datos del Inmueble:*
Dirección: ${a.direccion || ''}
Ciudad: ${a.ciudad || ''}
Área: ${props.data?.area || a.area || 0} m²
Altura: ${a.altura || 2.4} m`
  }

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

const whatsappUrl = computed(() => {
  return `https://wa.me/${WA}?text=${encodeURIComponent(message.value)}`
})

const handleConfirm = () => {
  if (!acceptedTerms.value) return
  emit('select')
}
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
      :deep(*) {
        fill: var(--dark-hover);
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

    @media (max-width: 41.98rem) {
      .is-hidden-mobile {
        display: none !important;
      }
    }

    /* CONTENEDOR DE IMÁGENES / CARRUSEL */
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
        padding: 1rem;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 100%;
      }
    }

    &_deliverables {
      border: 1px solid var(--accent);
      border-radius: var(--radius-md);
      overflow: hidden;
      display: flex;
      flex-direction: column;

      @media (min-width: 42rem) {
        grid-area: images;
      }

      &--title {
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
      }

      &--wrapper {
        padding: 1rem;
        overflow-y: auto;

        .deliverables_card {
          &_header {
            font-weight: bold;
            color: var(--accent);
            margin-bottom: 1rem;
            font-size: 1.1rem;
          }

          .deliverables_list {
            list-style: none;
            padding: 0;
            margin: 0;
            display: flex;
            flex-direction: column;
            gap: 0.5rem;

            li {
              font-size: 0.95rem;
              color: #eee;
              padding-bottom: 0.4rem;
              border-bottom: 1px dashed color-mix(in srgb, var(--accent) 30%, transparent);

              &:last-child {
                border-bottom: none;
              }
            }
          }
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

    &_specs {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;

      @media (min-width: 42rem) {
        grid-area: ambients;
      }

      .spec_item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: rgba(255, 255, 255, 0.05);
        padding: 0.75rem 1rem;
        border-radius: 0.5rem;
        border: 1px solid var(--accent);

        .spec_label {
          color: #ccc;
          font-size: 0.95rem;
        }

        .spec_value {
          color: #fff;
          font-size: 1.1rem;
        }

        &.highlight {
          background: color-mix(in srgb, var(--accent) 15%, transparent);

          .spec_value {
            color: var(--accent);
            font-size: 1.25rem;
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

  &__tabs {
    overflow: hidden;
    display: flex;
    background: var(--dark-hover);
    flex-shrink: 0;
    width: calc(100% - 2rem);
    margin: auto;
    border-radius: var(--radius-md);

    @media (min-width: 42rem) {
      display: none;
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

  &__footer {
    padding: 0.75rem 1rem 2rem;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }
}

/* ESTILOS DEL CARRUSEL DE IMÁGENES */
.carousel {
  &__viewport {
    position: relative;
    width: 100%;
    max-width: 36rem;
    aspect-ratio: 16 / 9;
    border-radius: 0.75rem;
    overflow: hidden;
    background: rgba(0, 0, 0, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__slide {
    position: relative;
    width: 100%;
    height: 100%;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  }

  &__tag {
    position: absolute;
    bottom: 0.75rem;
    left: 0.75rem;
    background: rgba(0, 0, 0, 0.7);
    color: var(--accent);
    padding: 0.25rem 0.75rem;
    border-radius: 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.8rem;
    border: 1px solid var(--accent);
    backdrop-filter: blur(4px);
  }

  &__btn {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background: rgba(0, 0, 0, 0.6);
    color: var(--accent);
    border: 1px solid var(--accent);
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    line-height: 1;
    cursor: pointer;
    transition: all 0.2s ease;
    z-index: 2;

    &:hover {
      background: var(--accent);
      color: var(--dark-hover);
    }

    &--prev {
      left: 0.5rem;
    }

    &--next {
      right: 0.5rem;
    }
  }

  &__dots {
    position: absolute;
    bottom: 0.75rem;
    right: 0.75rem;
    display: flex;
    gap: 0.4rem;
    z-index: 2;
  }

  &__dot {
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.4);
    border: none;
    padding: 0;
    cursor: pointer;
    transition: all 0.2s ease;

    &--active {
      background: var(--accent);
      transform: scale(1.2);
    }
  }
}

/* Transición suave para las imágenes */
.slide-enter-active,
.slide-leave-active {
  transition: opacity 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
}

.resume__terms_check {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  font-size: 0.825rem;
  color: var(--text-muted, #ccc);

  input[type='checkbox'] {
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

.btn__disabled {
  opacity: 0.5;
  pointer-events: none;
}
</style>
