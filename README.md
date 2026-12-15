# TaskFlow — Gestor de Tareas (Proyecto Integrador 4)

Aplicación web SPA (Single Page Application) para la gestión personal de tareas con autenticación de usuarios, persistencia en tiempo real en la nube, envío de resúmenes por correo electrónico mediante AWS SES a través de una función serverless, suite de pruebas automatizadas y despliegue en Vercel.

## URL de producción

- **Producción (Vercel):** https://proyecto-m4-two.vercel.app
- **Repositorio (GitHub):** https://github.com/Caterinacoaloa/Proyecto-M4

---

## Tecnologías principales

- **Frontend:** React 19, TypeScript, Vite, React Router DOM
- **Estilos:** CSS puro *mobile-first* con Flexbox y CSS Grid
- **Autenticación y Base de Datos:** Firebase Authentication (Email/Password + Google) y Cloud Firestore (`onSnapshot`)
- **Backend Serverless / Email:** Vercel Functions (`api/send-summary.ts`) + AWS SDK v3 (`@aws-sdk/client-ses`)
- **Testing:** Vitest, React Testing Library, `@testing-library/jest-dom`, `jsdom`

---

## Decisiones arquitectónicas

El proyecto está organizado por **capas de responsabilidad** para separar la interfaz de usuario de la lógica de negocio y de las integraciones externas:

```text
Proyecto-M4/
├─ api/                    # Vercel Serverless Functions (acceso seguro a AWS SES)
│  └─ send-summary.ts
├─ src/
│  ├─ components/          # Componentes de UI reutilizables (TodoForm, TodoList, TodoItem, Navbar, EmailSummaryButton)
│  ├─ features/            # Lógica de dominio (AuthContext, helpers de estadísticas y filtrado)
│  ├─ hooks/               # Custom hooks (useAuth, useTasks con limpieza de suscripción)
│  ├─ pages/               # Vistas principales (LoginPage, RegisterPage, TasksPage)
│  ├─ routes/              # Enrutamiento SPA y protección de rutas (ProtectedRoute, PublicOnlyRoute)
│  ├─ services/            # Integraciones externas (firebase.ts, authService.ts, tasksService.ts, emailService.ts)
│  ├─ types/               # Contratos e interfaces TypeScript compartidas
│  └─ utils/               # Validaciones, formateo de fechas y traducción de errores de Firebase
├─ tests/
│  ├─ unit/                # Tests unitarios de helpers y validadores
│  └─ components/          # Tests de componentes con mocks de servicios externos
├─ firestore.rules         # Reglas de seguridad de Cloud Firestore por userId
├─ vercel.json             # Rewrite de SPA para soportar recarga directa en rutas privadas
├─ .env.example            # Plantilla de variables de entorno sin secretos
└─ .gitignore              # Excluye .env y archivos locales sensibles
```

### Decisiones clave

1. **Desacoplamiento de Firebase:** `authService.ts` y `tasksService.ts` traducen los objetos propios del SDK de Firebase (`User`, `Timestamp`) a tipos propios del dominio (`AuthUser`, `Task`). De esta forma, ni los componentes ni los tests dependen directamente de la estructura interna de Firebase.
2. **Sincronización y orden de tareas:** `useTasks` se suscribe a Firestore con `onSnapshot` filtrado por `userId` y limpia la suscripción al desmontar. El orden manual, las fechas de vencimiento y la prioridad se guardan en Firestore; los modos de ordenamiento se calculan en memoria para evitar índices compuestos adicionales.
3. **Protección de rutas sin parpadeos:** `AuthContext` mantiene un estado `loading` inicial en `true` hasta que `onAuthStateChanged` resuelve la sesión persistida. `ProtectedRoute` espera a que `loading` sea `false` antes de decidir si redirige a `/login`.
4. **Seguridad en Firestore (`firestore.rules`):** Las reglas validan que `request.auth != null` y que `request.auth.uid` coincida con `userId` en lecturas, creaciones, actualizaciones y eliminaciones.
5. **Seguridad de credenciales AWS:** Las claves de AWS nunca llegan al navegador (no llevan el prefijo `VITE_`). El frontend realiza un `POST` a `/api/send-summary` y la función serverless ejecuta `SendEmailCommand` desde el servidor de Vercel.

---

