/* ═════════ Plaza de la Luna — app.js ═════════
   Front-end demo. All data is seeded demo data persisted in localStorage.
   No real charges are made; the payment UI is ready to wire to a real
   processor (Stripe / Azul / CardNET) later. */
'use strict';

/* ───────── i18n ───────── */
const I18N = {
  es: {
    'nav.home':'Inicio','nav.amenities':'La Zona','nav.residences':'Residencias','nav.gallery':'Galería',
    'nav.location':'Ubicación','nav.contact':'Contacto','nav.portal':'Portal de Residentes',
    'hero.eyebrow':'Juan Dolio · San Pedro de Macorís · República Dominicana',
    'hero.sub':'Donde la luna se encuentra con el mar. Una comunidad residencial de serenidad caribeña, luz dorada y vida junto al mar.',
    'hero.ctaPortal':'Portal de Residentes','hero.ctaExplore':'Explorar la comunidad',
    'stats.airport':'del Aeropuerto Las Américas (SDQ)','stats.spm':'de San Pedro de Macorís','stats.capital':'de Santo Domingo','stats.beachV':'Frente a','stats.beach':'la playa de Juan Dolio',
    'about.eyebrow':'La Comunidad','about.title':'Un refugio de calma frente al Caribe',
    'about.p1':'Plaza de la Luna se encuentra en Guayacanes, en Playa Juan Dolio: el enclave playero clásico de la costa sur dominicana, de palmeras, brisa constante y un mar que cambia del turquesa al oro con la luz del día.',
    'about.p2':'La playa queda frente a la comunidad y los servicios de la zona están a mano: la plaza comercial Plaza Luna en el mismo punto, los restaurantes de playa de Guayacanes y dos campos de golf de 18 hoyos a minutos. Una base tranquila para vivir el Caribe a otro ritmo.',
    'amen.eyebrow':'El entorno','amen.title':'Todo lo que rodea a la Luna',
    'amen.playa.t':'Playas de Juan Dolio y Guayacanes','amen.playa.d':'Arena dorada, palmeras y un arrecife que calma el oleaje. La playa de Juan Dolio está frente a la comunidad y la costa sigue hacia Guayacanes.',
    'amen.plaza.t':'Plaza Luna — comercios en el sitio','amen.plaza.d':'La plaza comercial Plaza Luna está en el mismo punto de la comunidad: tiendas y servicios básicos sin salir de la zona.',
    'amen.golf.t':'Golf: Los Marlins y Guavaberry','amen.golf.d':'Dos campos de 18 hoyos a unos 5 minutos: Los Marlins, en Metro Country Club, y Guavaberry Golf & Country Club, diseño de Gary Player.',
    'amen.food.t':'Sabores de la zona','amen.food.d':'Restaurantes de playa en Guayacanes — Deli Swiss, La Playa by Nopal, Salitre, Playa El Pescador — y la oferta de la Calle Principal de Juan Dolio.',
    'amen.serv.t':'Servicios del día a día','amen.serv.d':'Farmacia Juan Dolio a ≈1 km (7:30 a.m.–11:00 p.m.), minimercados y cajeros en la zona; el supermercado Jumbo y los servicios completos, en San Pedro de Macorís.',
    'amen.beis.t':'Béisbol en San Pedro','amen.beis.d':'El Estadio Tetelo Vargas, casa de las Estrellas Orientales, está a ≈15 minutos, en San Pedro de Macorís, la capital del béisbol dominicano.','amen.hotel.t':'Emotions by Hodelpa','amen.hotel.d':'El resort todo incluido vecino, frente a la playa en Villas del Mar, sobre el Boulevard de Juan Dolio: a unos 10 minutos en auto desde la plaza.',
    'res.eyebrow':'Residencias','res.title':'Vivir en Playa Juan Dolio',
    'res.p1':'Plaza de la Luna es un residencial de apartamentos en Playa Juan Dolio, Guayacanes — constituido en 1997 bajo la Ley 5038, con tres niveles, ocho apartamentos y 11 locales comerciales. Este portal es la ventanilla digital de la comunidad: pago de mantenimiento (HOA) en línea, anuncios de la administración, documentos, pases de visita y solicitudes de mantenimiento para propietarios e inquilinos.','res.p2':'¿Es residente y aún no tiene acceso? Cree su cuenta desde el Portal de Residentes o escriba a la administración en la sección de contacto.',
    'gal.eyebrow':'Galería','gal.title':'La plaza y su costa','gal.b1':'Playa Juan Dolio','gal.b2':'Playa Juan Dolio — la costa','gal.night':'La plaza de noche — entrada y estacionamiento','gal.vidbeach':'Video: la playa de Juan Dolio','gal.vidnight':'Video: la plaza de noche','gal.dt1':'El centro de Juan Dolio de noche — foto del propietario, 2022','gal.dt2':'El centro de Juan Dolio de noche, otra vista — foto del propietario, 2022','gal.own.t':'Juan Dolio en video — del propietario','gal.own.d':'Grabados por el propietario en Juan Dolio: la playa de día, con la familia en 2023 y la playa de noche en 2024. Toque para reproducir con sonido.','gal.v1':'Playa y palmeras de Juan Dolio — video del propietario, 2024','gal.v2':'Playa Juan Dolio — video del propietario, 2023','gal.v3':'Noche en la playa de Juan Dolio — video del propietario, 2024','gal.v4':'Vista aérea de la plaza — el acercamiento','hero.sound':'Sonido espacial 3D','zona.pano':'Playa Juan Dolio al atardecer — foto del propietario, 2022','zona.palms':'Playa Juan Dolio de noche, bajo las palmeras — foto del propietario, 2022','zona.shore':'La orilla de noche — Playa Juan Dolio, foto del propietario, 2022','gal.sign':'La entrada con el logotipo 3D (tratamiento de marca)','gal.zone.t':'San Pedro y su malecón','gal.zone.d':'La capital provincial, a ≈15 minutos: su malecón frente al mar, la catedral y sus monumentos — y los dulces de coco de la costa. Créditos al pie de página.','gal.z1':'El malecón de San Pedro de Macorís','gal.z2':'Catedral San Pedro Apóstol','gal.z3':'Monumento a los Padres Patrios','gal.z4':'Dulces de coco — el clásico de la costa','gal.road.t':'El camino a la Luna','gal.road.d':'Fotografías reales del trayecto y del pueblo: la Autovía del Este, el intercambiador de Juan Dolio y las calles de Guayacanes. Créditos al pie de página.','gal.s1':'Entrada de Guayacanes desde la Autovía del Este','gal.s2':'Intercambiador Boulevard Juan Dolio — Autovía del Este','gal.s3':'La Autovía del Este hacia Guayacanes','gal.s4':'Puente del Río Soco — Autovía del Este','gal.s5':'Estación de bomberos 911 de Guayacanes','gal.s6':'Calle de Guayacanes — Segunda Casa Presidencial','gal.s7':'Señal de distancias: La Romana 33 km · Higüey 71 km · Punta Cana 98 km','gal.s8':'La Autovía del Este entre Boca Chica y Guayacanes','gal.note':'Fotos reales: la entrada de la plaza de noche (fotografía del propietario) y la playa de Juan Dolio (la zona, no el interior de la propiedad — ver créditos al pie).',
    'loc.eyebrow':'Ubicación','loc.title':'Juan Dolio, la joya tranquila de la costa sur',
    'loc.p':'Plaza de la Luna está en Guayacanes, Playa Juan Dolio, sobre la costa sur: a ≈35 minutos del Aeropuerto Internacional Las Américas (≈35 km por la Autovía del Este), a ≈15 minutos de San Pedro de Macorís y a ≈1 hora de Santo Domingo. Alrededor: las playas de Juan Dolio y Guayacanes, dos campos de golf de 18 hoyos y los restaurantes de la Calle Principal y de la playa de Guayacanes.',
    'loc.a':'Aeropuerto Las Américas (SDQ)','loc.b':'San Pedro de Macorís','loc.c':'Zona Colonial, Santo Domingo','loc.d':'Golf Guavaberry & Los Marlins','loc.addr':'CHHR+52P, Playa Juan Dolio 21000, República Dominicana','loc.dir':'Cómo llegar','loc.dir.note':'Abra la ubicación exacta de la plaza en su aplicación de mapas preferida:','loc.banner':'La Autovía del Este a la altura del Bulevar de Juan Dolio','loc.sat':'Aproximación satelital — Plaza de la Luna y la costa de Juan Dolio','arq.eyebrow':'El edificio','arq.t':'Arquitectura y construcción','arq.d':'Todo lo que se sabe de cómo está construida Plaza de la Luna, en tres capas que no se mezclan: lo que consta en el registro, lo que se observa en las fotografías del propietario y el contexto general de su época.','arq.aerial.cap':'Vista aérea del conjunto: los cuerpos de tres niveles alrededor del área verde central.','arq.doc.tag':'Capa 1 · Documentado','arq.doc.t':'El registro constitutivo (1997)','arq.doc.p1':'El condominio se constituyó en 1997 al amparo de la Ley 5038. Su registro describe tres niveles: la planta baja reúne 11 locales comerciales y las dos plantas altas, 4 apartamentos por planta (201–204 y 301–304), apilados en la misma disposición planta sobre planta.','arq.doc.p2':'Según la misma descripción oficial, la planta baja se organiza en forma de U alrededor de un área verde central y se abre hacia la calle pública por el sur; entre los locales 6 y 7 se sitúan los servicios comunes: baños, oficinas y la escalera de acceso a las viviendas.','arq.arch':'Arquitecto y constructor: ningún nombre consta en la documentación pública revisada, y esta ficha no inventa ninguno.','arq.doc.link':'Ver el registro completo de espacios →','arq.obs.tag':'Capa 2 · Observado','arq.obs.t':'Lo que muestran las fotografías','arq.obs.intro':'Observaciones de las fotografías aéreas y de balcón del propietario: describen lo visible; no son mediciones ni una ficha técnica.','arq.obs.1':'Paredes repelladas en blanco en ambos cuerpos.','arq.obs.2':'Techos inclinados de teja de barro roja.','arq.obs.3':'Barandas de balcón de madera oscura.','arq.obs.4':'Una torre central de escaleras, también en blanco.','arq.obs.5':'Pisos de balcón de baldosas.','arq.obs.6':'Un patio de palmas y jardines entre los dos cuerpos.','arq.obs.7':'Estacionamiento de superficie marcado frente a la entrada, visible en la fotografía aérea del propietario (sin conteo de plazas publicado).','arq.balcony.cap':'Detalle observado: baranda de madera oscura, piso de baldosas y el patio de palmas.','arq.ctx.tag':'Capa 3 · Contexto general','arq.ctx.t':'Construcción costera caribeña de los años 90','arq.ctx.p1':'En la práctica habitual de la época en la costa dominicana predominaban la estructura de hormigón armado con cerramientos de bloques de hormigón, el repello de cemento pintado, las cubiertas inclinadas de teja y la carpintería de madera: soluciones pensadas para el clima tropical y la temporada de huracanes.','arq.ctx.p2':'Este contexto es general: describe la práctica de la época y la región, no datos verificados de esta propiedad. Si la administración conserva fichas oficiales de construcción, esas fichas prevalecen sobre cualquier contexto.','sar.t':'Monitor de sargazo','sar.ban.a':'Sargazo en Playa Juan Dolio:','sar.ban.b':'Boletín','sar.obs':'Última observación satelital','sar.g.none':'Buen día de playa','sar.g.low':'Buen día de playa','sar.g.warning':'Playa posible — algo de sargazo en la orilla','sar.g.medium':'Precaución hoy: arribazones probables','sar.g.high':'Día difícil de playa: acumulaciones importantes','sar.x4n':'Muy alto','sar.x4d':'El peor nivel de la escala: acumulaciones severas que cubren la orilla. Mejor evitar el baño y revisar el boletín del día siguiente.','sar.d':'El riesgo de llegada de sargazo a la costa de Juan Dolio, según los boletines satelitales oficiales de NOAA y la Universidad del Sur de la Florida (USF). El nivel mostrado es el del campo publicado más reciente — con su fecha — no una medición en vivo de esta página.','sar.level':'Nivel para la costa sur de La Española','sar.field':'Campo publicado','sar.trend':'Tendencia regional (perspectiva mensual USF)','sar.map.cap':'Campo SIR de las Antillas Mayores — NOAA CoastWatch / AOML y USF. La costa sur de La Española se lee en el tramo central de la isla.','sar.scale.t':'Qué significa cada nivel para bañarse','sar.x0n':'Nulo','sar.x0d':'Sin sargazo detectado cerca de la costa. Baño y playa en condiciones normales.','sar.x1n':'Bajo','sar.x1d':'Parches aislados mar adentro. Puede llegar alguna hebra a la orilla; el baño no se afecta.','sar.x2n':'Moderado','sar.x2d':'Parches cerca de la costa: puede llegar sargazo a algunos tramos. El baño suele ser posible; la orilla amanece con algas dispersas.','sar.x3n':'Alto','sar.x3d':'Arribazones importantes en gran parte de la costa. El baño se ve afectado en los tramos con acumulación: busque las zonas limpias y revise el campo del día siguiente.','sar.hist.t':'Historial de boletines 2026','sar.link.sir':'Ver el boletín SIR de NOAA →','sar.link.saws':'Sistema SaWS de la USF →','sar.src':'Fuente','sar.slot':'Visualización costera 3D interactiva — en preparación','sar.disc':'Producto experimental de NOAA/USF, sujeto a validación: muestra el potencial de inundación costera por sargazo, no es un pronóstico. Esta ficha se actualiza cuando se publica un campo nuevo.','sar.credit':'Riesgo de sargazo: campo SIR v1.5 de NOAA CoastWatch / AOML, con datos AFAI de la USF.','nav.radio':'Radio','nav.localinfo':'Local information','info.eyebrow':'The area','info.title':'Local information','info.lead':'Official alerts, weather, exchange rates and news for San Pedro de Macorís and Juan Dolio, from the primary sources.','nav.localinfo':'Información local','info.eyebrow':'El entorno','info.title':'Información local','info.lead':'Alertas oficiales, meteorología, tipo de cambio y noticias de San Pedro de Macorís y Juan Dolio, desde las fuentes primarias.','radio.eyebrow':'Radio en vivo','radio.title':'Radio dominicana en vivo','radio.d':'Emisoras FM dominicanas verificadas, con afinación 432 Hz, sonido espacial y el tema destacado de San Pedro de Macorís.','plan.plans.t':'Planos 3D por unidad','plan.plans.d':'Cada unidad con el plano 3D interactivo de su tipo: la superficie exacta es la registral y la distribución interior es esquemática. Toque una unidad para ver su plano.','gal.z5':'El malecón y la playa de San Pedro, desde el aire','gal.z6':'La rotonda del malecón y la desembocadura del Higuamo, desde el aire','gal.z7':'Olas rompiendo en las rocas del malecón por la tarde','gal.z8':'Atardecer sobre el mar desde el malecón','gal.z9':'Fachada de la Catedral San Pedro Apóstol, con su rosetón','gal.z10':'Monumento al poeta Gastón Fernando Deligne','gal.z11':'Edificio Morey, en el centro histórico','gal.z12':'Calle Sánchez, en el centro histórico','gal.z13':'San Pedro desde el puente sobre el río Higuamo','gal.z14':'Monumento a la Cultura','promo.empty':'Todavía no hay ofertas publicadas. Cuando la administración confirme una promoción de la plaza o de un negocio residente, aparecerá aquí.','promo.cta':'Preguntar por WhatsApp','promo.link':'Ver locales y disponibilidad',
    'con.eyebrow':'Contacto','con.title':'Administración del residencial',
    'con.p':'Para asuntos administrativos, escriba a la oficina de administración. Los residentes registrados pueden gestionar todo desde el portal.',
    'con.addr.t':'Dirección:','con.addr':'CHHR+52P, Playa Juan Dolio 21000, República Dominicana','con.ph':'(provisional)',
    'con.hours.t':'Horario:','con.hours':'Lun–Sáb · 8:00 a.m. – 5:00 p.m.','con.cta':'Ir al Portal de Residentes',
    'con.form.t':'Escríbanos','con.form.name':'Nombre','con.form.msg':'Mensaje','con.form.send':'Enviar mensaje',
    'con.form.ok':'¡Mensaje registrado! (Formulario de demostración)',
    'foot.tag':'Comunidad residencial · Juan Dolio, República Dominicana','foot.explore':'Explorar','foot.residents':'Residentes',
    'foot.pay':'Pagar mantenimiento','foot.docs':'Documentos','foot.demo':'Sitio de demostración',
    'login.title':'Portal de Residentes','login.sub':'Acceda para pagar su mantenimiento, ver anuncios y gestionar su unidad.',
    'login.email':'Correo electrónico','login.pass':'Contraseña','login.btn':'Entrar',
    'login.error':'Contraseña incorrecta. Use la contraseña demo indicada abajo.',
    'login.demo.t':'Cuenta de demostración','login.demo.p':'Contraseña:','login.demo.n':'Cualquier correo funciona con la contraseña demo en esta versión de prueba.',
    'login.back':'← Volver al inicio',
    'portal.unit':'Unidad','portal.unitType':'Apartamento','portal.logout':'Cerrar sesión',
    'tab.dashboard':'Resumen','tab.pay':'Pagar HOA','tab.history':'Historial','tab.ann':'Anuncios','tab.docs':'Documentos',
    'tab.maint':'Mantenimiento','tab.visitors':'Pases de visita','tab.res':'Reservas',
    'dash.title':'Resumen de su unidad','dash.balance':'Balance pendiente — Mantenimiento (HOA)','dash.payNow':'Pagar ahora',
    'dash.nextBill':'Próxima factura','dash.lastPay':'Último pago','dash.openReq':'Solicitudes abiertas','dash.passes':'Pases activos',
    'dash.recentAnn':'Anuncios recientes','dash.due':'Vence el','dash.noDebt':'¡Su cuenta está al día!',
    'pay.title':'Pagar mantenimiento (HOA)','pay.amount':'Monto a pagar','pay.name':'Nombre en la tarjeta','pay.card':'Número de tarjeta',
    'pay.cardErr':'Número de tarjeta inválido.','pay.exp':'Vencimiento (MM/AA)','pay.expErr':'Fecha inválida o vencida.',
    'pay.cvcErr':'CVC inválido.','pay.save':'Guardar tarjeta para pagos futuros (demo)','pay.submit':'Pagar',
    'pay.note':'Demostración: no se realiza ningún cargo real. Interfaz lista para conectar un procesador (Stripe / Azul / CardNET).',
    'pay.success':'✓ Pago exitoso','pay.receipt':'Recibo','pay.ref':'Referencia','pay.concept':'Concepto','pay.conceptVal':'Mantenimiento (HOA)',
    'pay.amount2':'Monto','pay.cardUsed':'Tarjeta','pay.date':'Fecha','pay.newBal':'Nuevo balance','pay.viewHist':'Ver historial',
    'pay.summary':'Resumen de cuenta','pay.unit':'Unidad','pay.period':'Período','pay.due':'Balance','pay.processing':'Procesando…',
    'hist.title':'Historial de pagos','hist.date':'Fecha','hist.concept':'Concepto','hist.method':'Método','hist.ref':'Referencia',
    'hist.amount':'Monto','hist.status':'Estado','hist.empty':'Aún no hay pagos registrados.','hist.paid':'Pagado','hist.card':'Tarjeta',
    'hist.external':'Portal externo','foot.credit':'Creado por Interstitium Labs',
    'util.title':'Servicios — pago de facturas','util.intro':'Guarde los contratos de su unidad, anote el balance y la fecha de vencimiento de cada factura (los anota usted; el portal no consulta saldos), y pague en el portal oficial de cada empresa. Los pagos iniciados aquí quedan registrados en su historial como pagos en portal externo.',
    'util.account':'Contrato / cuenta','util.customName':'Nombre del proveedor','util.balancePh':'Balance RD$ (opcional)','util.duePh':'Fecha de vencimiento',
    'util.save':'Guardar contrato','util.balanceLbl':'Balance anotado por usted','util.dueLbl':'Vence',
    'util.dueOverdue':'Vencida','util.dueSoon':'Próxima','util.dueOk':'Al día','util.dueNone':'Sin fecha anotada',
    'util.pay':'Pagar','util.remove':'Eliminar','util.sample':'ejemplo','util.noAccounts':'Sin contratos guardados todavía.',
    'util.officialPortal':'Portal oficial','util.extMethod':'Portal externo de la empresa',
    'util.enteredNote':'Los balances y vencimientos los anota el residente; el portal no los consulta ni los verifica.',
    'util.railNote':'Empresas con portal oficial: el botón Pagar abre el portal de la empresa en una pestaña nueva. Wind Telecom y «Otros servicios» se pagan vía agregador (PagaTodo u otro) cuando se contrate; por ahora funcionan en modo demostración.',
    'util.demoPay':'Demostración: agregador sin contratar. No se realizó ningún cargo; el intento quedó registrado en su historial.',
    'util.logged':'Pago registrado en su historial. Complete el pago en el portal oficial (pestaña nueva).',
    'util.saved':'Contrato guardado','util.removed':'Contrato eliminado','util.aggStatus':'Demo — agregador',
    'ann.title':'Anuncios de la administración',
    'docs.title':'Documentos del residencial','docs.note':'Documentos de muestra para la demostración; la administración cargará las versiones oficiales.',
    'docs.download':'Descargar',
    'maint.title':'Solicitud de mantenimiento','maint.area':'Área','maint.desc':'Descripción','maint.prio':'Prioridad',
    'maint.a1':'Plomería','maint.a2':'Electricidad','maint.a3':'Aire acondicionado','maint.a4':'Áreas comunes','maint.a5':'Otro',
    'maint.high':'Alta','maint.urgent':'Urgente','maint.send':'Enviar solicitud','maint.mine':'Mis solicitudes',
    'maint.status':'En proceso','maint.toast':'Solicitud enviada. El equipo de mantenimiento la atenderá pronto.',
    'vis.title':'Pase de visita / acceso a garita','vis.name':'Nombre del visitante','vis.id':'Documento / placa (opcional)',
    'vis.date':'Fecha de visita','vis.type':'Tipo','vis.t1':'Visita social','vis.t2':'Servicio / técnico','vis.t3':'Entrega',
    'vis.gen':'Generar pase','vis.mine':'Mis pases','vis.toast':'Pase generado. Compártalo con su visitante.',
    'res2.title':'Reserva de espacios','res2.amenity':'Espacio','res2.a1':'Área común','res2.a2':'Otro espacio',
    'nav.locales':'Locales','nav.listings':'Renta / Venta','nav.planos':'Planos','nav.directory':'Directorio','nav.todo':'Qué hacer','dir.eyebrow':'Guía práctica','dir.title':'Directorio de la zona','dir.lead':'Negocios y servicios verificados en la plaza, Juan Dolio y San Pedro de Macorís: contactos y horarios tal como los publican las fuentes.','todo.eyebrow':'Tiempo libre','todo.title':'Qué hacer en Juan Dolio','todo.lead':'Playas, golf, buceo y excursiones verificadas en Juan Dolio y sus alrededores, con distancias y puntos de salida honestos.','plan.eyebrow':'Planos','plan.title':'Planos esquemáticos','plan.intro':'El modelo 3D y el directorio muestran cada residencia y local con su superficie registral real. Las distribuciones interiores son esquemáticas, a modo de referencia visual.','plan.badge':'Áreas registrales reales · distribución interior esquemática','plan.note':'Planos oficiales disponibles con la administración — los planos y medidas oficiales de cada residencia y local se solicitan a la administración de la plaza.','plan.a.t':'Residencia · Tipo A','plan.a.f':'2 habitaciones · 2 baños · sala-comedor · cocina · balcón','plan.b.t':'Residencia · Tipo B','plan.b.f':'3 habitaciones · 2 baños · sala-comedor · cocina · terraza','plan.c.t':'Local comercial · Tipo 1','plan.c.f':'Salón abierto · bodega · oficina · baño · vitrina','plan.d.t':'Local comercial · Tipo 2','plan.d.f':'Salón · bodega · 2 baños · vitrina amplia','plan.dir.t':'Directorio de espacios — datos del certificado constitutivo','plan.3d.t':'Modelo 3D interactivo','plan.3d.d':'Explore el edificio completo: tres niveles, 11 locales comerciales y 8 residencias. Seleccione cualquier espacio para ver su ficha y su plano esquemático.','plan.dir.note':'Áreas según la tabla de áreas del certificado constitutivo maestro (Ley 5038, 1997). Los planos oficiales de cada espacio se gestionan ante el Registro de Títulos y la administración; al recibirse, ocuparán estos mismos espacios en lugar de los esquemas ilustrativos.','plan.stat.res':'8 residencias','plan.stat.com':'11 locales comerciales','plan.stat.lev':'3 niveles','plan.stat.since':'Constituido en 1997','dir.level':'Nivel','dir.reg':'Dato registral','dir.res.t':'Residencias','dir.com.t':'Locales comerciales','res.dir.t':'Las residencias — registro constitutivo','res.vid':'La plaza de noche — entrada y locales comerciales','res.balcony':'Balcón de una residencia — Plaza de la Luna','res.dir.link':'Ver cada residencia en el directorio de planos →','com.reg.link':'Ver los 11 locales en el directorio de planos →','com.reg.t':'Los locales — registro constitutivo','com.reg.d':'Los 11 locales de la primera planta con su superficie registral. Los negocios confirmados por la administración se publican en el directorio; los locales disponibles, en vacantes.','rm.storefront':'Vitrina','dir.res.t':'Residencias','dir.com.t':'Locales comerciales','rm.living':'Sala-comedor','rm.kitchen':'Cocina','rm.bath':'Baño','rm.bed1':'Hab. 1','rm.bed2':'Hab. 2','rm.bed3':'Hab. 3','rm.balcony':'Balcón','rm.terrace':'Terraza','rm.hall':'Salón','rm.storage':'Bodega','rm.office':'Oficina','tab.listings':'Mis anuncios','tab.commercial':'Comercial',
    'con.owner.t':'Propietario','con.owner.loc':'Santo Domingo, República Dominicana','foot.owner':'Propietario: Luis Ruben Portes Portorreal',
    'com.eyebrow':'Comercial','com.title':'Locales Comerciales','com.intro':'La plaza tiene 11 locales comerciales en total. Aquí publicamos los negocios confirmados por la administración y los locales disponibles para alquiler.',
    'com.dir':'Directorio de negocios','com.vac':'Locales disponibles','com.local':'Local','com.hours':'Horario','com.contact':'Contacto','com.size':'Tamaño (m²)','com.rent':'Alquiler mensual','com.inquire':'Consultar por WhatsApp',
    'com.emptyDir':'La administración está confirmando el directorio de negocios actuales — muy pronto estará publicado aquí.','com.genericVac':'Local disponible — uno de los 11 locales de la plaza','com.emptyVac':'No hay locales disponibles publicados en este momento.',
    'com.admin':'Administración — Locales','com.bizForm':'Negocio','com.name':'Nombre','com.cat':'Categoría','com.status':'Estado','com.occupied':'Ocupado','com.vacant':'Vacante','com.published':'Publicado','com.save':'Guardar negocio','com.edit':'Editar','com.del':'Eliminar','com.inventory':'Inventario de locales','com.vacForm':'Vacante','com.vacAdd':'Agregar vacante','com.publish':'Publicar','com.unpublish':'Despublicar',
    'prom.eyebrow':'Promociones','prom.title':'Ofertas de la plaza','prom.empty':'No hay promociones vigentes publicadas.','prom.valid':'Válido','prom.composer':'Crear promoción (negocios)','prom.biz':'Negocio','prom.ptitle':'Título','prom.offer':'Oferta','prom.from':'Desde','prom.to':'Hasta','prom.img':'Imagen (opcional)','prom.announce':'Anunciar a los residentes cuando se apruebe','prom.submit':'Enviar a aprobación','prom.queue':'Promociones por aprobar','prom.approve':'Aprobar','prom.reject':'Rechazar','prom.pending':'Pendiente','prom.approved':'Aprobada','prom.rejected':'Rechazada','prom.mine':'Mis promociones',
    'lst.eyebrow':'Residencias','lst.title':'Residencias en Renta y Venta','lst.intro':'Anuncios de residentes aprobados por la administración. Las consultas se canalizan por el portal o con el propietario; los datos privados solo se muestran si el residente lo autorizó.',
    'lst.empty':'Aún no hay residencias anunciadas. Sea el primero desde el Portal de Residentes.','lst.rent':'En renta','lst.sale':'En venta','lst.beds':'hab.','lst.baths':'baños','lst.form':'Anunciar mi residencia','lst.unit':'Unidad','lst.type':'Tipo','lst.price':'Precio','lst.desc':'Descripción','lst.photos':'Fotos (originales, sin comprimir)','lst.contactPref':'Contacto','lst.viaPortal':'Vía portal / propietario','lst.showContact':'Mostrar mi contacto','lst.contactPh':'Teléfono o email a mostrar','lst.submit':'Enviar a aprobación','lst.queue':'Anuncios por aprobar','lst.mine':'Mis anuncios','lst.inquire':'Consultar','lst.permonth':'/mes',
    'res2.date':'Fecha','res2.time':'Hora','res2.guests':'Invitados (aprox.)','res2.send':'Reservar','res2.mine':'Mis reservas',
    'res2.status':'Confirmada','res2.toast':'Reserva confirmada.',
    'tab.statement':'Estado de cuenta','tab.profile':'Mi perfil','tab.admin':'Administración','tab.utilities':'Servicios',
    'reg.toggle':'¿Residente nuevo? Cree su cuenta →','reg.name':'Nombre completo','reg.unit':'Unidad (ej. B-204)',
    'reg.role':'Tipo de residente','reg.owner':'Propietario','reg.tenant':'Inquilino','reg.btn':'Crear cuenta',
    'reg.note':'Demostración: la cuenta se guarda solo en este navegador. En producción, la administración aprueba cada registro.',
    'pay.processor':'Procesador de pago','pay.demoBadge':'Modo demostración — sin cargos reales','pay.liveBadge':'Procesador activo',
    'transfer.title':'Transferencia bancaria','transfer.note':'También puede pagar por transferencia a las cuentas de la asociación. Los datos de cuenta los completa la administración:',
    'transfer.pending':'Cuenta por completar (administración)',
    'maint.drop':'Arrastre fotos, videos o recibos aquí, o haga clic para adjuntar','maint.dropNote':'Los archivos se conservan en calidad original, sin recompresión.',
    'maint.files':'adjunto(s)',
    'stmt.title':'Estado de cuenta','stmt.balance':'Balance actual','stmt.concept':'Concepto','stmt.charge':'Cargo','stmt.payment':'Abono','stmt.running':'Balance',
    'stmt.dues':'Cuota de mantenimiento (HOA)','stmt.latefee':'Cargo por mora','stmt.paymentLbl':'Pago recibido',
    'stmt.note':'Cargos por mora: 5% mensual sobre balances vencidos, según el reglamento (de muestra). Descargue el recibo de cada pago con el botón ⬇.',
    'stmt.download':'Descargar estado de cuenta',
    'prof.title':'Mi perfil — Unidad','prof.people':'Personas de la unidad','prof.owner':'Propietario principal','prof.coowner':'Copropietario / cónyuge',
    'prof.tenant':'Inquilino (si aplica)','prof.phone':'Teléfono / WhatsApp','prof.vehicles':'Vehículos',
    'prof.v1':'Vehículo 1 (marca · modelo · placa)','prof.v2':'Vehículo 2 (marca · modelo · placa)',
    'prof.emergency':'Contacto de emergencia','prof.emName':'Nombre','prof.emPhone':'Teléfono',
    'prof.prefs':'Preferencias de contacto','prof.prefEmail':'Recibir avisos por correo electrónico','prof.prefSms':'Recibir avisos por SMS',
    'prof.prefPaper':'Recibir estado de cuenta impreso','prof.save':'Guardar perfil','prof.saved':'Perfil guardado',
    'adm.title':'Administración — Comunicados','adm.subject':'Asunto','adm.body':'Mensaje','adm.audience':'Audiencia',
    'adm.all':'Todos los residentes','adm.building':'Por edificio','adm.units':'Unidades específicas',
    'adm.audDetail':'Edificio o unidades (ej. A-101, A-302)','adm.send':'Enviar comunicado','adm.log':'Historial de comunicados',
    'adm.note':'El envío real se activa al configurar los proveedores en js/config.js. Sin configurar, el comunicado se registra en el historial como «no enviado — proveedor sin configurar».',
    'adm.sent':'Enviado','adm.notsent':'No enviado — proveedor sin configurar','adm.toast':'Comunicado registrado en el historial',
    'adm.providers':'Proveedores: Email {e} · SMS {s}','adm.configured':'configurado','adm.notconfigured':'sin configurar',
    'toast.login':'Bienvenido/a al portal','toast.logout':'Sesión cerrada','toast.paid':'Pago registrado correctamente'
  },
  en: {
    'nav.home':'Home','nav.amenities':'The Area','nav.residences':'Residences','nav.gallery':'Gallery',
    'nav.location':'Location','nav.contact':'Contact','nav.portal':'Resident Portal','nav.planos':'Floor Plans','plan.eyebrow':'Floor Plans','plan.title':'Schematic Floor Plans','plan.intro':'The 3D model and the directory show every residence and retail space with its real registered area. Interior layouts are schematic, shown as a visual reference.','plan.badge':'Real registered areas · schematic interior layout','plan.note':'Official floorplans available from the administration — the official plans and measurements for each residence and retail space are available on request from the plaza administration.','plan.a.t':'Residence · Type A','plan.a.f':'2 bedrooms · 2 baths · living–dining · kitchen · balcony','plan.b.t':'Residence · Type B','plan.b.f':'3 bedrooms · 2 baths · living–dining · kitchen · terrace','plan.c.t':'Retail space · Type 1','plan.c.f':'Open floor · storage · office · bath · storefront','plan.d.t':'Retail space · Type 2','plan.d.f':'Open floor · storage · 2 baths · wide storefront','plan.dir.t':'Space directory — constitutive certificate data','plan.3d.t':'Interactive 3D model','plan.3d.d':'Explore the whole building: three levels, 11 retail spaces and 8 residences. Select any space to see its details and schematic floor plan.','plan.dir.note':'Areas per the area table of the master constitutive certificate (Law 5038, 1997). The official plan sheet for each space is being requested from the Land Registry and the administration; when received, they will take these same slots in place of the illustrative schematics.','plan.stat.res':'8 residences','plan.stat.com':'11 commercial spaces','plan.stat.lev':'3 levels','plan.stat.since':'Constituted in 1997','dir.level':'Level','dir.reg':'Registered data','dir.res.t':'Residences','dir.com.t':'Commercial spaces','res.dir.t':'The residences — constitutive registry','res.vid':'The plaza at night — entrance and storefronts','res.balcony':'A residence balcony — Plaza de la Luna','res.dir.link':'See each residence in the floor-plan directory →','com.reg.link':'See all 11 retail spaces in the floor-plan directory →','com.reg.t':'The retail spaces — constitutive registry','com.reg.d':'The 11 first-floor spaces with their registered areas. Businesses confirmed by the administration are published in the directory; available spaces, under vacancies.','rm.storefront':'Storefront','dir.res.t':'Residences','dir.com.t':'Commercial spaces','rm.living':'Living–dining','rm.kitchen':'Kitchen','rm.bath':'Bath','rm.bed1':'Bed 1','rm.bed2':'Bed 2','rm.bed3':'Bed 3','rm.balcony':'Balcony','rm.terrace':'Terrace','rm.hall':'Open floor','rm.storage':'Storage','rm.office':'Office',
    'hero.eyebrow':'Juan Dolio · San Pedro de Macorís · Dominican Republic',
    'hero.sub':'Where the moon meets the sea. A residential community of Caribbean calm, golden light and life by the sea.',
    'hero.ctaPortal':'Resident Portal','hero.ctaExplore':'Explore the community',
    'stats.airport':'from Las Américas Airport (SDQ)','stats.spm':'from San Pedro de Macorís','stats.capital':'from Santo Domingo','stats.beachV':'Facing','stats.beach':'Juan Dolio beach',
    'about.eyebrow':'The Community','about.title':'A haven of calm on the Caribbean',
    'about.p1':'Plaza de la Luna sits in Guayacanes, at Playa Juan Dolio: the classic beach enclave of the Dominican south coast, with palm trees, a constant breeze and a sea that shifts from turquoise to gold with the light.',
    'about.p2':'The beach lies right across from the community and area services are at hand: the Plaza Luna shopping plaza on the same site, the beach restaurants of Guayacanes and two 18-hole golf courses minutes away. A quiet base for Caribbean life at a slower pace.',
    'amen.eyebrow':'The Surroundings','amen.title':'Everything around La Luna',
    'amen.playa.t':'Juan Dolio & Guayacanes Beaches','amen.playa.d':'Golden sand, palm trees and a reef that calms the surf. Juan Dolio beach lies right across from the community and the coast continues toward Guayacanes.',
    'amen.plaza.t':'Plaza Luna — shops on site','amen.plaza.d':'The Plaza Luna shopping plaza stands on the same site as the community: everyday shops and services without leaving the area.',
    'amen.golf.t':'Golf: Los Marlins & Guavaberry','amen.golf.d':'Two 18-hole courses about 5 minutes away: Los Marlins, at Metro Country Club, and Guavaberry Golf & Country Club, a Gary Player design.',
    'amen.food.t':'Flavors of the area','amen.food.d':'Beach restaurants in Guayacanes — Deli Swiss, La Playa by Nopal, Salitre, Playa El Pescador — plus the dining along Calle Principal in Juan Dolio.',
    'amen.serv.t':'Everyday services','amen.serv.d':'Farmacia Juan Dolio about 1 km away (7:30 a.m.–11:00 p.m.), minimarkets and ATMs in the area; the Jumbo supermarket and full services are in San Pedro de Macorís.',
    'amen.beis.t':'Baseball in San Pedro','amen.beis.d':'Estadio Tetelo Vargas, home of the Estrellas Orientales, is about 15 minutes away in San Pedro de Macorís, the capital of Dominican baseball.','amen.hotel.t':'Emotions by Hodelpa','amen.hotel.d':'The neighboring all-inclusive resort, beachfront in Villas del Mar on Boulevard de Juan Dolio: about a 10-minute drive from the plaza.',
    'res.eyebrow':'Residences','res.title':'Living at Playa Juan Dolio',
    'res.p1':'Plaza de la Luna is an apartment community at Playa Juan Dolio, Guayacanes — constituted in 1997 under Law 5038, with three levels, eight apartments and 11 commercial spaces. This portal is the community digital front desk: online HOA payments, administration announcements, documents, visitor passes and maintenance requests for owners and tenants.','res.p2':'Already a resident without access? Create your account from the Resident Portal or write to the administration in the contact section.',
    'gal.eyebrow':'Gallery','gal.title':'The Plaza and Its Coast','gal.b1':'Juan Dolio Beach','gal.b2':'Juan Dolio Beach — the coast','gal.night':'The plaza at night — entrance and parking','gal.vidbeach':'Video: Juan Dolio beach','gal.vidnight':'Video: the plaza at night','gal.dt1':'Downtown Juan Dolio at night — the owner’s photo, 2022','gal.dt2':'Downtown Juan Dolio at night, another view — the owner’s photo, 2022','gal.own.t':'Juan Dolio on Video — the Owner’s Footage','gal.own.d':'Filmed by the owner in Juan Dolio: the beach by day, with family in 2023, and the beach at night in 2024. Tap to play with sound.','gal.v1':'Juan Dolio beach and palms — the owner’s video, 2024','gal.v2':'Juan Dolio Beach — the owner’s video, 2023','gal.v3':'Night at Juan Dolio Beach — the owner’s video, 2024','gal.v4':'Aerial view of the plaza — the fly-in','hero.sound':'Spatial 3D sound','zona.pano':'Juan Dolio Beach at dusk — the owner’s photo, 2022','zona.palms':'Juan Dolio Beach at night, under the palms — the owner’s photo, 2022','zona.shore':'The shoreline at night — Juan Dolio Beach, the owner’s photo, 2022','gal.sign':'The entrance with the 3D logo (brand treatment)','gal.zone.t':'San Pedro and Its Malecón','gal.zone.d':'The provincial capital, about 15 minutes away: its seafront malecón, the cathedral and its monuments — and the coast’s coconut sweets. Credits in the footer.','gal.z1':'The San Pedro de Macorís malecón','gal.z2':'San Pedro Apóstol Cathedral','gal.z3':'Padres Patrios Monument','gal.z4':'Coconut sweets — the coastal classic','gal.road.t':'The Road to the Luna','gal.road.d':'Real photographs of the way in and of the town: the Autovía del Este, the Juan Dolio interchange and the streets of Guayacanes. Credits in the footer.','gal.s1':'Guayacanes entrance from the Autovía del Este','gal.s2':'Boulevard Juan Dolio interchange — Autovía del Este','gal.s3':'Autovía del Este toward Guayacanes','gal.s4':'Río Soco bridge — Autovía del Este','gal.s5':'Guayacanes 911 fire station','gal.s6':'Guayacanes street — Segunda Casa Presidencial','gal.s7':'Distance sign: La Romana 33 km · Higüey 71 km · Punta Cana 98 km','gal.s8':'The Autovía del Este between Boca Chica and Guayacanes','gal.note':'Real photos: the plaza entrance at night (owner photograph) and Juan Dolio beach (the area, not the interior of the property — see credits in the footer).',
    'loc.eyebrow':'Location','loc.title':'Juan Dolio, the quiet jewel of the south coast',
    'loc.p':'Plaza de la Luna sits in Guayacanes, Playa Juan Dolio, on the south coast: about 35 minutes from Las Américas International Airport (about 35 km via the Autovía del Este), about 15 minutes from San Pedro de Macorís and about 1 hour from Santo Domingo. Around it: the beaches of Juan Dolio and Guayacanes, two 18-hole golf courses and the restaurants of Calle Principal and the Guayacanes beachfront.',
    'loc.a':'Las Américas Airport (SDQ)','loc.b':'San Pedro de Macorís','loc.c':'Colonial Zone, Santo Domingo','loc.d':'Guavaberry & Los Marlins Golf','loc.addr':'CHHR+52P, Playa Juan Dolio 21000, Dominican Republic','loc.dir':'Get directions','loc.dir.note':'Open the plaza’s exact location in your preferred maps app:','loc.banner':'Autovía del Este by the Boulevard Juan Dolio junction','loc.sat':'Satellite approach — Plaza de la Luna and the Juan Dolio coast','arq.eyebrow':'The building','arq.t':'Architecture and construction','arq.d':'Everything known about how Plaza de la Luna is built, in three layers that are never mixed: what the registry records, what the owner’s photographs show, and the general context of its era.','arq.aerial.cap':'Aerial view of the complex: the three-level bodies around the central green.','arq.doc.tag':'Layer 1 · Documented','arq.doc.t':'The constitutive registry (1997)','arq.doc.p1':'The condominium was constituted in 1997 under Law 5038. Its registry describes three levels: the ground floor holds 11 retail spaces and the two upper floors hold 4 apartments each (201–204 and 301–304), stacked in the same layout floor over floor.','arq.doc.p2':'According to the same official description, the ground floor is arranged in a U around a central green and opens south onto the public street; the shared services — bathrooms, offices and the stairway to the homes — sit between retail spaces 6 and 7.','arq.arch':'Architect and builder: no name appears in the public documentation reviewed, and this page does not invent one.','arq.doc.link':'See the full space registry →','arq.obs.tag':'Layer 2 · Observed','arq.obs.t':'What the photographs show','arq.obs.intro':'Observations from the owner’s aerial and balcony photographs: they describe what is visible; they are not measurements or a technical sheet.','arq.obs.1':'White rendered walls on both bodies.','arq.obs.2':'Pitched roofs of red clay tile.','arq.obs.3':'Dark-wood balcony railings.','arq.obs.4':'A central stair tower, also in white.','arq.obs.5':'Tiled balcony floors.','arq.obs.6':'A palm and garden courtyard between the two bodies.','arq.obs.7':'A marked surface parking lot at the entrance, visible in the owner’s aerial photograph (no space count published).','arq.balcony.cap':'Observed detail: dark-wood railing, tiled floor and the palm courtyard.','arq.ctx.tag':'Layer 3 · General context','arq.ctx.t':'1990s Caribbean coastal construction','arq.ctx.p1':'Standard practice of the era on the Dominican coast favored reinforced-concrete frames with concrete-block infill, painted cement render, pitched tile roofs and wood joinery: solutions shaped by the tropical climate and hurricane season.','arq.ctx.p2':'This context is general: it describes the practice of the era and region, not verified facts about this property. If the administration holds official construction records, those records prevail over any context.','sar.t':'Sargassum (seaweed) monitor','sar.ban.a':'Sargassum at Playa Juan Dolio:','sar.ban.b':'Bulletin','sar.obs':'Latest satellite observation','sar.g.none':'A good beach day','sar.g.low':'A good beach day','sar.g.warning':'Beach possible — some seaweed at the shoreline','sar.g.medium':'Caution today: beachings likely','sar.g.high':'Rough beach day: heavy accumulations expected','sar.x4n':'Very high','sar.x4d':'The worst level on the scale: severe accumulations covering the shoreline. Best to skip swimming and check the next day’s bulletin.','sar.d':'Sargassum beaching risk for the Juan Dolio coast, from the official satellite bulletins of NOAA and the University of South Florida (USF). The level shown comes from the most recent published field — with its date — not a live reading by this page.','sar.level':'Level for the south coast of Hispaniola','sar.field':'Published field','sar.trend':'Regional trend (USF monthly outlook)','sar.map.cap':'SIR field for the Greater Antilles — NOAA CoastWatch / AOML and USF. The south coast of Hispaniola reads along the island’s central stretch.','sar.scale.t':'What each level means for swimming','sar.x0n':'None','sar.x0d':'No sargassum detected near the coast. Normal swimming and beach conditions.','sar.x1n':'Low','sar.x1d':'Isolated patches offshore. A few strands may reach the shore; swimming is unaffected.','sar.x2n':'Moderate','sar.x2d':'Patches near the coast: sargassum may reach some stretches. Swimming is usually possible; the shoreline wakes with scattered weed.','sar.x3n':'High','sar.x3d':'Significant beaching along much of the coast. Swimming is affected on stretches with accumulation: look for clear areas and check the next day’s field.','sar.hist.t':'2026 bulletin history','sar.link.sir':'Open the NOAA SIR bulletin →','sar.link.saws':'USF SaWS system →','sar.src':'Source','sar.slot':'Interactive 3D coastal view — in preparation','sar.disc':'An experimental NOAA/USF product, subject to validation: it shows sargassum coastal inundation potential, not a forecast. This card is updated when a new field is published.','sar.credit':'Sargassum risk: NOAA CoastWatch / AOML SIR v1.5 field, with USF AFAI data.','nav.radio':'Radio','radio.eyebrow':'Live radio','radio.title':'Dominican live radio','radio.d':'Verified Dominican FM stations, with 432 Hz tuning, spatial sound and the featured San Pedro de Macorís anthem.','plan.plans.t':'Per-unit 3D floorplans','plan.plans.d':'Every unit with the interactive 3D plan of its type: the exact area is the registered one and the interior layout is schematic. Tap a unit to see its plan.','gal.z5':'The Malecón boulevard, beach and city of San Pedro, from the air','gal.z6':'The Rotonda roundabout at the Malecón and the Higuamo river mouth, from the air','gal.z7':'Waves breaking on the rocks along the Malecón in the afternoon','gal.z8':'Sunset over the sea from the San Pedro seafront','gal.z9':'Front facade of San Pedro Apóstol Cathedral, with its rose window','gal.z10':'Monument to the national poet Gastón Fernando Deligne','gal.z11':'Edificio Morey, historic building in the old town','gal.z12':'Calle Sánchez, in the historic center','gal.z13':'San Pedro de Macorís seen across the Río Higuamo from the bridge','gal.z14':'Monumento a la Cultura (Culture monument)','promo.empty':'No offers are published yet. When the administration confirms a promotion from the plaza or a resident business, it will appear here.','promo.cta':'Ask on WhatsApp','promo.link':'See spaces and availability',
    'con.eyebrow':'Contact','con.title':'Community administration',
    'con.p':'For administrative matters, write to the administration office. Registered residents can manage everything from the portal.',
    'con.addr.t':'Address:','con.addr':'CHHR+52P, Playa Juan Dolio 21000, Dominican Republic','con.ph':'(provisional)',
    'con.hours.t':'Hours:','con.hours':'Mon–Sat · 8:00 a.m. – 5:00 p.m.','con.cta':'Go to the Resident Portal',
    'con.form.t':'Write to us','con.form.name':'Name','con.form.msg':'Message','con.form.send':'Send message',
    'con.form.ok':'Message recorded! (Demo form)',
    'foot.tag':'Residential community · Juan Dolio, Dominican Republic','foot.explore':'Explore','foot.residents':'Residents',
    'foot.pay':'Pay HOA fees','foot.docs':'Documents','foot.demo':'Demo website',
    'login.title':'Resident Portal','login.sub':'Sign in to pay your HOA fees, read announcements and manage your unit.',
    'login.email':'Email address','login.pass':'Password','login.btn':'Sign in',
    'login.error':'Incorrect password. Use the demo password shown below.',
    'login.demo.t':'Demo account','login.demo.p':'Password:','login.demo.n':'Any email works with the demo password in this trial version.',
    'login.back':'← Back to home',
    'portal.unit':'Unit','portal.unitType':'Apartment','portal.logout':'Sign out',
    'tab.dashboard':'Overview','tab.pay':'Pay HOA','tab.history':'History','tab.ann':'Announcements','tab.docs':'Documents',
    'tab.maint':'Maintenance','tab.visitors':'Visitor passes','tab.res':'Reservations',
    'dash.title':'Your unit at a glance','dash.balance':'Outstanding balance — HOA fees','dash.payNow':'Pay now',
    'dash.nextBill':'Next invoice','dash.lastPay':'Last payment','dash.openReq':'Open requests','dash.passes':'Active passes',
    'dash.recentAnn':'Recent announcements','dash.due':'Due','dash.noDebt':'Your account is up to date!',
    'pay.title':'Pay HOA fees','pay.amount':'Amount to pay','pay.name':'Name on card','pay.card':'Card number',
    'pay.cardErr':'Invalid card number.','pay.exp':'Expiry (MM/YY)','pay.expErr':'Invalid or past date.',
    'pay.cvcErr':'Invalid CVC.','pay.save':'Save card for future payments (demo)','pay.submit':'Pay',
    'pay.note':'Demo: no real charge is made. Interface ready to connect a processor (Stripe / Azul / CardNET).',
    'pay.success':'✓ Payment successful','pay.receipt':'Receipt','pay.ref':'Reference','pay.concept':'Concept','pay.conceptVal':'HOA fees',
    'pay.amount2':'Amount','pay.cardUsed':'Card','pay.date':'Date','pay.newBal':'New balance','pay.viewHist':'View history',
    'pay.summary':'Account summary','pay.unit':'Unit','pay.period':'Period','pay.due':'Balance','pay.processing':'Processing…',
    'hist.title':'Payment history','hist.date':'Date','hist.concept':'Concept','hist.method':'Method','hist.ref':'Reference',
    'hist.amount':'Amount','hist.status':'Status','hist.empty':'No payments recorded yet.','hist.paid':'Paid','hist.card':'Card',
    'hist.external':'External portal','foot.credit':'Created by Interstitium Labs',
    'util.title':'Utilities — bill payment','util.intro':'Save your unit\u2019s contracts, record each bill\u2019s balance and due date yourself (you enter them; the portal never pulls balances), and pay on each company\u2019s official portal. Payments started here are logged in your history as external-portal payments.',
    'util.account':'Contract / account','util.customName':'Provider name','util.balancePh':'Balance RD$ (optional)','util.duePh':'Due date',
    'util.save':'Save contract','util.balanceLbl':'Balance entered by you','util.dueLbl':'Due',
    'util.dueOverdue':'Overdue','util.dueSoon':'Due soon','util.dueOk':'Up to date','util.dueNone':'No date recorded',
    'util.pay':'Pay','util.remove':'Remove','util.sample':'sample','util.noAccounts':'No contracts saved yet.',
    'util.officialPortal':'Official portal','util.extMethod':'Company external portal',
    'util.enteredNote':'Balances and due dates are entered by the resident; the portal does not look them up or verify them.',
    'util.railNote':'Companies with an official portal: the Pay button opens the company portal in a new tab. Wind Telecom and \u201cOther services\u201d are paid through an aggregator (PagaTodo or similar) once one is contracted; for now they run in demo mode.',
    'util.demoPay':'Demo: aggregator not contracted. No charge was made; the attempt was logged in your history.',
    'util.logged':'Payment logged in your history. Complete the payment on the official portal (new tab).',
    'util.saved':'Contract saved','util.removed':'Contract removed','util.aggStatus':'Demo — aggregator',
    'ann.title':'Administration announcements',
    'docs.title':'Community documents','docs.note':'Sample documents for the demo; the administration will upload the official versions.',
    'docs.download':'Download',
    'maint.title':'Maintenance request','maint.area':'Area','maint.desc':'Description','maint.prio':'Priority',
    'maint.a1':'Plumbing','maint.a2':'Electrical','maint.a3':'Air conditioning','maint.a4':'Common areas','maint.a5':'Other',
    'maint.high':'High','maint.urgent':'Urgent','maint.send':'Send request','maint.mine':'My requests',
    'maint.status':'In progress','maint.toast':'Request sent. The maintenance team will attend to it soon.',
    'vis.title':'Visitor / gate pass','vis.name':'Visitor name','vis.id':'ID / plate (optional)',
    'vis.date':'Visit date','vis.type':'Type','vis.t1':'Social visit','vis.t2':'Service / technician','vis.t3':'Delivery',
    'vis.gen':'Generate pass','vis.mine':'My passes','vis.toast':'Pass generated. Share it with your visitor.',
    'res2.title':'Space reservation','res2.amenity':'Space','res2.a1':'Common area','res2.a2':'Other space',
    'nav.locales':'Commercial','nav.listings':'Rent / Buy','nav.directory':'Directory','nav.todo':'Things to Do','dir.eyebrow':'Practical guide','dir.title':'Area Directory','dir.lead':'Verified businesses and services at the plaza, in Juan Dolio and San Pedro de Macorís: contacts and hours as published by the sources.','todo.eyebrow':'Leisure','todo.title':'Things to Do in Juan Dolio','todo.lead':'Verified beaches, golf, diving and excursions in and around Juan Dolio, with honest distances and departure points.','tab.listings':'My Listings','tab.commercial':'Commercial',
    'con.owner.t':'Owner','con.owner.loc':'Santo Domingo, Dominican Republic','foot.owner':'Owner: Luis Ruben Portes Portorreal',
    'com.eyebrow':'Commercial','com.title':'Commercial Spaces','com.intro':'The plaza has 11 commercial spaces in total. Here we publish the businesses confirmed by the administration and the retail spaces available for rent.',
    'com.dir':'Business Directory','com.vac':'Available Spaces','com.local':'Unit','com.hours':'Hours','com.contact':'Contact','com.size':'Size (sq m)','com.rent':'Monthly rent','com.inquire':'Inquire via WhatsApp',
    'com.emptyDir':'The administration is confirming the directory of current businesses — it will be published here very soon.','com.genericVac':'Retail space available — one of the plaza\'s 11 spaces','com.emptyVac':'No available spaces are published at this time.',
    'com.admin':'Administration — Commercial','com.bizForm':'Business','com.name':'Name','com.cat':'Category','com.status':'Status','com.occupied':'Occupied','com.vacant':'Vacant','com.published':'Published','com.save':'Save business','com.edit':'Edit','com.del':'Delete','com.inventory':'Storefront Inventory','com.vacForm':'Vacancy','com.vacAdd':'Add vacancy','com.publish':'Publish','com.unpublish':'Unpublish',
    'prom.eyebrow':'Promotions','prom.title':'Offers at the Plaza','prom.empty':'No current offers are published.','prom.valid':'Valid','prom.composer':'Create a Promotion (businesses)','prom.biz':'Business','prom.ptitle':'Title','prom.offer':'Offer','prom.from':'From','prom.to':'To','prom.img':'Image (optional)','prom.announce':'Announce to residents when approved','prom.submit':'Submit for approval','prom.queue':'Promotions Awaiting Approval','prom.approve':'Approve','prom.reject':'Reject','prom.pending':'Pending','prom.approved':'Approved','prom.rejected':'Rejected','prom.mine':'My Promotions',
    'lst.eyebrow':'Residences','lst.title':'Residences for Rent & Sale','lst.intro':'Resident listings approved by the administration. Inquiries go through the portal or the owner; private contact details are shown only when the resident authorized it.',
    'lst.empty':'No residences are listed yet. Be the first from the Resident Portal.','lst.rent':'For Rent','lst.sale':'For Sale','lst.beds':'bd','lst.baths':'ba','lst.form':'List My Residence','lst.unit':'Unit','lst.type':'Type','lst.price':'Price','lst.desc':'Description','lst.photos':'Photos (originals, uncompressed)','lst.contactPref':'Contact','lst.viaPortal':'Via portal / owner','lst.showContact':'Show my contact','lst.contactPh':'Phone or email to show','lst.submit':'Submit for approval','lst.queue':'Listings Awaiting Approval','lst.mine':'My Listings','lst.inquire':'Inquire','lst.permonth':'/mo',
    'res2.date':'Date','res2.time':'Time','res2.guests':'Guests (approx.)','res2.send':'Reserve','res2.mine':'My reservations',
    'res2.status':'Confirmed','res2.toast':'Reservation confirmed.',
    'tab.statement':'Account statement','tab.profile':'My profile','tab.admin':'Administration','tab.utilities':'Utilities',
    'reg.toggle':'New resident? Create your account →','reg.name':'Full name','reg.unit':'Unit (e.g. B-204)',
    'reg.role':'Resident type','reg.owner':'Owner','reg.tenant':'Tenant','reg.btn':'Create account',
    'reg.note':'Demo: the account is stored only in this browser. In production, management approves each registration.',
    'pay.processor':'Payment processor','pay.demoBadge':'Demo mode — no real charges','pay.liveBadge':'Processor live',
    'transfer.title':'Bank transfer','transfer.note':'You may also pay by transfer to the association accounts. Account details are completed by the administration:',
    'transfer.pending':'Account to be completed (administration)',
    'maint.drop':'Drag photos, videos or receipts here, or click to attach','maint.dropNote':'Files are kept at original quality, never recompressed.',
    'maint.files':'attachment(s)',
    'stmt.title':'Account statement','stmt.balance':'Current balance','stmt.concept':'Concept','stmt.charge':'Charge','stmt.payment':'Payment','stmt.running':'Balance',
    'stmt.dues':'HOA dues','stmt.latefee':'Late fee','stmt.paymentLbl':'Payment received',
    'stmt.note':'Late fees: 5% monthly on overdue balances, per the regulations (sample). Download each payment receipt with the ⬇ button.',
    'stmt.download':'Download statement',
    'prof.title':'My profile — Unit','prof.people':'People in the unit','prof.owner':'Primary owner','prof.coowner':'Co-owner / spouse',
    'prof.tenant':'Tenant (if applicable)','prof.phone':'Phone / WhatsApp','prof.vehicles':'Vehicles',
    'prof.v1':'Vehicle 1 (make · model · plate)','prof.v2':'Vehicle 2 (make · model · plate)',
    'prof.emergency':'Emergency contact','prof.emName':'Name','prof.emPhone':'Phone',
    'prof.prefs':'Contact preferences','prof.prefEmail':'Receive notices by email','prof.prefSms':'Receive notices by SMS',
    'prof.prefPaper':'Receive printed statements','prof.save':'Save profile','prof.saved':'Profile saved',
    'adm.title':'Administration — Broadcasts','adm.subject':'Subject','adm.body':'Message','adm.audience':'Audience',
    'adm.all':'All residents','adm.building':'By building','adm.units':'Specific units',
    'adm.audDetail':'Building or units (e.g. A-101, A-302)','adm.send':'Send broadcast','adm.log':'Broadcast log',
    'adm.note':'Real sending activates once providers are configured in js/config.js. Unconfigured broadcasts are logged as “not sent — provider not configured”.',
    'adm.sent':'Sent','adm.notsent':'Not sent — provider not configured','adm.toast':'Broadcast recorded in the log',
    'adm.providers':'Providers: Email {e} · SMS {s}','adm.configured':'configured','adm.notconfigured':'not configured',
    'toast.login':'Welcome to the portal','toast.logout':'Signed out','toast.paid':'Payment recorded successfully'
  }
};

