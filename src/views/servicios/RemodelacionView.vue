<template>
  <CleanLayout
    badge="VIS"
    :cotizar="false">
    <template #eyebrow>Diseños que inspiran</template>
    <template #title>Inhabi - Remodelación VIS</template>
    <template #content>
      <div class="page">
        <!-- Barra de progreso / Pasos -->
        <div class="page__selection">
          <a
            :href="`#${s.label.toLowerCase()}`"
            v-for="(s, i) in steps"
            :key="i"
            :class="['step', s.selected ? 'accent' : '']"
            >{{ s.label }}</a
          >
        </div>

        <!-- Contenedor con espacio dinámico inferior si la cotización está completa -->
        <div
          class="page__content"
          :class="{ 'page__content--has-complete': isCotizacionComplete }">
          <div class="page__content_eyebrow">
            Siempre queremos que te sientas acompañado, por lo que a continuacion te vamos a ofrecer paso a paso la eleccion de la remodelación para tu apartamento
          </div>

          <!-- Paso 1: Combos -->
          <h2
            class="page__content_step"
            id="combo">
            1. Escoge un combo
          </h2>
          <div class="combos">
            <ComboCard
              v-for="(combo, idx) in detailsCombos"
              :key="idx"
              :image="combo.img"
              :keywords="infoCombos[idx].kw"
              :title="combo.id"
              :description="infoCombos[idx].d"
              :listTitle="'COMBO ' + infoCombos[idx].name"
              :items="infoCombos[idx].items"
              :selected="cotizacion.combo === combo.id"
              class="combos__item"
              :actions="[
                {
                  label: cotizacion.combo === combo.id ? 'Elegido' : 'Elegir',
                  action: () => selectCombo(combo.id),
                },
              ]" />
          </div>

          <!-- Paso 2: Estilos -->
          <h2
            class="page__content_step"
            id="estilo">
            2. Selecciona un estilo
          </h2>
          <div class="styles">
            <StyleCard
              class="styles__item"
              v-for="(style, idx) in detailsStyles"
              :key="idx"
              :image="style.img"
              :title="infoStyles[idx].name"
              :hotspots="style.hs"
              :keywords="infoStyles[idx].kw"
              :description="infoStyles[idx].d"
              :note="infoStyles[idx].fit"
              :selected="cotizacion.estilo === style.id"
              :actions="[
                {
                  label: cotizacion.estilo === style.id ? 'Elegido' : 'Elegir',
                  action: () => selectStyle(style.id),
                },
              ]" />
          </div>

          <!-- Paso 3: Ambientes -->
          <h2
            class="page__content_step"
            id="ambientes">
            3. Elige los espacios que vas a remodelar
          </h2>
          <div class="ambients">
            <AmbientCard
              v-for="(esp, idx) in ICON_AMBIENTS"
              class="ambients__item"
              :key="idx"
              :label="esp"
              v-model:count="cotizacion.espacios[esp]" />
          </div>

          <!-- Paso 4: Datos personales y del inmueble -->
          <h2
            class="page__content_step"
            id="datos">
            4. Llena con tus datos
          </h2>
          <div class="data">
            <InfoClientCard
              class="data__item"
              v-model:personales="cotizacion.datos.personales" />
            <InfoAptoCard
              class="data__item"
              v-model:apartamento="cotizacion.datos.apartamento" />
          </div>

          <!-- Banner fijo inferior cuando todo está validado -->
          <Transition name="fade">
            <div
              v-if="isCotizacionComplete"
              class="data__complete">
              <div class="data__complete_title">Revisa la información antes de continuar</div>
              <div>
                <div
                  class="data__complete_btn btn btn__big btn__success"
                  @click="showConfirm = true">
                  ENVÍANOS TU PROYECTO, DEL RESTO NOS ENCARGAMOS NOSOTROS
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <!-- Resumen Modal -->
      <ResumeCard
        v-model:show="showConfirm"
        v-if="showConfirm"
        :data="cotizacion"
        type="remodelacion" />
    </template>
  </CleanLayout>
</template>

