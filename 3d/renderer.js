// Atlas RGBA berulang. R batu aspal, G plester, B sambungan bata, A retakan.
function streetAtlas(n){
 const tex=new Uint8Array(n*n*4);
 let seed=157;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,grain=random(),fleck=random(),row=Math.floor(y*24/n);
  tex[i]=70+grain*90+(fleck>.94?75:0);
  tex[i+1]=114+grain*36+fleck*20;
  tex[i+2]=(y*24%n<n*.047||(x*10+n*.5*(row%2))%n<n*.023)?75:153+grain*42;
  tex[i+3]=255;
 }
 for(let line=0;line<5;line++){
  let x=random()*n,y=random()*n,a=random()*6.28;
  for(let j=0;j<n*.43;j++){
   tex[(((y|0)%n)*n+((x|0)%n))*4+3]=38;
   a+=(random()-.5)*.59;
   x=(n+x+Math.cos(a))%n;y=(n+y+Math.sin(a))%n;
  }
 }
 return tex;
}
function createRenderer(gl, canvas) {
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  attach(gl.VERTEX_SHADER, `
    attribute vec3 position, tint, normal;
    uniform float reflectPass;uniform vec4 solar;
    varying mediump vec3 surface; varying mediump float glass;
    
    uniform vec3 camera;
    uniform vec3 weather; uniform vec3 lens; uniform float aspect; uniform vec2 axis; varying highp vec3 world;
    varying lowp vec3 color;
    void main(){
      if(reflectPass>1.5){
        gl_Position=vec4(position.xy,.9999,1.);
        vec2 view=position.xy*vec2(aspect,1.)/lens.z;
        float front=lens.x+view.y*lens.y;
        world=vec3(front*axis.x+view.x*axis.y,view.y*lens.x-lens.y,front*axis.y-view.x*axis.x);
        color=vec3(0.);surface=vec3(0.);glass=0.;return;
      }
      vec3 p=position-camera;
      world=position;
      if(reflectPass<-.5){
        p.xz-=position.y*solar.xz*1.1;
        p.y=-.039-camera.y;
      }
      if(reflectPass>.5)p.y=-position.y-.1-camera.y;
      surface=normal;
      glass=step(.17,tint.b)*step(tint.r*1.36,tint.b)*step(.07,tint.r)*step(tint.b,.59)*step(2.1,position.y);
      p.xz=vec2(dot(p.xz,vec2(axis.y,-axis.x)),dot(p.xz,axis));
      float y=p.y*lens.x+p.z*lens.y;
      float z=p.z*lens.x-p.y*lens.y;
      gl_Position=vec4(p.x*lens.z/aspect,y*lens.z,z*1.003-.32,z);
      float day=weather.x, wet=weather.y, cloud=weather.z;
      vec3 ambient=mix(vec3(.24,.32,.51),vec3(1.,.99,.96),day)*(1.-cloud*.22);
      float key=max(0.,dot(normal,normalize(solar.xyz)));
      vec3 lit=tint*ambient*(.78+.16*normal.y+.38*key);
      lit+=tint*vec3(.47,.19,.035)*solar.w*key;
      lit+=tint*vec3(.03,.058,.12)*(1.-key);
      float glow=smoothstep(.78,1.,max(tint.r,tint.g));
      lit=mix(lit,tint,glow*(1.-day)*.88);
      vec3 fog=mix(vec3(.10,.15,.25),mix(vec3(.77,.89,.95),vec3(.5,.61,.69),cloud),day);
      fog=mix(fog,vec3(1.,.63,.39),solar.w*.53);
      color=mix(lit,fog,1.-exp(-.00029*max(z,0.)*max(z,0.)*(1.+wet)));
    }`);
  attach(gl.FRAGMENT_SHADER, `
    precision highp float; uniform vec4 lamp; uniform vec4 sunDir; uniform highp vec3 weather; uniform highp vec3 camera; uniform highp vec2 axis; varying highp vec3 world;
    varying lowp vec3 color;
    varying mediump vec3 surface; varying mediump float glass;
    uniform highp vec4 solar;uniform highp float reflectPass;uniform sampler2D reflections,materials;
    uniform vec4 beams[3]; uniform float detail;
    uniform vec3 viewport; uniform vec2 bulbs[4];
    float noise2(vec2 v){vec3 a=fract(vec3(v.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    void main(){
      if(reflectPass>1.5){
        vec3 sight=normalize(world);
        float altitude=max(0.,sight.y);
        vec3 horizon=mix(vec3(.11,.16,.27),vec3(.83,.90,.96),weather.x);
        horizon=mix(horizon,vec3(1.,.52,.25),solar.w*.9);
        vec3 zenith=mix(vec3(.018,.034,.106),vec3(.14,.45,.73),weather.x);
        vec3 sky=mix(horizon,zenith,smoothstep(-.035,.38,altitude));
        vec3 sun=normalize(vec3(solar.x,.055+weather.x*.044,.13));
        float radius=length(sight-sun);
        sky+=vec3(1.,.57,.24)*solar.w*(.54*exp(-radius*6.)+.92*(1.-smoothstep(.031,.037,radius)));
        sky=mix(sky,vec3(.34,.41,.50)*(.26+.74*weather.x),weather.z*.59);
        gl_FragColor=vec4(sky,1.);return;
      }
      if(reflectPass<-.5){gl_FragColor=vec4(.095,.117,.15,1.);return;}
      if(reflectPass>.5&&world.y<.07)discard;
      vec3 col=color;
      float dist=length(world-camera),night=1.-weather.x;
      float closeUp=1.-smoothstep(18.,69.,dist);
      if(abs(surface.y)<.3&&world.y>0.&&closeUp>0.){
        vec2 wall=vec2(dot(world.xz,vec2(surface.z,-surface.x)),world.y);
        vec2 tiles=wall/vec2(1.44,2.85);
        vec2 borders=abs(fract(tiles)-.5);
        float seam=smoothstep(.465,.496,max(borders.x,borders.y));
        if(glass>.7){
          float glow=step(.56,noise2(floor(tiles)));
          vec3 pane=mix(col,vec3(.22,.43,.57),weather.x*.25);
          pane+=vec3(.92,.56,.24)*glow*night*(.62+.32*fract(tiles.y));
          col=mix(col,pane*(1.-seam*.8),closeUp);
        }else{
          vec4 wallMap=texture2D(materials,wall*.16);
          col*=1.+closeUp*((wallMap.g-.56)*.44+(wallMap.b-.69)*.32-.09*seam);
        }
      }
if(abs(surface.y)<.25&&world.y>3.5&&closeUp>0.&&dist>4.){
 vec2 uv=vec2(dot(world.xz,vec2(surface.z,-surface.x))*.55,world.y*.32);
 vec2 cell=abs(fract(uv)-.5);
 float windowMask=(1.-smoothstep(.353,.38,cell.x))*(1.-smoothstep(.26,.28,cell.y));
 float random=noise2(floor(uv)+floor(world.xz*.03));
 float blinds=step(.14,fract(uv.y*12.));
 vec3 pane=mix(vec3(.025,.074,.11),vec3(.26,.43,.58),weather.x);
 pane+=vec3(1.,.64,.29)*night*step(.57,random)*(.32+.52*random)*(.76+.24*blinds);
 col=mix(col,pane,windowMask*closeUp*(1.-smoothstep(55.,80.,dist)));
}
      if(world.y<4.&&night>.04&&closeUp>0.){
        for(int i=0;i<4;i++){
          vec2 d=world.xz-bulbs[i];
          float power=max(0.,1.-dot(d,d)*.009);
          col+=vec3(1.,.56,.21)*power*power*night*(.31+weather.y*.16)*closeUp;
        }
      }
      if(world.y>3.&&world.y<7.&&night>.05){
        for(int i=0;i<4;i++){
         vec3 delta=world-vec3(bulbs[i].x,5.12,bulbs[i].y);
         col+=vec3(1.,.78,.43)*night/(.25+dot(delta,delta)*3.);
        }
      }
      if(abs(world.y+.034)<.001){
       col=mix(col,vec3(.12,.14,.18),.7);
      }
      if(abs(world.y+.05)<.002){
        vec2 ray=world.xz-camera.xz;
        ray=world.xz-lamp.xy; float forward=dot(ray,sunDir.xy);
        float lateral=abs(dot(ray,vec2(sunDir.y,-sunDir.x)));
        float beam=(1.-smoothstep(.45,1.,lateral/(.75+max(0.,forward)*.28)))*smoothstep(.2,4.,forward)*(1.-smoothstep(7.*lamp.z,27.*lamp.z,forward));
        col+=vec3(.31,.28,.19)*beam*lamp.w*(1.-weather.x);
        float puddle=smoothstep(.18,.9,sin(world.x*.9+world.z*.46)*cos(world.z*1.4));
        col=mix(col,col*.67+vec3(.15,.21,.28)*(.32+puddle),weather.y);
        float streak=pow(max(0.,sin(world.x*1.4+sin(world.z*.7)*.075)),12.);
        col+=weather.y*(1.-weather.x)*streak*vec3(.28,.19,.07)*puddle;
        if(viewport.z>.5&&reflectPass<.5){
          vec2 st=gl_FragCoord.xy/viewport.xy;
          st.y+=.009*(noise2(floor(world.xz*12.))-.5);
          vec3 reflection=texture2D(reflections,st).rgb;
          float fresnel=1.-clamp(abs(camera.y-world.y)/max(.1,dist),0.,1.);
          col=mix(col,reflection,weather.y*fresnel*(.24+.43*puddle));
        }
        vec4 grit=texture2D(materials,world.xz*.14);
        col*=1.+closeUp*((grit.r-.47)*.41-(1.-grit.a)*.58);
        if(night>.02&&dist<54.){
          for(int k=0;k<3;k++){
            vec2 delta=world.xz-beams[k].xy;
            vec2 aim=beams[k].zw;
            float along=dot(delta,aim);
            float width=abs(dot(delta,vec2(aim.y,-aim.x)));
            float spread=1.-smoothstep(.56,1.,width/(1.1+max(along,0.)*.23));
            float light=spread*smoothstep(1.,3.,along)*(1.-smoothstep(4.,16.,along));
            col+=vec3(.54,.47,.33)*light*night;
          }
        }
        vec2 uv=floor(world.xz*36.);
        col+=(noise2(uv)-.5)*.021;
        if(detail<1.5&&weather.y>.1){
          float bands=pow(max(0.,sin(world.x*.61+world.z*.34)),6.);
          col+=vec3(.07,.09,.12)*bands*weather.y;
        }
      }
      if(abs(world.y+.11)<.002){
        vec2 tile=abs(fract(world.xz*1.6)-.5);
        col*=1.-.21*smoothstep(.455,.5,max(tile.x,tile.y))*closeUp;
      }
      vec2 edge=gl_FragCoord.xy/viewport.xy-.5;
      col*=1.-.43*dot(edge,edge);
      col=col*(1.09-.14*col);
      gl_FragColor=vec4(col,1.);}
  `);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const axis=gl.getUniformLocation(program,'axis');const camera=gl.getUniformLocation(program,'camera');
  const aspect=gl.getUniformLocation(program,'aspect');
  const climate=gl.getUniformLocation(program,"weather");
  const lens=gl.getUniformLocation(program,'lens');
  const lamp=gl.getUniformLocation(program,'lamp'),sunDir=gl.getUniformLocation(program,'sunDir');
  const uni=k=>gl.getUniformLocation(program,k),pass=uni('reflectPass'),viewport=uni('viewport'),solar=uni('solar'),bulbs=uni('bulbs[0]');
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  const materials=gl.createTexture(),beams=uni('beams[0]'),detail=uni('detail');
  gl.uniform1i(uni('materials'),1);
  let atlasSize=0;
  function setMaterials(level){
    const n=[256,512,1024,1024][level];
    gl.uniform1f(detail,level);
    if(atlasSize===n)return;
    atlasSize=n;
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,materials);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,streetAtlas(n));
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.activeTexture(gl.TEXTURE0);
  }
  const normal=gl.getAttribLocation(program,'normal');gl.enableVertexAttribArray(normal);
  const bg=gl.createBuffer(),moving=gl.createBuffer();
  const pos=gl.getAttribLocation(program,'position'),tint=gl.getAttribLocation(program,'tint');
  gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(tint);
  let reflectionWidth=0,reflectionHeight=0,lastScene=null,staticCount=0;
  function bind(buffer){
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.vertexAttribPointer(pos,3,gl.FLOAT,false,36,0);
    gl.vertexAttribPointer(tint,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(normal,3,gl.FLOAT,false,36,24);
  }
  const skyMesh=gl.createBuffer();
  bind(skyMesh);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([ -1,-1,0,0,0,0,0,0,0, 3,-1,0,0,0,0,0,0,0, -1,3,0,0,0,0,0,0,0 ]),gl.STATIC_DRAW);
  let data=new Float32Array(131072);
  function upload(faces,usage){
    if(data.length<faces.length*54)data=new Float32Array(faces.length*72);
    let n=0;
    for(const {pts,c,sign} of faces){
      const [a,b,d]=pts,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ex=d[0]-a[0],ey=d[1]-a[1],ez=d[2]-a[2];
      const x=dy*ez-dz*ey,y=dz*ex-dx*ez,z=dx*ey-dy*ex,len=Math.hypot(x,y,z)||1;
      for(const p of pts){
        
        data[n++]=p[0]; data[n++]=p[1]; data[n++]=p[2];
        data[n++]=c[0]; data[n++]=c[1]; data[n++]=c[2];data[n++]=x/len;data[n++]=sign?1:Math.abs(y)/len;data[n++]=z/len;
      }
    }
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,n),usage);
    return n/9;
  }
  function draw(faces,state){
    gl.clearColor(0,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const car=state.vehicle==='car'&&!state.ped;
    const lobby=!state.active&&!state.preview,fp=state.active&&state.fps&&!state.exchange;
    const speed=state.speed,angle=state.active&&state.exchange?state.heading+(car?1.23:1.07)*exitSign(state):state.active?(fp?state.heading:state.chase)+(state.look||0):0;
    const hand=state.exchange&&state.job.phase==='delivery'&&state.job.kind&&state.job.stop;
    const dx=Math.sin(angle),dz=Math.cos(angle),aspectRatio=canvas.width/canvas.height;
    const distance=car?(state.preview?Math.max(5.25,4.35/aspectRatio):state.exchange?Math.max(5.55,4.5/aspectRatio):fp?-.48:Math.max(6.15,3.2/aspectRatio)+speed*.5):state.active&&state.exchange?3.54:lobby?Math.max(3.35,2.1/aspectRatio):state.preview?Math.max(2.45,1.96/aspectRatio):fp?-.09:4.12+speed*.48;
    const pitch=fp ? .105+state.dive*.055:state.active ? .29+.03*state.dive:.30;
    const height=car?(state.preview?.96+distance*.34:state.exchange?2.55:fp?1.43:2.88):state.active&&state.exchange?1.91:!state.active ? .81+distance*.31:fp?1.52+state.suspension-.045*state.dive:2.31+.1*speed;
    const offset=car&&fp?.39:lobby&&aspectRatio>1?distance*.26*aspectRatio:fp?state.lean*.89:0;
    gl.uniform3f(lens,Math.cos(pitch),Math.sin(pitch),fp?Math.min(1.48,aspectRatio*1.89):1.65-.09*speed);
    gl.uniform2f(axis,dx,dz);
    gl.uniform3f(camera,state.x-dx*distance+dz*offset,height,state.z-dz*distance-dx*offset);
    if(hand){
      const d=Math.max(4.75,3.6/aspectRatio);
      const target=curbPoint(hand,7.42);
      const forwardX=-hand.dz*.56+hand.dx*.828,forwardZ=hand.dx*.56+hand.dz*.828;
      gl.uniform2f(axis,forwardX,forwardZ);
      gl.uniform3f(lens,.935,.355,1.4);
      gl.uniform3f(camera,target.x-forwardX*d,1.17+.38*d,target.z-forwardZ*d);
    }
    if(state.indoor&&state.active){
      gl.uniform2f(axis,0,1);
      gl.uniform3f(lens,.89,.456,1.55);
      const back=Math.max(6.65,5.52/aspectRatio);
      gl.uniform3f(camera,0,.9+back*.512,-back);
      gl.uniform3f(climate,1,0,0);
    }else gl.uniform3f(climate,state.sun,state.wet,state.cloud);
    gl.uniform4f(lamp,state.x,state.z,state.beam===2?1.65:1,state.engine&&state.beam&&!state.indoor?1:0);
    gl.uniform4f(sunDir,Math.sin(state.heading),Math.cos(state.heading),0,0);
    bind(bg);
    if(lastScene!==faces.staticFaces){
      lastScene=faces.staticFaces;
      staticCount=upload(lastScene,gl.STATIC_DRAW);
    }
    bind(moving);
    const count=upload(faces,gl.STREAM_DRAW);
    const w0=canvas.width,h0=canvas.height;
    const lights=(lastScene.lamps||[]).slice().sort((a,b)=>city.dist(a,state)-city.dist(b,state));
    const coords=new Float32Array(8).fill(-30000);
    if(!state.indoor)lights.slice(0,4).forEach((p,i)=>{coords[i*2]=p.x;coords[i*2+1]=p.z});
    gl.uniform2fv(bulbs,coords);
    const spots=new Float32Array(12);
    if(!state.indoor&&state.sun<.98){
     const local=traffic.cars.filter(c=>city.dist(c,state)<42).sort((a,b)=>city.dist(a,state)-city.dist(b,state));
     local.slice(0,state.quality==='low'?1:3).forEach((v,i)=>spots.set([v.x,v.z,Math.sin(v.angle),Math.cos(v.angle)],4*i));
    }
    gl.uniform4fv(beams,spots);
    const hour=state.hour+state.min/60;
    gl.uniform4f(solar,Math.cos(hour*.26-1.57),.52+state.sun*.4,.48,state.indoor?0:state.amber||0);
    const scene=()=>{bind(bg);gl.drawArrays(gl.TRIANGLES,0,staticCount);bind(moving);gl.drawArrays(gl.TRIANGLES,0,count)};
    const wet=state.active&&!state.indoor&&state.wet>.06&&state.quality!=='low';
    if(wet){
      const scale=state.quality==='ultra'?.60:state.quality==='high'?.38:.22,w=Math.max(1,Math.floor(w0*scale)),h=Math.max(1,Math.floor(h0*scale));
      gl.viewport(0,0,w,h);gl.uniform3f(viewport,w,h,0);gl.uniform1f(pass,1);
      gl.clearColor(.07+.35*state.sun,.12+.43*state.sun,.19+.48*state.sun,1);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene();
      if(w!==reflectionWidth||h!==reflectionHeight){
        gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA,0,0,w,h,0);reflectionWidth=w;reflectionHeight=h;
      }else gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
      gl.viewport(0,0,w0,h0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    }
    if(!state.indoor){
      bind(skyMesh);gl.uniform1f(pass,2);gl.drawArrays(gl.TRIANGLES,0,3);
    }
    gl.uniform1f(pass,0);gl.uniform3f(viewport,w0,h0,wet?1:0);
    bind(bg);gl.drawArrays(gl.TRIANGLES,0,staticCount);bind(moving);
    if(!state.indoor&&state.active&&state.sun>.14){
      gl.uniform1f(pass,-1);gl.drawArrays(gl.TRIANGLES,0,count);gl.uniform1f(pass,0);
    }
    gl.drawArrays(gl.TRIANGLES,0,count);
    // Spion panorama memakai ulang kedua buffer tanpa unggahan tambahan.
    if(state.active&&state.mirror&&!state.ped&&!state.indoor&&!state.exchange){
      const w=Math.floor(canvas.width*.29),h=Math.floor(Math.min(w*.38,canvas.height*.14));
      const x=Math.floor((canvas.width-w)/2),y=Math.floor(canvas.height*.78);
      gl.enable(gl.SCISSOR_TEST);gl.scissor(x-3,y-3,w+6,h+6);
      gl.clearColor(.03,.11,.12,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.scissor(x,y,w,h);gl.viewport(x,y,w,h);
      gl.clearColor(.18+.44*state.sun,.24+.51*state.sun,.31+.54*state.sun,1);gl.clear(gl.COLOR_BUFFER_BIT);
      const a=Math.sin(state.heading),b=Math.cos(state.heading);
      gl.uniform3f(viewport,w0,h0,0);gl.uniform1f(aspect,-w/h);gl.uniform2f(axis,-a,-b);gl.uniform3f(lens,.99,.14,2.05);
      gl.uniform3f(camera,state.x-a*(car?2.24:1),1.5,state.z-b*(car?2.24:1));
      bind(bg);gl.drawArrays(gl.TRIANGLES,0,staticCount);bind(moving);gl.drawArrays(gl.TRIANGLES,0,count);
      gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(aspect,aspectRatio);
    }
  }
  draw.resize=quality=>{
    setMaterials(({low:0,medium:1,high:2,ultra:3})[quality]||0);
    const ratio=Math.min(devicePixelRatio||1,quality==='low'?1:quality==='ultra'?3:2,Math.sqrt(({low:880000,medium:1350000,high:2200000,ultra:3600000}[quality]||880000)/Math.max(1,canvas.clientWidth*canvas.clientHeight)));
    canvas.width=Math.max(1,canvas.clientWidth*ratio);
    canvas.height=Math.max(1,canvas.clientHeight*ratio);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(aspect,canvas.width/canvas.height);
  };
  return draw;
}

