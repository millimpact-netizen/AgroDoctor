# Botánica

Aplicación móvil creada con Expo y React Native para identificar plantas a partir de una fotografía y obtener una evaluación visual inicial de su estado. Permite tomar una foto con la cámara o seleccionarla desde la galería, enviarla a un servidor local y mostrar el resultado en una interfaz diseñada en español.

La identificación y la evaluación visual son orientativas. No sustituyen la revisión de un profesional de botánica o fitosanidad.

## Estado del proyecto

- Escaneo mediante cámara o galería.
- Solicitud de permisos de cámara y fotografías.
- Vista previa de la imagen seleccionada.
- Análisis mediante API local y Gemini Vision.
- Nombre común y nombre científico cuando existe evidencia suficiente.
- Nivel de confianza expresado como porcentaje.
- Evaluación visual del estado de salud.
- Síntomas y posibles plagas observadas.
- Recomendaciones de luz, riego, humedad, temperatura y sustrato.
- Cuidados especiales, acciones a evitar y seguimiento sugerido.
- Observaciones y limitaciones derivadas de la fotografía.
- Mensajes de error para permisos, imágenes inválidas y fallos del servicio.
- Interfaz preparada para Android, iOS y web.

## Tecnologías

- Expo 58.
- React 19.3 y React Native 0.88.
- Expo Router con rutas basadas en archivos.
- TypeScript en modo estricto.
- Expo Image Picker para cámara y galería.
- Node.js con el módulo HTTP nativo.
- Google Gemini mediante la Interactions API.

## Características principales

### Captura y selección de imágenes

La pantalla principal permite:

- Solicitar permiso y abrir la cámara.
- Elegir una imagen JPG, PNG o WebP desde la galería.
- Mostrar una vista previa antes del análisis.
- Eliminar la imagen actual y reiniciar el escaneo.
- Enviar la imagen codificada en Base64 al servicio configurado.

Las imágenes se solicitan con calidad `0.8` y se convierten a Base64 para enviarlas al servidor.

### Resultado del análisis

La respuesta puede incluir:

- Nombre común.
- Nombre científico.
- Confianza del resultado.
- Estado y resumen visual de salud.
- Síntomas observables.
- Posibles plagas visibles.
- Recomendaciones de luz, riego, humedad, temperatura y sustrato.
- Cuidados especiales y acciones prudentes.
- Acciones que conviene evitar.
- Indicaciones de seguimiento.
- Observaciones adicionales.
- Limitaciones derivadas de la calidad o el contenido de la fotografía.

El servidor define un esquema JSON para mantener una estructura predecible. Las señales no demostradas no deben presentarse como diagnósticos confirmados.

## Arquitectura

```text
Cámara o galería
       |
       v
Expo / React Native
src/app/index.tsx
       |
       | POST JSON { imageBase64, mimeType }
       v
Servidor Node.js local
server/index.mjs
       |
       | API HTTPS con GEMINI_API_KEY
       v
Google Gemini
       |
       v
JSON de análisis
       |
       v
Informe mostrado en la aplicación
```

La interfaz principal está en [src/app/index.tsx](src/app/index.tsx). El enrutador raíz está configurado en [src/app/_layout.tsx](src/app/_layout.tsx). El servidor HTTP está implementado en [server/index.mjs](server/index.mjs).

## Requisitos

- Node.js 20 o una versión compatible con las herramientas Expo utilizadas.
- npm.
- Una clave de Google AI con acceso a Gemini.
- Expo Go o un entorno de desarrollo Android, iOS o web.
- Conexión a Internet para comunicarse con Gemini.

## Instalación

Desde la raíz del proyecto:

```powershell
npm install
```

Copia el archivo de ejemplo para crear la configuración local:

```powershell
Copy-Item .env.example .env
```

El archivo `.env` debe apuntar al endpoint del servidor:

```dotenv
EXPO_PUBLIC_PLANT_ANALYSIS_URL=http://localhost:8787/analyze
```

Las variables con el prefijo `EXPO_PUBLIC_` quedan disponibles en el cliente Expo. No uses ese prefijo para la clave de Gemini.

## Configuración de Gemini

Mantén la clave únicamente en el entorno del servidor. En PowerShell:

```powershell
$env:GEMINI_API_KEY="TU_CLAVE_DE_GOOGLE_AI"
```

Inicia el servidor de análisis:

```powershell
npm run analysis:server
```

