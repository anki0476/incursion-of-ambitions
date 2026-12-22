import * as T from 'three'
import {V,radius as R} from 'orbit'
import {random as rand} from 'studio'

// Value noise in local 3D coordinates so the cloud bands have no longitude seam.
const noise=`
float hash(vec3 p){
  p=fract(p*.1031);p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec2 b=vec2(0,1);
  return mix(mix(mix(hash(i),hash(i+b.yxx),f.x),mix(hash(i+b.xyx),hash(i+b.yyx),f.x),f.y),
    mix(mix(hash(i+b.xxy),hash(i+b.yxy),f.x),mix(hash(i+b.xyy),hash(i+1.),f.x),f.y),f.z);
}
float fbm(vec3 p){
  return noise3(p)*.5+noise3(p*2.04)*.26+noise3(p*4.21)*.14+noise3(p*8.52)*.07+noise3(p*17.12)*.03;
}`
function skyShell(parent,r,uniforms,frag,inside=false,add=false){
  const m=new T.ShaderMaterial({uniforms,
    depthWrite:false,transparent:true,side:inside?T.BackSide:T.FrontSide,
    blending:add?T.AdditiveBlending:T.NormalBlending,
    vertexShader:`varying vec3 sphere,point,n;
    void main(){
      point=(modelMatrix*vec4(position,1.)).xyz;
      sphere=position;
      n=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
    }`,
    fragmentShader:`varying vec3 sphere,point,n;${noise}
    uniform float t,fade,shield;
    uniform vec3 tint;
    void main(){
      vec3 local=normalize(sphere),eye=normalize(cameraPosition-point);
      float facing=abs(dot(eye,normalize(n)));
      ${frag}
    }`})
  const obj=new T.Mesh(new T.SphereGeometry(r,76,48),m)
  parent.add(obj)
  return obj
}
// The exposed mantle brightens as the wave arrives and cools to broken slag.
export function mantle(root){
  const hot={heat:{value:0},clock:{value:0}}
  function surface(core){
    return new T.ShaderMaterial({
      uniforms:hot,side:T.DoubleSide,vertexColors:!core,
      vertexShader:`varying vec3 p,grade;
      void main(){
        p=position;grade=${core?'vec3(2.35,1.04,.14)':'color'};
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader:`varying vec3 p,grade;
      uniform float heat,clock;
      ${noise}
      void main(){
        vec3 local=p${core?'*1.46+vec3(0.,-.43*clock,.31*clock)':'*3.63'};
        float coal=fbm(local);
        float cracks=pow(1.-smoothstep(.0,.127,abs(coal-.5)),2.);
        float fire=smoothstep(.33,.62,coal);
        float energy=(.16+fire*.77+cracks*.42)*heat;
        vec3 dark=vec3(.027,.014,.026)*(.46+1.7*coal);
        vec3 c=dark+grade*vec3(1.48,.78*energy,.49*energy)*energy;
        gl_FragColor=vec4(c,1.);
      }`
    })
  }
  root.userData.lava=surface(false)
  const heart=new T.Mesh(new T.IcosahedronGeometry(R*.748,5),surface(true))
  root.add(heart)
  return (age,visible,glow)=>{
    hot.heat.value=glow
    hot.clock.value=age
    heart.visible=visible&&age>0&&age<3.92
    heart.scale.setScalar(Math.max(.01,1-Math.max(0,age-1.64)**1.6*.27))
  }
}
export function skies(stage,vista=false){
  const sky=skyShell(stage,152,{},`
    vec3 d=-eye;
    float m=fbm(d*9.31+5.1);
    float dust=fbm(d*26.+m*1.06);
    float lane=exp(-pow(abs(d.y+.33-d.x*.45+(m-.5)*.37)*6.,2.));
    vec3 col=vec3(.001,.002,.011)+vec3(.005,.01,.044)*dust;
    col+=lane*pow(dust,2.)*(.4+m)*mix(vec3(.16,.052,.32),vec3(.017,.147,.36),smoothstep(.28,.73,m));
    ${vista?`
      float hills=fbm(d*vec3(10.,52.,8.)+dust*1.6);
      float horizon=exp(-abs(d.y+.105+.11*(hills-.5))*8.7);
      float glow=exp(-abs(d.x+.317)*2.21);
      col+=vec3(.51,.103,.025)*glow*horizon*1.91;
      col+=vec3(.155,.059,.084)*horizon*(.46+hills);
      col+=vec3(.039,.103,.182)*(.72-.48*m);
      col+=vec3(.254,.122,.105)*smoothstep(.5,.72,hills)*horizon;
    `:`
    vec3 offset=d-normalize(vec3(.434,-.129,-1.));
    float sun=length(offset);
    col+=vec3(1.,.65,.34)*(.0023/(sun*sun+.0028)+.19*exp(-sun*20.)+2.54*(1.-smoothstep(.016,.017,sun)));
    col+=vec3(.09,.048,.036)*exp(-abs(offset.y)*330.-abs(offset.x)*7.);
    `}
    gl_FragColor=vec4(col,1.);
  `,true)
  sky.material.transparent=false;sky.renderOrder=-30
  const stars=[],colors=[]
  for(let j=0;j<9900;j++){
    const a=rand()*Math.PI*2,y=rand()*2-1,h=Math.sqrt(1-y*y),r=61+rand()*44
    stars.push(r*h*Math.cos(a),r*y,r*h*Math.sin(a))
    const power=.08+rand()**5*2.65
    colors.push(power*(.6+.62*rand()),power*.82,power*(.69+rand()))
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(stars,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const points=new T.Points(g,new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexColors:true,
    vertexShader:`varying vec3 c;
      void main(){
        c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=1.55+color.r*1.78;
      }`,
    fragmentShader:`varying vec3 c;void main(){
      float r=length(gl_PointCoord-.5);
      gl_FragColor=vec4(c,exp(-r*r*26.));
    }`}))
  points.renderOrder=-5;stage.add(points)
}
export function atmosphere(root,tint){
  const u={t:{value:0},tint:{value:tint},fade:{value:1},shield:{value:0}}
  const rim=skyShell(root,R*1.137,u,`
    float outer=pow(smoothstep(0.,.47,facing),3.);
    float sun=.18+.84*smoothstep(-.59,1.,dot(normalize(n),normalize(vec3(1.,.92,-.12))));
    gl_FragColor=vec4(mix(tint,vec3(.04,1.,.91),shield),outer*(sun+shield*.65)*fade);
  `,true,true)
  const air=skyShell(root,R*1.045,u,`
    float horizon=pow(1.-facing,2.74);
    float light=.28+.76*smoothstep(-.49,.92,dot(normalize(n),normalize(vec3(.7,1.,.38))));
    vec3 p=local*vec3(3.22,7.14,3.22);
    float wind=fbm(p+2.);
    p.y+=1.86*wind;
    float cloud=smoothstep(.523,.699,wind*.37+.63*fbm(p*1.95+t*.062));
    cloud*=.21+.79*noise3(p*16.);
    cloud*=.67+.54*wind;
    vec3 color=mix(vec3(.67,.81,1.),vec3(1.,.89,.87),wind)*light;
    color=color*(.008+cloud*1.17)+tint*(.021+1.72*horizon)*light;
    gl_FragColor=vec4(color,fade);
  `,false,true)
  const guard=skyShell(root,R*1.186,u,`
    float bands=.5+.5*cos(local.y*162.-t*4.);
    float shine=pow(1.-facing,2.3)+.38*pow(bands,12.);
    gl_FragColor=vec4(.08,.94,1.,shield*(.058+shine*.74));
  `,false,true)
  return (time,fade,shield)=>{
    u.t.value=time;u.fade.value=fade;u.shield.value=shield
    guard.visible=shield>.001
    air.visible=rim.visible=fade>.01
    air.rotation.y=time*.061
  }
}
