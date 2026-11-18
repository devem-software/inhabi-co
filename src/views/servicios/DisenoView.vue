<template>
  <CleanLayout
    badge="diseño"
    theme="light">
    <template #eyebrow>{{catalog.ui.eyebrow}}</template>
    <template #title>{{catalog.ui.title}}</template>
    <template #subtitle>{{catalog.ui.subtitle}}</template>
    <template #content>
      <div
        class="page"
        v-if="catalog">
        <!-- Barra de navegación fija / Pasos -->
        <div class="page__selection">
          <a
            v-for="(s, i) in steps"
            :key="i"
            :href="`#${s.id}`"
            :class="['step', s.selected ? 'accent' : '']">
            {{ s.id.toUpperCase() }}
          </a>
        </div>

        <!-- Contenedor principal -->
        <div
          class="page__content"
          :class="{ 'page__content--has-complete': isSelectionComplete }">
          <div class="page__content_eyebrow"></div>

          <!-- Paso 1: Tipo de Proyecto -->
          <h2
            class="page__content_step"
            id="proyecto">
            1. {{ catalog.ui.step1 }}
          </h2>
          <div class="projects-grid">
            <div
              v-for="proyecto in catalog.tipos_proyecto"
              :key="proyecto.id"
              class="project-card"
              :class="{ 'project-card--active': proyectoSeleccionadoId === proyecto.id }"
              @click="seleccionarProyecto(proyecto)">
              <div class="project-card__title">{{ proyecto.nombre }}</div>
              <div
                class="project-card__badge"
                v-if="!proyecto.tarifas.esencial">
                {{ catalog.ui.onlyIntegral }}
              </div>
            </div>
          </div>

          <!-- Paso 2: Ingreso de Área (m²) -->
          <h2
            class="page__content_step"
            id="area">
            2. {{ catalog.ui.step2 }}
          </h2>
          <div class="area">
            <div class="area__title">
              <label>Área aproximada</label>
              <div class="area__title_value">{{ areaActual }} m²</div>
            </div>
            <div class="area__slider">
              <input
                type="range"
                :min="espacio.min || 14"
                :max="espacio.max || 350"
                step="1"
                :value="areaActual"
                @input="actualizarArea"
                class="area__slider_input" />
            </div>
            <div class="area__slider_labels">
              <span>{{ espacio.min || 14 }} m²</span>
              <span>{{ espacio.max || 350 }} m²</span>
            </div>
          </div>

          <!-- Paso 3: Selección de Plan -->
          <h2
            class="page__content_step"
            id="plan">
            3. {{ catalog.ui.step3 }}
          </h2>
          <div class="planes-grid">
            <!-- Plan Esencial -->
            <div
              class="plan-card"
              :class="{
                'plan-card--active': planSeleccionado === 'esencial',
                'plan-card--disabled': !proyectoActual || !proyectoActual.tarifas.esencial,
              }"
              @click="proyectoActual?.tarifas.esencial && seleccionarPlan('esencial')">
              <div class="plan-card__header">
                <h3>{{ getPlanNombre('esencial') }}</h3>
                <div
                  class="plan-card__price"
                  v-if="proyectoActual?.tarifas.esencial">
                  {{ formatPrecio(costoEsencial) }}
                </div>
                <div
                  class="plan-card__price plan-card__price--unavailable"
                  v-else>
                  {{ catalog.ui.notApplicable }}
                </div>
              </div>

              <p
                class="plan-card__notice"
                v-if="proyectoActual && !proyectoActual.tarifas.esencial">
                {{ catalog.ui.onlyIntegralNotice }}
              </p>

              <ul
                v-else-if="proyectoActual"
                class="plan-card__list">
                <li
                  v-for="(item, idx) in proyectoActual.entregables.esencial"
                  :key="idx">
                  {{ item }}
                </li>
              </ul>
            </div>

            <!-- Plan Integral -->
            <div
              class="plan-card"
              :class="{
                'plan-card--active': planSeleccionado === 'integral',
                'plan-card--disabled': !proyectoActual,
              }"
              @click="proyectoActual && seleccionarPlan('integral')">
              <div class="plan-card__ribbon btn btn__big btn__outine">{{ catalog.ui.recommended }}</div>
              <div class="plan-card__header">
                <h3>{{ getPlanNombre('integral') }}</h3>
                <div
                  class="plan-card__price"
                  v-if="proyectoActual">
                  {{ formatPrecio(costoIntegral) }}
                </div>
                <div
                  class="plan-card__price plan-card__price--unavailable"
                  v-else>
                  {{ catalog.ui.notApplicable }}
                </div>
              </div>

              <ul
                v-if="proyectoActual"
                class="plan-card__list">
                <li
                  v-for="(item, idx) in proyectoActual.entregables.integral"
                  :key="idx">
                  {{ item }}
                </li>
              </ul>
            </div>
          </div>

          <!-- Paso 4: Datos Personales y del Inmueble -->
          <h2
            class="page__content_step"
            id="datos">
            4. {{catalog.ui.step4}}
          </h2>
          <div class="data">
            <InfoClientCard
              theme="light"
              class="data__item"
              v-model:personales="cotizacion.datos.personales" />
            <InfoAptoCard
              theme="light"
              class="data__item"
              v-model:apartamento="cotizacion.datos.apartamento"
              :areaEnabled="false"
              :alturaEnabled="false" />
          </div>

          <!-- Banner Fijo Inferior al Tener Selección Completa -->
          <Transition name="fade">
            <div
              v-if="isSelectionComplete"
              class="data__complete_bar">
              <div class="data__complete_bar_info">
                <div class="data__complete_bar_title">{{ proyectoActual?.nombre }} — {{ getPlanNombre(planSeleccionado) }}</div>
                <div class="data__complete_bar_price">{{ areaActual }} m² | Total: {{ formatPrecio(costoSeleccionado) }} {{ catalog.moneda }}</div>
              </div>
              <button
                type="button"
                class="btn btn__big btn__success"
                @click="showResumeModal = true">
                {{catalog.ui.seeResume}}
              </button>
            </div>
          </Transition>
        </div>

        <!-- Modal de Resumen Completo -->
        <ResumeCard
          v-if="showResumeModal"
          v-model:show="showResumeModal"
          type="diseno"
          :data="resumePayload"
          @select="emitirSeleccion" />
      </div>
    </template>
  </CleanLayout>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import CleanLayout from '@/layouts/CleanLayout.vue'
