# Kit de búsqueda de empleo

Cómo organizo mi búsqueda de empleo para que cada CV, carta y perfil salga de **una sola fuente de verdad** y no se invente nada.

## Flujo
1. **`plantillas/Perfil.md`**: datos confirmados del candidato. Todo lo demás sale de aquí; lo que falta se marca `PENDIENTE`.
2. **CV en HTML → PDF** (`cv/`): una página y una columna para que lo lean bien los filtros automáticos (ATS). `sh cv/generar-pdf.sh cv/cv-plantilla.html "CV.pdf"`. Una versión por tipo de puesto (por ejemplo, soporte y desarrollo).
3. **`plantillas/Ofertas.md`**: cada oferta se puntúa con un semáforo y se nombran los riesgos.
4. **`plantillas/Candidaturas.md`**: registro de lo enviado y de lo que se respondió en cada formulario.
5. Regla: no se envía ninguna candidatura ni mensaje sin revisarlo.

## Skills de terceros
`skills-terceros/ai-job-search/` contiene las skills de búsqueda y candidatura del proyecto [ai-job-search](https://github.com/ai-job-search-dev/ai-job-search) (licencia MIT, © 2026 Mads Lorentzen), sin cambios, con su `LICENSE`. Las uso como asistente: búsqueda de ofertas, evaluación, cartas, preparación de entrevistas y formularios.

Todos los datos de las plantillas son ficticios.
