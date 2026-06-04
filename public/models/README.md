# 3D models for the story engine

Put your hero **GLB** here (served at `/models/...`):

```
public/models/robot.glb   ← hero character for 3d-story
```

You can also keep a copy in `assets/models/` for Blender, but the **web app loads from `public/models/`**.

Original download location found: `assets/models/robot.glb` (copied to public for the browser).

## URL in the app

Files in `public/` are served from the site root:

```
/models/your-model.glb
```

## Required format

Use **`.glb`** (recommended) or **`.gltf`** for React Three Fiber.

If Pixabay gave you `.fbx`, `.obj`, or `.zip`:

1. Import into [Blender](https://www.blender.org/)
2. File → Export → **glTF 2.0 (.glb)**
3. Save here as `public/models/your-model.glb`

## Example layout

```
public/models/
  robot.glb          ← hero character
  tree.glb
  island.glb
```

After adding a file, tell the agent the **exact filename** (e.g. `robot.glb`) to wire it into the scene.
