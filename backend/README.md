# Backend ERRONKA AI (Cloudflare Workers)

## Despliegue en el Worker existente

1. Entra en Cloudflare Dashboard.
2. Abre el Worker `erronka-ai-api`.
3. Selecciona `Edit code`.
4. Sustituye el código por el contenido actualizado de `worker.js`.
5. Guarda los cambios y pulsa `Deploy`.
6. Comprueba que el endpoint de salud responde correctamente:

   `https://erronka-ai-api.haizea-dev.workers.dev/api/health`

El Worker utiliza Groq para generar los retos educativos personalizados.

## Variables y secretos de Cloudflare

En Settings → Variables and Secrets deben estar configurados:

- `GROQ_API_KEY`: secreto con la clave de API de Groq.
- `GROQ_MODEL`: variable opcional para seleccionar el modelo.

Si no se configura `GROQ_MODEL`, se utiliza por defecto:

`openai/gpt-oss-120b`

La clave `GROQ_API_KEY` debe mantenerse como secreto en Cloudflare.

No introduzcas claves de API en el código Angular ni las publiques en GitHub.

## Desarrollo local (opcional)

Para ejecutar el Worker localmente puedes utilizar Wrangler.

1. Instala Wrangler:

   `npm install --save-dev wrangler`

2. Copia `.dev.vars.example` a `.dev.vars`.
3. Añade la clave real de Groq en `.dev.vars`:

   `GROQ_API_KEY=tu_clave_de_groq`

4. Ejecuta:

   `npx wrangler dev`

No subas `.dev.vars` a GitHub.

## Endpoint

### POST /api/challenge

Genera un reto educativo personalizado.

Recibe:

- `language`: idioma del reto (`eu` o `es`).
- `grade`: curso del alumnado.
- `area`: competencia que se quiere practicar (`lectura`, `matematicas` o `ciencias`).
- `progress`: resumen agregado del progreso en esa competencia.
- `adventures`: número de preguntas respondidas en cada aventura.
- `history`: historial de hasta 30 respuestas anteriores de la competencia seleccionada.

El historial puede incluir el enunciado de la pregunta, la respuesta elegida, la respuesta correcta y si fue acertada.

La IA utiliza esta información para adaptar el contenido y la dificultad del nuevo reto.

### Respuesta

Devuelve un objeto JSON con:

- `title`: título del reto.
- `context`: contexto y datos para investigar.
- `question`: pregunta que debe resolver el estudiante.
- `options`: cuatro opciones de respuesta.
- `answerIndex`: índice de la respuesta correcta.
- `explanation`: explicación de la solución.
- `hint`: pista de apoyo.

La respuesta correcta se muestra en la interfaz únicamente después de que el estudiante comprueba su respuesta.

## Privacidad y seguridad

El backend no necesita nombres ni datos identificativos del alumnado.

Sin embargo, sí recibe información sobre las respuestas anteriores para adaptar los retos. Por tanto, no debe describirse como un envío exclusivamente agregado o anónimo.

Antes de abrir el servicio al público:

- Configura límites de peticiones (Rate Limiting).
- Valora incorporar Cloudflare Turnstile.
- Controla el consumo y presupuesto de la API de Groq.
- Revisa la política de privacidad y el tratamiento de datos del alumnado.
- Mantén las claves de API exclusivamente en los secretos de Cloudflare.

CORS no sustituye la autenticación ni los límites de uso.