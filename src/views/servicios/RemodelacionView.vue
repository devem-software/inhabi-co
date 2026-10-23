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
        </div>
      </div>
      <!-- <CombosSection/> -->
    </template>
  </CleanLayout>
</template>

<script setup>
import { ref } from "vue";
import CleanLayout from "@/layouts/CleanLayout.vue";
import ComboCard from "@/components/molecules/ComboCard.vue";
import StyleCard from "@/components/molecules/StyleCard.vue";
import { store, COMBOS, STYLES } from "@/composables/useInhabiStore.js";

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
    habitaciones: 0,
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

const steps = ref([
  {
    label: "COMBO",
    selected: false,
  },
  {
    label: "ESTILO",
    selected: false,
  },
  {
    label: "AMBIENTES",
    selected: false,
  },
  {
    label: "DATOS",
    selected: false,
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
      $color :color-mix(in srgb,var(--accent), transparent);
      backdrop-filter: blur(2px);
      font-family: var(--font-mono);
      // font-size: 0.75rem;
      transition: all 0.2s ease-in-out;
      flex:1;
      text-align:center;
      padding: .5rem 0.5rem 0.5rem 0.5rem;
      background-image: linear-gradient(to right, $color 50%, transparent 50%);
      background-size: 201% 100%;
      background-position: right bottom;
      transition: background-position 0.3s ease-in-out, color 0.3s ease-in-out;
      &.accent {
        background-position: left bottom;
        color: var(--dark-hover);
        font-weight:700;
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
      font-style:italic;
      font-size: clamp(2rem, 5vw, 3rem);
      &:not(:first-child) {
        margin-top: 2.5rem;
        padding-top: 2.5rem;
      }
    }
  }
}
.combos,
.styles {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1rem;
  justify-content: space-evenly;
  &__item {
    width: 100%;
    min-width: 20rem;
    max-width: 25%;
  }
}
</style>
