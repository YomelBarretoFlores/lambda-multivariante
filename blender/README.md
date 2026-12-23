# Escenas 3D de la ruta
Adaptadas de `referencia/blender`. No hace falta instalar Blender: se usa el paquete `bpy`.

```bash
cd blender
alias b='uv run --no-project --python 3.13 --with bpy==5.3.1 --with opencv-python-headless python'
b mapa.py 56 32        # paisaje y coordenadas de las 16 paradas
b iconos.py 380 40     # objetos por tema y discos por unidad
uv run --no-project --with pillow python exportar.py
```
Los PNG quedan en `salida/` (fuera de Git) y los WebP en `app/public/img/ruta`.
