import {useLayoutEffect, useMemo} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {W, H} from './const';

const frag = (W: number, H: number) => `
uniform sampler2D tColor; uniform sampler2D tDepth; uniform float near; uniform float far; uniform float focus; uniform float aperture; uniform float exposure; uniform vec3 tint;
varying vec2 vUv;
float dist(vec2 uv){float d=texture2D(tDepth,uv).x; return (near*far)/(far-d*(far-near));}
float coc(float z){return clamp((abs(z-focus)/max(z,0.1))*aperture,0.0,14.0);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
void main(){
  vec2 px=1.0/vec2(${W}.0,${H}.0);
  float zc=dist(vUv); float rc=coc(zc);
  vec3 sum=texture2D(tColor,vUv).rgb; float wsum=1.0;
  if(rc>0.6){
    for(int i=1;i<28;i++){
      float t=float(i); float r=sqrt(t/28.0)*rc; float a=t*2.39996;
      vec2 uv=vUv+vec2(cos(a),sin(a))*r*px;
      float zs=dist(uv); float w=(zs<zc-0.5)?clamp(coc(zs)/max(r,1.0),0.0,1.0):1.0;
      sum+=texture2D(tColor,uv).rgb*w; wsum+=w;
    }
  }
  vec3 col=sum/wsum;
  vec3 glow=vec3(0.0);
  for(int i=0;i<16;i++){float t=float(i)+0.5; float a=t*2.39996; vec3 s=texture2D(tColor,vUv+vec2(cos(a),sin(a))*sqrt(t/16.0)*34.0*px).rgb; glow+=max(s-1.0,0.0);}
  col+=glow*0.028;
  col=aces(col*exposure*tint);
  col=pow(col,vec3(1.0/2.2));
  vec2 q=vUv-0.5; col*=1.0-dot(q,q)*0.55;
  col+=(fract(sin(dot(vUv,vec2(12.9898,78.233)))*43758.5453)-0.5)/160.0;
  gl_FragColor=vec4(col,1.0);
}`;

export const Post: React.FC<{focus: number; aperture: number; exposure?: number; tint?: [number, number, number]; w?: number; h?: number}> = ({focus, aperture, exposure = 1, tint = [1, 1, 1], w: pw = W, h: ph = H}) => {
  const {gl, scene, camera} = useThree();
  const res = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(pw, ph, {type: THREE.HalfFloatType, samples: 4});
    rt.depthTexture = new THREE.DepthTexture(pw, ph, THREE.UnsignedIntType);
    const mat = new THREE.ShaderMaterial({
      uniforms: {tColor: {value: rt.texture}, tDepth: {value: rt.depthTexture}, near: {value: 0.1}, far: {value: 1000}, focus: {value: 10}, aperture: {value: 4}, exposure: {value: 1}, tint: {value: new THREE.Vector3(1, 1, 1)}},
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.0,1.0);}',
      fragmentShader: frag(pw, ph), depthTest: false, depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    quad.frustumCulled = false;
    const qs = new THREE.Scene(); qs.add(quad);
    return {rt, mat, qs, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)};
  }, []);
  useLayoutEffect(() => {
    const u = res.mat.uniforms;
    u.focus.value = focus; u.aperture.value = aperture; u.exposure.value = exposure; u.tint.value.set(...tint);
  });
  useFrame(() => {
    const c = camera as THREE.PerspectiveCamera;
    res.mat.uniforms.near.value = c.near; res.mat.uniforms.far.value = c.far;
    gl.setRenderTarget(res.rt); gl.clear(); gl.render(scene, camera);
    gl.setRenderTarget(null); gl.render(res.qs, res.cam);
  }, 1);
  return null;
};