let lang = 'es';
const t = k => (I18N[lang] && I18N[lang][k]) || I18N.es[k] || I18N.en[k] || '';

function applyLang(l) {
  lang = l;
  document.documentElement.lang = l;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = t(el.getAttribute('data-i18n'));
    if (v) el.textContent = v;
  });
  document.getElementById('langEs').classList.toggle('active', l === 'es');
  document.getElementById('langEn').classList.toggle('active', l === 'en');
  state.lang = l; saveState();
  renderPortal();
}

/* ───────── State (localStorage) ───────── */
const LS_KEY = 'pdl_state_v2';
const FX = PLAZA_CONFIG.hoa.fxDOPperUSD;
const MONTHLY_DOP = PLAZA_CONFIG.hoa.monthlyDuesDOP;

function periodNow() {
  const d = new Date();
  return { y: d.getFullYear(), m: d.getMonth() }; // 0-based
}
function periodLabel(p) {
  const names = lang === 'es'
    ? ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
    : ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return names[p.m] + ' ' + p.y;
}
function seedState() {
  const now = new Date();
  const fmt = d => d.toISOString().slice(0, 10);
  const charge = (monthsAgo, concept) => ({
    date: fmt(new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1)),
    concept, amountDOP: MONTHLY_DOP
  });
  const pay = (monthsAgo, day, prefix) => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day);
    return { date: fmt(d), concept: 'HOA', method: 'card', last4: '4242', processor: 'azul',
      ref: prefix + '-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-A302',
      amountDOP: MONTHLY_DOP, currency: 'DOP', amount: MONTHLY_DOP, status: 'paid' };
  };
  const s = {
    lang: 'es', session: null,
    unit: 'A-302', owner: 'Familia Demo',
    balanceDOP: 0, // computed from the ledger below
    dueDate: fmt(new Date(now.getFullYear(), now.getMonth(), PLAZA_CONFIG.hoa.dueDay)),
    charges: [
      charge(2, 'dues'), charge(1, 'dues'),
      { date: fmt(new Date(now.getFullYear(), now.getMonth() - 1, 16)), concept: 'latefee', amountDOP: Math.round(MONTHLY_DOP * PLAZA_CONFIG.hoa.lateFeePercentMonthly / 100) },
      charge(0, 'dues')
    ],
    payments: [pay(2, 3, 'AZUL'), pay(1, 10, 'AZUL')],
    /* Servicios demo seed — clearly-labeled SAMPLE entries (sample:true
       renders an «ejemplo» pill) so the owner can judge the UX. The
       balances/dates are illustrative, never presented as real bills. */
    utilities: [
      { provider: 'edeeste', name: '', account: '1234567890', balanceDOP: 2350, dueDate: fmt(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5)), sample: true },
      { provider: 'claro', name: '', account: '8095550134', balanceDOP: 1895, dueDate: fmt(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 3)), sample: true },
      { provider: 'inapa', name: '', account: '7654321', balanceDOP: 640, dueDate: fmt(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 20)), sample: true }
    ],
    utilityPayments: [],
    requests: [], passes: [], reservations: [],
    broadcasts: [],
    accounts: [],
    profile: {
      owner: 'Familia Demo', coOwner: '', tenant: '', phone: '',
      v1: '', v2: '', emName: '', emPhone: '',
      prefs: { email: true, sms: false, paper: false }
    }
  };
  s.balanceDOP = Ledger.balance(s);
  return s;
}
let state;
try { state = JSON.parse(localStorage.getItem(LS_KEY)) || seedState(); }
catch (e) { state = seedState(); }
if (!state.payments) state = seedState();
if (!Array.isArray(state.utilities)) { state.utilities = seedState().utilities; state.utilityPayments = []; }
if (!Array.isArray(state.utilityPayments)) state.utilityPayments = [];
function saveState() { localStorage.setItem(LS_KEY, JSON.stringify(state)); }

