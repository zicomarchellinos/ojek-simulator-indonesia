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
    uniform float aspect; uniform vec2 axis; varying highp vec3 world;
    varying lowp vec3 color;
    void main(){
      vec3 p=position-camera;
      world=position;
      p.xz=vec2(dot(p.xz,vec2(axis.y,-axis.x)),dot(p.xz,axis));
      float y=p.y*.955+p.z*.296;
      float z=p.z*.955-p.y*.296;
      gl_Position=vec4(p.x*1.65/aspect,y*1.65,z*1.003-.32,z);
      color=mix(tint,vec3(.69,.84,.9),smoothstep(12.,85.,z));
    }`);
  attach(gl.FRAGMENT_SHADER, `
    precision highp float; varying highp vec3 world;
    varying lowp vec3 color;
    void main(){vec3 col=color;
      if(abs(world.y+.05)<.002){
        vec2 uv=floor(world.xz*18.);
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
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for(const [index,name] of ['position','tint'].entries()){
    const attr=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr,3,gl.FLOAT,false,24,index*12);
  }
  let data=new Float32Array(131072);
  function draw(faces,state){
    if(data.length<faces.length*36)data=new Float32Array(faces.length*72);
    let n=0;
    for(const {pts,c} of faces){
      for(const p of pts){
        data[n++]=p[0]; data[n++]=p[1]; data[n++]=p[2];
        data[n++]=c[0]; data[n++]=c[1]; data[n++]=c[2];
      }
    }
    gl.clearColor(0,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const lobby=!state.active&&!state.preview;const distance=lobby?Math.max(3.35,2.1*canvas.height/canvas.width):state.preview?Math.max(2.45,1.96*canvas.height/canvas.width):4.15;
    const angle=!state.active?0:state.heading,dx=Math.sin(angle),dz=Math.cos(angle);
    gl.uniform2f(axis,dx,dz);
    gl.uniform3f(camera,state.x-dx*distance-(lobby&&canvas.width>canvas.height?distance*.26*canvas.width/canvas.height:0),!state.active ? .81+distance*.31:2.34,state.z-dz*distance);
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,n),gl.STREAM_DRAW);
    gl.drawArrays(gl.TRIANGLES,0,n/6);
  }
  draw.resize=quality=>{
    const ratio=Math.min(devicePixelRatio||1,quality==='low'?1:2);
    canvas.width=Math.max(1,canvas.clientWidth*ratio);
    canvas.height=Math.max(1,canvas.clientHeight*ratio);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(aspect,canvas.width/canvas.height);
  };
  return draw;
}
