# Informe Técnico: Arquitectura y Seguridad de VaultKey

**Fecha:** 8 de abril de 2026
**Asunto:** Análisis estructural y de seguridad del gestor de contraseñas VaultKey
**Audiencia:** Desarrolladores Junior / Estudiantes de Ingeniería de Software

---

## 1. Introducción y Propósito
VaultKey es un sistema de gestión de credenciales diseñado con una arquitectura cliente-servidor moderna. Su objetivo primordial es permitir a los usuarios almacenar contraseñas de forma segura, garantizando que solo el propietario de la cuenta pueda visualizarlas, incluso si la base de datos llegara a verse comprometida.

## 2. Estructura del Programa (Arquitectura)
La aplicación utiliza un patrón **Full-Stack JavaScript**, dividido en dos grandes componentes:

### A. Frontend (Interfaz de Usuario)
- **Tecnología:** HTML5, CSS3 y **JavaScript "Vanilla"**.
  - *¿Qué significa "Vanilla"?*: Se refiere al uso de JavaScript puro y nativo, sin depender de librerías externas (como jQuery) o frameworks complejos (como React o Vue). Es la base fundamental del lenguaje funcionando directamente en el navegador.
- **Función:** Es la cara visible. Gestiona la entrada de datos, las peticiones al servidor y la visualización dinámica de la bóveda usando las **APIs del navegador**.
  - *¿Qué es una API del navegador?*: Son herramientas y comandos integrados en el navegador (como Chrome o Firefox) que permiten a los programadores realizar tareas complejas fácilmente. Por ejemplo: la API para guardar datos localmente o la API para actualizar el contenido de la página sin recargarla.

### B. Backend (Servidor y Lógica de Negocio)
- **Tecnología:** Node.js con el framework **Express**.
- **Función:** Actúa como el cerebro del sistema. Recibe las credenciales, valida la identidad del usuario y se comunica con la base de datos de forma segura.

## 3. Lenguaje de Programación
Todo el proyecto está escrito en **JavaScript**.
- **Por qué JavaScript?** Permite una comunicación fluida entre el cliente (navegador) y el servidor usando el mismo lenguaje, facilitando el intercambio de datos en formato JSON.

## 4. Gestión de Datos (Base de Datos)
Para el almacenamiento de información, VaultKey utiliza **MongoDB**, una base de datos NoSQL basada en documentos.
- **Mongoose:** Se utiliza como intermediario (ODM) para definir "esquemas" que aseguran que los datos guardados sigan una estructura coherente (por ejemplo: que siempre haya un usuario y una contraseña antes de guardar).

## 5. Implementación de Seguridad
La seguridad en VaultKey se divide en tres capas fundamentales:

### A. Autenticación (JWT - JSON Web Tokens)
Cuando inicias sesión, el servidor te entrega un "token" (como un pase VIP digital). Este token se guarda en tu navegador y se envía en cada petición para demostrar que eres tú sin tener que enviar tu contraseña constantemente.

### B. Hashing y el concepto de "Sal" (Salt)
Para la contraseña maestra, no basta con guardarla de forma segura; usamos **Hashing**.

- **¿Qué es el Hashing?**: Es un proceso matemático que toma un texto (tu contraseña) y lo convierte en una cadena de caracteres única e irreversible. A diferencia de la encriptación, el hashing es de "una sola vía": puedes convertir "Hola123" en "xyz789", pero no hay forma de volver de "xyz789" a "Hola123".
- **¿Qué es la "Sal" (Salt)?**: Imagina que dos usuarios eligen la misma contraseña: "123456". Sin sal, ambos tendrían el mismo hash en la base de datos. Un atacante podría identificar esto fácilmente. La **Sal** es un trozo de datos aleatorios que se añade a la contraseña *antes* de pasarla por el algoritmo de hash. 
  - **Efecto:** Cada usuario tiene una "Sal" distinta, por lo que incluso con la misma contraseña, sus hashes finales serán totalmente diferentes. Esto protege contra ataques masivos de diccionarios pre-calculados (Rainbow Tables).

### C. Encriptación de la Bóveda, AES e "IV"
Aquí es donde protegemos las contraseñas que guardas (Facebook, Gmail, etc.) usando el estándar **AES-256**.

- **¿Qué es el IV (Vector de Inicialización)?**: El IV es a la encriptación lo que la Sal es al hashing. Es un valor aleatorio y único que se utiliza al inicio del proceso de cifrado.
  - **Propósito:** Si encriptas la palabra "Secreto" dos veces con la misma clave pero sin IV, el resultado sería idéntico. Esto daría pistas a un hacker sobre patrones en tus datos. Al usar un **IV** diferente cada vez, la palabra "Secreto" se convertirá en un resultado (ciphertext) completamente distinto en cada ocasión, haciendo que el sistema sea muchísimo más robusto.

---

## 6. Informe de Métodos de Encriptación (Guía para Desarrolladores)

### ¿Qué es AES?
El **Advanced Encryption Standard** es un cifrado simétrico. "Simétrico" significa que se usa la misma clave tanto para cerrar (encriptar) como para abrir (desencriptar) la información. Es el mismo estándar que utiliza el gobierno de los EE.UU. para proteger información clasificada.

### Comparativa: Hashing vs. Encriptación
Es vital entender esta diferencia:
1.  **Hashing (BCrypt):** Es de una sola vía. Se usa para tu contraseña de entrada. Si alguien roba la base de datos, no puede saber tu contraseña, solo verá la huella.
2.  **Encriptación (AES):** Es de dos vías. Se usa para las contraseñas que guardas (Facebok, Gmail, etc.), ya que el programa necesita poder mostrártelas de nuevo.

---

## 7. Resumen para Principiantes
Si estás empezando, piensa en VaultKey como una **caja fuerte inteligente**:
1.  **La Llave Maestra (Tu Login):** No se guarda la llave, se guarda una foto de la cerradura (Hash).
2.  **El Contenido (Tus Passwords):** Cada papel dentro de la caja está escrito en un idioma secreto que solo el servidor entiende (AES).
3.  **El Guardián (JWT):** Una vez que entras, recibes un carnet temporal para moverte por la aplicación sin volver a usar la llave.

---

> [!TIP]
> **Recomendación Word:** Para convertir este informe a un documento de Word (.docx) perfecto, simplemente copia el contenido anterior y pégalo en Word. El formato Markdown se adaptará automáticamente manteniendo la jerarquía de títulos y el estilo profesional.

---
*Informe generado para el desarrollo seguro de aplicaciones con VaultKey.*
