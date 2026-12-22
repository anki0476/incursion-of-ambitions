import * as T from 'three'
import {mat} from 'kit'
import {noise} from 'forms'
const clock={value:0},night={value:0},colours=new Map()
export function tide(t,dark){clock.value=t;night.value=dark}
export function surface(color){
 if(colours.has(color))return colours.get(color)
 const m=mat(color,{side:T.DoubleSide,roughness:.36})
 m.onBeforeCompile=s=>{
   s.uniforms.clock=clock;s.uniforms.night=night
   s.vertexShader='varying vec3 site;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 spot=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      spot=instanceMatrix*spot;
    #endif
    site=(modelMatrix*spot).xyz;
    #include <project_vertex>`)
   s.fragmentShader='varying vec3 site; uniform float clock,night;\n'+noise+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 p=site.xz;
    float t=clock*.46;
    vec2 q=p+vec2(sin(p.y*2.4+t),cos(p.x*3.8-t))*.081;
    vec2 drift=vec2(t*.13,t*.06);
    float caustic=abs(valueN(q*4.+drift)-valueN(q*3.37-drift));
    float glint=valueN(q*vec2(2.3,13.)-drift*1.4);
    float wave=smoothstep(.57,.917,glint+.09*sin(q.x*8.+q.y*15.+t));
    float flow=sin(14.*q.y+7.*q.x+glint*3.+t);
    float deep=fleck(q*1.12+drift*.77);
    vec3 tint=mix(vec3(.016,.204,.225),vec3(.105,.663,.527),deep);
    float ripple=0.;
    for(int j=0;j<3;j++){
      vec2 tile=mod(q+float(j)*vec2(1.37,2.17),4.21)-2.105;
      float k=fract(t*.54+.34*float(j));
      float r=length(tile)-.65*k;
      ripple+=.32*(1.-smoothstep(.006,.024,abs(r)))*sin(k*3.14);
    }
    outgoingLight=mix(outgoingLight,tint*(.394+.722*deep),.439)*(1.-night*.47);
    outgoingLight+=vec3(.51,.943,.899)*(.044*(1.-smoothstep(.004,.058,caustic))+
      wave*(.33+.198*flow)+ripple+.064*deep)*(1.-.486*night);
    #include <opaque_fragment>`)
 }
 colours.set(color,m)
 return m
}
