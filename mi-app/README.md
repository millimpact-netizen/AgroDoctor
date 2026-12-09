# AgroDoctor

## Ficha de entrega

- **Integrantes:** Mateo Lucero y Anthony Espinosa.
- **Nombre de la aplicación:** AgroDoctor.
- **Categoría:** aplicación móvil de apoyo a la agricultura sostenible.
- **Problemática social:** Los pequeños agricultores pueden perder cosechas e ingresos cuando detectan tarde señales de plagas o enfermedades. La falta de orientación también puede llevar al uso innecesario de pesticidas. AgroDoctor busca facilitar una primera revisión visual de las plantas y promover decisiones de cuidado más informadas, protegiendo la economía familiar rural y contribuyendo a una producción de alimentos más sostenible.

## Resumen funcional para evaluación

- **Arquitectura:** aplicación móvil Expo/React Native, servidor local Node.js y análisis visual con Gemini.
- **Entrada:** fotografía de una planta tomada con la cámara o elegida desde la galería.
- **Proceso:** la app envía la imagen al servidor local, que solicita a Gemini un análisis estructurado.
- **Salida comprobable:** identificación probable, confianza, señales visibles, posibles plagas, cuidados recomendados y limitaciones.
- **Límite importante:** el resultado es orientativo; no confirma enfermedades ni sustituye a un especialista.

## Funcionalidades completadas

- Captura de una foto con la cámara o selección desde la galería.
- Envío de la imagen a un servidor local de análisis con Gemini Vision.
- Reporte en español con identificación probable de la planta, nivel de confianza, señales visibles de salud, síntomas, posibles plagas, cuidados generales, cuidados especiales y limitaciones del análisis.
- Manejo de errores al abrir cámara o galería, y bloqueo de esos controles mientras se procesa un análisis.
- Interfaz organizada en componentes para el escáner, selector de imágenes y reporte.

El resultado es una orientación visual, no un diagnóstico confirmado. La identificación de una enfermedad específica, tratamientos ecológicos validados y alertas geográficas para otros agricultores son objetivos futuros, no funcionalidades implementadas actualmente.

## Demostración rápida

1. Inicia el servidor de análisis y Expo siguiendo los pasos de abajo.
2. En la app, toma o selecciona una fotografía de una planta y pulsa **Analizar planta**.
3. Comprueba que el reporte muestre la identificación probable, el nivel de confianza, las observaciones y los cuidados sugeridos.

## Requisitos

- Node.js y npm.
- Una clave de Google AI Studio para ejecutar el análisis con Gemini.

## Instalación y configuración

Desde una terminal, entra a la carpeta de la aplicación e instala las dependencias:

```powershell
cd mi-app
npm install
```

En `mi-app/.env`, configura la URL del servidor de análisis. El archivo debe contener esta línea, sin la clave de Gemini:

```env
EXPO_PUBLIC_PLANT_ANALYSIS_URL=http://localhost:8787/analyze
```

La clave de Gemini se configura solo en la terminal del servidor; no la escribas en `.env`, en una variable `EXPO_PUBLIC_` ni en archivos que vayas a subir a GitHub.

## Cómo iniciar la aplicación

1. Abre una terminal en `mi-app`, configura la clave y arranca el servidor de análisis:

   ```powershell
   $env:GEMINI_API_KEY="TU_CLAVE_DE_GOOGLE_AI_STUDIO"
   npm run analysis:server
   ```

   Deja esta terminal abierta. El servidor escucha en el puerto `8787` por defecto.

2. Abre una segunda terminal en `mi-app` y arranca Expo:

   ```powershell
   npm start
   ```

3. Para abrir la app, escanea el código QR con Expo Go o usa las opciones que muestra Expo en la terminal. Puedes pulsar `w` para abrir la versión web o `a` para usar un emulador Android configurado.

En un teléfono físico, `localhost` apunta al propio teléfono. Cambia la URL del archivo `.env` para usar la dirección IP local de la computadora, manteniendo el puerto `8787` y la ruta `/analyze`. El teléfono y la computadora deben estar conectados a la misma red. Reinicia Expo después de cambiar `.env`.

## Notas de seguridad y alcance

El servidor incluido está pensado para desarrollo local. Antes de publicarlo, se deben añadir autenticación, límites de uso y otras medidas de seguridad. Las observaciones de salud se basan únicamente en lo visible en la foto y no sustituyen la evaluación de un especialista agrícola.
