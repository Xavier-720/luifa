/**
 * Contenido por defecto de la tienda.
 *
 * TODO lo que se ve en la página sale de este objeto: textos, títulos, botones, secciones,
 * opiniones, pasos, preguntas frecuentes, medios de pago, etc. El panel admin guarda una copia
 * en la base (tabla site_content) y el frontend combina ambos con mergeContent():
 *
 *   contenido final = DEFAULT_CONTENT + lo guardado en el panel
 *
 * Así, si un campo todavía no se editó, se usa el valor de acá. Y si en el futuro se agrega
 * un campo nuevo, las tiendas existentes lo reciben sin migrar nada.
 */
export const DEFAULT_CONTENT = {
  brand: {
    name: 'Las Camisetas de Luifa',
    logo: '/img/logo.webp',
    description: 'Camisetas de fútbol y básquet, versiones fan y jugador. Armá tu pedido acá y lo cerramos por WhatsApp.',
  },

  // Barra fina de arriba (envíos, pagos, cambios).
  announcement: {
    enabled: true,
    items: [
      { icon: 'truck', before: '', strong: 'Envíos a todo el país', after: ' desde Charata' },
      { icon: 'card', before: 'Pagá con ', strong: 'tarjeta en cuotas', after: ', transferencia o efectivo' },
      { icon: 'exchange', before: '', strong: 'Cambio de talle', after: ' dentro de los 10 días' },
    ],
  },

  header: {
    searchPlaceholder: 'Buscá equipo o jugador',
    cartLabel: 'Mi pedido',
  },

  // Portada principal. La imagen se puede reemplazar desde el panel (Contenido > Portada).
  hero: {
    enabled: true,
    image: '/img/hero-bg.webp',
    imageAlt: 'Dos hinchas de espaldas con camisetas retro, festejando un gol frente a la tele',
    kicker: 'Desde Charata, Chaco',
    title: 'Camisetas de fútbol',
    titleAccent: 'y básquet',
    text: 'Retros, actuales, selecciones, clubes. Elegí tus camisetas, armá el pedido acá y lo cerramos por WhatsApp.',
    primaryLabel: 'Ver camisetas',
    offersLabel: 'Ver ofertas',
    mysteryLabel: 'Mystery Box',
    showOffers: true,
    showMystery: true,
    showStats: true,
  },

  benefits: {
    enabled: true,
    items: [
      { icon: 'truck', title: 'Envíos a todo el país', text: 'O retirá en Charata' },
      { icon: 'card', title: 'Pagá como quieras', text: 'Tarjeta en cuotas, transferencia o efectivo' },
      { icon: 'exchange', title: 'Cambio de talle', text: 'Dentro de los 10 días, sin uso' },
      { icon: 'chat', title: 'Atención por WhatsApp', text: 'Te confirmamos stock al toque' },
    ],
  },

  catalog: {
    title: 'Catálogo',
    subtitle: 'Stock real: si un talle aparece, lo tenemos.',
    suggestionsLabel: 'Explorá',
    favoritesLabel: 'Favoritos',
    offersLabel: 'Solo ofertas',
    allSizesLabel: 'Todos los talles',
    sizeOptionLabel: 'Talle',
    categoryLabel: 'Categoría',
    allLabel: 'Todas',
    sortLabel: 'Ordenar',
    sortOptions: [
      { value: 'destacados', label: 'Destacados' },
      { value: 'menor', label: 'Menor precio' },
      { value: 'mayor', label: 'Mayor precio' },
      { value: 'ofertas', label: 'Mayor descuento' },
    ],
    loadingText: 'Cargando camisetas…',
    summaryHint: 'Tocá un talle para sumarla al pedido',
    summaryAll: 'Ver todas',
    emptyTitle: 'No encontramos esa camiseta',
    emptyText: 'Probá con otro talle o buscá por equipo. Si buscás algo puntual, consultanos: puede estar por llegar.',
    emptyWhatsapp: 'Consultar por WhatsApp',
    errorTitle: 'No pudimos cargar el catálogo',
    errorText: 'Probá recargar en un rato, o escribinos y te contamos qué tenemos.',
    errorWhatsapp: 'Escribir por WhatsApp',
    categoriesTitle: 'Comprá por categoría',
    recentlyViewedTitle: 'Vistos recientemente',
    clearLabel: 'Limpiar',
    viewAllLabel: 'Ver todas',
  },

  // Accesos rápidos ("Boca", "Retro"...). Se oculta el que no tenga productos.
  suggestions: [
    { id: 'boca', label: 'Boca', words: ['BOCA'] },
    { id: 'river', label: 'River', words: ['RIVER'] },
    { id: 'selecciones', label: 'Selecciones', selections: true },
    { id: 'retro', label: 'Retro', words: ['RETRO', 'VINTAGE', 'CLASICA', 'CLASICO'] },
    { id: 'actuales', label: 'Actuales', type: 'FUTBOL', exclude: ['RETRO', 'VINTAGE', 'CLASICA', 'CLASICO'] },
    {
      id: 'europa',
      label: 'Clubes de Europa',
      words: ['MILAN', 'INTER', 'JUVENTUS', 'REAL MADRID', 'BARCELONA', 'MANCHESTER', 'LIVERPOOL', 'CHELSEA', 'ARSENAL', 'PSG', 'BAYERN', 'ATLETICO'],
    },
  ],

  // Tarjetas grandes de categoría. Los ids "t:TIPO" filtran por tipo y "s:sugerencia" por acceso rápido.
  categories: {
    enabled: true,
    title: 'Comprá por categoría',
    items: [
      { id: 't:FUTBOL', label: 'Fútbol', sub: 'Clubes y selecciones' },
      { id: 't:BASQUET', label: 'Básquet', sub: 'NBA fan y jugador' },
      { id: 's:selecciones', label: 'Selecciones', sub: 'Argentina y el mundo' },
      { id: 's:retro', label: 'Retro', sub: 'Clásicas que no pasan de moda' },
    ],
  },

  mystery: {
    enabled: true,
    kicker: 'Caja sorpresa',
    title: 'Mystery',
    titleAccent: 'Box',
    lead: 'Camisetas elegidas por nosotros, en tu talle y sin los equipos que no querés. Para regalar o para sumar a tu colección.',
    steps: [
      { title: 'Elegís el pack y tu talle', text: 'Fútbol, básquet o mixta.' },
      { title: 'Nos contás qué no querés', text: 'Hasta dos equipos que no te pueden tocar y el estilo que preferís.' },
      { title: 'Confirmamos y armamos tu caja', text: 'Te escribimos por WhatsApp para coordinar pago y entrega.' },
    ],
    guarantees: [
      'Siempre en tu talle',
      'Nunca un equipo que nos digas que no',
      'Te confirmamos por WhatsApp antes de armarla',
      'Envíos a todo el país',
    ],
    condition: 'Por ser sorpresa, la Mystery Box no tiene cambio por modelo. Consultanos cualquier duda antes de pedirla.',
    modalTitle: 'Armá tu Mystery Box',
    modalText: 'Completá estos datos y te confirmamos por WhatsApp antes de armarla.',
    types: ['Fútbol', 'Básquet', 'Mixta'],
    styles: ['Retro', 'Actual', 'Me da igual'],
    packLegend: 'Pack',
    typeLegend: 'Tipo de camisetas',
    sizeLegend: 'Tu talle',
    preferencesLegend: 'Preferencias',
    dataLegend: 'Tus datos',
    deliveryLabel: 'Entrega',
    optional: 'opcional',
    noTeam1: 'Equipo que NO querés',
    noTeam2: 'Otro equipo que NO querés',
    namePlaceholder: 'Tu nombre',
    cityPlaceholder: 'Localidad',
    notesPlaceholder: '¿Es para regalo? ¿Algo más que debamos saber? (opcional)',
    summaryLabel: 'Mystery Box',
    sendLabel: 'Pedir por WhatsApp',
    missingText: 'Elegí tu talle para seguir.',
    featuredBadge: 'Más elegido',
    unitLabel: 'por camiseta',
    tryLabel: 'Para probar la experiencia',
    savingLabel: 'Ahorrás',
    chooseLabel: 'Armar mi caja',
  },

  opinions: {
    enabled: true,
    title: 'Lo que dicen los clientes',
    items: [],
  },

  howTo: {
    enabled: true,
    title: 'Cómo comprar',
    steps: [
      { title: 'Elegí modelo y talle', text: 'Solo ves los talles que tenemos en stock ahora. Podés sumar desde la tarjeta tocando el talle.' },
      { title: 'Mandá tu pedido por WhatsApp', text: 'Se arma solo con las camisetas, los talles y el total.' },
      { title: 'Coordinamos pago y entrega', text: 'Te confirmamos stock, envío y forma de pago.' },
    ],
    sizeFaqTitle: '¿Qué talle me queda?',
    sizeNote: 'Medí el pecho por la parte más ancha, debajo de los brazos. Si estás entre dos talles, elegí el más grande. Las versiones jugador vienen más ajustadas que las fan.',
    sizeTable: {
      headers: ['Talle', 'Pecho (cm)', 'Largo (cm)', 'Hombro (cm)'],
      rows: [
        ['S', '88 – 96', '68', '42'],
        ['M', '96 – 104', '71', '44'],
        ['L', '104 – 112', '74', '46'],
        ['XL', '112 – 120', '76', '48'],
        ['XXL', '120 – 130', '78', '50'],
        ['3XL', '130 – 140', '80', '52'],
        ['4XL', '140 – 150', '82', '54'],
      ],
    },
    faqs: [
      {
        question: '¿Hacen envíos?',
        answer: 'Sí, a todo el país. En Charata podés retirar o coordinar la entrega.',
      },
      {
        question: '¿Cómo pago?',
        answer: 'Efectivo, transferencia o tarjeta en cuotas. Te pasamos los datos cuando confirmamos el pedido.',
      },
      {
        question: '¿Puedo cambiar el talle?',
        answer: 'Sí. Si no te queda, escribinos dentro de los 10 días de recibirla, sin uso y con etiqueta, y te la cambiamos por otro talle disponible.',
      },
    ],
  },

  footer: {
    enabled: true,
    text: 'Camisetas de fútbol y básquet, versiones fan y jugador. Armá tu pedido acá y lo cerramos por WhatsApp.',
    buyTitle: 'Comprar',
    buyLinks: [
      { label: 'Catálogo', href: '#catalogo' },
      { label: 'Ofertas', href: '#catalogo' },
      { label: 'Mystery Box', href: '#mystery-sec' },
    ],
    helpTitle: 'Ayuda',
    helpLinks: [
      { label: 'Cómo comprar', href: '#como' },
      { label: 'Guía de talles', href: '#talles-info' },
      { label: 'Envíos y pagos', href: '#como' },
      { label: 'Cambios', href: '#como' },
    ],
    contactTitle: 'Contacto',
    paymentsTitle: 'Medios de pago',
    legal: 'Precios en pesos argentinos. El stock se confirma al recibir tu pedido.',
  },

  contact: {
    whatsapp: '5493731652931',
    whatsappDisplay: '+54 9 3731 652931',
    instagram: 'luifa.camisetas',
    location: 'Charata, Chaco',
    whatsappMessage: 'Hola! Tengo una consulta sobre las camisetas.',
  },

  // Se muestran en el pie y en el pedido. Iconos posibles: tarjeta, banco, billete.
  paymentMethods: [
    { name: 'Tarjeta en cuotas', icon: 'tarjeta' },
    { name: 'Transferencia', icon: 'banco' },
    { name: 'Efectivo', icon: 'billete' },
  ],

  deliveryOptions: ['Retiro en Charata', 'Envío a domicilio'],

  // Textos cortos de la ficha, el pedido y los avisos.
  labels: {
    productSize: 'Talle',
    productChooseSize: 'elegí uno',
    productNoStock: 'sin stock por ahora',
    productChooseSizeError: 'elegí uno para seguir',
    productQuantity: 'Cantidad',
    productAdd: 'Agregar al pedido',
    productSoldOut: 'Agotada por ahora',
    productAsk: 'Consultar',
    productCopyLink: 'Copiar link',
    productCopied: 'Link copiado',
    productLastUnit: 'Queda una sola en talle',
    productLastUnits: 'Últimas unidades en talle',
    relatedSameType: 'Más camisetas de',
    relatedOther: 'También te puede gustar',
    sizeGuideLink: '¿Qué talle me queda?',
    cardSoldOut: 'Agotada',
    cardNotify: 'Avisame si vuelve',
    cardLastUnits: 'Últimas unidades',
    toastAdded: 'Sumaste',
    toastUndo: 'Deshacer',
    toastView: 'Ver pedido',
    cartTitle: 'Tu pedido',
    cartEmptyTitle: 'Todavía está vacío',
    cartEmptyText: 'Tocá un talle en cualquier camiseta para sumarla.',
    cartEmptyButton: 'Ver camisetas',
    cartTotal: 'Total',
    cartSend: 'Enviar pedido por WhatsApp',
    cartCopy: 'Copiar el pedido como texto',
    cartCopied: 'Pedido copiado: pegalo en WhatsApp',
    cartCopyError: 'No se pudo copiar. Usá el botón verde.',
    cartNote: 'Al enviarlo te confirmamos stock, envío y forma de pago.',
    cartFormTitle: 'Para coordinar la entrega',
    nameLabel: 'Tu nombre',
    namePlaceholder: 'Para saber quién nos escribe',
    deliveryLabel: 'Entrega',
    cityLabel: 'Localidad',
    cityPlaceholder: 'Ej: Charata, Resistencia, Rosario',
    notesLabel: 'Comentario (opcional)',
    notesPlaceholder: 'Ej: es para regalo',
    removeLabel: 'Quitar',
    stockChanged: 'Este talle ya no está en stock. Quitalo o consultanos.',
    viewCart: 'Ver pedido',
    contactWhatsapp: 'Escribinos por WhatsApp',
  },
};

/**
 * Combina los valores por defecto con lo guardado en la base.
 * - Los objetos se combinan campo por campo (lo guardado gana).
 * - Las listas se reemplazan completas (así se pueden borrar opiniones o anuncios).
 */
export function mergeContent(defaults, saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return defaults;
  const out = Array.isArray(defaults) ? [...defaults] : { ...defaults };
  for (const key of Object.keys(saved)) {
    const base = out[key];
    const value = saved[key];
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) out[key] = value;
    else if (typeof base === 'object' && base && !Array.isArray(base) && typeof value === 'object') {
      out[key] = mergeContent(base, value);
    } else out[key] = value;
  }
  return out;
}
