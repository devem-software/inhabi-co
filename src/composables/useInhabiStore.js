import {
  reactive,
  computed
} from 'vue'

const es = import('@/data/langs/es.json')

export const WA = '573227276453'

export const URLS_POR_MODO = {
  development: '/',
  github: 'https://devem-software.github.io/inhabi.co/',
  cloudflare: 'https://inhabi.co/',
  production: 'https://inhabi.co/',
}

export async function onRequestGet({ env }) {
  return Response.json(
    { apiKey: env.GOOGLE_MAP_APY_KEY || "" },
    {
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}

export const siteUrl = () => {
  return URLS_POR_MODO[
    import.meta.env.MODE]
}

const IMG_MODULES =
  import.meta.glob('../img/**/*.{jpg,jpeg,png,webp,avif,svg}', {
    eager: true,
    query: '?url',
    import: 'default',
  })

const ASSET_MODULES =
  import.meta.glob('../assets/**/*.{png,jpg,jpeg,svg,webp}', {
    eager: true,
    query: '?url',
    import: 'default',
  })

const SERVICIOS_MODULES =
  import.meta.glob('@/data/servicios/**/*.json', {
    eager: true,
    import: 'default',
  })

const PROYECTOS_MODULES =
  import.meta.glob('@/data/proyectos/**/*.json', {
    eager: true,
    import: 'default',
  })

function resolve(modules, prefix, name) {
  const basePath = `${prefix}/${name}`

  if (/\.[a-z0-9]+$/i.test(name)) {
    if (modules[basePath]) return modules[basePath]

    const altKey = Object.keys(modules).find((k) => k.endsWith(name))
    if (altKey) return modules[altKey]
  }

  for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'avif', 'svg']) {
    const key = `${basePath}.${ext}`
    if (modules[key]) return modules[key]

    const altKey = Object.keys(modules).find((k) => k.endsWith(`${name}.${ext}`))
    if (altKey) return modules[altKey]
  }

  console.warn(`[inhabi] recurso no encontrado: ${name} (buscado en ${basePath})`)
  return ''
}

export const IMG = (name) => {
  const resolved = resolve(IMG_MODULES, '../img', name)
  return resolved
}

export const ASSET = (name) => resolve(ASSET_MODULES, '../assets', name)

export const FRONT_IMAGES = ['comercial','vivienda']

export const ICON_AMBIENTS = ['cocina', 'habitacion', 'bano', 'lavanderia', 'sala']

export const R = {
  industrial: {
    vital: ['r17-81', 'bano_industrial_vital'],
    balance: ['r14-74', 'bano_industrial_balance'],
    integral: ['r20-88', 'bano_industrial_integral'],
  },
  minimal: {
    vital: ['r26-106', 'r28-110'],
    balance: ['r23-97', 'r25-103'],
    integral: ['r29-113', 'r31-117'],
  },
  natural: {
    vital: ['r35-129', 'r37-133'],
    balance: ['r32-122', 'r34-126'],
    integral: ['r38-136', 'r40-140'],
  },
}

export const TIPO_PROYECTO = {
  es: {
    vivienda: {
      id: 'vivienda',
      label: 'Vivienda',
      img:'proyectos_vivienda',
      description: 'Calidez, comodidad',
    },
    comercial: {
      id: 'comercial',
      label: 'Comercial',
      img:'proyectos_comercial',
      description: 'Proyección, ambiente',
    },
    institucional: {
      id: 'institucional',
      label: 'Institucional',
      img:'proyectos_institucional',
      description: 'Elegancia, profesionalismo',
    },
  },
  en: {
    vivienda: {
      id: 'vivienda',
      label: 'Residential',
      img:'proyectos_vivienda',
      description: 'Warmth, comfort',
    },
    comercial: {
      id: 'comercial',
      label: 'Commercial',
      img:'proyectos_comercial',
      description: 'Presence, ambiance',
    },
    institucional: {
      id: 'institucional',
      label: 'Institutional',
      img:'proyectos_intitucional',
      description: 'Elegance, professionalism',
    },
  },
}

export const NETWORK = [{
  user: 'inhabi.co',
  social: 'instagram.com',
  icon: 'instagram'
}, {
  user: 'Inhabi-Design/61565457570399/',
  social: 'facebook.com/people',
  icon: 'facebook'
}, {
  user: '@inhabi.co',
  social: 'tiktok.com',
  icon: 'tiktok'
}, {
  user: 'inhabico',
  social: 'linkedin.com/company',
  icon: 'linkedin-c'
}, {
  user: 'inhabico',
  social: 'linkedin.com/in',
  icon: 'linkedin-u'
}, {
  user: 'inhabico',
  social: 'linkedin.com/in',
  icon: 'xtwitter'
}, ]

export const SHARE_NETWORK = [
  {
    id: 'facebook',
    icon: 'facebook',
    name: 'Facebook'
  }, {
    id: 'x',
    icon: 'xtwitter',
    name: 'X (Twitter)'
  }, {
    id: 'whatsapp',
    icon: 'whatsapp',
    name: 'WhatsApp'
  }, {
    id: 'telegram',
    icon: 'telegram',
    name: 'Telegram'
  }, {
    id: 'linkedin',
    icon: 'linkedin-u',
    name: 'LinkedIn'
  },
  // Instagram y TikTok usan la acción de "Copiar" porque no tienen web share
  {
    id: 'copy',
    icon: 'link',
    name: 'Copiar enlace (Instagram/TikTok)'
  },
]