/* ───────── Seeded content ───────── */
const ANNOUNCEMENTS = [
  { date: '2026-10-12', es: { h: 'Bienvenido al portal de residentes', b: 'Desde aquí puede pagar su mantenimiento (HOA), descargar recibos y su estado de cuenta, leer los anuncios de la administración, solicitar pases de visita y reportar mantenimiento.' },
    en: { h: 'Welcome to the resident portal', b: 'From here you can pay your HOA dues, download receipts and your account statement, read administration announcements, request visitor passes and report maintenance.' } },
  { date: '2026-10-05', es: { h: 'Recordatorio: pago de mantenimiento', b: 'La cuota de mantenimiento vence el día 15 de cada mes. Evite recargos pagando desde el portal de residentes en la sección «Pagar HOA».' },
    en: { h: 'Reminder: HOA payment', b: 'HOA fees are due on the 15th of each month. Avoid late fees by paying from the resident portal under “Pay HOA”.' } },
  { date: '2026-09-28', es: { h: 'Documentos del residencial en el portal', b: 'El reglamento interno, las actas de asamblea y el presupuesto anual están disponibles como documentos de muestra en la sección «Documentos» del portal.' },
    en: { h: 'Community documents in the portal', b: 'The internal regulations, assembly minutes and the annual budget are available as sample documents under “Documents” in the portal.' } }
];
const DOCUMENTS = [
  { es: 'Reglamento interno del residencial', en: 'Community internal regulations', meta: 'PDF · 2026 · v3.2' },
  { es: 'Acta de asamblea general — septiembre 2026', en: 'General assembly minutes — September 2026', meta: 'PDF · 2026' },
  { es: 'Normas de uso de amenidades', en: 'Amenity use rules', meta: 'PDF · 2025' },
  { es: 'Presupuesto anual de mantenimiento 2026', en: 'Annual HOA budget 2026', meta: 'PDF · 2026' },
  { es: 'Manual del residente y contactos de emergencia', en: 'Resident handbook & emergency contacts', meta: 'PDF · 2026' }
];