El servidor escucha en todas las interfaces de red del equipo en el puerto `8787` y muestra:

```text
Plant analysis server listening on port 8787
```

Para usar otro puerto:

```powershell
$env:PORT="9000"
$env:GEMINI_API_KEY="TU_CLAVE_DE_GOOGLE_AI"
npm run analysis:server
```

Después actualiza `.env`:

```dotenv
EXPO_PUBLIC_PLANT_ANALYSIS_URL=http://localhost:9000/analyze
```

Para cambiar el modelo de Gemini:

```powershell
$env:GEMINI_MODEL="nombre-del-modelo"
$env:GEMINI_API_KEY="TU_CLAVE_DE_GOOGLE_AI"
npm run analysis:server
```

El modelo predeterminado es `gemini-3.5-flash-lite`.

## Ejecutar la aplicación

Inicia Expo en una terminal separada:

```powershell
npm start
```

También puedes ejecutar directamente una plataforma:

```powershell
npm run android
npm run ios
npm run web
```

Después de cambiar `.env`, reinicia Expo para que cargue la nueva variable pública.

## Uso desde un teléfono físico

`localhost` hace referencia al teléfono cuando la app se ejecuta en Expo Go. Sustituye esa dirección por la IPv4 local del equipo que ejecuta el servidor.

Ejemplo:

```dotenv
EXPO_PUBLIC_PLANT_ANALYSIS_URL=http://192.168.1.25:8787/analyze
```

Pasos:

1. Conecta el teléfono y el equipo a la misma red.
2. Obtén la dirección IPv4 del equipo con `ipconfig`.
3. Configura la URL en `.env` usando esa dirección.
4. Reinicia Expo.
5. Comprueba el estado del servidor:

```text
http://192.168.1.25:8787/health
```

Windows Defender, el antivirus o el router pueden bloquear el acceso. Autoriza Node.js en el firewall solo para la red privada.

## Endpoints del servidor

### Comprobación de estado

```text
GET /health
```

Respuesta:

```json
{
  "ready": true,
  "analysisConfigured": true
}
```

`analysisConfigured` será `false` si no se ha definido `GEMINI_API_KEY`.

### Análisis de una planta

```text
POST /analyze
Content-Type: application/json
```

Cuerpo:

```json
{
  "imageBase64": "BASE64_DE_LA_IMAGEN",
  "mimeType": "image/jpeg"
}
```

Tipos MIME admitidos:

- `image/jpeg`
- `image/png`
- `image/webp`

El límite máximo del cuerpo de la solicitud es de 18 MiB.

Respuesta exitosa:

```json
{
  "analysis": {
    "commonName": "Nombre común",
    "scientificName": "Nombre científico",
    "confidence": 0.85,
    "health": {
      "status": "Estado breve",
      "summary": "Evaluación visual cautelosa"
    },
    "symptoms": ["Síntoma visible"],
    "pests": ["Ninguna visible"],
    "care": {
      "light": "",
      "watering": "",
      "humidity": "",
      "temperature": "",
      "soil": ""
    },
    "specialCare": [],
    "observations": [],
    "limitations": []
  }
}
```