## Flujo de envío de emails (AWS SES + Vercel Functions)

1. El usuario autenticado hace clic en **"Enviar resumen por email"** en `TasksPage`.
2. `EmailSummaryButton` llama a `sendTasksSummaryEmail()` en `src/services/emailService.ts`.
3. El frontend obtiene el token actual de Firebase y envía `POST /api/send-summary` con el token en `Authorization: Bearer ...` y el email destinatario.
4. La función serverless `api/send-summary.ts` (ejecutada en Node.js en Vercel):
   - Verifica que el método sea `POST`.
   - Valida el ID token de Firebase con `jose`, comprobando su audiencia e issuer.
   - Usa `google-auth-library` y la cuenta de servicio exclusivamente para consultar Firestore desde el servidor.
   - Comprueba que el email destinatario coincida con el email asociado al usuario autenticado.
   - Lee las tareas desde Firestore y mantiene el filtrado por el `userId` del usuario autenticado.
   - Lee `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` y `AWS_SES_FROM_EMAIL` desde `process.env`.
   - Construye el contenido HTML y texto plano escapando caracteres especiales.
   - Envía el correo mediante `@aws-sdk/client-ses` (`SESClient` + `SendEmailCommand`).
   - Si SES rechaza el envío por una identidad no verificada, solicita la verificación con `VerifyEmailIdentityCommand` y la UI permite reenviarla; después de confirmar el enlace, el usuario vuelve a pulsar enviar.
5. La UI muestra un estado de carga mientras espera la respuesta y notifica éxito o error al usuario.

> **Nota sobre AWS SES Sandbox:** Si tu cuenta está en *Sandbox*, el remitente y cada destinatario deben verificarse en esa región. La función solicita el email de verificación; cada persona debe abrir el mensaje de AWS y confirmar el enlace. Para enviar a destinatarios sin verificación individual, solicitá acceso de producción a AWS SES.

## Funcionalidades extra

- **Filtros:** ver todas las tareas, solo pendientes o solo completadas.
- **Orden manual:** arrastrar las tareas para persistir su posición en Firestore. Se habilita con el filtro "Todas" y orden "Manual"; también se puede usar el teclado en el control de arrastre.
- **Prioridad y vencimiento:** cada tarea permite indicar prioridad alta, media o baja y una fecha de vencimiento opcional. Se puede ordenar por prioridad o por fecha de vencimiento.

---

## Instalación y ejecución local

### 1. Clonar e instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Copiá `.env.example` a `.env` y completá tus credenciales reales:

```bash
cp .env.example .env
```

#### Variables necesarias

**Frontend (requieren prefijo `VITE_`):**
- `VITE_FIREBASE_API_KEY`: API Key del proyecto Firebase
- `VITE_FIREBASE_AUTH_DOMAIN`: Dominio de Auth (`tu-proyecto.firebaseapp.com`)
- `VITE_FIREBASE_PROJECT_ID`: ID del proyecto Firebase
- `VITE_FIREBASE_STORAGE_BUCKET`: Bucket de almacenamiento
- `VITE_FIREBASE_MESSAGING_SENDER_ID`: ID de mensajería
- `VITE_FIREBASE_APP_ID`: App ID de la aplicación web en Firebase

**Backend Serverless (sin prefijo `VITE_`, solo disponibles en Vercel / servidor):**
- `AWS_REGION`: Región de AWS SES (ej. `us-east-1`)
- `AWS_ACCESS_KEY_ID`: Access Key de IAM con permisos `ses:SendEmail` y `ses:VerifyEmailIdentity`
- `AWS_SECRET_ACCESS_KEY`: Secret Key de IAM
- `AWS_SES_FROM_EMAIL`: Dirección de correo verificada en AWS SES
- `FIREBASE_SERVICE_ACCOUNT_JSON`: JSON completo de una cuenta de servicio de Firebase, usado por el servidor para consultar Firestore y para identificar el proyecto de autenticación

### 3. Configurar Firebase

1. En Firebase Console, habilitá **Authentication** con los proveedores **Email/Contraseña** y **Google**.
2. Creá una base de datos **Cloud Firestore**.
3. Copiá el contenido de [`firestore.rules`](./firestore.rules) en la pestaña **Reglas** de Firestore y publicalo.

### 4. Scripts disponibles

