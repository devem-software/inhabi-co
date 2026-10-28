<script setup>
import termsData from '@/data/terms_and_conditions.json'

const show = defineModel('show', { type: Boolean, default: false })
</script>

<template>
  <Transition name="fade">
    <div v-if="show" class="terms-modal__overlay" @click.self="show = false">
      <div class="terms-modal__card">
        <div class="terms-modal__head">
          <h3>{{ termsData.titulos.principal }}</h3>
          <button type="button" class="terms-modal__close" @click="show = false">&times;</button>
        </div>

        <div class="terms-modal__body">
          <section v-for="sec in termsData.secciones" :key="sec.id">
            <h4>{{ sec.numero }}. {{ sec.titulo }}</h4>
            <p v-for="(p, idx) in sec.contenido" :key="idx">{{ p }}</p>
          </section>
        </div>

        <div class="terms-modal__foot">
          <button type="button" class="btn btn__accent" @click="show = false">Entendido</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style lang="scss" scoped>
.terms-modal {
  &__overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.75);
    backdrop-filter: blur(4px);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
  }

  &__card {
    background: var(--dark);
    border: 1px solid var(--accent);
    border-radius: var(--radius-md, 0.75rem);
    width: min(90vw, 40rem);
    max-height: 85vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    overflow: hidden;
  }

  &__head {
    padding: 1rem 1.25rem;
    background: var(--accent);
    color: var(--dark-hover);
    display: flex;
    justify-content: space-between;
    align-items: center;

    h3 {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 800;
    }
  }

  &__close {
    background: transparent;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: var(--dark-hover);
    font-weight: bold;
  }

  &__body {
    padding: 1.25rem;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    color: var(--text-color, #e0e6ed);
    font-size: 0.9rem;
    line-height: 1.5;

    h4 {
      color: var(--accent);
      margin-bottom: 0.35rem;
      font-size: 0.95rem;
    }

    p {
      margin: 0;
    }
  }

  &__foot {
    padding: 1rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    justify-content: flex-end;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>