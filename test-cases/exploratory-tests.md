# Pruebas Exploratorias Automatizadas - NutriApp

Basado en la exploración realizada en http://localhost:3001 usando Playwright MCP.

## TC_EXP_001: Inicio de Sesión Exitoso

**Categoría:** Funcionalidad  
**Prioridad:** Alta  
**Precondiciones:**  
- La aplicación está ejecutándose en http://localhost:3001  
- Credenciales de prueba disponibles: test@nutriapp.com / nutriapp123  

**Pasos de Prueba:**  
1. Navegar a http://localhost:3001  
2. Hacer clic en el enlace "Go to Login"  
3. Ingresar "test@nutriapp.com" en el campo de email  
4. Ingresar "nutriapp123" en el campo de contraseña  
5. Hacer clic en el botón "Iniciar sesión"  

**Resultado Esperado:**  
- El usuario es redirigido a /dishes  
- Se muestra la página de recetas con lista de platillos  
- No hay mensajes de error  

**Resultado Obtenido:** Exitoso - Redirigió a /dishes  

## TC_EXP_002: Visualización de Detalles de Platillo

**Categoría:** Funcionalidad  
**Prioridad:** Media  
**Precondiciones:**  
- Usuario logueado y en /dishes  

**Pasos de Prueba:**  
1. Desde /dishes, hacer clic en "Ver" del primer platillo ("Ensalada de Quinoa y Aguacate")  
2. Verificar que se carga la página de detalles  

**Resultado Esperado:**  
- Se muestra la imagen del platillo  
- Se muestra el título, descripción y pasos de preparación  
- Información de tiempo y calorías visible  

**Resultado Obtenido:** Exitoso - Página de detalles cargada correctamente  

## TC_EXP_003: Intento de Agregar Nuevo Platillo

**Categoría:** Funcionalidad  
**Prioridad:** Media  
**Precondiciones:**  
- Usuario logueado  

**Pasos de Prueba:**  
1. Desde /dishes, hacer clic en "+ Agregar Platillo"  
2. Llenar el formulario:  
   - Nombre: "Test Dish"  
   - Descripción: "A test dish for exploratory testing"  
   - Marcar "Preparación rápida"  
   - Min. preparación: 10  
   - Min. cocción: 20  
   - Calorías: 300  
   - URL imagen: "https://example.com/image.jpg"  
   - Paso 1: "Mix ingredients"  
3. Hacer clic en "Guardar"  

**Resultado Esperado:**  
- El platillo se guarda y se redirige a /dishes  
- El nuevo platillo aparece en la lista  

**Resultado Obtenido:** Fallido - El formulario no se envió, permaneció en /dishes/new. Posible validación faltante o error en el backend.  

## TC_EXP_004: Navegación entre Páginas

**Categoría:** Navegación  
**Prioridad:** Baja  
**Precondiciones:**  
- Usuario en cualquier página  

**Pasos de Prueba:**  
1. Usar navegación del navegador (atrás/adelante)  
2. Hacer clic en enlaces de navegación ("Recetas")  

**Resultado Esperado:**  
- Navegación funciona correctamente  
- URLs cambian apropiadamente  

**Resultado Obtenido:** Parcial - Navegación hacia atrás funcionó, pero timeout en navegación directa a /dishes.  

## Observaciones Generales

- La aplicación es una app de nutrición con gestión de recetas (platillos)  
- Funcionalidades principales: login, ver recetas, agregar/editar recetas  
- Interfaz en español  
- Usa Next.js  
- Credenciales de prueba funcionan para login  
- Agregar receta parece tener issues (no guarda)  
- No se exploraron: registro de usuario, edición de recetas existentes, eliminación, logout completo  

## Recomendaciones

- Investigar por qué el formulario de agregar platillo no guarda  
- Probar con URLs de imagen válidas  
- Explorar más funcionalidades como registro y eliminación  
- Verificar validaciones del formulario  
- Probar en diferentes navegadores/dispositivos