/* ───────── Formatting ───────── */
const fmtDOP = n => 'RD$ ' + Math.round(n).toLocaleString('en-US');
const fmtUSD = n => 'US$ ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function fmtMoney(amount, currency) { return currency === 'USD' ? fmtUSD(amount) : fmtDOP(amount); }
function fmtDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString(lang === 'es' ? 'es-DO' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/* ───────── Views / routing ───────── */
const views = { home: 'view-home', login: 'view-login', portal: 'view-portal' };
function showView(name) {
  Object.values(views).forEach(id => document.getElementById(id).classList.remove('active'));
  document.getElementById(views[name]).classList.add('active');
  document.body.classList.toggle('portal-mode', name !== 'home');
  window.scrollTo({ top: 0 });
  document.getElementById('navLinks').classList.remove('open');
}
function openPortal() {
  if (state.session) { showView('portal'); renderPortal(); }
  else showView('login');
}
document.querySelectorAll('[data-open-portal]').forEach(el =>
  el.addEventListener('click', e => { e.preventDefault(); openPortal(); }));
document.getElementById('navPortalBtn').addEventListener('click', openPortal);
document.querySelectorAll('[data-nav="home"]').forEach(el =>
  el.addEventListener('click', e => { e.preventDefault(); showView('home'); }));
document.querySelectorAll('[data-scroll]').forEach(el =>
  el.addEventListener('click', e => {
    const target = el.getAttribute('data-scroll');
    if (!document.getElementById('view-home').classList.contains('active')) showView('home');
    document.getElementById('navLinks').classList.remove('open');
    setTimeout(() => {
      const s = document.getElementById(target);
      if (s) s.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  }));
document.getElementById('navBurger').addEventListener('click', () =>
  document.getElementById('navLinks').classList.toggle('open'));

/* Nav scroll style */
const nav = document.getElementById('siteNav');
window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 40), { passive: true });

/* Reveal on scroll */
const io = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* Animated counters */
const cio = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  const el = en.target, end = +el.getAttribute('data-count'), t0 = performance.now();
  (function tick(now) {
    const p = Math.min((now - t0) / 1400, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
  cio.unobserve(el);
}), { threshold: 0.5 });
document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

/* Contact form (demo) */
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  document.getElementById('cfOk').hidden = false;
  e.target.querySelectorAll('input,textarea').forEach(i => i.value = '');
});

