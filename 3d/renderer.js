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
    uniform float aspect;
    varying lowp vec3 color;
    void main(){
      vec3 p=position-camera;
      float y=p.y*.955+p.z*.296;
      float z=p.z*.955-p.y*.296;
      gl_Position=vec4(p.x*1.65/aspect,y*1.65,z*1.003-.32,z);
      color=mix(tint,vec3(.69,.84,.9),smoothstep(12.,85.,z));
    }`);
  attach(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying lowp vec3 color;
    void main(){gl_FragColor=vec4(color,1.);}
  `);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const camera=gl.getUniformLocation(program,'camera');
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
    gl.clearColor(.54,.79,.92,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const distance=state.preview?Math.max(2.45,1.96*canvas.height/canvas.width):4.15;
    gl.uniform3f(camera,state.x,state.preview ? .81+distance*.31:2.34,state.z-distance);
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,n),gl.STREAM_DRAW);
    gl.drawArrays(gl.TRIANGLES,0,n/6);
  }
  draw.resize=quality=>{
    const ratio=Math.min(devicePixelRatio||1,quality==='low'?1:1.6);
    canvas.width=Math.max(1,canvas.clientWidth*ratio);
    canvas.height=Math.max(1,canvas.clientHeight*ratio);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(aspect,canvas.width/canvas.height);
  };
  return draw;
}
