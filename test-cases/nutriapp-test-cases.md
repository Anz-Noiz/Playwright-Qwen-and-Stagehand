# NutriApp QA Test Cases

## Application Overview

NutriApp es una aplicación de nutrición que permite a los usuarios autenticarse, navegar por una lista de recetas (platillos), ver detalles de cada receta y (teóricamente) crear/editar/eliminar platillos. La interfaz principal muestra un encabezado con el logo, un enlace "Recetas" y un botón de "Logout". Desde la página de recetas el usuario puede ver, editar o eliminar entradas individuales y acceder a un formulario de creación de nuevos platillos.

## Modules Discovered

- Authentication (Login/Logout)
- Recetas Dashboard (lista de platillos)
- Dish Detail (vista de receta)
- Add/Edit Dish Form
- Navigation (header links)

## Test Cases

### Authentication

#### TC-AUTH-001

**Title:** Login con credenciales válidas

**Module:** Authentication

**Preconditions:** Usuario en la página de login.

**Test Steps:**
1. Navegar a http://localhost:3001/login.
2. Introducir email `test@nutriapp.com` en el campo de email.
3. Introducir `nutriapp123` en el campo de contraseña.
4. Hacer clic en "Iniciar sesión".

**Expected Result:**
- Se redirige a /dishes.
- Se muestran sugerencias de platillos.

**Priority:** High

**Test Type:** Functional

**Notes:** Básico de saneamiento.

#### TC-AUTH-002

**Title:** Login con contraseña inválida

**Module:** Authentication

**Preconditions:** Usuario en la página de login.

**Test Steps:**
1. Navegar a la misma url.
2. Email válido, contraseña incorrecta.
3. Hacer clic en "Iniciar sesión".

**Expected Result:**
- Mensaje de error indicando credenciales inválidas.
- No se navega fuera de /login.

**Priority:** High

**Test Type:** Negative

#### TC-AUTH-003

**Title:** Login con campos vacíos

**Module:** Authentication

**Preconditions:** Usuario en login.

**Test Steps:**
1. Intentar enviar el formulario sin completar email y/o contraseña.

**Expected Result:**
- Validaciones de campo obligatorios.
- Botón deshabilitado o error inline.

**Priority:** Medium

**Test Type:** Validation

#### TC-AUTH-004

**Title:** Logout desde cualquier página

**Module:** Authentication / Navigation

**Preconditions:** Usuario autenticado.

**Test Steps:**
1. Hacer clic en el botón "Logout" del encabezado.

**Expected Result:**
- Sesión finalizada.
- Redirección a /login.

**Priority:** High

**Test Type:** Functional

#### TC-AUTH-005

**Title:** Navegación sin iniciar sesión

**Module:** Authentication

**Preconditions:** Usuario sin autenticar.

**Test Steps:**
1. Intentar acceder a /dishes directamente.

**Expected Result:**
- Redirección a /login o bloqueo.

**Priority:** Medium

**Test Type:** Edge Case

---

### Recetas Dashboard

#### TC-DASH-001

**Title:** Visualizar lista de platillos

**Module:** Recetas Dashboard

**Preconditions:** Usuario autenticado.

**Test Steps:**
1. Navegar a /dishes.

**Expected Result:**
- Se muestra un listado de recetas con imagen, título, descripción corta y botones "Ver", "Editar", "Eliminar".

**Priority:** High

**Test Type:** UI

#### TC-DASH-002

**Title:** Filtrar tabla (si aplica)

**Module:** Recetas Dashboard

**Preconditions:** Usuario en /dishes con múltiples entradas.

**Test Steps:**
1. Escribir texto en barra de búsqueda o aplicar filtro.

**Expected Result:**
- Sólo se muestran filas coincidentes.

**Priority:** Medium

**Test Type:** Functional / Search

#### TC-DASH-003

**Title:** Paginación de la lista (si aplica)

**Module:** Recetas Dashboard

**Preconditions:** Más de una página de resultados.

**Test Steps:**
1. Avanzar y retroceder entre páginas.

**Expected Result:**
- Contenido cambia correctamente.

**Priority:** Low

**Test Type:** Functional

#### TC-DASH-004

**Title:** Navegar al detalle desde la lista

**Module:** Recetas Dashboard

**Preconditions:** Lista visible.

**Test Steps:**
1. Hacer clic en el enlace "Ver" del primer platillo.

**Expected Result:**
- Se carga la página de detalles correspondiente.

**Priority:** High

**Test Type:** Navigation

#### TC-DASH-005

**Title:** Eliminar platillo con confirmación

**Module:** Recetas Dashboard

**Preconditions:** Usuario autenticado con al menos un platillo.

