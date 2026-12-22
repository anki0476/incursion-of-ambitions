import * as T from 'three'

// Linear HDR buffers. Keep a depth texture for contact shading and lens falloff.
export function lens(renderer,camera) {
  if (!renderer.extensions.has('EXT_color_buffer_float')) {
    renderer.toneMapping=T.NeutralToneMapping
    return scene=>{ renderer.toneMapping=T.NeutralToneMapping; renderer.render(scene,camera) }
  }
  const hdr=new T.WebGLRenderTarget(1,1,{
    samples:matchMedia("(pointer: coarse)").matches||navigator.hardwareConcurrency<=4?0:2,type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  })
  const shader=new T.ShaderMaterial({
    depthWrite:false,depthTest:false,
    uniforms:{
      title:{value:0},jump:{value:new T.Vector4()},strike:{value:0},eclipse:{value:0},
      beauty:{value:hdr.texture},zBuffer:{value:hdr.depthTexture},focus:{value:20},
      size:{value:new T.Vector2()},nearFar:{value:new T.Vector2(camera.near,camera.far)},
      fov:{value:1},eye:{value:camera.matrixWorld},clock:{value:0},dusk:{value:0},park:{value:0}
    },
    vertexShader:`
      varying vec2 vUv;
      void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      varying vec2 vUv;
      uniform sampler2D beauty;
      uniform highp sampler2D zBuffer;
      uniform float focus, fov, clock, dusk, park;
      uniform mat4 eye;
      uniform vec4 jump;
      uniform float strike,eclipse,title;
      uniform vec2 size,nearFar;
      float depth(vec2 at) {
        float z=textureLod(zBuffer,at,0.).r;
        return nearFar.x*nearFar.y/mix(nearFar.y,nearFar.x,z);
      }
      vec3 pos(vec2 at) {
        float d=depth(at);
        return vec3((at-.5)*size/size.y*fov,-1.)*d;
      }
      float contactShade(vec2 uv,vec3 p) {
        vec3 dx=dFdx(p),dy=dFdy(p);
        float spacing=-p.z*fov/size.y;
        vec3 n=normalize(cross(dx,dy));
        if(abs(dx.z)+abs(dy.z)>spacing*4.)return 0.;
        vec2 rot=vec2(.84,.54);
        float amount=0.;
        for(int i=0;i<16;i++) {
          float s=(float(i)+.6)/16.;
          vec2 offset=rot*(.018+s*s*.91)*size.y/(-p.z*fov)/size;
          vec3 delta=pos(uv+offset)-p;
          float dist=length(delta)+.002;
          amount+=max(dot(n,delta)/dist-.095,0.)*(1.-smoothstep(.08,.96,dist));
          rot=mat2(-.737,.675,-.675,-.737)*rot;
        }
        return clamp(amount*.218,0.,.53);
      }
      void main() {
        vec3 p=pos(vUv);
        float z=-p.z;
        float farBlur=smoothstep(focus+4.,focus+18.,z);
        float nearBlur=1.-smoothstep(.32,.66,z/focus);
        float tilt=smoothstep(.307,.536,abs(vUv.y-.503));
        float level=clamp(tilt*.91+1.42*farBlur+1.64*nearBlur+log2(max(1.,size.y/1000.))*(.28+.54*farBlur),.0,1.94);
        if(title>.5)level*=.29;
        vec3 c=textureLod(beauty,vUv,level).rgb;
        float shade=contactShade(vUv,p)*(1.-farBlur*.94);
        c*=1.-shade*vec3(.98,1.15,.92);
        vec3 haze=max(textureLod(beauty,vUv,3.4).rgb-.52,0.)*.194+
                  max(textureLod(beauty,vUv,4.6).rgb-.435,0.)*.208+
                  max(textureLod(beauty,vUv,5.7).rgb-.34,0.)*.203;
        c+=haze*.641;
        // Low-frequency bounce from sand and water, fading to the edges.
        c+=textureLod(beauty,vUv,4.72).rgb*.054;
        c=mix(c,textureLod(beauty,vUv,1.59).rgb,.064);
        vec2 q=vUv-.5;
        c*=1.054-.42*dot(q,q);
        // Soft highlight shoulder with a little indigo in the shadow toe.
        c=max(c*vec3(.981,.967,.981),0.);
        c=mix(c,.63+.37*(1.-exp(-max(c-.63,0.)/.37)),step(.63,c));
        c=pow(c,vec3(1.042,1.044,1.018)) + vec3(.011,.008,.019)*(1.-c);
        if(park>.5){
          vec3 world=(eye*vec4(p,1.)).xyz;
          vec2 d=world.xz+world.y*vec2(.38,-.31);
          float rustle=sin(d.x*3.72+clock*.25+sin(d.y*6.17))+sin(d.y*2.21+sin(d.x*4.89)+clock*.22);
          float ray=sin(d.x*1.156+d.y*.583+.38*rustle)+cos(d.y*.668-d.x*.117);
          float mottled=smoothstep(.015,1.67,ray+.35*rustle);
          float daylight=1.-dusk;
          float fade=smoothstep(1.1,1.92,z/focus);
          vec3 tone=mix(vec3(.277,.439,.354),vec3(.017,.056,.103),dusk);
          c*=1.-.13*daylight+.28*daylight*mottled;
          c+=vec3(.108,.084,.041)*mottled*daylight*(1.-fade);
          c=mix(c,tone,fade*.56);
          c+=haze*(.13+.391*dusk);
          c=mix(vec3(dot(c,vec3(.221,.671,.108))),c,1.083);
          c=pow(max(c,vec3(0.)),vec3(1.053));
          float humidity=1.-smoothstep(.151,3.55,world.y+.22*rustle);
          c=mix(c,mix(vec3(.49,.647,.524),vec3(.052,.16,.199),dusk),humidity*(.057+.178*fade));
        }
        if(jump.w>.001){
          vec3 hit=(eye*vec4(p,1.)).xyz-jump.xyz;
          float falloff=exp(-dot(hit,hit)*.52);
          vec2 delta=(vUv-.5)*vec2(size.x/size.y,1.);
          float d=length(delta);
          float edge=smoothstep(.05,.78,d);
          vec3 duskColor=c*vec3(.22,.31,.55)*(1.-.66*edge);
          // The electric filaments share the scene's depth and bloom pass.
          vec4 raw=textureLod(beauty,vUv,0.);
          vec3 sparks=max(raw.rgb-vec3(.7,.84,1.),vec3(0.));
          vec3 light=vec3(.064,.32,.92)*falloff*(.21+strike*.67);
          vec3 bloom=haze*vec3(.17,.49,.98);
          c=mix(c,duskColor+light+bloom+sparks*.85,jump.w);
          // Charged avatar writes a separate matte in the HDR alpha channel.
          if(raw.a<.5)c=raw.rgb+.083*bloom;
          vec3 arc=(sparks*.92+bloom)*smoothstep(.12,1.,raw.b+haze.b-raw.r);
          c=mix(c,vec3(.003,.005,.022)+arc+vec3(.029,.072,.24)*exp(-d*12.),eclipse);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `
  })
  const pass=new T.Mesh(new T.PlaneGeometry(2,2),shader)
  pass.frustumCulled=false
  return (scene,focus)=>{
    const u=shader.uniforms
    renderer.getDrawingBufferSize(u.size.value)
    hdr.setSize(u.size.value.x,u.size.value.y)
    u.title.value=scene.userData.title?1:0
    u.focus.value=focus
    const jump=scene.userData.jump
    if(jump)u.jump.value.copy(jump.center)
    else u.jump.value.w=0
    u.strike.value=jump?.flash??0;u.eclipse.value=jump?.cut??0
    u.park.value=scene.userData.park?1:0;u.dusk.value=scene.userData.dusk||0;u.clock.value=scene.userData.clock||0
    u.fov.value=2*Math.tan(camera.fov*Math.PI/360)
    renderer.setRenderTarget(hdr)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(pass,camera)
  }
}
