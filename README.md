# EduMentor Hub - Frontend

SPA de la plataforma de tutorías académicas entre pares.
Angular 19 (Standalone Components), TypeScript, Reactive Forms e i18n con ngx-translate.

## Requisitos
- Node.js 20 LTS o 22 LTS (con npm)
- Backend en ejecución en http://localhost:8080
  (repositorio `dsw4-2026-equipo3-edumentor-backend`)

No hace falta instalar Angular CLI de forma global.

## Ejecución local
    npm install
    npm start

Abrir http://localhost:4200.

## Usuarios de prueba
| Rol | Correo | Contraseña |
|---|---|---|
| ESTUDIANTE | estudiante@ucr.ac.cr | Estudiante123* |
| TUTOR | tutor@ucr.ac.cr | Tutor123* |
| COORDINADOR | coordinador@ucr.ac.cr | Coordinador123* |

## Seguridad en el cliente
- `AuthService` guarda la sesión (token JWT y usuario) y expone el rol.
- Interceptor funcional que agrega `Authorization: Bearer <token>` a las peticiones a la API.
- Guardas funcionales: `authGuard` (requiere sesión), `roleGuard` (requiere rol, con `data: { roles: [...] }`) y `guestGuard` (solo sin sesión).
- El menú principal se filtra por rol (`src/app/core/nav/nav-items.ts`).

## Idiomas
Español e inglés, con selector en la barra superior.
Los textos están en `public/i18n/es.json` y `public/i18n/en.json`.

## Estructura
    src/app/core/      servicios, modelos, guardas, interceptores y navegación
    src/app/features/  pantallas por funcionalidad
    src/app/shared/    componentes reutilizables

## Estilos
La paleta vive en variables CSS definidas en `src/styles.scss`.
Reutilizar sus clases y variables para mantener un diseño coherente.

## Sesiones de tutoría

| Ruta | Rol | Qué hace |
|---|---|---|
| `/sesiones` | Todos | Listado según el rol (estudiante: las suyas; tutor: las que le piden; coordinador: todas) con filtro por estado y acciones |
| `/sesiones/nueva` | ESTUDIANTE | Formulario reactivo de reserva (materia, tutor, fecha, hora, duración, tema) |
| `/sesiones/:id` | Todos | Detalle, recursos y evaluación |

Acciones por rol y estado (reflejan la máquina de estados del backend; las reglas viven en `core/utils/sesion-reglas.ts`):

- TUTOR: aceptar o rechazar una SOLICITADA; iniciar una ACEPTADA; concluir una EN_CURSO; cancelar SOLICITADA o ACEPTADA.
- ESTUDIANTE: cancelar SOLICITADA o ACEPTADA; evaluar una CONCLUIDA (desde el detalle).
- Cancelar exige al menos 2 horas de anticipación (el botón se deshabilita y el backend lo valida de nuevo).

Endpoints usados: `GET/POST /sesiones`, `PATCH /sesiones/{id}/{aceptar|rechazar|cancelar|iniciar|concluir}`, `GET /materias`, `GET /disponibilidades` (de aquí salen los tutores que se pueden elegir).

Pruebas: `ng test` (`sesion-reglas.spec.ts` y `sesion.service.spec.ts`).

## Flujo de trabajo en Git
- Prohibido hacer commits directos a `main`.
- Una rama por funcionalidad (`feature/*`).
- Pull Request con al menos una aprobación de un compañero.
- Commits semánticos: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`.