export const COMBOS = [
  {
    id: 'balance',
    n: '02',
    img: 'balance',
    es: {
      name: 'Balance',
      kw: ['Accesible', 'Esencial', 'Eficiente'],
      d: 'La prueba de que el alto diseño es accesible: una propuesta funcional y compacta que aprovecha cada metro cuadrado con estilo impecable.',
      items: [
        {
          item: 'PISOS',
          description: 'Piso laminado cálido en áreas secas y piso cerámico en zonas húmedas.',
        },
        {
          item: 'MUROS',
          description: 'Paredes lisas con acabado en tonos blancos.',
        },
        {
          item: 'CIELO RASO',
          description: 'Cielo raso en drywall con iluminación incrustada mediante balas LED.',
        },
        {
          item: 'COCINA',
          description: 'Mueble superior e inferior en Madecor sencillo, mesón en Quartzone blanco, lavaplatos y salpicadero enchapado.',
        },
        {
          item: 'CLOSET',
          description: 'Closet de habitación principal en Madecor según diseño.',
        },
        {
          item: 'PUERTAS',
          description: 'Puertas entamboradas para habitación principal y baño.',
        },
        {
          item: 'BAÑO',
          description: 'Baño con enchape en cabina y muro decorativo, mueble de baño, espejo decorativo y división en vidrio.',
        },
        {
          item: 'ACABADOS GENERALES',
          description: 'Los tonos y acabados podrán seleccionarse dentro de las opciones disponibles del Combo Balance.',
        },
      ],
    },
    en: {
      name: 'Balance',
      kw: ['Accessible', 'Essential', 'Efficient'],
      d: 'Proof that high design can be accessible: a compact, functional proposal that makes the most of every square meter with impeccable style.',
      items: [
        {
          item: 'FLOORS',
          description: 'Warm laminate flooring in dry areas and ceramic tile in wet areas.',
        },
        {
          item: 'WALLS',
          description: 'Smooth walls finished in white tones.',
        },
        {
          item: 'CEILING',
          description: 'Drywall ceiling with recessed LED downlights.',
        },
        {
          item: 'KITCHEN',
          description: 'Upper and lower cabinetry in standard melamine, white quartz countertop, sink, and tiled backsplash.',
        },
        {
          item: 'CLOSET',
          description: 'Master bedroom closet in melamine per design.',
        },
        {
          item: 'DOORS',
          description: 'Hollow-core flush doors for master bedroom and bathroom.',
        },
        {
          item: 'BATHROOM',
          description: 'Bathroom with tile cladding in shower stall and accent wall, vanity cabinet, decorative mirror, and glass partition.',
        },
        {
          item: 'GENERAL FINISHES',
          description: 'Colors and finishes can be selected from the available options in the Balance Combo.',
        },
      ],
    },
  },
  {
    id: 'vital',
    n: '01',
    img: 'vital',
    es: {
      name: 'Vital',
      kw: ['Práctico', 'Estructurado', 'Evolucionado'],
      d: 'Mantiene el sello de diseño elevando la experiencia con mobiliario más amplio, más compartimentos y mejor organización diaria.',
      items: [
        {
          item: 'PISOS',
          description: 'Piso laminado cálido en áreas secas y piso cerámico en zonas húmedas.',
        },
        {
          item: 'MUROS',
          description: 'Paredes lisas con acabado en tonos blancos.',
        },
        {
          item: 'CIELO RASO',
          description: 'Cielo raso en drywall con iluminación incrustada según diseño, con balas LED.',
        },
        {
          item: 'COCINA',
          description: 'Mueble para cocina inferior y superior en Madecor con mayor capacidad interna.',
        },
        {
          item: 'MESÓN Y EQUIPAMIENTO',
          description: 'Mesón en Quartzone blanco; incluye lavaplatos y salpicadero enchapado.',
        },
        {
          item: 'CLOSET',
          description: 'Closet de habitación principal en Madecor.',
        },
        {
          item: 'PUERTAS',
          description: 'Puertas entamboradas para habitaciones y baño.',
        },
        {
          item: 'BAÑO',
          description: 'Enchape en cabina y muro decorativo, mueble de baño, espejo decorativo y división en vidrio.',
        },
        {
          item: 'CAMBIO DE GRIFERÍA',
          description: 'Grifería para ducha, grifería de lavamanos y accesorios de baño.',
        },
        {
          item: 'LAVADERO',
          description: 'Mueble de almacenamiento en zona de ropas.',
        },
        {
          item: 'ACABADOS GENERALES',
          description: 'Los tonos y acabados podrán seleccionarse dentro de las opciones disponibles del Combo Vital.',
        },
      ],
    },
    en: {
      name: 'Vital',
      kw: ['Practical', 'Structured', 'Evolved'],
      d: 'Keeps our design signature while elevating the experience with larger furniture, more storage, and better everyday organization.',
      items: [
        {
          item: 'FLOORS',
          description: 'Warm laminate flooring in dry areas and ceramic tile in wet areas.',
        },
        {
          item: 'WALLS',
          description: 'Smooth walls finished in white tones.',
        },
        {
          item: 'CEILING',
          description: 'Drywall ceiling with recessed LED downlights per design.',
        },
        {
          item: 'KITCHEN',
          description: 'Lower and upper kitchen cabinetry in melamine with greater internal capacity.',
        },
        {
          item: 'COUNTERTOP AND EQUIPMENT',
          description: 'White quartz countertop, including sink and tiled backsplash.',
        },
        {
          item: 'CLOSET',
          description: 'Master bedroom closet in melamine.',
        },
        {
          item: 'DOORS',
          description: 'Flush doors for bedrooms and bathroom.',
        },
        {
          item: 'BATHROOM',
          description: 'Tile cladding in shower stall and accent wall, vanity cabinet, decorative mirror, and glass partition.',
        },
        {
          item: 'FAUCET UPGRADE',
          description: 'Shower faucet, sink faucet, and bathroom accessories.',
        },
        {
          item: 'LAUNDRY AREA',
          description: 'Storage unit in the laundry area.',
        },
        {
          item: 'GENERAL FINISHES',
          description: 'Colors and finishes can be selected from the available options in the Vital Combo.',
        },
      ],
    },
  },
  {
    id: 'integral',
    n: '03',
    img: 'integral',
    es: {
      name: 'Integral',
      kw: ['Sofisticación', 'Imponente', 'Distinción'],
      d: 'La experiencia más completa y sofisticada: mobiliario de gran escala, áreas sociales integradas y almacenamiento superior en todo el hogar.',
      items: [
        {
          item: 'PISOS',
          description: 'Piso laminado cálido en áreas secas y cerámica en zonas húmedas.',
        },
        {
          item: 'MUROS',
          description: 'Paredes lisas con acabados en tonos blancos.',
        },
        {
          item: 'CIELO RASO',
          description: 'Cielo raso en drywall con iluminación incrustada según diseño, con balas LED.',
        },
        {
          item: 'COCINA',
          description: 'Mueble para cocina inferior y superior en Madecor con mayor capacidad interna y mueble de bar.',
        },
        {
          item: 'MESÓN Y EQUIPAMIENTO',
          description: 'Mueble de nevera y mesón en Quartzone blanco; incluye lavaplatos y salpicadero enchapado.',
        },
        {
          item: 'GRIFERÍA COCINA',
          description: 'Cambio de grifería negra monocontrol para lavaplatos.',
        },
        {
          item: 'CLOSET',
          description: 'Closet de habitación principal en Madecor.',
        },
        {
          item: 'PUERTAS',
          description: 'Puertas entamboradas para habitaciones y baño.',
        },
        {
          item: 'BAÑO',
          description: 'Enchape en cabina y muro decorativo, mueble de baño, espejo decorativo y división en vidrio.',
        },
        {
          item: 'GRIFERÍA BAÑO',
          description: 'Cambio de grifería negra de lujo para ducha, grifería de lavamanos y accesorios de baño.',
        },
        {
          item: 'LAVADERO',
          description: 'Mueble de almacenamiento en zona de ropas.',
        },
        {
          item: 'BARRA DE COCINA',
          description: 'Barra de cocina (según aplique).',
        },
        {
          item: 'CORTINAS',
          description: 'Cortinas screen roller y blackout en habitaciones.',
        },
        {
          item: 'ACABADOS GENERALES',
          description: 'Los tonos y acabados podrán seleccionarse dentro de las opciones disponibles del Combo Integral.',
        },
      ],
    },
    en: {
      name: 'Integral',
      kw: ['Sophistication', 'Presence', 'Distinction'],
      d: 'The most complete, sophisticated experience: large-scale furniture, integrated social areas, and superior storage throughout the home.',
      items: [
        {
          item: 'FLOORS',
          description: 'Warm laminate flooring in dry areas and ceramic tile in wet areas.',
        },
        {
          item: 'WALLS',
          description: 'Smooth walls finished in white tones.',
        },
        {
          item: 'CEILING',
          description: 'Drywall ceiling with recessed LED downlights per design.',
        },
        {
          item: 'KITCHEN',
          description: 'Lower and upper kitchen cabinetry in melamine with greater internal capacity, plus bar cabinet.',
        },
        {
          item: 'COUNTERTOP AND EQUIPMENT',
          description: 'Refrigerator enclosure and white quartz countertop, including sink and tiled backsplash.',
        },
        {
          item: 'KITCHEN FAUCET',
          description: 'Single-handle matte black kitchen sink faucet upgrade.',
        },
        {
          item: 'CLOSET',
          description: 'Master bedroom closet in melamine.',
        },
        {
          item: 'DOORS',
          description: 'Flush doors for bedrooms and bathroom.',
        },
        {
          item: 'BATHROOM',
          description: 'Tile cladding in shower stall and accent wall, vanity cabinet, decorative mirror, and glass partition.',
        },
        {
          item: 'BATHROOM FAUCET',
          description: 'Luxury black shower faucet upgrade, sink faucet, and bathroom accessories.',
        },
        {
          item: 'LAUNDRY AREA',
          description: 'Storage unit in the laundry area.',
        },
        {
          item: 'KITCHEN BAR',
          description: 'Kitchen breakfast bar (as applicable).',
        },
        {
          item: 'CURTAINS',
          description: 'Screen roller and blackout blinds for bedrooms.',
        },
        {
          item: 'GENERAL FINISHES',
          description: 'Colors and finishes can be selected from the available options in the Integral Combo.',
        },
      ],
    },
  },
]


