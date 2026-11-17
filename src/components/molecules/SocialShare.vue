<template>
  <div class="share-network">
    <span class="share-label">Comparte:</span>

    <a
      v-for="net in SHARE_NETWORK"
      :key="net.id"
      :href="getShareUrl(net.id)"
      :target="net.id === 'copy' ? '_self' : '_blank'"
      rel="noopener noreferrer"
      class="share-network__item"
      :aria-label="`Compartir en ${net.name}`"
      @click="handleShareClick($event, net.id)">
      <!-- Pasamos el tamaño y el color dinámicamente -->
      <SocialIcons
        :social="net.icon"
        :size="size"
        :fill="fill" />
    </a>

    <!-- Tooltip de "Copiado" -->
    <span
      v-if="showCopied"
      class="share-network__tooltip"
      >¡Enlace copiado!</span
    >
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { SHARE_NETWORK } from '@/composables/useInhabiStore'
import SocialIcons from '@/components/atoms/SocialIcons.vue'

const props = defineProps({
  url: {
    type: String,
    required: true,
    default: typeof window !== 'undefined' ? window.location.href : '',
  },
  title: {
    type: String,
    default: 'Inhabi Remodelaciones',
  },
  size: {
    type: [Number, String],
    default: 24,
  },
  fill: {
    type: String,
    default: 'var(--ink-accent)',
  },
})

const showCopied = ref(false)

// Genera la URL de compartir
const getShareUrl = (networkId) => {
  const message = `Mira este increíble proyecto\n\n*${props.title}*\n\n${props.url}`
  const encodedMessage = encodeURIComponent(message)
  const encodedUrl = encodeURIComponent(props.url)

  switch (networkId) {
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
    case 'x':
      return `https://twitter.com/intent/tweet?text=${encodedMessage}`
    case 'whatsapp':
      return `https://api.whatsapp.com/send?text=${encodedMessage}`
    case 'telegram':
      return `https://t.me/share/url?url=${encodedUrl}&text=${encodedMessage}`
    case 'linkedin':
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
    case 'copy':
    case 'instagram': // Por si decides usar el icono de instagram para copiar
      return '#' // Importante: '#' evita que la página se recargue o navegue a la raíz
    default:
      return props.url
  }
}

// Maneja el click con lógica robusta para móviles
const handleShareClick = async (event, networkId) => {
  if (networkId === 'copy' || networkId === 'instagram') {
    event.preventDefault()

    // 1. Formamos el mensaje explícitamente
    const messageToCopy = `Mira este increíble proyecto\n\n*${props.title}*\n\n${props.url}`

    // 2. LO MOSTRAMOS EXPLÍCITAMENTE EN LA CONSOLA PARA QUE LO VERIFIQUES
    console.log('=========================================')
    console.log('📋 MENSAJE EXACTO QUE SE VA A COPIAR:')
    console.log(messageToCopy)
    console.log('=========================================')

    try {
      // INTENTO 1: API Moderna (Funciona en Chrome Android y Safari iOS 13+ si es HTTPS)
      await navigator.clipboard.writeText(messageToCopy)
      showCopied.value = true
      setTimeout(() => {
        showCopied.value = false
      }, 2500)
    } catch (err) {
      console.warn('⚠️ La API moderna falló, usando fallback para móvil...', err)

      // INTENTO 2: Fallback robusto para móviles antiguos o Safari estricto
      const textArea = document.createElement('textarea')
      textArea.value = messageToCopy

      // Estilos críticos para que funcione en móvil sin hacer scroll raro
      textArea.style.position = 'fixed'
      textArea.style.left = '-9999px'
      textArea.style.top = '0'
      textArea.style.opacity = '0'

      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()

      try {
        const successful = document.execCommand('copy')
        if (successful) {
          showCopied.value = true
          setTimeout(() => {
            showCopied.value = false
          }, 2500)
        } else {
          console.error('❌ El fallback de copia también falló.')
          alert('No se pudo copiar automáticamente. Por favor, selecciona y copia el enlace manualmente.')
        }
      } catch (fallbackErr) {
        console.error('❌ Error crítico en fallback:', fallbackErr)
        alert('Tu navegador bloquea la copia automática.')
      } finally {
        // Siempre limpiamos el DOM
        document.body.removeChild(textArea)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.share-network {
  display: flex;
  flex-direction: row;
  gap: 1rem;
  position: relative;
  border-bottom: 1px solid var(--ink-muted, #ccc);
  width: fit-content;
  padding-right: 2vw;
  padding-bottom: 1vh;
  margin-bottom: 3vh;
  align-items: center;
  width: 100%;
  @media (min-width: 42rem) {
    width: fit-content;
  }

  .share-label {
    font-family: var(--font-classic);
    font-weight: 500;
    font-size: 0.75rem;
    text-transform: uppercase;
    color: var(--ink-muted, #666);
    margin-right: auto;
  }

  &__item {
    width: v-bind('size + "px"'); // Forma limpia de vincular el tamaño en CSS
    height: v-bind('size + "px"');
    overflow: hidden;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 0.5rem;
    :deep(.svg__wrapper) {
      fill: var(--ink-muted);
    }
    transition:
      transform 0.2s ease,
      background-color 0.2s ease;

    &:hover {
      background-color: rgba(255, 255, 255, 0.05);
      transform: translateY(-2px);

      :deep(.svg__wrapper) {
        fill: var(--dark, #ffffff) !important;
      }
    }
  }

  &__tooltip {
    position: fixed;
    width: 100vw;
    height: 100vh;
    bottom: 0;
    left: 0;
    background-color: color-mix(in srgb, var(--light), transparent 30%);
    color: var(--dark);
    font-size: 5vw;
    font-family: var(--font-cursive);
    pointer-events: none;
    animation: fadeIn 0.2s ease;
    z-index: 10;
    display: flex;
    justify-content: center;
    align-items: center;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    width: 0;
    height: 0;
    left: 50%;
    top: 50%;
  }
  to {
    opacity: 1;
    width: 100vw;
    height: 100vh;
  }
}
</style>