**Test Steps:**
1. Hacer clic en "Eliminar" junto a un platillo.
2. Confirmar la acción.

**Expected Result:**
- El platillo desaparece de la lista.
- Mensaje de éxito.

**Priority:** High

**Test Type:** CRUD / Negative (cancel deletion)

#### TC-DASH-006

**Title:** Cancelar eliminación de platillo

**Module:** Recetas Dashboard

**Preconditions:** Igual que anterior.

**Test Steps:**
1. Click en eliminar y luego cancelar.

**Expected Result:**
- Ningún cambio en la lista.

**Priority:** Medium

**Test Type:** Edge Case

---

### Dish Detail

#### TC-DETAIL-001

**Title:** Ver contenido completo del platillo

**Module:** Dish Detail

**Preconditions:** Usuario llega desde la lista.

**Test Steps:**
1. Acceder a /dishes/{id}/view.

**Expected Result:**
- Imagen grande, título, descripción detallada, pasos de preparación, calorías y tiempo.

**Priority:** High

**Test Type:** UI

#### TC-DETAIL-002

**Title:** Navegar hacia atrás desde detalle

**Module:** Dish Detail

**Preconditions:** Envista detalle.

**Test Steps:**
1. Usar el botón de retroceso del navegador o enlace de regreso.

**Expected Result:**
- Volver a /dishes.

**Priority:** Medium

**Test Type:** Navigation

#### TC-DETAIL-003

**Title:** Intentar acceder a detalle inválido

**Module:** Dish Detail

**Preconditions:** Ninguna.

**Test Steps:**
1. Navegar a /dishes/999/view (id inexistente).

**Expected Result:**
- Error 404 o mensaje de "platillo no encontrado".

**Priority:** Low

**Test Type:** Negative

---

### Add/Edit Dish Form

#### TC-FORM-001

**Title:** Agregar platillo válido

**Module:** Add/Edit Dish

**Preconditions:** Usuario autenticado.

**Test Steps:**
1. Ir a /dishes/new.
2. Completar todos los campos válidos.
3. Hacer clic en "Guardar".

**Expected Result:**
- Redirección a /dishes.
- Nuevo platillo aparece en la lista.

**Priority:** High

**Test Type:** CRUD / Positive

#### TC-FORM-002

**Title:** Crear platillo con campos requeridos faltantes

**Module:** Add/Edit Dish

**Preconditions:** En el formulario.

**Test Steps:**
1. Dejar el campo "Nombre" vacío.
2. Intentar guardar.

**Expected Result:**
- Mensaje de validación junto al nombre.
- No se guarda.

**Priority:** High

**Test Type:** Validation

#### TC-FORM-003

**Title:** URL de imagen inválida

**Module:** Add/Edit Dish

**Preconditions:** En formulario.

**Test Steps:**
1. Introducir texto no URL en el campo "URL de imagen".
2. Guardar.

**Expected Result:**
- Mensaje de error de formato.

**Priority:** Medium

**Test Type:** Negative

#### TC-FORM-004

**Title:** Editar platillo existente

**Module:** Add/Edit Dish

**Preconditions:** Al menos un platillo presente.

**Test Steps:**
1. Desde /dishes, hacer clic en "Editar" de un platillo.
2. Cambiar la descripción.
3. Guardar.

**Expected Result:**
- Cambios reflejados en la lista y en el detalle.

**Priority:** Medium

**Test Type:** CRUD

#### TC-FORM-005

**Title:** Validación de pasos de preparación vacíos

**Module:** Add/Edit Dish

**Preconditions:** En formulario.

**Test Steps:**
1. Añadir un paso en blanco.
2. Guardar.

**Expected Result:**
- Feedback de campo obligatorio.

**Priority:** Low

---

### Navigation

#### TC-NAV-001

**Title:** Uso de enlaces del encabezado

**Module:** Navigation

**Preconditions:** Cualquier página.

**Test Steps:**
1. Hacer clic en "Recetas" en el header.

**Expected Result:**
- Ir a /dishes.

**Priority:** Medium

**Test Type:** Functional

#### TC-NAV-002

**Title:** Uso del botón de retroceso del navegador

**Module:** Navigation

**Preconditions:** Navegación entre páginas completada.

**Test Steps:**
1. Ir a detalle de un platillo.
2. Presionar atrás.

**Expected Result:**
- Regresa a la lista.

**Priority:** Low

---

## Notes

- No se encontraron filtros avanzados ni paginación en la versión explorada; se incluyeron casos hipotéticos por si aparecen.
- El formulario de creación actualmente no guarda correctamente, lo cual requiere debugging en la aplicación.

