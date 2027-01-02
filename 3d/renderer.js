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
    attribute vec3 position, tint;
    uniform vec3 camera;
    uniform vec3 weather; uniform vec3 lens; uniform float aspect; uniform vec2 axis; varying highp vec3 world;
    varying lowp vec3 color;
    void main(){
      vec3 p=position-camera;
      world=position;
      p.xz=vec2(dot(p.xz,vec2(axis.y,-axis.x)),dot(p.xz,axis));
      float y=p.y*lens.x+p.z*lens.y;
      float z=p.z*lens.x-p.y*lens.y;
      gl_Position=vec4(p.x*lens.z/aspect,y*lens.z,z*1.003-.32,z);
      float day=weather.x, wet=weather.y, cloud=weather.z;
      vec3 ambient=mix(vec3(.24,.32,.51),vec3(1.,.99,.96),day)*(1.-cloud*.22);
      vec3 lit=tint*ambient;
      float glow=smoothstep(.78,1.,max(tint.r,tint.g));
      lit=mix(lit,tint,glow*(1.-day)*.88);
      if(position.y>1. && tint.b>tint.r*1.55 && tint.b<.55 && tint.r>.1){
        float windowLit=step(.4,fract(position.x*.16+position.z*.12+floor(position.y)*.21));
        lit=mix(lit,vec3(1.,.72,.38),windowLit*(1.-day)*.61);
      }
      vec3 fog=mix(vec3(.10,.15,.25),mix(vec3(.77,.89,.95),vec3(.5,.61,.69),cloud),day);
      color=mix(lit,fog,smoothstep(14.,90.-wet*35.,z));
    }`);
  attach(gl.FRAGMENT_SHADER, `
    precision highp float; uniform vec4 lamp; uniform vec4 sunDir; uniform highp vec3 weather; uniform highp vec3 camera; uniform highp vec2 axis; varying highp vec3 world;
    varying lowp vec3 color;
    void main(){vec3 col=color;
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
        vec2 uv=floor(world.xz*36.);
        col+=(fract(sin(dot(uv,vec2(12.9898,78.233)))*43758.545)-.5)*.049;
      }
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
  const bg=gl.createBuffer(),moving=gl.createBuffer();
  const pos=gl.getAttribLocation(program,'position'),tint=gl.getAttribLocation(program,'tint');
  gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(tint);
  let lastScene=null,staticCount=0;
  function bind(buffer){
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);
    gl.vertexAttribPointer(tint,3,gl.FLOAT,false,24,12);
  }
  let data=new Float32Array(131072);
  function upload(faces,usage){
    if(data.length<faces.length*36)data=new Float32Array(faces.length*72);
    let n=0;
    for(const {pts,c} of faces){
      for(const p of pts){
        data[n++]=p[0]; data[n++]=p[1]; data[n++]=p[2];
        data[n++]=c[0]; data[n++]=c[1]; data[n++]=c[2];
      }
    }
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,n),usage);
    return n/6;
  }
  function draw(faces,state){
    gl.clearColor(0,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const lobby=!state.active&&!state.preview,fp=state.active&&state.fps&&!state.exchange;
    const speed=state.speed,angle=state.active&&state.exchange?state.heading+1.07:state.active?(fp?state.heading:state.chase)+(state.look||0):0;
    const dx=Math.sin(angle),dz=Math.cos(angle),aspectRatio=canvas.width/canvas.height;
    const distance=state.active&&state.exchange?3.54:lobby?Math.max(3.35,2.1/aspectRatio):state.preview?Math.max(2.45,1.96/aspectRatio):fp?-.09:4.12+speed*.48;
    const pitch=fp ? .105+state.dive*.055:state.active ? .29+.03*state.dive:.30;
    const height=state.active&&state.exchange?1.91:!state.active ? .81+distance*.31:fp?1.52+state.suspension-.045*state.dive:2.31+.1*speed;
    const offset=lobby&&aspectRatio>1?distance*.26*aspectRatio:fp?state.lean*.89:0;
    gl.uniform3f(lens,Math.cos(pitch),Math.sin(pitch),fp?Math.min(1.48,aspectRatio*1.89):1.65-.09*speed);
    gl.uniform2f(axis,dx,dz);
    gl.uniform3f(camera,state.x-dx*distance+dz*offset,height,state.z-dz*distance-dx*offset);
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
    gl.drawArrays(gl.TRIANGLES,0,staticCount);
    bind(moving);
    const count=upload(faces,gl.STREAM_DRAW);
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
      gl.uniform1f(aspect,-w/h);gl.uniform2f(axis,-a,-b);gl.uniform3f(lens,.99,.14,2.05);
      gl.uniform3f(camera,state.x-a,1.5,state.z-b);
      bind(bg);gl.drawArrays(gl.TRIANGLES,0,staticCount);bind(moving);gl.drawArrays(gl.TRIANGLES,0,count);
      gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(aspect,aspectRatio);
    }
  }
  draw.resize=quality=>{
    const ratio=Math.min(devicePixelRatio||1,quality==='low'?1:quality==='ultra'?3:2,Math.sqrt(({low:880000,medium:1350000,high:2200000,ultra:3600000}[quality]||880000)/Math.max(1,canvas.clientWidth*canvas.clientHeight)));
    canvas.width=Math.max(1,canvas.clientWidth*ratio);
    canvas.height=Math.max(1,canvas.clientHeight*ratio);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(aspect,canvas.width/canvas.height);
  };
  return draw;
}

