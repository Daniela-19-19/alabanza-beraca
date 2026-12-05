# Alabanza Beraca 2026

Cancionero y programación de cultos del equipo de alabanza para el Campamento Beraca 2026.

- **Canciones:** letra, tono, acordes (con transpositor), BPM, notas y links de YouTube/Spotify, filtradas por Adoración, Alabanza, Especial y Ministración.
- **Cultos:** cada culto con fecha, hora, quién dirige y su lista ordenada de canciones (con tono propio y notas por canción), modo presentación y "Copiar lista" para WhatsApp.
- Funciona en celular, iPad y computador. Cualquiera con el link puede ver; solo los correos autorizados pueden editar (inicio de sesión con Google).

## Estructura

| Archivo | Para qué |
|---|---|
| `index.html` | La página |
| `css/estilos.css` | Diseño |
| `js/app.js` | Funcionamiento |
| `js/config.js` | Configuración de Firebase y correo de la administradora |
| `js/firebase.js` | Conexión con la base de datos en línea |
| `js/cancionero.js` | Canciones iniciales (del "Cancionero Beraca 2026") |
| `firestore.rules` | Reglas de seguridad para pegar en Firebase |

## Formato de acordes

```
Verso 1:
G        D
Tu mereces gloria y honra
```
o dentro de la letra: `[G]Grande es [D]Dios`.

## Editores

- La administradora se define en `js/config.js` (`admin`) y en `firestore.rules`.
- Los demás editores se agregan desde la página: entrar con Google → botón **Editores**. No hace falta tocar código.
