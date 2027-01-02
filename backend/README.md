# Backend ERRONKA AI (Cloudflare Workers)

## Qué protege esta versión

- Limita las solicitudes a `/api/challenge` mediante el binding `AI_RATE_LIMITER`.
- Rechaza solicitudes cuyo origen web no esté en la lista permitida.
- Limita el tamaño del cuerpo y normaliza los campos recibidos.
- Valida que el reto generado tenga textos no vacíos, cuatro opciones distintas y un índice correcto.
- No devuelve al navegador los mensajes internos de error de Groq.
- Cancela la petición al proveedor si supera 45 segundos.

## Configuración de Cloudflare

El Worker necesita estos valores en Settings → Variables and Secrets:

- `GROQ_API_KEY`: secreto con la clave de API de Groq.
- `GROQ_MODEL`: variable opcional para seleccionar el modelo.

También necesita un binding de tipo **Rate Limiting**:

- Variable name: `AI_RATE_LIMITER`
- Namespace ID: un entero positivo único de tu cuenta. En `wrangler.toml` se propone `20270102`; comprueba que no esté ya utilizado y cámbialo si hace falta.
- Requests: `12`
- Period: `60 seconds`

Si despliegas con Wrangler, la configuración está en `wrangler.toml`. Si editas el Worker desde el Dashboard, crea el binding manualmente con esos mismos valores. El Worker falla de forma cerrada (503) si falta el binding: no procesa solicitudes de IA sin el límite configurado.

**Alcance del límite:** el Rate Limiting API de Workers es aproximado y se aplica por ubicación de Cloudflare; no es una cuota global estricta. La clave utiliza la IP de origen, por lo que varios alumnos que compartan la misma red escolar pueden compartir el límite. Ajusta el valor tras probarlo en el entorno real. Para límites globales estrictos o por alumno se necesitaría una identidad autenticada y un contador centralizado, por ejemplo con Durable Objects.

## Despliegue

1. Comprueba el `namespace_id` en `wrangler.toml` y sustitúyelo si ya existe en tu cuenta.
2. Configura `GROQ_API_KEY` como secreto en Cloudflare. No lo introduzcas en Angular ni en GitHub.
3. Despliega `worker.js` y crea/verifica el binding `AI_RATE_LIMITER`.
4. Comprueba `https://erronka-ai-api.haizea-dev.workers.dev/api/health`.
5. Prueba una generación correcta, una solicitud mal formada y el límite de peticiones.

Para desarrollo local, crea `.dev.vars` con `GROQ_API_KEY=...` y ejecuta `npx wrangler dev`. No subas `.dev.vars` al repositorio.

## Endpoint POST /api/challenge

Recibe idioma (`eu`/`es`), curso (1–4), competencia (`lectura`, `matematicas` o `ciencias`), progreso, aventuras e historial de hasta 30 respuestas recientes.

El historial puede incluir el enunciado, la respuesta elegida, la respuesta correcta y si fue acertada. Aunque la aplicación no necesita nombres, estos datos de actividad no deben describirse como información exclusivamente agregada ni como anónima por defecto.

La respuesta incluye `title`, `context`, `question`, cuatro `options`, `answerIndex`, `explanation` y `hint`.

## Privacidad

La solicitud se envía desde el Worker a Groq para generar el reto. El historial de respuestas se utiliza como contexto. Antes de publicar o utilizar la aplicación con alumnado, informa de forma clara sobre:

- qué campos se envían (curso, idioma, competencia, progreso y fragmentos del historial de respuestas);
- la finalidad (adaptar el reto generado);
- el proveedor externo que recibe la solicitud (Groq);
- los plazos y condiciones de conservación aplicables, que deben verificarse en las condiciones vigentes del proveedor;
- cómo contactar con la persona o entidad responsable y cómo ejercer los derechos que correspondan.

No incluyas nombres, correos, identificadores escolares ni texto libre identificativo en el historial. No registres cuerpos de solicitudes ni claves en logs. La descripción de este README no sustituye una política de privacidad ni una revisión legal aplicable al centro y al alumnado.

## Seguridad adicional recomendada

- Configura también una regla de rate limiting/WAF en Cloudflare para `/api/challenge`; el binding de Worker es aproximado.
- Controla el presupuesto y consumo de Groq.
- Revisa periódicamente los logs y respuestas 429/502, sin registrar contenido personal.
- CORS no es autenticación: un cliente que no sea navegador puede llamar al endpoint. Si el servicio se abre a gran escala, añade una estrategia de autenticación o verificación de cliente adecuada.