import InfoClientCard from '@/components/molecules/InfoClientCard.vue'
import InfoAptoCard from '@/components/molecules/InfoAptoCard.vue'
import ResumeCard from '@/components/molecules/ResumeCard.vue'

import { usePageSeo } from '@/composables/usePageSeo.js'
import { store } from '@/composables/useInhabiStore.js'
import datosPlanes from '@/data/servicios/diseno.json'

usePageSeo({
  title: 'Inhabi - Diseño de Interiores y Arquitectura',
  description:
    'Visualiza el potencial de tu espacio con Inhabi. Creamos propuestas funcionales y personalizadas en 3D; cotiza tu proyecto de diseño de interiores y arquitectura en Bogotá.',
  image: 'servicios-diseno.png',
  keywords: 'diseño de interiores, arquitectura, visualización 3D, renders, remodelación, Inhabi, cotización, Bogotá',
})

const espacio = defineModel('espacio', {
  type: Object,
  default: () => ({
    area: 20,
    altura: 2.4,
    min: 14,
    max: 350,
  }),
})

const proyectoSeleccionadoId = ref(null)
const planSeleccionado = ref(null)
const areaModificada = ref(false)
const showResumeModal = ref(false)

// Estructura para datos del cliente e inmueble
const cotizacion = ref({
  datos: {
    personales: {
      nombre: '',
      apellido: '',
      telefono: '',
      email: '',
    },
    apartamento: {
      direccion: '',
      ciudad: '',
      area: espacio.value?.area || 20,
      altura: 2.4,
    },
  },
})

// Sincronización del área entre el slider global del paso 2 y el formulario del paso 4
watch(
  () => espacio.value?.area,
  (newArea) => {
    if (newArea) {
      cotizacion.value.datos.apartamento.area = newArea
    }
  },
  { immediate: true },
)

