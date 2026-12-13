// Compatibility shim for @shadergradient/react on modern three.
//
// @shadergradient/react 2.4.20 was built against three ~r150. Its shaders
// #include seven ShaderChunks that three 0.187 no longer ships, so WebGLProgram
// throws "Can not resolve #include <...>" before any frame can render.
//
// We register the canonical r150 implementations into three's ShaderChunk table
// at runtime. This runs once, is idempotent, and never overwrites a chunk that
// the installed three already provides.
import * as THREE from "three";
import {THREE_R150_CHUNKS} from "./threeChunks";

const table = THREE.ShaderChunk as unknown as Record<string, string>;

for (const [name, source] of Object.entries(THREE_R150_CHUNKS)) {
  if (!table[name]) {
    table[name] = source;
  }
}

export const THREE_COMPAT_CHUNKS = Object.keys(THREE_R150_CHUNKS);
