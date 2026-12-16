import type { UiKey } from '@/i18n/ui.en';

export const messagesEs: Record<UiKey, string> = {
  'brand.name': 'NEXO',
  'brand.addons': 'Addons',
  'nav.aria': 'Navegación principal',
  'nav.home': 'Inicio',
  'nav.catalog': 'Catálogo',
  'nav.submit': 'Publicar un addon',
  'nav.docs': 'Documentación',
  'nav.viewInThisLanguage': 'Ver en español',
  'nav.menu': 'Menú',
  'footer.aria': 'Pie de página',
  'catalog.title': 'Catálogo de addons',
  'catalog.pageTitle': 'Catálogo de addons — NEXO',
  'catalog.subtitle':
    'Fuentes de libros para NEXO: las que ya funcionan y, aparte, las que están en preparación.',
  'catalog.searchPlaceholder': 'Buscar addons…',
  'catalog.searchAria': 'Buscar addons',
  'catalog.sortLabel': 'Ordenar',
  'catalog.sortRelevance': 'Orden del catálogo',
  'catalog.sortName': 'Nombre A–Z',
  'catalog.sortUpdated': 'Actualizados recientes',
  'catalog.kindAll': 'Todos',
  'catalog.kindBuiltin': 'Integrados',
  'catalog.kindCurated': 'Curados',
  'catalog.kindCommunity': 'Comunidad',
  'catalog.langAll': 'Todos los idiomas',
  'catalog.langEs': 'ES',
  'catalog.langEn': 'EN',
  'catalog.langMulti': 'Multilenguaje',
  'catalog.count': '{{n}} addons',
  'catalog.countOne': '1 addon',
  'catalog.countFiltered': '{{n}} de {{total}}',
  'catalog.countPlanned': ', y {{n}} en preparación',
  'catalog.emptyTitle': 'Ningún addon disponible coincide',
  'catalog.emptySub':
    'Prueba con otras palabras o quita algún filtro. Si conoces una fuente que falta, puedes publicarla.',
  'catalog.emptyPlannedSub':
    'Lo que buscas está en preparación: aparece aquí abajo, pero todavía no se puede usar en NEXO.',
  'catalog.clearAll': 'Limpiar todo',
  'catalog.submitAddon': 'Publicar un addon',
  'catalog.groupBuiltin': 'Vienen con NEXO',
  'catalog.groupCommunity': 'De la comunidad',
  'catalog.communityEmptySub':
    'Todavía no hay ninguno. Cuando se publique un addon, aparecerá aquí y se podrá instalar por URL desde la app.',
  'catalog.roadmapTitle': 'En preparación',
  'catalog.roadmapSub':
    'Estos addons ya están registrados, pero todavía no se pueden usar en NEXO.',
  'catalog.cat.dominio-publico': 'Dominio público',
  'catalog.cat.bibliotecas': 'Bibliotecas abiertas',
  'catalog.cat.audiolibros': 'Audiolibros',
  'catalog.cat.wikis': 'Wikis y fuentes',
  'catalog.cat.prensa': 'Prensa',
  'catalog.cat.independientes': 'Independientes',
  'catalog.tagIncluded': 'Incluido',
  'catalog.tagCommunity': 'Comunidad',
  'catalog.tagPlanned': 'No disponible aún',
  'catalog.author': 'De {{author}}',
  'catalog.updatedOn': 'Actualizado el {{date}}',
  'catalog.filter.title': 'Filtros',
  'catalog.filter.categories': 'Categoría',
  'catalog.filter.languages': 'Idioma',
  'catalog.filter.caps': 'Funciones',
  'catalog.filter.updated': 'Actualización',
  'catalog.filter.updated30': 'Últimos 30 días',
  'catalog.filter.updated90': 'Últimos 90 días',
  'catalog.filter.closeFilters': 'Cerrar filtros',
  'catalog.filter.capSearch': 'Búsqueda',
  'catalog.filter.capDetails': 'Ficha completa',
  'catalog.filter.langEs': 'Español',
  'catalog.filter.langEn': 'Inglés',
  'catalog.filter.langMulti': 'Varios idiomas',
  'catalog.filter.active': 'Filtros aplicados',
  'catalog.filter.remove': 'Quitar filtro: {{label}}',
  'catalog.filter.showResults': 'Ver resultados',
  'detail.breadcrumbCatalog': 'Catálogo',
  'detail.breadcrumbAria': 'Ruta de navegación',
  'detail.includedTitle': 'Incluido en NEXO',
  'detail.plannedSub':
    'Está registrado en el directorio, pero por ahora no se puede instalar ni usar en la app.',
  'detail.copyUrl': 'Copiar URL',
  'detail.copied': 'Copiado',
  'detail.manifestTitle': 'Manifiesto',
  'detail.viewSchema': 'Leer la spec del manifiesto',
  'detail.builtinTitle': 'Ya viene activo en NEXO',
  'detail.builtinSub':
    'No hay nada que instalar ni activar: abre Descubrir en la app y elige un libro.',
  'detail.communityTitle': 'Instálalo en NEXO',
  'detail.communitySub':
    'Es un addon de la comunidad: no viene con la app, pero puedes añadirlo desde aquí.',
  'detail.plannedTitle': 'Todavía no se puede usar',
  'detail.installCta': 'Instalar en NEXO',
  'detail.installByUrl':
    'Si la app no se abre, copia esta URL y pégala en la sección Addons de NEXO:',
  'detail.copyFailed': 'No se pudo copiar. La URL está seleccionada: cópiala a mano.',
  'detail.factsTitle': 'Datos del addon',
  'detail.includes': 'Qué incluye',
  'detail.license': 'Licencia',
  'detail.licensePublicDomain': 'Dominio público',
  'detail.licensePublicDomainCa': 'Dominio público en Canadá',
  'detail.licenseMixedOpen': 'Mixta abierta',
  'detail.othersTitle': 'Otros addons que ya funcionan',
  'detail.othersPlannedTitle': 'Mientras tanto, estos ya funcionan',
  'detail.manifestSub':
    'El archivo JSON que describe este addon a la app. Sirve de ejemplo si quieres crear el tuyo.',
  'detail.manifestToggle': 'JSON de la versión {{version}}',
  'detail.report': 'Reportar un problema con este addon',
  'home.title': 'Extiende tu biblioteca',
  'home.subtitle':
    'Cada addon suma un catálogo de libros a NEXO, la app de lectura para escritorio y Android. Project Gutenberg y Standard Ebooks ya funcionan; hay más fuentes en preparación.',
  'home.catalogCta': 'Explorar catálogo',
  'home.submitCta': 'Publicar un addon',
  'home.shelfWorking': 'Funcionan hoy',
  'home.shelfPlanned': 'En preparación, aún no disponibles',
  'home.categoriesTitle': 'Qué puedes leer',
  'home.categoriesPlanned': 'En preparación, aún no disponibles',
  'home.moreAddons': '{{n}} más',
  'home.stepsTitle': 'Empieza en tres pasos',
  'home.step1Title': 'Instala NEXO',
  'home.step1Sub':
    'Es gratis para Windows, macOS, Linux y Android. En la página de descargas, escritorio y Android van en versiones separadas.',
  'home.downloadCta': 'Descargar NEXO',
  'home.step2Title': 'Elige un addon',
  'home.step2Sub':
    'El catálogo muestra qué libros aporta cada uno y separa los que ya funcionan de los que están en preparación.',
  'home.step3Title': 'Úsalo en la app',
  'home.step3Sub':
    'Los addons incluidos en NEXO ya vienen activos: abre Descubrir y busca un libro.',
  'home.step3Community': 'Los de la comunidad se instalan con su URL desde la sección Addons.',
  'home.publishTitle': 'Publica tu propio addon',
  'home.publishSub':
    'Un addon es un archivo JSON que describe tu catálogo de libros. Alójalo en una URL con HTTPS y proponlo en GitHub; un mantenedor lo revisa antes de añadirlo al directorio.',
  'home.publishExample': 'El manifiesto de {{name}}',
  'home.footerTagline':
    'Directorio comunitario de catálogos para NEXO. Sin rastreadores, sin cookies, sin cuentas.',
  'home.footerProduct': 'PRODUCTO',
  'home.footerResources': 'RECURSOS',
  'home.footerCatalog': 'Catálogo',
  'home.footerSubmit': 'Enviar addon',
  'home.footerDocs': 'Documentación',
  'home.footerSpec': 'Spec del manifiesto',
  'home.footerGithub': 'GitHub',
  'home.footerReport': 'Reportar un addon',
  'home.footerDownload': 'Descargar app',
  'home.footerWebsite': 'Sitio web',
  'home.footerCommunity': 'Comunidad',
  'home.footerCopy': '© 2025 NEXO Addons · Hecho por la comunidad, para la comunidad',
  'home.footerPrivacy': 'Sin cookies · Sin rastreo',
  'submit.title': 'Publicar un addon',
  'submit.subtitle':
    'Un addon es un archivo JSON que conecta tu catálogo de libros con NEXO. Necesitas un sitio con HTTPS donde alojarlo y una cuenta de GitHub para enviarlo.',
  'submit.skipToForm': 'Ya tengo el archivo en línea: ir al envío',
  'submit.prepareTitle': 'Prepara el manifiesto',
  'submit.prepareSub':
    'Es el archivo que describe tu addon. Copia la plantilla y cambia los valores de ejemplo por los tuyos.',
  'submit.fieldsIntro': 'El validador no exige estos dos campos, pero los necesitas:',
  'submit.fieldSearchUrl':
    'La dirección donde NEXO busca en tu catálogo. Al buscar, {query} se sustituye por el texto y {page} por el número de página. Sin este campo, la app no encuentra ningún libro.',
  'submit.fieldLicense':
    'La licencia de los libros. Se muestra en la ficha del addon y no puede quedar vacía.',
  'submit.docsCta': 'Leer la spec del manifiesto',
  'submit.templateId': 'mi-addon',
  'submit.templateName': 'Mi addon',
  'submit.templateLicense': 'Escribe aquí la licencia',
  'submit.download': 'Descargar',
  'submit.copyButton': 'Copiar',
  'submit.copied': 'Copiado',
  'submit.copiedStatus': 'Plantilla copiada',
  'submit.copyFailed':
    'No se pudo copiar. La plantilla ya está seleccionada: cópiala desde el teclado o el menú.',
  'submit.hostTitle': 'Alójalo en una URL pública',
  'submit.hostSub':
    'Sube el archivo a tu servidor o a un hosting estático. Elige una dirección estable: es la que NEXO usará para instalar el addon. Antes de enviarla, comprueba estos cuatro puntos.',
  'submit.checkHttpsTitle': 'HTTPS',
  'submit.checkHttpsSub': 'La dirección empieza por https://.',
  'submit.checkPublicTitle': 'Acceso público',
  'submit.checkPublicSub': 'Se abre sin iniciar sesión.',
  'submit.checkJsonTitle': 'Servido como JSON',
  'submit.checkJsonSub':
    'El content-type es application/json o termina en +json. Los enlaces raw de GitHub no sirven: llegan como text/plain.',
  'submit.checkSizeTitle': 'Hasta 64 KB',
  'submit.checkSizeSub': 'El archivo no supera ese tamaño.',
  'submit.sendTitle': 'Envíalo a revisión',
  'submit.sendSub':
    'El envío es un formulario de GitHub, en inglés, que crea un issue con tu propuesta.',
  'submit.sendConfirm':
    'Al final confirmas que eres el autor, o que lo envías con su conocimiento, y que te haces responsable del contenido al que apunta el manifiesto.',
  'submit.needsTitle': 'Ten a mano lo que pide el formulario',
  'submit.needUrl': 'La URL del manifiesto.',
  'submit.needName': 'El nombre del addon y su autor o responsable.',
  'submit.needDescription': 'Una descripción de una o dos frases, en español y en inglés.',
  'submit.needCategory': 'La categoría y los idiomas del catálogo.',
  'submit.formCta': 'Abrir el formulario en GitHub',
  'submit.nextTitle': 'Qué pasa después',
  'submit.nextCheckTitle': 'Validación automática',
  'submit.nextCheckSub':
    'Si el manifiesto falla, un comentario en tu issue explica por qué. Corrígelo y avisa ahí mismo para repetir la validación. Si tu servidor no responde, el envío queda en espera, no rechazado.',
  'submit.nextReviewTitle': 'Revisión de un mantenedor',
  'submit.nextReviewSub':
    'Si el manifiesto es válido, se abre un pull request con la ficha de tu addon. Un mantenedor lo revisa y puede aceptarlo o rechazarlo. No hay un plazo garantizado.',
  'submit.nextListedTitle': 'Publicación en el catálogo',
  'submit.nextListedSub':
    'Si se acepta, tu addon aparece en el catálogo con la siguiente actualización del sitio. Cualquiera podrá instalarlo en NEXO con la URL del manifiesto.',
  'docs.title': 'Spec del manifiesto',
  'docs.subtitle':
    'Un addon es un manifiesto: un archivo JSON alojado en una URL HTTPS. Aquí están sus campos, lo que deben devolver tus URL, cómo validarlo y qué significa cada error.',
  'docs.navAria': 'Secciones de esta página',
  'docs.navExample': 'Ejemplo',
  'docs.navFields': 'Campos',
  'docs.navResponses': 'Respuestas',
  'docs.navValidate': 'Validar',
  'docs.navErrors': 'Errores',
  'docs.navPublish': 'Publicar',
  'docs.copy': 'Copiar',
  'docs.copied': 'Copiado',
  'docs.copyFailed':
    'No se pudo copiar. El texto ya está seleccionado: cópialo desde el teclado o el menú.',
  'docs.required': 'Obligatorios',
  'docs.requiredWhy': 'Sin ellos, el validador rechaza el manifiesto.',
  'docs.needed': 'Necesarios en la práctica',
  'docs.neededWhy':
    '`searchUrl` para que NEXO encuentre tus libros y `license` para entrar en el directorio.',
  'docs.optional': 'Opcionales',
  'docs.optionalWhy': 'Para dar la ficha de cada libro y enlaces de lectura.',
  'docs.exampleTitle': 'Un manifiesto completo',
  'docs.exampleIntro':
    'Cambia los valores por los tuyos y quita los campos opcionales que no uses. Deja como están las variables entre llaves, como `{query}`: NEXO las rellena en cada petición.',
  'docs.exampleCopied': 'Manifiesto copiado',
  'docs.fieldsTitle': 'Campos',
  'docs.fieldsIntro':
    'Si no usas un campo opcional, quítalo: un texto vacío o `null` no pasan la validación. Los campos que no aparecen aquí se ignoran, también dentro de `catalogs`.',
  'docs.colField': 'Campo',
  'docs.colType': 'Tipo',
  'docs.colDesc': 'Descripción',
  'docs.colLimit': 'Límites',
  'docs.field.id':
    'Identificador del addon. Por convención va en minúsculas y con guiones, como `standard-ebooks`.',
  'docs.field.name': 'Nombre visible del addon.',
  'docs.field.version': 'Versión del addon. Por convención, SemVer: `1.0.0`.',
  'docs.field.catalogs':
    'Los catálogos de libros que aporta. Cada uno es un objeto con `type`, `id` y `name`, los tres obligatorios. Los addons del directorio usan `book-catalog` como `type`.',
  'docs.field.resources':
    'Lo que ofrece el addon. Los del directorio usan `search` para la búsqueda y `book-details` para la ficha completa.',
  'docs.field.searchUrl':
    'URL de búsqueda. `{query}` se sustituye por el texto buscado y `{page}` por el número de página. El validador no la exige, pero sin ella NEXO no encuentra ningún libro.',
  'docs.field.detailsUrl': 'URL de la ficha de un libro. `{bookId}` se sustituye por su `id`.',
  'docs.field.resolveUrl':
    'URL que da enlaces para leer un libro. Admite `{isbn}`, `{title}`, `{author}`, `{openLibraryId}` y `{googleBooksId}`.',
  'docs.field.capabilities':
    'Capacidades del addon. La única conocida es `resolve`: inclúyela si usas `resolveUrl`.',
  'docs.field.license':
    'Licencia de los libros. El validador no la exige, pero el directorio sí: la toma de aquí para la ficha del addon y no puede quedar vacía.',
  'docs.limit.text': 'Texto no vacío',
  'docs.limit.catalogs': 'De 1 a 16 catálogos. Cada texto, de 1 a 512 caracteres',
  'docs.limit.list': 'De 1 a 16 textos, de 1 a 64 caracteres cada uno',
  'docs.limit.url': 'URL `https://` de hasta 2048 caracteres',
  'docs.limit.license': 'Texto no vacío. El validador no lo revisa',
  'docs.responseLink': 'Qué debe devolver',
  'docs.responsesTitle': 'Qué devuelven tus URL',
  'docs.responsesIntro':
    'Esto lo comprueba la app, no el validador. Cada URL responde con un 2xx y un JSON de hasta 64 KB. Si la respuesta no cumple el formato, NEXO la descarta entera.',
  'docs.response.search':
    'Un objeto con `results`, la lista de libros. Cada libro necesita `id` y `title` como texto; lo demás es opcional. Las direcciones que no empiezan por `https://` se descartan.',
  'docs.response.searchTotal':
    'Envía como máximo 32 libros por respuesta: NEXO descarta el resto. Si hay más páginas, indica en `totalCount` el total de resultados: sin ese número no pide la siguiente.',
  'docs.response.details':
    'Un solo libro, con los mismos campos que los de `results` en `searchUrl`. También necesita `id` y `title`.',
  'docs.response.resolve':
    'Un objeto con `results`, la lista de formas de leer el libro. `accessType` puede ser `free`, `buy` o `subscribe`, y `readUrl` se abre fuera de la app.',
  'docs.response.resolveAccess':
    'NEXO solo la usa si el usuario ha dado permiso al addon. La descarga dentro de la app con `downloadUrl` se reserva a libros de dominio público.',
  'docs.validateTitle': 'Validar un manifiesto',
  'docs.validateIntro':
    'El validador descarga el manifiesto de su URL, así que primero tienes que alojarlo: no lee archivos de tu equipo. Está en el repositorio de NEXO y se ejecuta con Bun.',
  'docs.validateCommand': 'Cambia la última URL por la tuya',
  'docs.validateCopied': 'Comandos copiados',
  'docs.validatePassed': 'Si es válido, verás un resumen',
  'docs.validateFailed': 'Si falla, verás el código y el motivo',
  'docs.errorsTitle': 'Errores del validador',
  'docs.errorsIntro':
    'Las comprobaciones van en este orden y se detienen en el primer fallo, así que al corregir uno puede aparecer otro.',
  'docs.error.https':
    'La URL del manifiesto no es válida o no empieza por `https://`. Se rechaza sin hacer ninguna petición.',
  'docs.error.network':
    'La conexión falló, el servidor tardó más de 10 segundos o respondió con un estado que no es 2xx. No dice nada sobre el manifiesto: comprueba que la URL abre sin iniciar sesión y repite la validación.',
  'docs.error.size': 'El archivo pasa de 64 KB (65.536 bytes), contados sin comprimir.',
  'docs.error.type':
    'La cabecera `Content-Type` falta o no es JSON. Tiene que ser `application/json` o terminar en `+json`; los parámetros como `charset=utf-8` no importan. Los enlaces raw de GitHub no sirven: llegan como `text/plain`.',
  'docs.error.shape':
    'El archivo llegó bien, pero su contenido no cumple la spec. El mensaje que sigue al código dice qué falla.',
  'docs.msgTable': 'Mensajes de ADDON_FETCH_INVALID_MANIFEST',
  'docs.colMessage': 'Mensaje',
  'docs.colFix': 'Qué significa',
  'docs.msg.json': 'El texto no es JSON o no está en UTF-8. Revisa las comas y las comillas.',
  'docs.msg.object': 'El JSON tiene que ser un objeto `{ }`, no una lista ni un texto suelto.',
  'docs.msg.missing':
    '`id`, `name` o `version` falta, está vacío o no es un texto. El mensaje dice cuál.',
  'docs.msg.catalogs': '`catalogs` falta, no es una lista o está vacía.',
  'docs.msg.catalogsMany': 'Hay más de 16 catálogos.',
  'docs.msg.entry': 'Cada elemento de `catalogs` tiene que ser un objeto.',
  'docs.msg.entryMissing':
    'En un catálogo, `type`, `id` o `name` falta, está vacío, no es un texto o pasa de 512 caracteres. El mensaje dice cuál.',
  'docs.msg.resources': '`resources` falta, no es una lista o está vacía.',
  'docs.msg.resourcesMany': 'Hay más de 16 recursos.',
  'docs.msg.resource':
    'Un elemento de `resources` está vacío, no es un texto o pasa de 64 caracteres.',
  'docs.msg.endpoint':
    '`searchUrl`, `detailsUrl` o `resolveUrl` está vacío, es `null`, no es un texto o pasa de 2048 caracteres. El mensaje no dice cuál.',
  'docs.msg.endpointHttps':
    'Uno de esos tres campos no es una URL válida o no usa `https://`. El mensaje muestra su valor.',
  'docs.msg.capabilities':
    '`capabilities` no es una lista, está vacía o tiene más de 16 elementos. Si no la usas, quítala.',
  'docs.msg.capability':
    'Un elemento de `capabilities` está vacío, no es un texto o pasa de 64 caracteres.',
  'docs.publishTitle': 'Antes de publicar',
  'docs.publishIntro':
    'El validador revisa el archivo, no si el addon funciona. Esto tienes que comprobarlo tú:',
  'docs.manualUrlsTitle': 'Las URL responden',
  'docs.manualUrlsSub':
    'El validador no las abre, y una errata como `{querry}` también pasa. Instala el addon con su URL en NEXO, busca un libro y abre su ficha.',
  'docs.manualNamesTitle': 'Los valores están bien escritos',
  'docs.manualNamesSub':
    '`type`, `resources` y `capabilities` aceptan cualquier texto, aunque tenga erratas.',
  'docs.manualVersionTitle': 'El id y la versión son correctos',
  'docs.manualVersionSub':
    'El validador no mira si el `id` ya está en el catálogo ni si has subido `version` respecto a la anterior.',
  'notFound.title': 'Página no encontrada',
  'notFound.subtitle': 'La ruta que buscas no existe o se movió.',
  'notFound.homeLink': 'Volver al inicio',
  'notFound.catalogLink': 'Ir al catálogo',
};