/* Language toggle */
document.getElementById('langEs').addEventListener('click', () => applyLang('es'));
document.getElementById('langEn').addEventListener('click', () => applyLang('en'));

/* Theme toggle (default dark; choice persists) */
function syncThemeIcon() {
  const dark = document.documentElement.getAttribute('data-theme') !== 'light';
  const ic = document.getElementById('themeIcon');
  if (ic) ic.textContent = dark ? '☀' : '🌙';
}
const themeBtn = document.getElementById('themeToggle');
if (themeBtn) themeBtn.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('pdl_theme', next); } catch (e) {}
  syncThemeIcon();
});
syncThemeIcon();

/* ───────── Toast ───────── */
let toastTimer;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.hidden = true, 3200);
}

/* ───────── Login ───────── */
document.getElementById('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPass').value;
  if (pass !== 'demo123') {
    document.getElementById('loginError').hidden = false;
    return;
  }
  document.getElementById('loginError').hidden = true;
  state.session = { email, at: Date.now() };
  saveState();
  showView('portal');
  renderPortal();
  toast(t('toast.login'));
});
document.getElementById('logoutBtn').addEventListener('click', () => {
  state.session = null; saveState();
  showView('home');
  toast(t('toast.logout'));
});

/* Downloadable receipt for one payment. */
function downloadReceipt(pay) {
  if (!pay) return;
  const L = lang === 'es';
  const lines = [
    '════════════════════════════════════════',
    '  PLAZA DE LA LUNA — ' + (L ? 'RECIBO DE PAGO' : 'PAYMENT RECEIPT'),
    '  Juan Dolio, San Pedro de Macorís, R.D.',
    '════════════════════════════════════════',
    (L ? 'Referencia' : 'Reference') + ':   ' + pay.ref,
    (L ? 'Fecha' : 'Date') + ':         ' + pay.date,
    (L ? 'Unidad' : 'Unit') + ':        ' + state.unit + ' — ' + state.owner,
    (L ? 'Concepto' : 'Concept') + ':     ' + (L ? 'Mantenimiento (HOA)' : 'HOA fees'),
    (L ? 'Procesador' : 'Processor') + ':   ' + (pay.processor || 'azul'),
    (L ? 'Método' : 'Method') + ':       ' + (L ? 'Tarjeta' : 'Card') + ' •••• ' + pay.last4,
    (L ? 'Monto' : 'Amount') + ':        ' + fmtMoney(pay.amount, pay.currency),
    (L ? 'Estado' : 'Status') + ':       ' + (L ? 'PAGADO' : 'PAID') + (pay.mode === 'demo' ? ' (demo)' : ''),
    '────────────────────────────────────────',
    L ? 'Documento generado por el portal de residentes.' : 'Generated by the resident portal.'
  ].join('\n');
  const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Recibo_' + pay.ref + '.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ───────── Portal tabs ───────── */
function gotoTab(name) {
  document.querySelectorAll('.ptab').forEach(b => b.classList.toggle('active', b.getAttribute('data-tab') === name));
  document.querySelectorAll('.ptab-panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + name));
  renderPortal();
}
document.querySelectorAll('.ptab').forEach(b => b.addEventListener('click', () => gotoTab(b.getAttribute('data-tab'))));
document.querySelectorAll('[data-goto-tab]').forEach(b => b.addEventListener('click', () => gotoTab(b.getAttribute('data-goto-tab'))));

/* ───────── Portal rendering ───────── */
function renderPortal() {
  if (!state.session) return;
  document.getElementById('puNum').textContent = state.unit;
  document.getElementById('puOwner').textContent = state.owner;
  const bal = state.balanceDOP;
  document.getElementById('bcAmount').textContent = fmtDOP(bal);
  document.getElementById('bcDue').textContent = bal > 0
    ? t('dash.due') + ' ' + fmtDate(state.dueDate) + ' · ' + periodLabel(periodNow())
    : t('dash.noDebt');
  const p = periodNow();
  const next = new Date(p.y, p.m + 1, 1);
  document.getElementById('dashNextBill').textContent =
    fmtDOP(MONTHLY_DOP) + ' · ' + fmtDate(next.toISOString().slice(0, 10));
  const last = state.payments[state.payments.length - 1];
  document.getElementById('dashLastPay').textContent = last
    ? fmtMoney(last.amount, last.currency) + ' · ' + fmtDate(last.date) : '—';
  document.getElementById('dashOpenReq').textContent = state.requests.length;
  const today = new Date().toISOString().slice(0, 10);
  document.getElementById('dashPasses').textContent =
    state.passes.filter(x => x.date >= today).length;

  /* Announcements (dashboard shows 2 most recent; full tab shows all) */
  const annHTML = ANNOUNCEMENTS.map(a => {
    const c = a[lang] || a.es;
    return '<article class="ann-item"><p class="ann-date">' + fmtDate(a.date) + '</p><h4>' +
      c.h + '</h4><p>' + c.b + '</p></article>';
  }).join('');
  document.getElementById('annList').innerHTML = annHTML;
  document.getElementById('dashAnnList').innerHTML = ANNOUNCEMENTS.slice(0, 2).map(a => {
    const c = a[lang] || a.es;
    return '<article class="ann-item"><p class="ann-date">' + fmtDate(a.date) + '</p><h4>' +
      c.h + '</h4><p>' + c.b + '</p></article>';
  }).join('');

  /* Documents */
  document.getElementById('docList').innerHTML = DOCUMENTS.map((d, i) =>
    '<li><div><strong>' + (lang === 'en' ? d.en : d.es) + '</strong><div class="doc-meta">' + d.meta +
    '</div></div><button type="button" class="doc-dl" data-doc="' + i + '">' + t('docs.download') + '</button></li>').join('');
  document.querySelectorAll('[data-doc]').forEach(b => b.addEventListener('click', () => {
    const d = DOCUMENTS[+b.getAttribute('data-doc')];
    const name = (lang === 'en' ? d.en : d.es);
    const blob = new Blob(['Plaza de la Luna — ' + name + '\n\n' +
      (lang === 'es' ? 'Documento de muestra generado por el portal de demostración.' : 'Sample document generated by the demo portal.') +
      '\nJuan Dolio, San Pedro de Macorís, República Dominicana.'],
      { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name.replace(/[^\wáéíóúñ -]+/gi, '').trim().replace(/\s+/g, '_') + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }));

  /* History — HOA payments + utility payments (external portal) merged
     chronologically. Utility rows are marked as external-portal payments;
     they never touch the HOA ledger/statement. */
  const escH = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const histRows = [];
  state.payments.forEach((pay, idx) => histRows.push({ date: pay.date, kind: 'hoa', pay, idx }));
  (state.utilityPayments || []).forEach(up => histRows.push({ date: up.date, kind: 'util', pay: up }));
  histRows.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  document.getElementById('historyBody').innerHTML = histRows.map(h => {
    if (h.kind === 'hoa') {
      const pay = h.pay;
      return '<tr><td>' + fmtDate(pay.date) + '</td><td>' + t('pay.conceptVal') + '</td><td>' +
        t('hist.card') + ' •••• ' + pay.last4 + '</td><td>' + pay.ref + '</td><td class="num">' +
        fmtMoney(pay.amount, pay.currency) + '</td><td><span class="pill ok">' + t('hist.paid') + '</span></td>' +
        '<td><button type="button" class="doc-dl" data-receipt="' + h.idx + '">⬇ ' +
        t('pay.receipt') + '</button></td></tr>';
    }
    const up = h.pay;
    return '<tr><td>' + fmtDate(up.date) + '</td><td>' + escH(up.providerName) + ' · ' + t('tab.utilities') + '</td><td>' +
      t('util.extMethod') + '</td><td>' + up.ref + '</td><td class="num">' +
      (up.amount ? fmtMoney(up.amount, up.currency || 'DOP') : '—') + '</td><td><span class="pill pend">' +
      (up.demo ? t('util.aggStatus') : t('hist.external')) + '</span></td><td></td></tr>';
  }).join('');
  document.querySelectorAll('[data-receipt]').forEach(b => b.addEventListener('click', () =>
    downloadReceipt(state.payments[+b.getAttribute('data-receipt')])));
  document.getElementById('historyEmpty').hidden = histRows.length > 0;

  /* Requests / passes / reservations */
  document.getElementById('maintList').innerHTML = state.requests.slice().reverse().map(r =>
    '<li><div class="il-head"><span class="il-title">' + r.area + '</span><span class="pill pend">' +
    t('maint.status') + '</span></div><p class="il-sub">' + r.desc + ' · ' +
    fmtDate(r.date) + ' · ' + r.prio + '</p></li>').join('');
  document.getElementById('visitorList').innerHTML = state.passes.slice().reverse().map(v =>
    '<li><div class="il-head"><span class="il-title">' + v.name + '</span><span class="pass-code">' + v.code +
    '</span></div><p class="il-sub">' + v.type + ' · ' + fmtDate(v.date) +
    (v.doc ? ' · ' + v.doc : '') + '</p></li>').join('');
  document.getElementById('resList').innerHTML = state.reservations.slice().reverse().map(r =>
    '<li><div class="il-head"><span class="il-title">' + r.amenity + '</span><span class="pill ok">' +
    t('res2.status') + '</span></div><p class="il-sub">' + fmtDate(r.date) + ' · ' + r.time +
    ' · ' + r.guests + ' pax</p></li>').join('');

  /* Pay form defaults */
  document.getElementById('sumPeriod').textContent = periodLabel(periodNow());
  document.getElementById('sumBalance').textContent = fmtDOP(bal);
  const cur = document.getElementById('payCurrency').value;
  const amtEl = document.getElementById('payAmount');
  if (document.activeElement !== amtEl) {
    amtEl.value = cur === 'USD' ? (bal / FX).toFixed(2) : bal;
  }

  renderUtilities();
}

/* ───────── Utilities (Servicios) — WS3 ─────────
   Provider cards render ONLY from PLAZA_CONFIG.utilities.providers.
   Balances and due dates are entered by the resident and labeled as
   such; the portal never fabricates or fetches a balance. Pay deep-
   links to the biller's official portal (new tab) when one exists and
   logs the initiation to history as an external-portal payment; the
   aggregator rail stays in honest demo mode until a merchant contract
   exists (utilityRailLive in js/config.js decides). */
const utilEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function utilDueInfo(dueDate) {
  if (!dueDate) return { cls: '', key: 'util.dueNone' };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(dueDate + 'T00:00:00') - today) / 86400000);
  if (days < 0) return { cls: 'bad', key: 'util.dueOverdue' };
  if (days <= 7) return { cls: 'pend', key: 'util.dueSoon' };
  return { cls: 'ok', key: 'util.dueOk' };
}
function utilProvName(p, u) {
  if (p.customName && u && u.name) return u.name;
  if (p.id === 'otros' && lang === 'en') return 'Other services';
  return p.name;
}
function renderUtilities() {
  const grid = document.getElementById('utilGrid');
  if (!grid || typeof PLAZA_CONFIG === 'undefined' || !PLAZA_CONFIG.utilities) return;
  const note = document.getElementById('utilRailNote');
  if (note) note.textContent = t('util.railNote');
  grid.innerHTML = PLAZA_CONFIG.utilities.providers.map(p => {
    const live = utilityRailLive(p);
    const entries = [];
    (state.utilities || []).forEach((u, gi) => { if (u.provider === p.id) entries.push({ u, gi }); });
    const rows = entries.map(({ u, gi }) => {
      const due = utilDueInfo(u.dueDate);
      return '<div class="util-entry"><div class="util-entry-main"><strong>' + utilEsc(utilProvName(p, u)) + '</strong>' +
        (u.sample ? ' <span class="pill pend">' + t('util.sample') + '</span>' : '') +
        '<div class="util-entry-sub">' + utilEsc(p.accountLabel[lang] || p.accountLabel.es) + ': ' + utilEsc(u.account) + '</div>' +
        (u.balanceDOP != null ? '<div class="util-entry-sub">' + t('util.balanceLbl') + ': <strong>' + fmtDOP(u.balanceDOP) + '</strong></div>' : '') +
        '<div class="util-entry-sub">' + (u.dueDate ? t('util.dueLbl') + ' ' + fmtDate(u.dueDate) + ' <span class="pill ' + due.cls + '">' + t(due.key) + '</span>' : t('util.dueNone')) + '</div></div>' +
        '<div class="util-entry-actions"><button type="button" class="btn btn-gold btn-sm" data-upay="' + gi + '">' + t('util.pay') + '</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-udel="' + gi + '" aria-label="' + t('util.remove') + '">✕</button></div></div>';
    }).join('');
    return '<article class="util-card"><div class="util-card-head"><div><h3>' + utilEsc(utilProvName(p)) + '</h3>' +
      '<p class="util-service">' + utilEsc(p.service[lang] || p.service.es) + '</p></div>' +
      (live ? '<span class="pill ok">' + t('util.officialPortal') + '</span>' : '<span class="pill pend">' + t('util.aggStatus') + '</span>') + '</div>' +
      (rows || '<p class="util-none">' + t('util.noAccounts') + '</p>') +
      '<form class="util-add" data-uadd="' + p.id + '">' +
      (p.customName ? '<input type="text" name="uname" placeholder="' + t('util.customName') + '" autocomplete="off">' : '') +
      '<input type="text" name="uaccount" required placeholder="' + utilEsc(p.accountLabel[lang] || p.accountLabel.es) + '" autocomplete="off">' +
      '<input type="number" name="ubalance" min="0" step="any" placeholder="' + t('util.balancePh') + '">' +
      '<input type="date" name="udue" aria-label="' + t('util.duePh') + '">' +
      '<button type="submit" class="btn btn-ghost btn-sm">' + t('util.save') + '</button></form>' +
      '<p class="util-note">' + t('util.enteredNote') + '</p></article>';
  }).join('');
}
document.getElementById('utilGrid').addEventListener('click', e => {
  const payBtn = e.target.closest('[data-upay]');
  const delBtn = e.target.closest('[data-udel]');
  const today = new Date().toISOString().slice(0, 10);
  const ref = pfx => pfx + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  if (payBtn) {
    const u = (state.utilities || [])[+payBtn.getAttribute('data-upay')];
    if (!u) return;
    const p = PLAZA_CONFIG.utilities.providers.find(x => x.id === u.provider);
    if (!p) return;
    if (utilityRailLive(p)) {
      window.open(p.payUrl, '_blank', 'noopener');
      state.utilityPayments.push({ date: today, providerId: p.id, providerName: utilProvName(p, u), amount: u.balanceDOP || 0, currency: 'DOP', ref: ref('EXT'), demo: false });
      saveState(); toast(t('util.logged'));
    } else {
      state.utilityPayments.push({ date: today, providerId: p.id, providerName: utilProvName(p, u), amount: u.balanceDOP || 0, currency: 'DOP', ref: ref('AGG'), demo: true });
      saveState(); toast(t('util.demoPay'));
    }
    renderPortal();
  }
  if (delBtn) {
    state.utilities.splice(+delBtn.getAttribute('data-udel'), 1);
    saveState(); toast(t('util.removed')); renderPortal();
  }
});
document.getElementById('utilGrid').addEventListener('submit', e => {
  const form = e.target.closest('[data-uadd]');
  if (!form) return;
  e.preventDefault();
  const p = PLAZA_CONFIG.utilities.providers.find(x => x.id === form.getAttribute('data-uadd'));
  if (!p) return;
  const account = form.elements.uaccount.value.trim();
  if (!account) return;
  const balRaw = form.elements.ubalance.value;
  state.utilities.push({
    provider: p.id, name: p.customName ? form.elements.uname.value.trim() : '',
    account, balanceDOP: balRaw === '' ? null : Math.max(0, Number(balRaw) || 0),
    dueDate: form.elements.udue.value || null, sample: false
  });
  saveState(); toast(t('util.saved')); renderPortal();
});

/* ───────── Payment ───────── */
const cardNumberEl = document.getElementById('cardNumber');
cardNumberEl.addEventListener('input', () => {
  const digits = cardNumberEl.value.replace(/\D/g, '').slice(0, 19);
  cardNumberEl.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
});
const cardExpEl = document.getElementById('cardExp');
cardExpEl.addEventListener('input', () => {
  let v = cardExpEl.value.replace(/\D/g, '').slice(0, 4);
  if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
  cardExpEl.value = v;
});
document.getElementById('cardCvc').addEventListener('input', e => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
});
document.getElementById('payCurrency').addEventListener('change', renderPortal);

function luhn(num) {
  let sum = 0, alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = +num[i];
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n; alt = !alt;
  }
  return num.length >= 13 && sum % 10 === 0;
}
function validExp(v) {
  const m = v.match(/^(\d{2})\/(\d{2})$/);
  if (!m) return false;
  const mm = +m[1], yy = 2000 + +m[2];
  if (mm < 1 || mm > 12) return false;
  const now = new Date();
  return yy > now.getFullYear() || (yy === now.getFullYear() && mm >= now.getMonth() + 1);
}