const areaActual = computed(() => cotizacion.value.datos.apartamento?.area || 20)

const actualizarArea = (e) => {
  areaModificada.value = true
  const val = Number(e.target.value)
  cotizacion.value.datos.apartamento = {
    ...cotizacion.value.datos.apartamento,
    area: val,
  }
}

const catalog = computed(() => datosPlanes[store.lang] || datosPlanes.es)

const proyectoActual = computed(() => {
  return catalog.value?.tipos_proyecto.find((p) => p.id === proyectoSeleccionadoId.value)
})

const calcularCostoTotal = (tarifaConfig, area) => {
  if (!tarifaConfig || !area || area <= 0) return 0

  if (tarifaConfig.tipo === 'plano') {
    return Math.round(area * tarifaConfig.valor_m2)
  }

  if (tarifaConfig.tipo === 'escalonado') {
    let total = tarifaConfig.base.valor_fijo

    if (area <= tarifaConfig.base.hasta_m2) {
      return total
    }

    let areaRestante = area - tarifaConfig.base.hasta_m2

    for (const rango of tarifaConfig.rangos) {
      if (areaRestante <= 0) break

      const limiteRango = rango.hasta_m2 ? rango.hasta_m2 - rango.desde_m2 + 1 : Infinity
      const m2EnRango = Math.min(areaRestante, limiteRango)

      total += m2EnRango * rango.valor_m2_adic
      areaRestante -= m2EnRango
    }

    return Math.round(total)
  }

  return 0
}

const costoEsencial = computed(() => {
  if (!proyectoActual.value?.tarifas.esencial) return 0
  return calcularCostoTotal(proyectoActual.value.tarifas.esencial, areaActual.value)
})

const costoIntegral = computed(() => {
  if (!proyectoActual.value?.tarifas.integral) return 0
  return calcularCostoTotal(proyectoActual.value.tarifas.integral, areaActual.value)
})

const costoSeleccionado = computed(() => {
  return planSeleccionado.value === 'esencial' ? costoEsencial.value : costoIntegral.value
})

const entregablesSeleccionados = computed(() => {
  if (!proyectoActual.value || !planSeleccionado.value) return []
  return proyectoActual.value.entregables[planSeleccionado.value] || []
})

// Validadores para el Paso 4
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const isDatosComplete = computed(() => {
  const { personales, apartamento } = cotizacion.value.datos
  const pValido =
    Boolean(personales.nombre?.trim()) &&
    Boolean(personales.apellido?.trim()) &&
    Boolean(personales.telefono?.trim()) &&
    EMAIL_REGEX.test(personales.email?.trim() || '')

  const aValido = Boolean(apartamento.direccion?.trim()) && Boolean(apartamento.ciudad?.trim())

  return pValido && aValido
})

const steps = computed(() => [
  {
    id: 'proyecto',
    label: catalog.value.ui.step1.toUpperCase(),
    selected: Boolean(proyectoSeleccionadoId.value),
  },
  {
    id: 'area',
    label: catalog.value.ui.step2.toUpperCase(),
    selected: Boolean(areaModificada.value),
  },
  {
    id: 'plan',
    label: catalog.value.ui.step3.toUpperCase(),
    selected: Boolean(planSeleccionado.value),
  },
  {
    id: 'datos',
    label: 'DATOS',
    selected: isDatosComplete.value,
  },
])

const isSelectionComplete = computed(() => {
  return Boolean(proyectoSeleccionadoId.value) && Boolean(areaModificada.value) && Boolean(planSeleccionado.value) && isDatosComplete.value
})

const getPlanNombre = (planId) => {
  if (!planId) return ''
  const plan = catalog.value.planes.find((p) => p.id === planId)
  return plan ? plan.nombre : planId
}

const seleccionarProyecto = (proyecto) => {
  proyectoSeleccionadoId.value = proyecto.id
  if (!proyecto.tarifas.esencial && planSeleccionado.value === 'esencial') {
    planSeleccionado.value = 'integral'
  }
}

const seleccionarPlan = (planId) => {
  planSeleccionado.value = planId
}