El servidor acepta solicitudes `OPTIONS` para CORS y usa cabeceras abiertas durante el desarrollo.

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm start` | Inicia Expo. |
| `npm run android` | Inicia Expo y abre Android. |
| `npm run ios` | Inicia Expo y abre iOS. |
| `npm run web` | Inicia Expo en el navegador. |
| `npm run analysis:server` | Inicia el servidor local de análisis. |
| `npm run lint` | Ejecuta Expo Lint sobre el proyecto. |
| `npm run reset-project` | Ejecuta la utilidad del template; puede reorganizar archivos existentes y no conviene usarla sin revisión. |

## Estructura del proyecto

```text
mi-app/
├── assets/
│   ├── expo.icon/                 # Configuración de icono de Expo
│   └── images/                    # Icono, favicon y recursos adaptativos
├── server/
│   └── index.mjs                  # API HTTP y conexión con Gemini
├── src/
│   └── app/
│       ├── _layout.tsx            # Enrutador raíz sin encabezado
│       └── index.tsx              # Escáner, formulario y informe visual
├── .env.example                   # Ejemplo de URL del servicio
├── .gitignore                     # Archivos locales y generados ignorados
├── app.json                       # Configuración de Expo y permisos
├── package.json                   # Dependencias y scripts
├── tsconfig.json                  # TypeScript estricto y alias de rutas
└── README.md                      # Documentación del proyecto
```

Los archivos Android e iOS no están incluidos y pueden generarse con Expo cuando sean necesarios.

## Configuración de permisos

`app.json` registra los permisos de cámara y fotos mediante `expo-image-picker`:

- Permiso de cámara: permite tomar imágenes de plantas.
- Permiso de fotos: permite seleccionar imágenes existentes.

Los textos configurados son:

- “Permite que Botánica acceda a tus fotos para analizar plantas.”
- “Permite que Botánica tome fotos de plantas para analizarlas.”

La aplicación solicita el permiso de cámara únicamente cuando el usuario pulsa “Tomar foto”.

## Calidad recomendada de las fotografías

- Usa luz natural uniforme.
- Encadra hojas visibles y el área afectada.
- Evita fondos, movimiento y reflejos que oculten los detalles.
- Incluye varias partes de la planta si es necesario.
- Añade una vista cercana y otra general cuando esté disponible.
- Evita fotos borrosas, muy oscuras o recortadas.

Una fotografía no permite confirmar enfermedades internas, infecciones, infestaciones pequeñas o daños sin señales visibles.

## Seguridad y producción

Este proyecto está preparado para desarrollo local. Antes de exponer el servidor a Internet se debe añadir:

- Autenticación o autorización.
- Límite de solicitudes por usuario e IP.
- Validación estricta de tamaño y contenido real de la imagen.
- Origen CORS restringido al dominio de la app.
- Registro seguro sin datos personales o imágenes.
- Gestión de secretos mediante un proveedor de producción.
- Límites de cuota y facturación en Google AI.
- HTTPS y almacenamiento temporal controlado si se conserva información.
- Monitoreo de errores y tiempos de respuesta.

Nunca envíes `GEMINI_API_KEY` a la aplicación React Native ni la incluyas en [src/app/index.tsx](src/app/index.tsx), `.env` o repositorios públicos.

## Errores frecuentes

### `Configura GEMINI_API_KEY en el servidor de análisis.`

La clave no está definida en la terminal que ejecutó `npm run analysis:server`. Define `$env:GEMINI_API_KEY` y reinicia el servidor.

### `La foto está lista. Para identificar la especie...`

No existe `EXPO_PUBLIC_PLANT_ANALYSIS_URL` o Expo no ha vuelto a cargar `.env`. Crea el archivo, reinicia Expo y vuelve a probar.

### La aplicación no puede conectarse desde Expo Go

- Usa la dirección IPv4 del equipo, no `localhost`.
- Mantén teléfono y equipo en la misma red.
- Permite Node.js en el firewall para redes privadas.
- Comprueba que el servidor responda en `/health`.
- Reinicia Expo después de modificar `.env`.

### `Usa una imagen JPG, PNG o WebP.`

El servidor recibió un tipo MIME no admitido. Vuelve a elegir la imagen desde la cámara o galería.

### `La imagen supera el tamaño permitido.`

La solicitud supera el límite de 18 MiB. Usa una imagen de menor resolución o calidad.

### El proveedor responde con error

- Revisa que la clave sea válida y tenga acceso al modelo.
- Comprueba cuotas y facturación del proyecto de Google AI.
- Verifica que `GEMINI_MODEL` tenga un nombre compatible.
- Revisa la salida de la terminal del servidor.

## Limitaciones

- La precisión depende de la calidad de la fotografía y de las señales visibles.
- La identificación puede ser incierta o incorrecta.
- Los síntomas visuales no confirman una enfermedad o plaga por sí solos.
- Las recomendaciones no reemplazan la evaluación de un especialista.
- El servidor local no incluye autenticación ni protección de producción.
- El proyecto requiere conexión a Internet y consumo de cuota de Gemini.
- La disponibilidad del modelo externo puede cambiar.

Ante síntomas graves, propagación rápida o dudas sobre tratamientos, consulta con un profesional fitosanitario antes de aplicar productos.

## Desarrollo

Para revisar errores de TypeScript y estilo:

```powershell
npm run lint
```

VS Code puede recomendar la extensión oficial `expo.vscode-expo-tools` mediante `.vscode/extensions.json`.

## Licencia

El proyecto conserva la licencia MIT incluida en [LICENSE](LICENSE). La licencia corresponde al archivo template de Expo sobre el que se construyó la aplicación.