export const STYLES = [
  {
    id: 'natural',
    n: '01',
    img: 'estilo_natural',
    es: {
      name: 'Natural',
      kw: ['Vitalidad', 'Calidez', 'Regeneración'],
      d: 'Un refugio acogedor que trae la vitalidad del exterior hacia adentro mediante texturas orgánicas y elementos vivos. Restaura tu energía diaria y resalta la calidez de tu verdadera identidad.',
      fit: 'Si te identificas con la luz, la calidez de los materiales orgánicos y los espacios que recargan el espíritu, este estilo es para ti.',
    },
    en: {
      name: 'Natural',
      kw: ['Vitality', 'Warmth', 'Renewal'],
      d: 'A welcoming refuge that brings the vitality of the outdoors inside through organic textures and living elements. It restores your daily energy and highlights the warmth of who you are.',
      fit: 'If you connect with natural light, the warmth of organic materials, and spaces that recharge the spirit, this style is for you.',
    },
    hs: [
      [22, 22, 'Grifería negra mate', 'Matte black faucet'],
      [50, 16, 'Lámpara de cerámica', 'Ceramic pendant'],
      [42, 52, 'Enchape verde acanalado', 'Fluted sage tile'],
      [10, 50, 'Rejilla en ratán', 'Rattan cane'],
      [77, 26, 'Espejo ovalado', 'Oval mirror'],
      [46, 87, 'Lavamanos en piedra', 'Stone basin'],
      [86, 78, 'Vegetación viva', 'Living greenery'],
    ],
  },
  {
    id: 'minimal',
    n: '02',
    img: 'estilo_minimal',
    es: {
      name: 'Minimal',
      kw: ['Claridad', 'Armonía', 'Calma'],
      d: 'Espacios limpios y armónicos que eliminan las distracciones visuales para conectar con lo esencial. Su diseño fluido equilibra la energía del hogar y crea un entorno de paz absoluta.',
      fit: 'Si te identificas con la sensación de respirar profundo, el orden impecable y la elegancia de lo simple, este estilo es para ti.',
    },
    en: {
      name: 'Minimal',
      kw: ['Clarity', 'Harmony', 'Calm'],
      d: 'Clean, harmonious spaces that remove visual noise to connect with the essential. Its fluid design balances the home’s energy and creates an environment of absolute peace.',
      fit: 'If you connect with taking a deep breath, impeccable order, and the elegance of simplicity, this style is for you.',
    },
    hs: [
      [15, 30, 'Roble claro', 'Light oak'],
      [36, 24, 'Mármol blanco', 'White marble'],
      [51, 14, 'Lámpara negra', 'Black pendant'],
      [51, 33, 'Grifería negra', 'Black faucet'],
      [60, 56, 'Espiga en porcelanato', 'Herringbone tile'],
      [88, 28, 'Espejo iluminado', 'Backlit mirror'],
      [15, 68, 'Tabla en madera', 'Wood board'],
    ],
  },
  {
    id: 'industrial',
    n: '03',
    img: 'estilo_industrial',
    es: {
      name: 'Industrial',
      kw: ['Carácter', 'Fortaleza', 'Autenticidad'],
      d: 'Una propuesta sofisticada que celebra la fuerza y textura de la arquitectura expuesta. Estructuras sólidas y una distribución equilibrada de la luz proyectan un ambiente auténtico.',
      fit: 'Si te identificas con los tonos sobrios, la personalidad urbana y los entornos con carácter audaz y libre, este estilo es para ti.',
    },
    en: {
      name: 'Industrial',
      kw: ['Character', 'Strength', 'Authenticity'],
      d: 'A sophisticated proposal that celebrates the strength and texture of exposed architecture. Solid structures and balanced light create an authentic atmosphere.',
      fit: 'If you connect with muted tones, urban personality, and bold, free-spirited spaces, this style is for you.',
    },
    hs: [
      [9, 30, 'Malla metálica', 'Woven metal'],
      [32, 40, 'Nogal', 'Walnut veneer'],
      [50, 14, 'Lámpara industrial', 'Industrial pendant'],
      [70, 34, 'Granito negro', 'Black granite'],
      [48, 51, 'Mosaico 3D', '3D mosaic'],
      [28, 68, 'Azulejo subway blanco', 'White subway tile'],
      [91, 57, 'Grifería negra', 'Black faucet'],
    ],
  },
]

