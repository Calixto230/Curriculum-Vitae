# CV web de Calixto Zavala

Curriculum interactivo orientado a reclutadores, desarrollado exclusivamente con HTML, CSS y JavaScript. No requiere Node.js, paquetes ni proceso de compilacion.

## Tecnologias

- HTML5 semantico
- CSS responsive y animaciones
- JavaScript sin dependencias
- GitHub Actions y GitHub Pages para publicacion

## Abrir localmente

Abre el archivo `public/index.html` directamente en el navegador.

```text
public/index.html
```

Tambien puedes usar cualquier servidor local para archivos estaticos, pero no es obligatorio.

## Publicar en GitHub Pages

1. Crea un repositorio vacio en GitHub.
2. Agrega el repositorio como remoto:

```bash
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin master
```

3. En GitHub, abre `Settings > Pages`.
4. En `Build and deployment`, selecciona `GitHub Actions`.
5. Abre la pestana `Actions` y espera a que termine `Deploy CV to GitHub Pages`.

Cada cambio enviado a `main` o `master` vuelve a publicar el sitio automaticamente.

## Estructura

```text
public/
  assets/
    cv-calixto-zavala.pdf
    hero-calm-workspace.png
  data/
    cv.js
  app.js
  index.html
  styles.css
```

## Editar el CV

- Contenido profesional: `public/data/cv.js`
- Estructura de la pagina: `public/index.html`
- Diseno y responsive: `public/styles.css`
- Interacciones: `public/app.js`

> Todo el contenido dentro de `public`, incluidos el correo, telefono y PDF, sera visible publicamente en GitHub Pages.
