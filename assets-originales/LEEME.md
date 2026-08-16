# Poné acá las diez imágenes generadas

Este directorio guarda los **originales** de las imágenes generadas para las
cuatro demos conceptuales. No se publican tal cual: los procesa

```bash
node scripts/procesar-assets-locales.mjs
```

que genera AVIF y WebP en los anchos que cada pieza necesita y los deja en
`public/demos/<demo>/`.

## Nombres esperados

La extensión puede ser `.jpg`, `.jpeg`, `.png` o `.webp`.

| Archivo             | Qué es                                  | Demo  |
| ------------------- | --------------------------------------- | ----- |
| `mora-desayuno`     | Café + croissant + pastelería           | Mora  |
| `mora-interior`     | Interior cálido del local               | Mora  |
| `mora-tostada`      | Tostada de palta + café                 | Mora  |
| `mora-torta`        | Porción de torta + café                 | Mora  |
| `filo-salon`        | Interior oscuro de la barbería          | Filo  |
| `filo-corte`        | Corte con tijera                        | Filo  |
| `filo-afeitado`     | Afeitado clásico                        | Filo  |
| `elena-retrato`     | Retrato editorial de la autora          | Elena |
| `nodal-estructura2` | Estructura metálica                     | Nodal |
| `nodal-equipo`      | Equipo técnico revisando una estructura | Nodal |

## Por qué no se versionan

Los originales pesan y sólo hacen falta para regenerar. Lo que va al
repositorio y a producción son los derivados de `public/demos/`.
