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
  'nav.skip': 'Saltar al contenido',
  'footer.aria': 'Pie de página',
  'footer.tagline': 'Directorio de catálogos de libros para NEXO, la app de lectura.',
  'footer.privacy': 'Este sitio no usa cookies ni rastreadores.',
  'footer.directory': 'El directorio',
  'footer.app': 'La app',
  'footer.appWebsite': 'Sitio web de NEXO',
  'footer.appCode': 'Código en GitHub',
  'footer.report': 'Reportar un problema',
  'footer.reportTitle': '[addon] Problema',
  'footer.reportBody': 'Addon afectado:\nURL de la página:\n\nDescribe el problema:',
  'copy.button': 'Copiar',
  'copy.copied': 'Copiado',
  'copy.failed':
    'No se pudo copiar. El texto ya está seleccionado: cópialo desde el teclado o el menú.',
  'catalog.title': 'Catálogo de addons',
  'catalog.subtitle':
    'Fuentes de libros para NEXO: las que ya funcionan y, aparte, las que están en preparación.',
  'catalog.searchPlaceholder': 'Buscar addons…',
  'catalog.searchAria': 'Buscar addons',
  'catalog.sortLabel': 'Ordenar',
  'catalog.sortRelevance': 'Orden del catálogo',
  'catalog.sortName': 'Nombre A–Z',
  'catalog.sortUpdated': 'Actualizados recientemente',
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
  'catalog.groupBuiltin': 'Incluidos en NEXO',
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
  'catalog.tagCommunity': 'Comunidad',
  'catalog.tagPlanned': 'Aún no disponible',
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
  'detail.copied': 'URL copiada',
  'detail.manifestTitle': 'Manifiesto',
  'detail.viewSchema': 'Leer la spec del manifiesto',
  'detail.builtinTitle': 'Ya viene activo en NEXO',
  'detail.builtinSub':
    'No hay nada que instalar ni activar: abre Descubrir en la app y elige un libro.',
  'detail.communityTitle': 'Instálalo en NEXO',
  'detail.communitySub':
    'Es un addon de la comunidad: no está incluido en la app, pero puedes añadirlo desde aquí.',
  'detail.plannedTitle': 'Todavía no se puede usar',
  'detail.installCta': 'Instalar en NEXO',
  'detail.installByUrl':
    'Si la app no se abre, copia esta URL y pégala en la sección Addons de NEXO:',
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
  'detail.reportTitle': '[addon:{{id}}] Problema en {{name}} {{version}}',
  'detail.reportBody':
    'Addon: {{name}} ({{id}}) {{version}}\nPágina: {{url}}\n\nDescribe el problema:',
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
  'submit.title': 'Publicar un addon',
  'submit.subtitle':
    'Un addon es un archivo JSON que conecta tu catálogo de libros con NEXO. Necesitas un sitio con HTTPS donde alojarlo y una cuenta de GitHub para enviarlo.',
  'submit.skipToForm': 'Ya tengo el archivo en línea: ir al envío',
  'submit.prepareTitle': 'Prepara el manifiesto',
  'submit.prepareSub':
    'Es el archivo que describe tu addon. Copia la plantilla y cambia los valores de ejemplo por los tuyos.',
  'submit.fieldsIntro': 'Estos campos opcionales de v3 son necesarios en la práctica:',
  'submit.fieldSearchUrl':
    'En v3, una API que no puede servir las rutas del protocolo declara `nexo.templates` (catalog, meta, stream) con variables como `{search}`, `{skip}` e `{id}`, más un `nexo.shape` (`raw`, `gutendex`, `openlibrary` o `legacy-v2`).',
  'submit.fieldLicense':
    'La licencia de los libros, guardada en `nexo.license`. Se muestra en la ficha del addon y no puede quedar vacía.',
  'submit.docsCta': 'Leer la spec del manifiesto',
  'submit.templateId': 'mi-addon',
  'submit.templateName': 'Mi addon',
  'submit.templateLicense': 'Escribe aquí la licencia',
  'submit.download': 'Descargar',
  'submit.copiedStatus': 'Plantilla copiada',
  'submit.hostTitle': 'Alójalo en una URL pública',
  'submit.hostSub':
    'Sube el archivo a tu servidor o a un hosting estático. Elige una dirección estable: es la que NEXO usará para instalar el addon. Antes de enviarla, comprueba estos cuatro puntos.',
  'submit.checkHttpsTitle': 'HTTPS',
  'submit.checkHttpsSub': 'La dirección empieza por `https://`.',
  'submit.checkPublicTitle': 'Acceso público',
  'submit.checkPublicSub': 'Se abre sin iniciar sesión.',
  'submit.checkJsonTitle': 'Servido como JSON',
  'submit.checkJsonSub':
    'El `Content-Type` es `application/json` o termina en `+json`. Los enlaces raw de GitHub no sirven: llegan como `text/plain`.',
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
  'docs.title': 'Manifiesto de addon v3',
  'docs.subtitle':
    'Un addon es un manifiesto v3: un archivo JSON alojado en una URL HTTPS que declara sus tipos, catálogos y recursos. Aquí están sus campos, lo que deben devolver esos recursos, cómo validarlo y qué significa cada error.',
  'docs.navAria': 'Secciones de esta página',
  'docs.navExample': 'Ejemplo',
  'docs.navFields': 'Campos',
  'docs.navResponses': 'Respuestas',
  'docs.navValidate': 'Validar',
  'docs.navErrors': 'Errores',
  'docs.navPublish': 'Publicar',
  'docs.required': 'Obligatorios',
  'docs.requiredWhy': 'Sin ellos, el validador rechaza el manifiesto.',
  'docs.needed': 'Necesarios en la práctica',
  'docs.neededWhy':
    '`nexo.license` para que el addon pueda entrar en el directorio, `nexo.configure` para addons configurables y `nexo.templates` más `nexo.shape` cuando tu API no puede servir las rutas del protocolo.',
  'docs.optional': 'Opcionales',
  'docs.optionalWhy':
    'Metadatos extra para procedencia y presentación: `idPrefixes`, `description` y `behaviorHints`.',
  'docs.exampleTitle': 'Un manifiesto completo',
  'docs.exampleIntro':
    'Cambia los valores por los tuyos y quita los campos opcionales que no uses. Deja como están las variables entre llaves, como `{search}` o `{id}`: NEXO las rellena en cada petición.',
  'docs.exampleCopied': 'Manifiesto copiado',
  'docs.fieldsTitle': 'Campos',
  'docs.fieldsIntro':
    'Los campos y recursos obligatorios deben estar presentes y no vacíos. Los campos opcionales se omiten en vez de enviar un texto vacío o `null`. Los campos desconocidos de primer nivel se ignoran; las claves desconocidas dentro de `nexo` y `behaviorHints` y los nombres desconocidos de `extra` se descartan.',
  'docs.colField': 'Campo',
  'docs.colType': 'Tipo',
  'docs.colDesc': 'Descripción',
  'docs.colLimit': 'Límites',
  'docs.field.id':
    'Identificador del addon. Por convención va en minúsculas y con guiones, como `standard-ebooks`.',
  'docs.field.name': 'Nombre visible del addon.',
  'docs.field.version': 'Versión del addon. Por convención, SemVer: `1.0.0`.',
  'docs.field.catalogs':
    'Los catálogos de libros que aporta. Cada entrada es `{ type: "book", id, name, extra? }`; `type`, `id` y `name` son obligatorios. `extra` declara los argumentos que acepta el catálogo (`search`, `skip`, `genre`, `lang`). Puede quedar vacío en un addon solo de stream, y un addon con catálogos debe declarar también el recurso `meta`.',
  'docs.field.resources':
    'Obligatorio y no vacío. Cada entrada es `{ name, types?, idPrefixes? }`, donde `name` es `catalog`, `meta`, `stream` o `subtitles`. Los addons del directorio usan `catalog`, `meta` y `stream`.',
  'docs.field.searchUrl':
    'URL de búsqueda. `{query}` se sustituye por el texto buscado y `{page}` por el número de página. El validador no la exige, pero sin ella NEXO no encuentra ningún libro.',
  'docs.field.detailsUrl': 'URL de la ficha de un libro. `{bookId}` se sustituye por su `id`.',
  'docs.field.resolveUrl':
    'URL que da enlaces para leer un libro. Admite `{isbn}`, `{title}`, `{author}`, `{openLibraryId}` y `{googleBooksId}`.',
  'docs.field.capabilities':
    'Capacidades del addon. La única conocida es `resolve`: inclúyela si usas `resolveUrl`.',
  'docs.field.license':
    'La licencia de los libros vive en `nexo.license`. El validador no la exige, pero el directorio sí: la toma de ahí para la ficha del addon y no puede quedar vacía.',
  'docs.limit.text': 'Texto no vacío, de hasta 2048 caracteres',
  'docs.limit.catalogs':
    'De 0 a 16 catálogos. Cada campo de hasta 512 caracteres; hasta 8 argumentos en `extra`',
  'docs.limit.list': 'De 1 a 16 textos, de 1 a 64 caracteres cada uno',
  'docs.limit.url': 'URL `https://` de hasta 2048 caracteres',
  'docs.limit.license': 'Texto no vacío. El validador no lo revisa',
  'docs.responseLink': 'Qué debe devolver',
  'docs.responsesTitle': 'Qué devuelven catalog, meta y stream',
  'docs.responsesIntro':
    'Esto lo comprueba la app, no el validador. Con la forma `raw`, cada recurso responde con un 2xx y un JSON envolvente. Con un `nexo.shape` con nombre (`gutendex`, `openlibrary` o `legacy-v2`), la app adapta la API original. Las respuestas que no cumplen el formato se descartan.',
  'docs.response.search':
    'Para `catalog` con la forma `raw`, un objeto con `metas`, la lista de libros. Cada libro necesita `id` y `name`; `type`, `authors`, `languages`, `subjects`, `poster`, `description`, `releaseInfo`, `publisher` e `isbn13` son opcionales. Las entradas ilegibles se cuentan en `skipped`.',
  'docs.response.searchTotal':
    'NEXO guarda como máximo 200 libros por respuesta de catálogo y descarta el resto. `{search}` y `{skip}` se pasan a las URL enrutadas o a `nexo.templates.catalog`; `{skip}` pagina el catálogo.',
  'docs.response.details':
    'Para `meta` con la forma `raw`, un objeto con `meta`: un solo libro con los mismos campos que un elemento de `metas`.',
  'docs.response.resolve':
    'Para `stream` con la forma `raw`, un objeto con `streams`, la lista de formas de leer el libro. Cada stream necesita una `url` HTTP(S) (descarga) o una `externalUrl` (enlace externo). `behaviorHints.accessType` puede ser `public-domain`, `borrow` o `purchase`, y `behaviorHints.format` puede ser `epub` o `pdf`.',
  'docs.response.resolveAccess':
    'NEXO descarta las entradas de torrent (`infoHash`, `behaviorHints.bittorrent` o una fuente `torrent`), los enlaces que no son HTTP(S), y guarda como máximo 100 streams por respuesta. El addon necesita el permiso del usuario antes de pedir streams.',
  'docs.response.cacheHints':
    'Las respuestas de catalog, meta y stream pueden añadir `cacheMaxAge` y `staleRevalidate` en el primer nivel, en segundos. Los valores no válidos se ignoran, los que superan 86400 se limitan a 24 horas, `cacheMaxAge: 0` desactiva la caché y `staleRevalidate` define la ventana de stale-while-revalidate.',
  'docs.validateTitle': 'Validar un manifiesto',
  'docs.validateIntro':
    'El validador descarga el manifiesto de su URL, así que primero tienes que alojarlo: no lee archivos de tu equipo. Está en el repositorio WEB-NEXO-ADDONS, se ejecuta con Bun, acepta manifiestos v3 de forma nativa y adapta los v2.',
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
    'El archivo llegó bien, pero su contenido no cumple la spec v3. El mensaje que sigue al código dice qué falla.',
  'docs.msgTable': 'Mensajes de ADDON_FETCH_INVALID_MANIFEST',
  'docs.colMessage': 'Mensaje',
  'docs.colFix': 'Qué significa',
  'docs.msg.json': 'El texto no es JSON o no está en UTF-8. Revisa las comas y las comillas.',
  'docs.msg.object': 'El JSON tiene que ser un objeto `{ }`, no una lista ni un texto suelto.',
  'docs.msg.missing':
    '`id`, `name` o `version` falta, está vacío, no es un texto o pasa de 2048 caracteres. El mensaje dice cuál.',
  'docs.msg.catalogs':
    '`catalogs` no es una lista. Puede quedar vacía o ausente en un addon solo de stream.',
  'docs.msg.catalogsMany': 'Hay más de 16 catálogos.',
  'docs.msg.entry': 'Cada elemento de `catalogs` tiene que ser un objeto.',
  'docs.msg.entryMissing':
    'En un catálogo, `type`, `id` o `name` falta, está vacío, no es un texto o pasa de 512 caracteres. `type` tiene que ser `"book"`; otros tipos no aportan nada.',
  'docs.msg.resources':
    '`resources` falta, no es una lista o está vacía. Un addon debe declarar al menos un recurso.',
  'docs.msg.resourcesMany': 'Hay más de 16 recursos.',
  'docs.msg.resource':
    'Un elemento de `resources` no es un texto ni un objeto; la forma v3 es `{ name, types?, idPrefixes? }`.',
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
    'El validador no pide las URL de los recursos, y una errata como `{serach}` en una plantilla también pasa. Instala el addon con su URL en NEXO, busca un libro y abre su ficha.',
  'docs.manualNamesTitle': 'Los valores están bien escritos',
  'docs.manualNamesSub':
    '`id`, `name` y `version` no se cruzan con el directorio, y los campos desconocidos de primer nivel se ignoran. Comprueba que `types` nombra `book`, que cada catálogo declara el tipo `book` y que los recursos se llaman `catalog`, `meta` o `stream`; una errata ahí falla el parseo o no aporta nada.',
  'docs.manualVersionTitle': 'El id y la versión son correctos',
  'docs.manualVersionSub':
    'El validador no mira si el `id` ya está en el catálogo ni si has subido `version` respecto a la anterior.',
  'submit.fieldTemplates':
    'Solo hace falta cuando tu API no puede servir las rutas del protocolo: `nexo.templates` asigna `catalog`, `meta` y `stream` a plantillas HTTPS con `{search}`, `{skip}`, `{genre}`, `{lang}` e `{id}`, y `nexo.shape` nombra el adaptador de respuesta (`raw`, `gutendex`, `openlibrary` o `legacy-v2`).',
  'docs.v3Title': 'Manifiesto v3 de un vistazo',
  'docs.v3Summary1':
    'types es obligatorio y contiene "book". Otros tipos declarados se instalan sin aportar nada.',
  'docs.v3Summary2':
    'catalogs contiene entradas {type: "book", id, name} y puede quedar vacío en un addon solo de stream. extra declara search, skip, genre y lang.',
  'docs.v3Summary3':
    'resources es obligatorio y nombra catalog, meta, stream o subtitles. Un addon de stream pide consentimiento antes de cualquier petición.',
  'docs.v3Summary4':
    'Una API que no puede servir estas rutas usa nexo.templates para la URL y un nexo.shape para la respuesta. Los addons configurables declaran behaviorHints.configurable, behaviorHints.configurationRequired y, opcionalmente, nexo.configure.',
  'docs.v3DocCta': 'Leer el protocolo completo',
  'docs.field.types':
    'Obligatorio y no vacío. Debe contener `"book"`; otros tipos declarados se instalan pero no aportan nada. Los tipos reservados (`audiobook`, `comic`) se rechazan con `ADDON_FETCH_UNSUPPORTED_TYPE`.',
  'docs.field.nexo':
    'Extensión solo de NEXO de hasta 8 KB: `license` para el directorio, `homepage`, `configure` (URL HTTPS de la página de configuración) y `templates` más `shape` para API que no pueden servir las rutas del protocolo.',
  'docs.field.behaviorHints':
    'Indicadores de addon configurable: `configurable` y `configurationRequired` (booleanos, por defecto `false`), además de `adult` opcional. Las claves desconocidas se ignoran.',
  'docs.field.idPrefixes':
    'Prefijos de id usados para la procedencia, como `gutenberg:`, `openlibrary:` o `archive:`.',
  'docs.field.description': 'Descripción opcional que se muestra junto al addon.',
  'docs.limit.resources': 'De 1 a 16 recursos. Nombres de recurso de hasta 2048 caracteres',
  'docs.limit.nexo': 'Objeto de hasta 8 KB (8192 caracteres)',
  'docs.limit.behaviorHints': 'Booleanos; claves desconocidas ignoradas',
  'docs.error.configurationRequired':
    'El manifiesto declara `behaviorHints.configurationRequired: true`; no se puede instalar directamente. Configura el addon primero o instálalo desde una URL configurada.',
  'docs.error.unsupportedType':
    'El manifiesto declara un tipo reservado (`audiobook` o `comic`) que NEXO todavía no implementa. Declara `types: ["book"]`; otros tipos se instalan sin aportar nada, y uno reservado se rechaza directamente.',
  'docs.msg.types': '`types` falta, no es una lista o está vacía.',
  'docs.msg.typesMany': 'Hay más de 16 tipos.',
  'docs.msg.typeReserved':
    'Un tipo es `audiobook` o `comic`, reservado para revisiones futuras del protocolo y rechazado al instalar.',
  'docs.msg.extra':
    'El `extra` de un catálogo no es una lista o tiene más de 8 entradas. Los nombres desconocidos de extra se descartan.',
  'docs.msg.extraEntry':
    'Una entrada de `extra` no es un objeto, no tiene `name` o está vacío, o su `isRequired` no es un booleano.',
  'docs.msg.metaPair':
    'El manifiesto declara catálogos pero no un recurso `meta`, así que los libros que lista no tendrían ficha. Añade `{ "name": "meta", "types": ["book"] }` a `resources`.',
  'docs.msg.nexo': '`nexo` no es un objeto o su JSON pasa de 8192 caracteres.',
  'docs.msg.nexoShape': '`nexo.shape` no es uno de `raw`, `gutendex`, `openlibrary` o `legacy-v2`.',
  'docs.msg.template':
    'Un valor de `nexo.templates` no es una URL HTTPS de hasta 2048 caracteres, o hay más de 16 plantillas.',
  'docs.msg.configure': '`nexo.configure` no es una URL HTTPS de hasta 2048 caracteres.',
  'docs.msg.behaviorHints':
    '`behaviorHints.configurable` y `behaviorHints.configurationRequired` deben ser booleanos.',
  'notFound.title': 'Página no encontrada',
  'notFound.subtitle':
    'La dirección tiene un error o la página ya no existe. Si buscabas un addon, puede que ya no esté en el catálogo.',
  'notFound.homeLink': 'Volver al inicio',
  'notFound.addonsTitle': 'Addons que ya funcionan',
};