const formatPrecio = (valor) => {
  if (!valor) return 'N/A'
  const locale = store.lang === 'es' ? 'es-CO' : 'en-US'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: catalog.value.moneda,
    maximumFractionDigits: 0,
  }).format(valor)
}

// Payload dinámico para pasar a ResumeCard.vue
const resumePayload = computed(() => ({
  proyectoNombre: proyectoActual.value?.nombre,
  planNombre: getPlanNombre(planSeleccionado.value),
  area: areaActual.value,
  costoFormateado: `${formatPrecio(costoSeleccionado.value)} ${catalog.value.moneda}`,
  entregables: entregablesSeleccionados.value,
  datos: cotizacion.value.datos,
}))

const emitirSeleccion = () => {
  emit('select', {
    tipoProyectoId: proyectoActual.value.id,
    planId: planSeleccionado.value,
    area: areaActual.value,
    costoTotal: costoSeleccionado.value,
    datos: cotizacion.value.datos,
    lang: store.lang,
  })
}
</script>

<style scoped lang="scss">
.page {
  &__selection {
    position: fixed;
    bottom: 0;
    left: 0;
    display: flex;
    flex-direction: row;
    justify-content: space-evenly;
    align-items: center;
    z-index: 3;
    background: color-mix(in srgb, var(--dark) 50%, transparent);
    backdrop-filter: blur(4px);
    width: 100%;

    .step {
      $color: color-mix(in srgb, var(--accent), transparent);
      backdrop-filter: blur(2px);
      font-family: var(--font-mono);
      transition: all 0.2s ease-in-out;
      flex: 1;
      text-align: center;
      padding: 0.5rem;
      background-image: linear-gradient(to right, $color 50%, transparent 50%);
      background-size: 201% 100%;
      background-position: right bottom;
      transition: all 0.3s ease-in-out;

      &.accent {
        background-position: left bottom;
        color: var(--dark-hover);
        font-weight: 700;
        box-shadow: inset 0 -3px 0 var(--accent);
      }
    }
  }

  &__content {
    height: 100%;
    padding-bottom: 3rem;
    transition: padding-bottom 0.4s ease-in-out;
    width: 100%;
    max-width: 64rem;
    margin: 0 auto;

    &--has-complete {
      padding-bottom: 12rem;
    }

    &_step {
      font-family: var(--font-cursive);
      scroll-margin-top: 5rem;
      font-weight: 300;
      font-style: italic;
      font-size: clamp(2rem, 5vw, 3rem);

      &:not(:first-child) {
        margin-top: 2.5rem;
        padding-top: 2.5rem;
      }
    }
  }
}

.data {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1rem;
  justify-content: space-evenly;

  &__item {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 30rem;
  }
}

.projects-grid,
.planes-grid {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1rem;
  justify-content: space-evenly;
}

.planes-grid {
  gap: 2rem;
}

.project-card {
  width: 100%;
  min-width: 18rem;
  max-width: 20rem;
  background: var(--light);
  border: 1px solid var(--light-accent);
  box-shadow: 0 0.25rem 0.5rem -0.5rem var(--dark);
  border-radius: 1rem;
  padding: 1.5rem;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  transition: all 0.2s ease;

  &:hover {
    box-shadow: 0 0.375rem 0.375rem -0.45rem var(--dark);
  }

  &--active {
    border-color: var(--ink);
    background: var(--accent);
    box-shadow: 0 0.5rem 0.5rem -0.25rem var(--accent);
    color: var(--ink-muted);
    .project-card__badge{
      border:1px solid var(--ink-muted);
    }

    &:hover {
      box-shadow: 0 0.5rem 0.5rem -0.25rem var(--accent);
    }
  }

  &__title {
    font-family: var(--font-classic);
    font-size: clamp(1.315rem, 2vw, 2rem);
    color: var(--dark-hover);
    font-weight: 500;
    text-align: center;
  }

  &__badge {
    font-size: 0.75rem;
    background-color: var(--accent);
    color: var(--dark);
    padding: 0.25rem 0.6rem;
    border-radius: 0.5rem;
    font-weight: 700;
    box-shadow: 0 .125rem .25rem -2px var(--ink-muted);
  }
}

