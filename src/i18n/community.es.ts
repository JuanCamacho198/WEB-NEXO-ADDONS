import type { communityEn } from '@/i18n/community.en';

export const communityEs: Record<keyof typeof communityEn, string> = {
  'community.tag': 'Sin revisar',
  'community.tagFull': 'Comunidad · sin revisar',
  'community.technical': 'Detalle técnico',
  'community.close': 'Cerrar',
  'community.catalogNote':
    'Los publican sus autores y nadie del equipo los ha revisado. Cada uno funciona en el servidor de su autor: instala solo los que te inspiren confianza.',
  'community.catalogLoading': 'Cargando los addons de la comunidad…',
  'community.catalogFailed':
    'No pudimos cargar los addons de la comunidad ahora mismo. El resto del catálogo funciona con normalidad.',
  'community.catalogNoJs': 'Activa JavaScript para ver los addons de la comunidad.',
  'community.retry': 'Reintentar',
  'community.err.URL_INVALID':
    'Esa dirección no es válida. Escribe la URL completa del manifiesto, empezando por https:// y sin usuario ni contraseña.',
  'community.err.URL_BLOCKED':
    'No podemos abrir esa dirección: es local, privada o de este mismo sitio. Aloja el manifiesto en un servidor público.',
  'community.err.MANIFEST_UNREACHABLE':
    'No hemos podido abrir tu manifiesto: el servidor no respondió a tiempo, devolvió un error o redirige demasiadas veces. Comprueba que la URL abre sin iniciar sesión y vuelve a probar.',
  'community.err.MANIFEST_NOT_JSON':
    'Tu servidor devuelve una página web, no un archivo JSON. Revisa que la URL abra el manifiesto directamente y que se sirva como application/json.',
  'community.err.MANIFEST_TOO_LARGE':
    'Tu manifiesto pesa más de 64 KB. Quita lo que no necesites, como textos largos, y vuelve a probar.',
  'community.err.MANIFEST_INVALID':
    'Tu manifiesto tiene un error y no cumple el formato v3. Corrige el campo que se indica abajo; la documentación explica cada uno.',
  'community.err.TYPE_UNSUPPORTED':
    'NEXO solo admite addons de libros. Añade «book» a «types» en tu manifiesto y declara al menos un catálogo de ese tipo.',
  'community.err.ADULT_NOT_ALLOWED':
    'Los addons de contenido adulto no se pueden publicar aquí. Si el tuyo no lo es, quita «adult» de «behaviorHints».',
  'community.err.PROBE_FAILED':
    'Tu manifiesto es correcto, pero el catálogo de tu addon no respondió. Comprueba que tu servidor está en marcha y que las rutas o plantillas del catálogo funcionan.',
  'community.err.PROBE_EMPTY':
    'El catálogo de tu addon respondió sin ningún libro. Haz que devuelva al menos uno y vuelve a probar.',
  'community.err.ID_TAKEN':
    'Ya hay otro addon publicado con ese id. Cambia el «id» de tu manifiesto por uno que sea solo tuyo.',
  'community.err.NAME_RESERVED':
    'Ese nombre es el de un addon verificado de NEXO. Cambia el «name» de tu manifiesto para que no se confundan.',
  'community.err.URL_TAKEN':
    'Esta URL ya está publicada. Si es tuya, abre su página y usa tu clave de gestión para editarla.',
  'community.err.REMOVED':
    'Un mantenedor retiró este addon y no puede volver solo. Escríbenos por GitHub si crees que fue un error.',
  'community.err.FIELDS_INVALID':
    'Algún dato del formulario no es válido. Revisa los campos marcados y vuelve a probar.',
  'community.err.CAPTCHA_FAILED':
    'No pudimos confirmar que eres una persona. Haz la verificación otra vez y publica de nuevo.',
  'community.err.RATE_LIMITED':
    'Has hecho demasiados intentos seguidos. Espera unos minutos y vuelve a intentarlo.',
  'community.err.NOT_FOUND':
    'No encontramos ese addon. Puede que ya se haya retirado; revisa el enlace.',
  'community.err.MANAGE_KEY_INVALID':
    'Esa clave de gestión no es correcta. Pégala completa, tal como se mostró al publicar, sin espacios.',
  'community.err.SUBMISSIONS_DISABLED':
    'Publicar no está disponible ahora mismo. Inténtalo más tarde o usa el formulario de GitHub.',
  'community.err.INTERNAL':
    'Algo falló de nuestro lado. Inténtalo de nuevo en un rato; si sigue igual, usa el formulario de GitHub.',
  'community.err.NETWORK':
    'No hemos podido contactar con el servicio. Comprueba tu conexión y vuelve a intentarlo.',
  'community.problem.author': 'Escribe tu nombre o el de tu equipo.',
  'community.problem.license': 'Escribe la licencia de los libros.',
  'community.problem.description': 'Escribe una descripción en al menos un idioma.',
  'community.problem.category': 'Elige una categoría.',
  'community.problem.languages': 'Elige al menos un idioma.',
  'community.problem.tooLong': 'Máximo {{max}} caracteres.',
  'community.problem.mixed': '«Varios idiomas» va solo: desmarca los demás.',
  'community.problem.server': 'Revisa este dato.',
  'community.fallbackNoJs':
    'Publicar desde esta página necesita JavaScript. Mientras tanto puedes enviar tu addon con el formulario de GitHub, que funciona sin él.',
  'community.fallbackUnavailable':
    'Publicar desde esta página no está disponible ahora mismo. Inténtalo más tarde o envía tu addon con el formulario de GitHub.',
  'community.otherWay': '¿Prefieres otra forma? Usa el formulario de GitHub',
  'community.urlLabel': 'URL de tu manifiesto',
  'community.urlHint': 'Empieza por https:// y abre el archivo JSON directamente.',
  'community.urlRequired': 'Pega la URL de tu manifiesto.',
  'community.check': 'Comprobar',
  'community.checking': 'Comprobando…',
  'community.checkingStatus': 'Comprobando tu addon. Puede tardar unos segundos.',
  'community.resultTitle': 'Tu addon pasó las comprobaciones',
  'community.proof': 'Tu addon respondió con: {{titles}}',
  'community.proofNone':
    'Tu manifiesto es válido. Este addon no tiene un catálogo que probar, así que no hay títulos de ejemplo.',
  'community.fromManifest': 'Leído de tu manifiesto',
  'community.factName': 'Nombre',
  'community.factVersion': 'Versión',
  'community.factLicense': 'Licencia',
  'community.authorLabel': 'Autor o responsable',
  'community.licenseLabel': 'Licencia de los libros',
  'community.licenseHint': 'Tu manifiesto no declara ninguna. Escríbela aquí.',
  'community.descEsLabel': 'Descripción en español',
  'community.descEnLabel': 'Descripción en inglés',
  'community.descHint': 'Escribe al menos una de las dos. Una o dos frases.',
  'community.counter': '{{n}} de {{max}}',
  'community.categoryLabel': 'Categoría',
  'community.categoryPlaceholder': 'Elige una categoría',
  'community.languagesLabel': 'Idiomas de los libros',
  'community.languagesHint': 'Elige de uno a tres, o «Varios idiomas» solo.',
  'community.previewTitle': 'Así se verá en el catálogo',
  'community.responsibility':
    'Soy el autor de este addon o tengo permiso para publicarlo. Lo que muestra es legal. Entiendo que se publica al instante, sin revisión de una persona.',
  'community.responsibilityRequired': 'Marca esta casilla para publicar.',
  'community.captchaLabel': 'Verificación anti-spam',
  'community.captchaRequired': 'Completa la verificación para publicar.',
  'community.captchaLoading': 'Cargando la verificación…',
  'community.captchaFailed':
    'No pudimos cargar la verificación. Recarga la página e inténtalo otra vez.',
  'community.privacy':
    'Para frenar abusos guardamos durante 30 días una versión codificada de tu dirección IP, nunca la dirección en sí.',
  'community.publish': 'Publicar ahora',
  'community.publishing': 'Publicando…',
  'community.doneTitle': 'Tu addon ya está publicado',
  'community.doneSub': 'Ya está en el catálogo, marcado como «Comunidad · sin revisar».',
  'community.doneLink': 'Ver la página de tu addon',
  'community.keyTitle': 'Tu clave de gestión',
  'community.keyWarn':
    'Guárdala ahora. Solo se muestra esta vez y no se puede recuperar. Sin ella no podrás editar ni retirar tu addon.',
  'community.keyCopied': 'Clave copiada',
  'community.d.loading': 'Cargando el addon…',
  'community.d.notFoundTitle': 'No encontramos este addon',
  'community.d.notFoundSub': 'Puede que su autor lo haya retirado o que el enlace esté incompleto.',
  'community.d.errorTitle': 'No pudimos cargar el addon',
  'community.d.errorSub': 'Inténtalo de nuevo en un momento.',
  'community.d.backCatalog': 'Volver al catálogo',
  'community.d.noticeTitle': 'Nadie del equipo de NEXO ha revisado este addon',
  'community.d.noticeSub':
    'Funciona en el servidor de su autor, no en el nuestro. Instálalo solo si confías en quien lo ha publicado.',
  'community.d.configTitle': 'Hay que configurarlo antes de usarlo',
  'community.d.configSub':
    'Este addon necesita algunos ajustes, como una cuenta o una clave, antes de funcionar.',
  'community.d.configLink': 'Abrir su página de ajustes',
  'community.d.installTitle': 'Instálalo en NEXO',
  'community.d.version': 'Versión',
  'community.d.published': 'Publicado',
  'community.d.updated': 'Actualizado',
  'community.d.checked': 'Última comprobación',
  'community.d.report': 'Reportar este addon',
  'community.d.reportTitle': 'Reportar este addon',
  'community.d.reportReason': '¿Qué le pasa?',
  'community.d.reason.illegal': 'Apunta a contenido ilegal',
  'community.d.reason.impersonation': 'Suplanta a otro addon o a una persona',
  'community.d.reason.malicious': 'Es dañino o engañoso',
  'community.d.reason.broken': 'No funciona',
  'community.d.reason.other': 'Otra cosa',
  'community.d.reasonRequired': 'Elige un motivo.',
  'community.d.noteLabel': 'Cuéntanos más (opcional)',
  'community.d.reportSend': 'Enviar reporte',
  'community.d.reportSending': 'Enviando…',
  'community.d.reportThanks':
    'Gracias, recibimos tu reporte. Cuando varias personas reportan el mismo addon, se oculta hasta que lo mire una persona.',
  'community.m.summary': 'Gestionar (solo para su autor)',
  'community.m.keyLabel': 'Clave de gestión',
  'community.m.keyHint': 'La que se mostró al publicar. Esta página no la guarda.',
  'community.m.keyRequired': 'Pega tu clave de gestión.',
  'community.m.edit': 'Editar datos',
  'community.m.save': 'Guardar cambios',
  'community.m.saving': 'Guardando…',
  'community.m.saved': 'Cambios guardados.',
  'community.m.withdraw': 'Retirar el addon',
  'community.m.confirmTitle': '¿Seguro que quieres retirarlo?',
  'community.m.confirmSub':
    'Sale del catálogo ahora mismo y su URL queda libre. No se puede deshacer.',
  'community.m.confirmYes': 'Sí, retirarlo',
  'community.m.confirmNo': 'Cancelar',
  'community.m.withdrawing': 'Retirando…',
  'community.m.withdrawn': 'Tu addon se ha retirado del catálogo.',
  'community.groupReviewed': 'Revisados por el equipo',
  'submit.nextDailyTitle': 'Se comprueba otra vez cada día',
  'submit.nextDailySub':
    'Cada día abrimos tu manifiesto de nuevo. Si publicas una versión nueva, aparece en el catálogo sola.',
  'submit.nextDownTitle': 'Si deja de responder',
  'submit.nextDownSub':
    'Tras 7 días sin respuesta se quita de la lista. Vuelve sola en cuanto responda otra vez.',
  'submit.nextReportTitle': 'Si la gente lo reporta',
  'submit.nextReportSub': 'Tras varios reportes se oculta hasta que un mantenedor lo mire.',
};