document.getElementById('payForm').addEventListener('submit', e => {
  e.preventDefault();
  const currency = document.getElementById('payCurrency').value;
  const amount = parseFloat(String(document.getElementById('payAmount').value).replace(/,/g, ''));
  const num = cardNumberEl.value.replace(/\D/g, '');
  const exp = cardExpEl.value, cvc = document.getElementById('cardCvc').value;
  let ok = true;
  const numBad = !luhn(num);
  cardNumberEl.classList.toggle('invalid', numBad);
  document.getElementById('cardNumberErr').hidden = !numBad;
  if (numBad) ok = false;
  const expBad = !validExp(exp);
  cardExpEl.classList.toggle('invalid', expBad);
  document.getElementById('cardExpErr').hidden = !expBad;
  if (expBad) ok = false;
  const cvcBad = !/^\d{3,4}$/.test(cvc);
  document.getElementById('cardCvc').classList.toggle('invalid', cvcBad);
  document.getElementById('cardCvcErr').hidden = !cvcBad;
  if (cvcBad) ok = false;
  if (!amount || amount <= 0) { document.getElementById('payAmount').classList.add('invalid'); ok = false; }
  else document.getElementById('payAmount').classList.remove('invalid');
  if (!ok) return;

  const btn = document.getElementById('paySubmit');
  btn.disabled = true;
  btn.textContent = t('pay.processing');
  const processorKey = (document.getElementById('payProcessor') || {}).value || 'azul';
  Payments.process(processorKey, {
    amount, currency, unit: state.unit, concept: 'HOA',
    card: { last4: num.slice(-4) }
  }).then(result => {
    if (!result.ok) { btn.disabled = false; btn.textContent = t('pay.submit'); return; }
    const amountDOP = currency === 'USD' ? Math.round(amount * FX) : Math.round(amount);
    state.balanceDOP = Math.max(0, state.balanceDOP - amountDOP);
    const now = new Date();
    const payment = {
      date: now.toISOString().slice(0, 10), concept: 'HOA', method: 'card',
      last4: num.slice(-4), ref: result.ref, processor: processorKey,
      mode: result.mode, amountDOP, currency, amount, status: 'paid'
    };
    state.payments.push(payment);
    saveState();
    document.getElementById('rcRef').textContent = result.ref;
    document.getElementById('rcAmount').textContent = fmtMoney(amount, currency);
    document.getElementById('rcCard').textContent = '•••• ' + num.slice(-4);
    document.getElementById('rcDate').textContent = fmtDate(payment.date);
    document.getElementById('rcBalance').textContent = fmtDOP(state.balanceDOP);
    document.getElementById('receiptCard').hidden = false;
    btn.disabled = false;
    btn.textContent = t('pay.submit');
    renderPortal();
    document.getElementById('receiptCard').hidden = false;
    toast(t('toast.paid') + (result.mode === 'demo' ? ' · demo' : ''));
  }).catch(() => { btn.disabled = false; btn.textContent = t('pay.submit'); });
});