.area {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 30rem;
  min-width: 20rem;
  margin: 0 auto;

  &__title {
    color: var(--ink-dark);
    font-weight: 500;
    display:flex;
    flex-direction: row;
    width: 100%;
    justify-content: space-between;
    align-items:center;
    &_value{
      font-size: 2rem;
      font-family: var(--font-cursive);
    }
  }

  &__slider {
    width: 100%;
    max-width: 30rem;
    min-width: 20rem;
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 1rem;

    &_input {
      width: 100%;
      cursor: pointer;
      background: var(--light);
      border: 1px solid var(--accent);
      appearance: none;
      appearance: none;
      height: 0.5rem;
      border-radius: 0.25rem;
      outline: none;
      &::-webkit-slider-thumb {
        appearance: none;
        width: 1.25rem;
        height: 1.25rem;
        border-radius: 50%;
        background: var(--ink-accent);
        box-shadow: 0 0.185rem 0.25rem -2px var(--ink-dark);
        cursor: pointer;
        transition: transform 0.1s ease;
      }

      &::-webkit-slider-thumb:hover {
        transform: scale(1.15);
      }
    }

    &_value {
      text-align: center;
      font-weight: 600;
      color: var(--ink-dark);
      min-width: 4rem;
    }
  }

  &__slider_labels {
    width: 100%;
    max-width: 30rem;
    display: flex;
    justify-content: space-between;
    font-size: 0.85rem;
    color: var(--ink-dark);
    opacity: 0.7;
  }
}

.plan-card {
  position: relative;
  width: 100%;
  min-width: 20rem;
  max-width: 30rem;
  background: var(--light);
  border: 1px solid var(--accent);
  border-radius: 1rem;
  padding: 2rem;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;

  &:hover:not(&--disabled) {
    border-color: var(--accent);
  }

  &--active {
    border-color: var(--accent);
    background: color-mix(in srgb, var(--accent) 10%, transparent);
    background: var(--accent);
    box-shadow: 0 0 20px color-mix(in srgb, var(--accent) 20%, transparent);
    * {
      color: var(--dark-hover) !important;
    }
  }

  &--disabled {
    opacity: 0.25;
    cursor: not-allowed;
  }

  &__ribbon {
    position: absolute;
    top: -1.5rem;
    height:3rem;
    right: 1.5rem;
    color: var(--dark);
    box-shadow: 0 .125rem .25rem -2px var(--ink-muted);
    border:1px solid var(--ink-soft-accent);
  }

  &__header {
    // margin-bottom: 1.5rem;

    h3 {
      font-size: 1.5rem;
    }
  }

  &__price {
    font-weight: bold;
    color: var(--ink-muted-accent);
    font-family: var(--font-cursive);
    font-size:2.5rem;
    margin: 1.5rem 0;

    &--unavailable {
      font-size: 1.25rem;
      opacity: 0.6;
      color: inherit;
      display:none;
    }
  }

  &__notice {
    font-size: 0.95rem;
    opacity: 0.8;
    margin-top: 1rem;
    line-height: 1.4;
  }

  &__list {
    list-style: none;
    padding: 0;
    margin: 1rem 0 0 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    font-weight: 700;
    color: var(--ink-muted);

    li {
      font-size: 0.95rem;
      padding-bottom: 0.4rem;
      border-bottom: 1px dashed color-mix(in srgb, var(--accent) 20%, transparent);

      &:last-child {
        border-bottom: none;
      }
    }
  }
}

.data__complete_bar {
  position: fixed;
  bottom: 3.5rem;
  left: 50%;
  transform: translateX(-50%);
  width: min(90vw, 50rem);
  background-color: var(--accent);
  color: var(--dark);
  border-radius: 1rem;
  padding: 1.25rem 1.5rem;
  text-align: center;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  align-items: center;

  &_title {
    font-family: var(--font-cursive);
    font-weight: 300;
    font-style: italic;
    font-size: clamp(1.25rem, 3vw, 1.75rem);
  }

  &_price {
    font-weight: bold;
    font-size: 1.1rem;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translate(-50%, 1.5rem);
}
</style>