export const PROJECTS = [{
  slug: 'prieto-208',
  n: '01',
  name: 'Prieto 208',
  img: 'r43-149'
}, {
  slug: 'serna-velasco',
  n: '02',
  name: 'Serna & Velasco',
  img: 'r44-157'
}, {
  slug: 'terraza-nodo',
  n: '03',
  name: 'Terraza Nodo',
  img: 'r47-162'
}, ]

export const LOGOS = [
  'embajada_francia', //
  'vid_construcciones', 
  'platzi', //
  'carnes_piamontesa' , 
  'piamontesa', //
  'mascoagro',
  'cafam', //
  'movar',
  'suarez', //
  'nativas',
  'universidad_libre', //
  'techo',
  'liftit', //
  'lala',
]

export const T = {
  es: {
    nav: {
      combos: 'Combos',
      estilos: 'Estilos',
      config: 'Configurador',
      proyectos: 'Proyectos',
      cotizar: 'RENUEVA TU ESPACIO',
      agendar: 'Agendar',
      estudio: 'Nosotros',
      servicios: 'Servicios',
      inicio: 'Inicio',
      return: 'Volver',
      resumen: 'Resumen',
    },
    forms: {
      apartment: {
        title: 'Datos del Apartamento',
        fields: {
          address: {
            label: 'Dirección',
            placeholder: 'CL / KR / TV / DG ...',
          },
          city: {
            label: 'Ciudad',
            placeholder: 'Bogotá',
          },
          area: {
            label: 'Área aproximada',
            unit: 'm²',
            min: 20,
            max: 120,
          },
          height: {
            label: 'Altura aproximada',
            unit: 'm',
            min: 2.0,
            max: 4.0,
          },
        },
      },
      personal: {
        title: 'Datos Personales',
        fields: {
          name: {
            label: 'Nombre',
            placeholder: 'Nombre',
          },
          lastName: {
            label: 'Apellido',
            placeholder: 'Apellido',
          },
          phone: {
            label: 'Teléfono',
            placeholder: '300 000 0000',
          },
          email: {
            label: 'Correo electrónico',
            placeholder: 'correo@ejemplo.com',
          },
        },
      },
    },
    hero: {
      eyebrow: 'Arquitectura e interiorismo · Bogotá',
      h1a: 'Espacios que se',
      h1b: 'habitan con emoción.',
      sub: 'Diseñamos soluciones exclusivas, innovadoras y de alta calidad, centradas en quien las habita. Tu remodelación, completamente ejecutada en menos de 60 días.',
      cta1: 'Diseña tu espacio',
      cta2: 'Solicitar cotización',
    },
    steps: [
      ['Elige', 'Tu combo'],
      ['Escoge', 'Tu estilo'],
      ['Recibe', 'En 60 días'],
    ],
    estudio: {
      eyebrow: 'Acerca de la empresa',
      title: 'Que tu presupuesto se invierta en diseño, confort y bienestar.',
      p1: 'Somos un equipo de profesionales especializado en el desarrollo de proyectos arquitectónicos y de interiorismo. Nos enfocamos en crear espacios que transmiten emociones, promoviendo el bienestar y el equilibrio.',
      p2: 'Nuestra pasión se refleja en cada proyecto: soluciones exclusivas, innovadoras y de alta calidad, totalmente centradas en las necesidades de quien los habita.',
    },
    servicios: {
      eyebrow: 'Servicios',
      title: 'Lo que amamos hacer',
      sub: 'Cinco líneas de trabajo, un mismo estándar de diseño y ejecución.',
      cta: 'Cotizar este servicio',
    },
    combos: {
      eyebrow: 'Elige',
      title: 'Tres tipos de remodelación según tu presupuesto.',
      sub: 'Cada combo define la escala del mobiliario, el almacenamiento y el alcance de la intervención.',
      cta: 'Ver en el configurador',
    },
    estilos: {
      eyebrow: 'Escoge',
      title: 'El estilo, los colores y los acabados que más te gusten.',
      mat: 'Materiales del moodboard',
      cta: 'Aplicar este estilo',
    },
    config: {
      eyebrow: 'Diseños aplicados en tu proyecto',
      title: 'Combina tu combo con tu estilo.',
      sub: 'Así se vería cada combinación en tu vivienda. Cambia el combo, el estilo o el espacio y mira el render al instante.',
      comboL: 'Combo',
      styleL: 'Estilo',
      rooms: ['Cocina', 'Baño'],
      yourSel: 'Tu selección',
      note: 'Llevamos esta combinación directo a tu solicitud de cotización.',
      cta: 'Cotizar esta combinación',
    },
    cmp: {
      eyebrow: 'Mismo espacio, dos estilos',
      title: 'Desliza para ver cómo cambia el carácter del hogar.',
      tabs: ['Cocina', 'Baño'],
    },
    recibe: {
      eyebrow: 'Recibe',
      days: 'días',
      p: 'Recibe tu vivienda completamente remodelada, con todos los estándares de calidad y supervisada por nuestro equipo de profesionales, en un periodo máximo de 60 días.',
    },
    proy: {
      eyebrow: 'Nuestros proyectos',
      title: 'Arquitectura que genera valor.',
      p: 'Diseño interior, arquitectura y ejecución técnica integrados para crear espacios funcionales, estéticos y altamente competitivos.',
      ver: 'Ver',
      inter: 'Nuestro trabajo',
      resena: 'Reseña',
    },
    cot: {
      eyebrow: 'Cotiza tu proyecto',
      title: 'Cuéntanos sobre tu espacio.',
      sub: 'Cada proyecto se cotiza según el metraje, el alcance, la ubicación y los acabados. Completa los datos y te enviamos una propuesta a la medida.',
      tipoL: 'Tipo de inmueble',
      tipos: ['Apartamento', 'Casa', 'Oficina', 'Local comercial', 'VIS'],
      configEsp: 'Configuración de espacios',
      m2L: 'Área aproximada',
      espL: 'Espacios a intervenir',
      disL: 'Escoge el diseño',
      datL: 'Datos de contacto',
      esp: ['Cocina', 'Habitaciones', 'Baños', 'Lavandería', 'Sala', 'Comedor'],
      nameL: 'Nombre',
      telL: 'Teléfono',
      cityL: 'Ciudad / barrio',
      msgL: 'Cuéntanos más (opcional)',
      sumT: 'Resumen de tu solicitud',
      kTipo: 'Inmueble',
      kArea: 'Área',
      kCombo: 'Combo',
      kEstilo: 'Estilo',
      kEsp: 'Espacios',
      kPlazo: 'Plazo de ejecución',
      plazoA: 'Hasta 60 días',
      plazoB: 'Cronograma a medida',
      none: 'Por definir',
      send: 'Enviar solicitud',
      wa: 'Enviar por WhatsApp',
      thanksT: 'Recibimos tu solicitud.',
      thanks: 'Te contactaremos en menos de 24 horas hábiles para agendar la visita técnica.',
    },
    ag: {
      eyebrow: 'Agenda una cita',
      title: 'Visitemos tu espacio.',
      sub: 'Elige una visita técnica en tu inmueble o una videollamada con nuestro equipo de diseño.',
      modes: ['Visita al inmueble', 'Videollamada'],
      dayL: 'Elige el día',
      timeL: 'Elige la hora',
      pick: 'Elige día y hora',
      confirm: 'Confirmar',
      okT: 'Cita solicitada.',
      okWa: 'Comunícate por WhatsApp',
      trustLine: 'Ellos han depositado su confianza en nosotros',
    },
    foot: {
      eyebrow: '¡Trabajemos juntos!',
      tag: 'Arquitectura · Interiorismo · Remodelación',
    },
    hola: 'Hola Inhabi, quiero información sobre sus remodelaciones.',
    resume: {
      ui: {
        title: 'Resumen',
        return: 'Regresar',
        previousImage: 'Imagen anterior',
        nextImage: 'Siguiente imagen',
        bathroom: 'Baño',
        kitchen: 'Cocina',
        designProject: 'Proyecto de Diseño',
        integral: 'Integral',
        includedDeliverables: 'Entregables Incluidos',
        location: 'Ubicación',
        projectArea: 'Área del Proyecto',
        estimatedInvestment: 'Inversión Estimada',
        tabs: {
          summary: 'Resumen',
          detail: 'Detalle',
        },
        terms: {
          accept: 'Acepto los',
          link: 'Términos, Condiciones y Tratamiento de Datos',
        },
        confirm: 'Confirmar cotización vía WhatsApp',
      },
      spaces: {
        habitacion: {
          singular: 'habitación',
          plural: 'habitaciones',
        },
        bano: {
          singular: 'baño',
          plural: 'baños',
        },
        cocina: {
          singular: 'cocina',
          plural: 'cocinas',
        },
        sala: {
          singular: 'sala',
          plural: 'salas',
        },
        comedor: {
          singular: 'comedor',
          plural: 'comedores',
        },
        estudio: {
          singular: 'estudio',
          plural: 'estudios',
        },
        balcon: {
          singular: 'balcón',
          plural: 'balcones',
        },
        lavanderia: {
          singular: 'lavandería',
          plural: 'lavanderías',
        },
      },
      fallback: {
        client: 'Cliente',
        notAvailable: 'N/A',
        area: 'Área',
      },
      whatsapp: {
        greeting: 'Hola, mi nombre es',
        remodeling: {
          interest: 'Estoy interesad@ en realizar una cotización con inhabi.co',
          request: 'Quisiera que revisaran esta cotización para iniciar con nuestro proyecto:',
          combo: 'Combo',
          style: 'Estilo',
          spaces: 'Los ambientes son los siguientes:',
          personalData: 'Datos personales:',
          lastName: 'Apellidos',
          name: 'Nombre',
          phone: 'Teléfono',
          email: 'Correo',
          apartmentData: 'Datos del Apartamento:',
          address: 'Dirección',
          city: 'Ciudad',
          area: 'Área',
          height: 'Altura',
        },
        design: {
          interest: 'Estoy interesad@ en realizar un proyecto de diseño con inhabi.co',
          request: 'Quisiera que revisaran esta cotización para iniciar con nuestro proyecto:',
          project: 'Proyecto',
          plan: 'Plan',
          estimatedInvestment: 'Inversión Estimada',
          personalData: 'Datos Personales:',
          name: 'Nombre',
          phone: 'Teléfono',
          email: 'Correo',
          apartmentData: 'Datos del Inmueble:',
          address: 'Dirección',
          city: 'Ciudad',
          area: 'Área',
          height: 'Altura',
        },
      },
    },
  },
  en: {
    nav: {
      combos: 'Packages',
      estilos: 'Styles',
      config: 'Configurator',
      proyectos: 'Projects',
      cotizar: 'Start your project',
      agendar: 'Book',
      estudio: 'About us',
      servicios: 'Services',
      inicio: 'Home',
      return: 'Return',
      resumen: 'Summary',
    },
    forms: {
      apartment: {
        title: 'Apartment Details',
        fields: {
          address: {
            label: 'Address',
            placeholder: 'ST / AVE / RD ...',
          },
          city: {
            label: 'City',
            placeholder: 'Bogotá',
          },
          area: {
            label: 'Approximate Area',
            unit: 'm²',
            min: 20,
            max: 120,
          },
          height: {
            label: 'Approximate Height',
            unit: 'm',
            min: 2.0,
            max: 4.0,
          },
        },
      },
      personal: {
        title: 'Personal Information',
        fields: {
          name: {
            label: 'First Name',
            placeholder: 'First Name',
          },
          lastName: {
            label: 'Last Name',
            placeholder: 'Last Name',
          },
          phone: {
            label: 'Phone Number',
            placeholder: '300 000 0000',
          },
          email: {
            label: 'Email',
            placeholder: 'email@example.com',
          },
        },
      },
    },
    hero: {
      eyebrow: 'Architecture & interior design · Bogotá',
      h1a: 'Spaces designed',
      h1b: 'to be felt.',
      sub: 'We design exclusive, innovative, high-quality solutions centered on the people who live in them. Your renovation, fully delivered in under 60 days.',
      cta1: 'Design your space',
      cta2: 'Request a quote',
    },
    steps: [
      ['Select', 'Your package'],
      ['Choose', 'Your style'],
      ['Receive', 'In 60 days'],
    ],
    estudio: {
      eyebrow: 'About the studio',
      title: 'Your budget, invested in design, comfort, and well-being.',
      p1: 'We are a team of professionals specialized in architecture and interior design projects. We focus on creating spaces that convey emotion, promoting well-being and balance.',
      p2: 'Our passion shows in every project: exclusive, innovative, high-quality solutions, fully centered on the needs of those who inhabit them.',
    },
    servicios: {
      eyebrow: 'Services',
      title: 'What we love to do',
      sub: 'Five ways of working, one same standard for design and execution.',
      cta: 'Get a quote for this service',
    },
    combos: {
      eyebrow: 'Select',
      title: 'Three renovation packages for your budget.',
      sub: 'Each package defines furniture scale, storage, and the scope of the intervention.',
      cta: 'See it in the configurator',
    },
    estilos: {
      eyebrow: 'Choose',
      title: 'The style, colors, and finishes you love most.',
      mat: 'Moodboard materials',
      cta: 'Apply this style',
    },
    config: {
      eyebrow: 'Designs applied to your project',
      title: 'Pair your package with your style.',
      sub: 'See how each combination would look in your home. Switch package, style, or room and the render updates instantly.',
      comboL: 'Package',
      styleL: 'Style',
      rooms: ['Kitchen', 'Bath'],
      yourSel: 'Your selection',
      note: 'We carry this combination straight into your quote request.',
      cta: 'Quote this combination',
    },
    cmp: {
      eyebrow: 'Same space, two styles',
      title: 'Drag to see how the character of the home changes.',
      tabs: ['Kitchen', 'Bath'],
    },
    recibe: {
      eyebrow: 'Receive',
      days: 'days',
      p: 'Receive your home fully renovated to every quality standard, supervised by our team of professionals, within a maximum of 60 days.',
    },
    proy: {
      eyebrow: 'Our projects',
      title: 'Architecture that creates value.',
      p: 'Interior design, architecture, and technical execution integrated to create functional, beautiful, and highly competitive spaces.',
      ver: 'View',
      inter: 'Our work',
      resena: 'Project review',
    },
    cot: {
      eyebrow: 'Get a quote',
      title: 'Tell us about your space.',
      sub: 'Every project is quoted by area, scope, location, and finishes. Fill in the details and we’ll send a tailored proposal.',
      tipoL: 'Property type',
      tipos: ['Apartment', 'House', 'Office', 'Retail', 'VIS Housing'],
      m2L: 'Approximate area',
      configEsp: 'Space configuration',
      espL: 'Spaces to renovate',
      disL: 'Select your design',
      datL: 'Contact details',
      esp: ['Kitchen', 'Bedrooms', 'Bathrooms', 'Laundry', 'Living room', 'Dining room'],
      nameL: 'Name',
      telL: 'Phone',
      cityL: 'City / neighborhood',
      msgL: 'Tell us more (optional)',
      sumT: 'Request summary',
      kTipo: 'Property',
      kArea: 'Area',
      kCombo: 'Package',
      kEstilo: 'Style',
      kEsp: 'Spaces',
      kPlazo: 'Delivery time',
      plazoA: 'Up to 60 days',
      plazoB: 'Custom schedule',
      none: 'To be defined',
      send: 'Send request',
      wa: 'Send via WhatsApp',
      thanksT: 'Request received.',
      thanks: 'We’ll contact you within 24 business hours to schedule the site visit.',
    },
    ag: {
      eyebrow: 'Book a meeting',
      title: 'Let’s visit your space.',
      sub: 'Choose an on-site technical visit or a video call with our design team.',
      modes: ['On-site visit', 'Video call'],
      dayL: 'Pick a day',
      timeL: 'Pick a time',
      pick: 'Select day and time',
      confirm: 'Confirm',
      okT: 'Meeting requested.',
      okWa: 'Get in touch on WhatsApp',
      trustLine: 'They have placed their trust in us',
    },
    foot: {
      eyebrow: 'Let’s work together!',
      tag: 'Architecture · Interiors · Renovation',
    },
    hola: 'Hi Inhabi, I’d like information about your renovations.',
    resume: {
      ui: {
        title: 'Summary',
        return: 'Back',
        previousImage: 'Previous image',
        nextImage: 'Next image',
        bathroom: 'Bathroom',
        kitchen: 'Kitchen',
        designProject: 'Design Project',
        integral: 'Comprehensive',
        includedDeliverables: 'Included Deliverables',
        location: 'Location',
        projectArea: 'Project Area',
        estimatedInvestment: 'Estimated Investment',
        tabs: {
          summary: 'Summary',
          detail: 'Details',
        },
        terms: {
          accept: 'I accept the',
          link: 'Terms, Conditions, and Data Processing Policy',
        },
        confirm: 'Confirm Quote via WhatsApp',
      },
      spaces: {
        habitacion: {
          singular: 'bedroom',
          plural: 'bedrooms',
        },
        bano: {
          singular: 'bathroom',
          plural: 'bathrooms',
        },
        cocina: {
          singular: 'kitchen',
          plural: 'kitchens',
        },
        sala: {
          singular: 'living room',
          plural: 'living rooms',
        },
        comedor: {
          singular: 'dining room',
          plural: 'dining rooms',
        },
        estudio: {
          singular: 'study',
          plural: 'studies',
        },
        balcon: {
          singular: 'balcony',
          plural: 'balconies',
        },
        lavanderia: {
          singular: 'laundry room',
          plural: 'laundry rooms',
        },
      },
      fallback: {
        client: 'Client',
        notAvailable: 'N/A',
        area: 'Area',
      },
      whatsapp: {
        greeting: 'Hello, my name is',
        remodeling: {
          interest: "I'm interested in requesting a quote from inhabi.co",
          request: 'I would like you to review this quote so we can get started on our project:',
          combo: 'Package',
          style: 'Style',
          spaces: 'The spaces are as follows:',
          personalData: 'Personal Information:',
          lastName: 'Last Name',
          name: 'First Name',
          phone: 'Phone',
          email: 'Email',
          apartmentData: 'Property Information:',
          address: 'Address',
          city: 'City',
          area: 'Area',
          height: 'Ceiling Height',
        },
        design: {
          interest: "I'm interested in starting a design project with inhabi.co",
          request: 'I would like you to review this quote so we can get started on our project:',
          project: 'Project',
          plan: 'Plan',
          estimatedInvestment: 'Estimated Investment',
          personalData: 'Personal Information:',
          name: 'Name',
          phone: 'Phone',
          email: 'Email',
          apartmentData: 'Property Information:',
          address: 'Address',
          city: 'City',
          area: 'Area',
          height: 'Ceiling Height',
        },
      },
    },
  },
}