/* ───────── Portal forms ───────── */
document.getElementById('maintForm').addEventListener('submit', e => {
  e.preventDefault();
  state.requests.push({
    area: document.getElementById('maintArea').value,
    desc: document.getElementById('maintDesc').value.trim(),
    prio: document.getElementById('maintPrio').value,
    date: new Date().toISOString().slice(0, 10)
  });
  saveState();
  document.getElementById('maintDesc').value = '';
  renderPortal();
  toast(t('maint.toast'));
});
document.getElementById('visitorForm').addEventListener('submit', e => {
  e.preventDefault();
  const code = 'PDL-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  state.passes.push({
    name: document.getElementById('visName').value.trim(),
    doc: document.getElementById('visDoc').value.trim(),
    date: document.getElementById('visDate').value,
    type: document.getElementById('visType').value,
    code
  });
  saveState();
  e.target.reset();
  renderPortal();
  toast(t('vis.toast'));
});
document.getElementById('resForm').addEventListener('submit', e => {
  e.preventDefault();
  state.reservations.push({
    amenity: document.getElementById('resAmenity').value,
    date: document.getElementById('resDate').value,
    time: document.getElementById('resTime').value,
    guests: document.getElementById('resGuests').value
  });
  saveState();
  e.target.reset();
  renderPortal();
  toast(t('res2.toast'));
});

/* ───────── Init ───────── */
lang = state.lang || 'es';
applyLang(lang);
if (state.session) { /* stay on home; portal opens via nav */ }
