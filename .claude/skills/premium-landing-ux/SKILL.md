---
name: premium-landing-ux
description: Coordina el trabajo de diseño y frontend en este proyecto — el sitio comercial del estudio. Úsala cuando haya que crear o modificar una sección, una página, una demo del portfolio o cualquier cosa visual. Ordena qué leer, en qué orden usar las skills externas y qué verificar antes de dar algo por terminado.
---

# premium-landing-ux

Esta skill **no repite** el contenido de las skills externas. Las ordena y agrega
las reglas propias de este repositorio.

---

## 1. Antes de escribir una sola línea

Leé, en este orden:

1. `docs/PROJECT_STATE.md` — dónde quedó el trabajo y cuál es la próxima acción
2. `docs/DESIGN_SYSTEM.md` — la dirección artística, que es **la fuente de verdad**
3. `docs/UX_CHECKLIST.md` — lo que hay que cumplir
4. `docs/EXTERNAL_SKILLS.md` — qué skills hay y cuándo usar cada una

Después inspeccioná lo que ya existe. **Preservá el lenguaje visual.** Si algo te
parece mejorable, primero entendé por qué está así: casi todo lo raro en este
repo tiene un comentario que lo explica.

---

## 2. Orden operativo

```
1. ui-ux-pro-max          → investigar direcciones, paletas, tipografías
2. frontend-design        → decidir la dirección artística y criticar la primera versión
3. implementar            → con las reglas de este proyecto (sección 3)
4. webapp-testing         → correrlo de verdad y mirarlo
5. web-design-guidelines  → auditar UI/UX
6. web-quality-skills     → rendimiento, accesibilidad, SEO
7. corregir
8. segunda verificación
9. actualizar docs + Engram
```

No aceptes automáticamente lo que recomienda `ui-ux-pro-max`. Elegí **una** sola
dirección coherente y anotala en `docs/DESIGN_SYSTEM.md`.

---

## 3. Reglas propias del proyecto

### Arquitectura

- Astro + TypeScript estricto + Tailwind v4. **No** cambiar de framework para
  aprovechar una skill.
- Componentes `.astro` por defecto. Islas de JavaScript nativo sólo cuando
  aporten valor real. **Nada de React**: hoy no hay un solo componente que lo
  justifique.
- Salida estática. Sin base de datos, sin auth, sin CMS, sin servidor.
- Nada de imágenes remotas ni fuentes desde CDN: `astro.config.mjs` tiene
  `domains: []` y las fuentes vienen de `node_modules`.

### Configuración comercial

Precios, contacto, dominio, IDs de medición y textos legales viven **sólo** en
`src/config/site.ts`. Hay tests unitarios que fallan si los escribís a mano en un
componente. Si falta un dato, agregalo a `PENDIENTES` y usá un placeholder
evidente.

### Diseño

- Los tokens van en el `@theme` de `src/styles/global.css`, nunca en el componente.
- **Medí el contraste antes de usar un color nuevo.** El acento es
  `vermilion-600` (5.67:1), no el 500 (4.08:1, insuficiente).
- Un solo gradiente en todo el sitio: la iluminación del hero. No agregues otro.
- Los radios están escalonados a propósito. No los uniformes.

### Movimiento

- Sólo `opacity` y `transform`.
- `prefers-reduced-motion` desactiva todo y deja el contenido completo.
- El contenido nunca depende de una animación para existir.
- **Todo script que scrollee debe usar `behavior: 'instant'`**: el sitio tiene
  `scroll-behavior: smooth` y un `scrollTo` normal nunca llega al destino.

### Los cuatro mundos

El portfolio prueba que podemos diseñar para mundos distintos. Si tocás uno,
mirá la tabla comparativa de `docs/DESIGN_SYSTEM.md` §6: **la diferencia
estructural con los otros tres es el producto**. Cambiar sólo el color arruina el
argumento.

Las maquetas del hero se maquetan a un lienzo fijo (1280×800 y 390×780) y se
escalan por JS. Los estilos base son la versión móvil; el bloque
`@container (min-width: 30rem)` es la de escritorio.

### Honestidad

**Nunca** inventes clientes, testimonios, métricas, años de experiencia, premios,
certificaciones ni logos. Hay un test que falla si aparecen. Todo ejemplo lleva
el rótulo "Proyecto conceptual" visible.

Prohibido el relleno de agencia: "llevamos tu negocio al próximo nivel",
"soluciones digitales innovadoras", "transformamos ideas en experiencias",
"resultados garantizados".

### Idioma

Español rioplatense (voseo) en todo lo visible. Los comentarios del código
también, para que el próximo agente lea un solo idioma.

---

## 4. Verificación obligatoria

No des nada por terminado sin esto:

```bash
npm run verify
```

```bash
npx playwright test
```

```bash
node scripts/shots.mjs
```

Y después **mirá las capturas**. `.shots/` tiene cada página a 360, 390, 768 y
1440. Criticá jerarquía, equilibrio, tipografía, espacios, contraste y
movimiento. Corregí. Repetí.

Para las maquetas del hero:

```bash
node scripts/shot-panels.mjs
```

### Trampa conocida de las capturas

Los reveals usan `IntersectionObserver`. Una captura `fullPage` **no scrollea**,
así que todo lo que está bajo el fold sale en blanco. Los scripts de este repo ya
hacen la pasada de scroll; si escribís uno nuevo, copiá ese bloque.

---

## 5. Al terminar

1. Actualizá `docs/PROJECT_STATE.md`: fase, hecho, pendiente, próxima acción exacta
2. Si cambió el lenguaje visual, actualizá `docs/DESIGN_SYSTEM.md`
3. Guardá las decisiones en Engram con `mem_save`
4. Antes de cerrar, `mem_session_summary`

Si te queda poco margen: no empieces algo grande, dejá el proyecto compilando,
corré lo que puedas verificar y escribí la próxima acción exacta.
