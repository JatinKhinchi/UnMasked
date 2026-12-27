import * as THREE from 'three';

// Fine object-space grain so cloth, skin, hide and metal are not flat single colours.
export const grain = <T extends THREE.Material>(m: T, scale: number, amount: number) => {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vObj;
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float g = n3(vObj*${scale.toFixed(1)})*0.6 + n3(vObj*${(scale * 3.7).toFixed(1)})*0.4;
diffuseColor.rgb *= 1.0 + ${amount.toFixed(3)} * (g - 0.5) * 2.0;`);
  };
  m.customProgramCacheKey = () => `grain-${scale}-${amount}`;
  return m;
};

export const matte = grain(new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.82, metalness: 0.02, side: THREE.DoubleSide}), 90, 0.16);
export const metal = grain(new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.34, metalness: 0.72, side: THREE.DoubleSide, envMapIntensity: 1.3}), 45, 0.2);