export const SLOTS = ['9:00', '10:30', '12:00', '14:30', '16:00', '17:30']
export const HERO_B = [
  ['r38-136', 'Integral · Natural'],
  ['r40-140', 'Integral · Natural'],
  ['r20-88', 'Integral · Industrial'],
]

/* ---------- Estado global compartido ---------- */
export const store = reactive({
  lang: 'es',
  combo: 'vital',
  style: 'natural',
  room: 0,
  hot: -1,
  heroI: 0,
  cmp: 50,
  cmpRoom: 0,
  dragging: false,
  q: {
    tipo: 0,
    m2: 35,
    esp: [0, 1],
    nombre: '',
    apellido: '',
    tel: '',
    email: '',
    ciudad: '',
    msg: '',
  },
  sent: false,
  mode: 0,
  day: -1,
  slot: -1,
  booked: false,
})

/* ---------- Computed helpers ---------- */
export const t = computed(() => T[store.lang])
export const currentCombo = computed(() => COMBOS.find((c) => c.id === store.combo))
export const currentStyle = computed(() => STYLES.find((x) => x.id === store.style))
export const currentImgs = computed(() => R[store.style][store.combo])
export const currentLabel = computed(() => `${currentCombo.value[store.lang].name} · ${currentStyle.value[store.lang].name}`)

export const currentServicios = computed(() => {
  const archivo = SERVICIOS_MODULES[`/src/data/servicios/${store.lang || 'es'}.json`]
  return archivo?.servicios ?? []
})

export const combos = computed(() => COMBOS[store.lang])

export const currentProyectos = (categoria = null) =>
  computed(() => {
    let service = categoria !== null ? `/${categoria}` : ''
    const archivo = PROYECTOS_MODULES[`/src/data/proyectos${service}/${store.lang || 'es'}.json`]
    return archivo ?? []
  })

export const currentTipo = computed(() => TIPO_PROYECTO[store.lang])

export const on = (active) =>
  active ? {
    bg: '#12110e',
    fg: '#f3f0e9',
    border: '#12110e'
  } : {
    bg: 'transparent',
    fg: '#12110e',
    border: 'rgba(18,17,14,.25)'
  }

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (el) window.scrollTo({
    top: el.getBoundingClientRect().top + scrollY - 60,
    behavior: 'smooth'
  })
}
