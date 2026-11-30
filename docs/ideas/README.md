# Ideas pendientes

Ideas que hemos hablado y aparcado para más adelante, con los datos que las acompañan. Los datos vienen de los Excel
que preparó el equipo (búsquedas del 12 y 16 de noviembre de 2026) y están en `datos/` como CSV, tal cual.
Antes de publicar nada, hay que volver a comprobar cada enlace en su web oficial: convocatorias y eventos cambian.

## 1. Eventos y comunidades tech (debajo de Noticias)

**Datos:** `datos/eventos--*.csv` (51 eventos con fecha, casi todos en Barcelona y Madrid, y una lista de agendas y
organizadores) y `datos/comunidades--*.csv` (comunidades de mujeres y generales por ciudad; Barcelona muy completa,
el resto con pocos datos).

**Lo que vimos:**

- Los eventos concretos caducan solos (varios ya han pasado) y mantenerlos al día sería mucho trabajo.
- Las comunidades son estables; algunas filas están marcadas como «dato de un listado» y hay que comprobarlas.
- El reparto por ciudades está descompensado (casi todo Barcelona).

**Opciones que salieron:**

1. Directorio sin fechas: tarjetas a las agendas que se actualizan solas (agenda-tech, dev.events, Meetup,
   Eventbrite, Hackathon Spain, DevFest) y comunidades por ciudad con un apartado destacado de «Mujeres en tech».
2. Lo anterior más «citas anuales» (DevFest, PyConES, HackUPC…) con el mes aproximado, sin fecha exacta.
3. Eventos gestionados desde el panel, que desaparecen solos al pasar su fecha.

Estado: aparcado; ninguna opción terminó de convencer.

## 2. Formación gratuita (bloque en Rutas de aprendizaje)

**Datos:** `datos/formacion-gratuita--*.csv` (25 centros y programas gratuitos: 14 comprobados en su web oficial y
11 «por confirmar»).

**Tres grupos, que es lo que más ayuda a quien busca:**

- Abiertos a todo el mundo: red 42 (Barcelona, Madrid, Málaga, Urduliz, Alicante; mayores de 18, con «piscina» de
  acceso), Samsung Innovation Campus, Cibernàrium.
- Solo para mujeres: FemCoders, BCN Fem Tech, Mujeres en Tech (Glovo × KeepCoding, online), Samsung DesArrolladoras,
  Adalab (por confirmar).
- Si estás en paro: SEPE, SOC, Labora, SAE × The Bridge, Vital Bootcamps (Lanbide), Albañiles Digitales (Navarra),
  El Talento Digital (Madrid), Tech PowerUP (online).

**Opciones que salieron:**

1. Tres apartados por perfil con tarjetas sobrias (qué enseña, dónde u «Online», para quién y «Ver convocatoria»),
   sin fechas, y una nota de que las convocatorias cambian. Era la recomendada.
2. Lo mismo con filtros (Online, Para mujeres, En paro y comunidad autónoma).
3. Un mini test «¿Qué formación encaja contigo?».

**Antes de publicar:** usar solo lo comprobado y los servicios públicos de empleo; revisar los 11 «por confirmar» en
su web oficial (o dejarlos fuera) y añadir una explicación breve de qué es la «piscina» de 42.

Estado: aparcado.

## 3. Mentorías (bloque en Rutas de aprendizaje), para cuando la web crezca

**Datos:** los mismos de comunidades (`datos/comunidades--*.csv`); las mentorías salen en pocas filas, completadas
con búsquedas del 17 de noviembre de 2026 (sin poder abrir las webs oficiales: hay que comprobarlas antes).

**Para mujeres (lo más sólido):**

- Step4ward: mentoras con experiencia en tech en España, para mujeres que empiezan o avanzan (perfil en
  [Open Collective](https://opencollective.com/step4ward); recomendada por Tech Ladies Barcelona).
- SheHub (Barcelona, remoto): proyectos reales en equipos de mujeres con mentoras, para recién tituladas.
- Yes We Tech: asociación desde 2015 que acompaña a mujeres en su carrera tech y menciona mentorías.
- Women Techmakers Barcelona (programa de Google): sin comprobar.

**Corrección del Excel:** CyberGirl Squad (Yes We Tech) es para niñas de 7 a 11 y de 12 a 15 años, no para nuestro
público. Fuera.

**Por confirmar:** IT For Girls (NTT DATA, formación y mentoría gratuita para mujeres; edición 2025) y STEMAspire
(UPM, solo universitarias STEM). Abiertas a todo el mundo hay poco (BcnEng, de la que Step4ward es un proyecto).

**Planteamiento que salió:** bloque «Mentorías» con tres consejos para aprovecharlas, un apartado destacado
«Por y para mujeres» con tarjetas, y una tarjeta final que lleve al foro. Idea más grande para el futuro: marcar en
el perfil «Me ofrezco como mentora/mentor» y tener una lista de personas de la comunidad dispuestas a ayudar.

Estado: aparcado hasta que la web vaya a más.

## 4. Voluntariado en proyectos y eventos

**De dónde viene:** una persona de la comunidad lo propuso en LinkedIn tras recorrer la web: una sección de
voluntariado, tanto de proyectos (ONG, código abierto, iniciativas sociales) como de eventos (meetups, conferencias,
hackathons).

**Planteamiento que salió:** empezar con una banda «¿Tu comunidad, ONG o empresa busca voluntariado?» debajo de
Eventos en la portada, que lleve al formulario de Contacto con un motivo nuevo «Voluntariado». Si llegan propuestas,
plantear después una sección con publicaciones de voluntariado (tipo, ciudad o en línea, enlace para apuntarse) o un
filtro «Busca voluntariado» en Eventos.

Estado: aparcado hasta tenerlo más claro.

## 5. Ideas sacadas de Randstad (empleo)

**Lo que tiene su app** (ficha oficial de la App Store): ofertas visibles sin registrarse, seguimiento de
candidaturas, alertas de ofertas y vídeos formativos. randstad.es no se pudo abrir desde la sesión, así que falta
revisarla con capturas.

**Ideas para Primer Commit, de más a menos útil:**

1. Alertas de empleo por email: guardar una búsqueda (por ejemplo, «Frontend · Remoto · Junior») y recibir las ofertas
   nuevas que encajen. Viable ahora que los correos salen con Brevo.
2. Seguimiento de candidaturas en «Ofertas guardadas»: estados Guardada, Me he apuntado, Entrevista, Descartada y
   ¡Conseguido!
3. Píldoras relacionadas en cada oferta (por ejemplo, «¿Te han llamado? Prepara tu entrevista técnica»).
4. Píldora «Cómo hacer un CV tech junior que pase los filtros» (adaptar el CV a cada oferta, ATS, proyectos y GitHub).
5. Decidir si las ofertas se ven sin cuenta (más visitas desde Google) o con cuenta (más registros), como ahora.

**Ofertas de Randstad en la web:** no tiene una API pública conocida y copiar su web (scraping) no es recomendable.
Opciones: comprobar si ya llegan ofertas de Randstad a través de Adzuna, añadir InfoJobs (tiene API para
desarrolladores; hay que pedir acceso y revisar sus condiciones) o proponer a Randstad una colaboración con un fichero
de ofertas.

Estado: aparcado para otra ocasión.
