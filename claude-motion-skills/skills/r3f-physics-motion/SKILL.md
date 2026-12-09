---
name: r3f-physics-motion
description: Build 3D physics-driven motion (falling, bouncing, colliding, stacking, domino and shatter-like shots) with React Three Fiber + @react-three/rapier, as an interactive web scene or as frames for a video (inside Remotion via @remotion/three, deterministic). Use when the user wants 3D objects that fall/collide/react, a physics shot for a reel, product objects dropping into frame, or mentions React Three Fiber, R3F, Rapier or react-three-rapier.
---

# 3D physics motion with React Three Rapier

`@react-three/rapier` wraps the Rapier physics engine for React Three Fiber. Objects become `<RigidBody>`s; gravity and collisions do the animation, which looks more physical than hand-keyed motion.

## Setup
```bash
npm install three @react-three/fiber @react-three/drei @react-three/rapier
```
For a video, start from a Remotion project (`remotion:remotion-create`) and add `@remotion/three`.

## Core pattern
```tsx
import { Canvas } from "@react-three/fiber";
import { Physics, RigidBody, CuboidCollider } from "@react-three/rapier";

export function Scene() {
  return (
    <Canvas shadows camera={{ position: [0, 4, 10], fov: 40 }}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} castShadow />
      <Physics gravity={[0, -9.81, 0]}>
        {[...Array(12)].map((_, i) => (
          <RigidBody key={i} position={[(i % 4) - 1.5, 4 + i * 0.6, 0]} restitution={0.4} friction={0.7} colliders="cuboid">
            <mesh castShadow><boxGeometry args={[0.6, 0.6, 0.6]} /><meshStandardMaterial color="#FF5A36" /></mesh>
          </RigidBody>
        ))}
        <RigidBody type="fixed"><CuboidCollider args={[20, 0.1, 20]} position={[0, -0.1, 0]} /></RigidBody>
      </Physics>
    </Canvas>
  );
}
```
Key props: `type` (`dynamic` | `fixed` | `kinematicPosition`), `colliders` (`cuboid` | `ball` | `hull` | `trimesh`), `restitution` (bounce), `friction`, `linearDamping`, `mass`. Push things with a ref: `ref.current.applyImpulse({x:0,y:5,z:0}, true)`.

## Rendering to video (deterministic)
Real-time physics is not frame-exact, so a render would differ from the preview. For video:
- In Remotion, use `<ThreeCanvas>` from `@remotion/three` and drive physics from the frame: `<Physics paused timeStep={1/fps}>` and step the world manually on each frame from a fixed start, **or** simulate once up front and cache transforms per frame, then play them back.
- Simplest reliable route: pre-simulate in a small script with `@dimforge/rapier3d-compat` (same engine), store `[frame] → {position, rotation}` per body in JSON, then in Remotion set each mesh's transform from `useCurrentFrame()`. This is fully deterministic and renders identically.
- Use `audio-beat-sync` to time impulses / drops to downbeats.

## Look
Avoid the default grey-box look: pick a palette (2 object colours + floor), soft shadows (`<ContactShadows>` from drei), an `<Environment preset="city" />` for reflections, and a slow camera dolly. Vertical 1080x1920: set camera fov 50 and keep objects in the middle 80%.

## Deliver
Interactive: a Vite/Next page or a published artifact. Video: an MP4 rendered with `remotion:remotion-render`. Say which route you took and why.
