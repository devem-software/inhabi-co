<template>
  <CleanLayout badge="Espacio VIS">
    <template #eyebrow>Diseños que inspiran</template>
    <template #title>Inhabi - Remodelacion VIS</template>
    <template #content>
      <div class="page" style="overflow: hidden">
        <div class="page__selection">
          <a
            :href="`#${s.label.toLowerCase()}`"
            v-for="(s, i) in steps"
            :key="i"
            :class="['step', s.selected ? 'accent' : '']"
            >{{ s.label }}</a
          >
        </div>
        <div class="page__content" style="overflow-y: auto">
          <h2 class="page__content_step" id="combo">1. Escoje un combo</h2>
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
              ]"
            />
          </div>
          <h2 class="page__content_step" id="estilo">2. Selecciona un estilo</h2>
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
              ]"
            />
          </div>
          <h2 class="page__content_step" id="ambientes">
            3. Elige los espacios que vas a remodelar
          </h2>
          <div class="ambients">
            <AmbientCard
              v-for="(esp, idx) in ICON_AMBIENTS"
              class="ambients__item"
              :key="idx"
              :label="esp"
              v-model:count="cotizacion.espacios[esp]"
            />
          </div>
          
          <h2 class="page__content_step" id="datos">
            4. Llena con tus datos
          </h2>
          <div class="data">
            <InfoClientCard
           class="data__item" v-model:personales="cotizacion.datos.personales" />
              <InfoAptoCard
             class="data__item" v-model:apartamento="cotizacion.datos.apartamento" />
          </div>
        </div>
      </div>
    </template>
  </CleanLayout>
</template>

<script setup>
import { ref } from "vue";
import CleanLayout from "@/layouts/CleanLayout.vue";
import ComboCard from "@/components/molecules/ComboCard.vue";
import StyleCard from "@/components/molecules/StyleCard.vue";
import AmbientCard from "@/components/molecules/AmbientCard.vue";
import InfoClientCard from "@/components/molecules/InfoClientCard.vue";
import InfoAptoCard from "@/components/molecules/InfoAptoCard.vue";
import { store, COMBOS, STYLES, t, ICON_AMBIENTS } from "@/composables/useInhabiStore.js";

const detailsCombos = ref(COMBOS);
const infoCombos = COMBOS.map((c) => c[store.lang]);

const detailsStyles = ref(STYLES);
const infoStyles = STYLES.map((s) => s[store.lang]);

console.log("detalles", detailsStyles);
console.log("info", infoStyles);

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
      nombre: null,
      apellido: null,
      telefono: null,
      email: null,
    },
    apartamento: {
      direccion: null,
      area: null,
      altura: null,
      ciudad: null,
    },
  },
});

import { computed } from "vue";

// Sustituyes el ref(steps) por un computed reactivo
const steps = computed(() => [
  {
    label: "COMBO",
    selected: cotizacion.value.combo !== null,
  },
  {
    label: "ESTILO",
    selected: cotizacion.value.estilo !== null,
  },
  {
    label: "AMBIENTES",
    // Se activa si todos los valores de espacios son distintos de 0
    selected: Object.values({ ...cotizacion.value.espacios }).every((v) => v > 0),
  },
  {
    label: "DATOS",
    selected:  (Object.values({ ...cotizacion.value.datos.personales }).every((v) => v !== null) &&  Object.values({ ...cotizacion.value.datos.apartamento }).every((v) => v !== null))
  },
]);

const selectCombo = (c) => {
  cotizacion.value.combo = c;
  steps.value[0].selected = true;
};

const selectStyle = (c) => {
  cotizacion.value.estilo = c;
  steps.value[1].selected = true;
};
</script>
<style scoped lang="scss">
.page {
  overflow: hidden;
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
      // font-size: 0.75rem;
      transition: all 0.2s ease-in-out;
      flex: 1;
      text-align: center;
      padding: 0.5rem 0.5rem 0.5rem 0.5rem;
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
    overflow-y: auto;
    padding-bottom: 3rem;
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
.ambients, .data {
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
.ambients{
  padding-top:2rem;
  margin:0 auto;
  max-width: 84rem;
  gap:2rem;
}

.data__item{
  display:flex;
  flex-direction:column;
  width: 40rem;
}
</style>
