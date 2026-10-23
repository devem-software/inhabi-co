<template>
  <CleanLayout badge="diseño">
    <template #eyebrow>Diseños que inspiran</template>
    <template #title>Inhabi - Diseño</template>
    <template #content>
      <ComboCard
        v-for="(combo, idx) in combos"
        :key="idx"
        :image="combo.image"
        :keywords="combo.keywords"
        :title="combo.title"
        :description="combo.description"
        :litTitle="combo.listTitle"
        :items="combo.items"
      />
      <!-- <CombosSection/> -->
    </template>
  </CleanLayout>
</template>

<script setup>
import CleanLayout from "@/layouts/CleanLayout.vue";
import ComboCard from "@/components/molecules/ComboCard.vue";
import CombosSection from "@/components/CombosSection.vue";

const combos = [
  {
    image: "balance",
    keywords: ["hola", "mundo"],
    title: "Combo de prueba",
    description: "Este es un combo de pruebas para vincular a la tarjeta",
    listTitle: "Balance",
    items: ["cocina", "baño", "alcobas"],
  },
];
</script>
