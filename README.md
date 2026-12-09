# Kit de búsqueda de empleo

Cómo organizo mi búsqueda de empleo para que cada CV, carta y perfil salga de **una sola fuente de verdad** y no se invente nada.

## Flujo
1. **`plantillas/Perfil.md`**: datos confirmados del candidato. Todo lo demás sale de aquí; lo que falta se marca `PENDIENTE`.
2. **CV en HTML → PDF** (`cv/`): una página y una columna para que lo lean bien los filtros automáticos (ATS). `sh cv/generar-pdf.sh cv/cv-plantilla.html "CV.pdf"`. Una versión por tipo de puesto (por ejemplo, soporte y desarrollo).
3. **`plantillas/Ofertas.md`**: cada oferta se puntúa con un semáforo y se nombran los riesgos.
4. **`plantillas/Candidaturas.md`**: registro de lo enviado y de lo que se respondió en cada formulario.
5. **`tablero/`**: tablero visual de vacantes y contactos (ver abajo).
6. Regla: no se envía ninguna candidatura ni mensaje sin revisarlo.

## Tablero de empleo (`tablero/`)
Un tablero tipo kanban en HTML, CSS y JavaScript sin dependencias. Se abre con doble clic en `tablero/index.html`, sin servidor ni instalación.

- **Columnas por estado:** Nueva → Preparada → Enviada → Recordatorio → Respuesta → Entrevista → Descartada. Las tarjetas se arrastran o se cambian desde su ficha.
- **Método «llegar primero»:** marca las ofertas de menos de 48 h, el encaje (1–3) y si falta algún dato (`PENDIENTE`). Las startups que acaban de cerrar una ronda van como tipo propio: suelen contratar rápido y contratan los fundadores.
- **Borrador de correo por tarjeta:** asunto y cuerpo editables, contador de líneas (que no pase de 5–6), botón de copiar y «Abrir en mi correo» si el contacto tiene un correo público. El envío siempre lo hace la persona.
- **Seguimiento:** al marcar «La he enviado hoy», al día siguiente avisa de que toca recordatorio, y a los 7 días propone cerrar. Arriba se ven las enviadas de la semana, la tasa de respuesta y las entrevistas.
- **Rutina diaria:** cinco pasos que se marcan cada día.
- **Datos:** `tablero/datos/vacantes.js` (tuyo, fuera de git por `.gitignore`) o, si no existe, `datos/ejemplo.js` con datos ficticios. Los cambios hechos en el tablero se guardan en el navegador; «Exportar JSON» los descarga y «Importar JSON» carga otro archivo.

## Skills de terceros
`skills-terceros/ai-job-search/` contiene las skills de búsqueda y candidatura del proyecto [ai-job-search](https://github.com/ai-job-search-dev/ai-job-search) (licencia MIT, © 2026 Mads Lorentzen), sin cambios, con su `LICENSE`. Las uso como asistente: búsqueda de ofertas, evaluación, cartas, preparación de entrevistas y formularios.

Todos los datos de las plantillas son ficticios.