<script setup>
import { ref, computed } from 'vue'
import CleanLayout from '@/layouts/CleanLayout.vue'
import ComboCard from '@/components/molecules/ComboCard.vue'
import StyleCard from '@/components/molecules/StyleCard.vue'
import AmbientCard from '@/components/molecules/AmbientCard.vue'
import InfoClientCard from '@/components/molecules/InfoClientCard.vue'
import InfoAptoCard from '@/components/molecules/InfoAptoCard.vue'
import ResumeCard from '@/components/molecules/ResumeCard.vue'
import { store, COMBOS, STYLES, ICON_AMBIENTS } from '@/composables/useInhabiStore.js'
import { usePageSeo } from '@/composables/usePageSeo.js'

usePageSeo({
  title: 'Inhabi - VIS',
  description:
    'Cotiza tu proyecto de remodelación de obra gris o apartamento VIS con Inhabi, elige entre nuestros combos y estilos para transformar tu espacio.',
  image: 'servicios-remodelacion.png',
  keywords: 'remodelación, VIS, combos, estilos, Inhabi, cotización, diseño de interiores',
})

const detailsCombos = ref(COMBOS)
const infoCombos = COMBOS.map((c) => c[store.lang])

const detailsStyles = ref(STYLES)
const infoStyles = STYLES.map((s) => s[store.lang])

const cotizacion = ref({
  combo: null,
  estilo: null,
  espacios: {
    cocina: 0,
    bano: 0,
    habitacion: 0,
    sala: 0,
    lavanderia: 0,
  },
  datos: {
    personales: {
      nombre: '',
      apellido: '',
      telefono: '',
      email: '',
    },
    apartamento: {
      direccion: '',
      area: null,
      altura: '',
      ciudad: '',
    },
  },
})

// Regex para validación estricta de campos
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^[3]\d{9}$/ // Formato celular Colombia (10 dígitos iniciando por 3)

// Helpers de validación
const isValidText = (val) => typeof val === 'string' && val.trim().length > 1
const isValidEmail = (val) => typeof val === 'string' && EMAIL_REGEX.test(val.trim())
const isValidPhone = (val) => typeof val === 'string' && PHONE_REGEX.test(val.trim().replace(/\s+/g, ''))
const isValidNumber = (val) => typeof val === 'number' && val > 0

// Evaluación computada de los 4 pasos
const steps = computed(() => [
  {
    label: 'COMBO',
    selected: Boolean(cotizacion.value.combo),
  },
  {
    label: 'ESTILO',
    selected: Boolean(cotizacion.value.estilo),
  },
  {
    label: 'AMBIENTES',
    selected: Object.values(cotizacion.value.espacios).some((v) => v > 0),
  },
  {
    label: 'DATOS',
    selected:
      isValidText(cotizacion.value.datos.personales.nombre) &&
      isValidText(cotizacion.value.datos.personales.apellido) &&
      isValidPhone(cotizacion.value.datos.personales.telefono) &&
      isValidEmail(cotizacion.value.datos.personales.email) &&
      isValidText(cotizacion.value.datos.apartamento.direccion) &&
      isValidText(cotizacion.value.datos.apartamento.ciudad) &&
      isValidNumber(cotizacion.value.datos.apartamento.area),
  },
])

// Determina si la cotización completa es válida
const isCotizacionComplete = computed(() => {
  return steps.value.every((step) => step.selected === true)
})

const selectCombo = (c) => {
  cotizacion.value.combo = c
}

const selectStyle = (s) => {
  cotizacion.value.estilo = s
}

const showConfirm = ref(false)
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
      transition:
        background-position 0.3s ease-in-out,
        color 0.3s ease-in-out;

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
    &_eyebrow{
      font-size: clamp(1rem, 2vw, 1.5rem);
      margin-top: 1rem;
      color:var(--ink-muted-accent);
    }

    /* Espacio extra de 8rem al completar los campos para no sobreponer data__complete */
    &--has-complete {
      padding-bottom: 15rem;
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

.combos,
.styles,
.ambients,
.data {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1rem;
  justify-content: space-evenly;

  &__item {
    width: 100%;
    min-width: 20rem;
    max-width: 30rem;
  }
}

.ambients {
  padding-top: 2rem;
  margin: 0 auto;
  max-width: 84rem;
  gap: 2rem;
}

.data__item {
  display: flex;
  flex-direction: column;
  width: 40rem;
}

.data {
  &__complete {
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

    &_title {
      font-family: var(--font-cursive);
      font-weight: 300;
      font-style: italic;
      font-size: clamp(1.25rem, 3vw, 1.75rem);
      margin-bottom: 0.75rem;
    }

    &_btn {
      cursor: pointer;
    }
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