- `npm run dev` — Inicia el servidor de desarrollo de Vite (solo frontend).
- `npx vercel dev` — Inicia frontend + función serverless `/api/send-summary` localmente leyendo `.env`.
- `npm run test` — Ejecuta la suite de pruebas unitarias y de componentes con Vitest.
- `npm run build` — Verifica tipos con TypeScript (`tsc -b`) y genera el build de producción.
- `npm run lint` — Ejecuta el linter (`oxlint`).

---

## Deploy en Vercel

1. Subí el repositorio a GitHub verificando que `.env` **no** haya sido trackeado (`git status`).
2. Importá el repositorio en [Vercel](https://vercel.com).
3. En **Project Settings → Environment Variables**, cargá todas las variables definidas en `.env.example` (las `VITE_FIREBASE_*` y las `AWS_*`).
4. Desplegá y verificá en producción el flujo completo: registro/login, CRUD en tiempo real, recarga directa de `/tasks` y envío de email con AWS SES.

---

## Uso de Inteligencia Artificial en el desarrollo

Durante el desarrollo se utilizó un asistente de IA como apoyo técnico bajo supervisión directa, priorizando la comprensión de cada capa antes de avanzar al siguiente hito.

### Cómo se integró y en qué situaciones fue más efectiva

- **Arquitectura inicial y separación de capas:** Ayudó a definir el flujo de los 9 hitos y la distribución de responsabilidades (`services/`, `hooks/`, `features/`, `components/`, `routes/`, `api/`) antes de escribir la lógica de UI.
- **Manejo de errores y casos borde:** Fue muy útil para detectar problemas reales de integración, como el parpadeo en `ProtectedRoute` mientras `onAuthStateChanged` resuelve la sesión, el uso de `vercel.json` para rewrites de SPA, y el ordenamiento en memoria de `tasksService.ts` para no depender de índices compuestos manuales en Firestore.
- **Testing con mocks:** Permitió estructurar tests unitarios y de componentes siguiendo el patrón *Arrange–Act–Assert* aislando los servicios externos mediante `vi.mock` y `vi.spyOn`.

### Ejemplos de prompts utilizados y decisiones tomadas

1. **Prompt sobre arquitectura y alcance:**
   > *"Te paso las consignas del Proyecto Integrador 4. Ayudame a organizar el desarrollo por hitos, explicando qué hace cada capa y proponiendo opciones antes de decidir."*
   - **Decisión:** Adoptar CSS puro *mobile-first* con Flexbox/Grid para mantener foco en fundamentos sin complejidad extra de configuración, incluir autenticación con Email + Google, y usar `api/` como carpeta estándar de Vercel Functions.
2. **Prompt sobre seguridad y Firebase:**
   > *"Cómo asegurar que las credenciales de AWS no se filtren al frontend y que cada usuario solo acceda a sus propias tareas en Firestore."*
   - **Decisión:** Separar estrictamente variables `VITE_*` (cliente) de variables sin prefijo (servidor), validar el token Firebase en `api/send-summary.ts` y versionar `firestore.rules` en el repositorio.
3. **Prompt sobre diagnóstico de integraciones:**
   > *"La app funciona, pero Google muestra un error genérico y el envío devuelve sesión inválida. Indicame cómo diferenciar dominio no autorizado, proveedor deshabilitado y verificación incorrecta del token."*
   - **Decisión:** Traducir los códigos `auth/unauthorized-domain` y `auth/operation-not-allowed`, y reemplazar la verificación de token de Google OAuth por la verificación específica de ID tokens de Firebase con audiencia e issuer.

### Buenas prácticas descubiertas

- Nunca confiar en una única capa de seguridad: validar tanto en el formulario del cliente como en las reglas de Firestore y en la función serverless.
- Encapsular los SDK externos en servicios propios (`authService`, `tasksService`) simplifica drásticamente el tipado con TypeScript y facilita el testing con mocks.
- Documentar los pasos y revisar el build (`tsc -b && vite build`) y los tests (`npm run test`) después de cada bloque de cambios evita acumular deuda técnica.
- Verificar el comportamiento real en producción ayuda a distinguir un error de aplicación de uno de configuración externa, por ejemplo dominios autorizados, proveedores de Auth, reglas de Firestore o sandbox de AWS SES.
