const THREE = window.THREE

const ManimConfig = {
  pixelWidth: 1920,
  pixelHeight: 1080,
  frameRate: 60,
  backgroundColor: '#000000',
  cameraPosition: [0, 0, 8]
};

class Vector3D {
  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }
  
  add(v) {
    return new Vector3D(this.x + v.x, this.y + v.y, this.z + v.z);
  }
  
  sub(v) {
    return new Vector3D(this.x - v.x, this.y - v.y, this.z - v.z);
  }
  
  mul(s) {
    return new Vector3D(this.x * s, this.y * s, this.z * s);
  }
  
  toThree() {
    return new THREE.Vector3(this.x, this.y, this.z);
  }
  
  static fromThree(v) {
    return new Vector3D(v.x, v.y, v.z);
  }
}

const UP = new Vector3D(0, 1, 0);
const DOWN = new Vector3D(0, -1, 0);
const RIGHT = new Vector3D(1, 0, 0);
const LEFT = new Vector3D(-1, 0, 0);
const IN = new Vector3D(0, 0, -1);
const OUT = new Vector3D(0, 0, 1);
const ORIGIN = new Vector3D(0, 0, 0);

class Mobject {
  constructor() {
    this.threeObject = null;
    this.position = new Vector3D();
    this.rotation = new Vector3D();
    this.scale = new Vector3D(1, 1, 1);
    this.opacity = 1;
    this.color = '#FFFFFF';
  }
  
  shift(v) {
    this.position = this.position.add(v);
    if (this.threeObject) {
      this.threeObject.position.copy(this.position.toThree());
    }
    return this;
  }
  
  move_to(v) {
    this.position = v;
    if (this.threeObject) {
      this.threeObject.position.copy(this.position.toThree());
    }
    return this;
  }
  
  rotate(angle, axis = OUT) {
    if (this.threeObject) {
      this.threeObject.rotateOnAxis(axis.toThree().normalize(), angle);
    }
    return this;
  }
  
  scale_by(factor) {
    this.scale = this.scale.mul(factor);
    if (this.threeObject) {
      this.threeObject.scale.copy(this.scale.toThree());
    }
    return this;
  }
  
  set_color(color) {
    this.color = color;
    if (this.threeObject && this.threeObject.material) {
      this.threeObject.material.color.set(color);
    }
    return this;
  }
  
  set_opacity(opacity) {
    this.opacity = opacity;
    if (this.threeObject && this.threeObject.material) {
      this.threeObject.material.opacity = opacity;
      this.threeObject.material.transparent = opacity < 1;
    }
    return this;
  }
  
  get_center() {
    return this.position;
  }
  
  copy() {
    const c = new this.constructor();
    c.position = new Vector3D(this.position.x, this.position.y, this.position.z);
    c.rotation = new Vector3D(this.rotation.x, this.rotation.y, this.rotation.z);
    c.scale = new Vector3D(this.scale.x, this.scale.y, this.scale.z);
    c.opacity = this.opacity;
    c.color = this.color;
    return c;
  }
}

class VMobject extends Mobject {
  constructor() {
    super();
    this.points = [];
    this.strokeWidth = 0.02;
    this.strokeColor = '#FFFFFF';
    this.fillColor = null;
    this.fillOpacity = 0;
  }
  
  set_stroke(color, width) {
    this.strokeColor = color;
    if (width !== undefined) this.strokeWidth = width;
    return this;
  }
  
  set_fill(color, opacity = 1) {
    this.fillColor = color;
    this.fillOpacity = opacity;
    return this;
  }
}

class Circle extends VMobject {
  constructor(radius = 1, color = '#FFFFFF') {
    super();
    this.radius = radius;
    this.color = color;
    this.strokeColor = color;
    this.createGeometry();
  }
  
  createGeometry() {
    const innerRadius = Math.max(0, this.radius - this.strokeWidth / 2);
        const outerRadius = this.radius + this.strokeWidth / 2;
        const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 64);
        const material = new THREE.MeshBasicMaterial({ 
            color: this.strokeColor,
            side: THREE.DoubleSide,
            transparent: true, 
            opacity: this.opacity
        });
        
        this.threeObject = new THREE.Mesh(geometry, material);
        this.threeObject.position.copy(this.position.toThree());
  }
}

class Square extends VMobject {
  constructor(side_length = 2, color = '#FFFFFF') {
    super();
    this.side_length = side_length;
    this.color = color;
    this.strokeColor = color;
    this.createGeometry();
  }
  
  createGeometry() {
    const shape = new THREE.Shape();
    const s = this.side_length / 2;
    shape.moveTo(-s, -s);
    shape.lineTo(s, -s);
    shape.lineTo(s, s);
    shape.lineTo(-s, s);
    shape.lineTo(-s, -s);
    
    const geometry = new THREE.ShapeGeometry(shape);
    const material = new THREE.MeshBasicMaterial({ 
      color: this.fillColor || this.strokeColor, 
      side: THREE.DoubleSide,
      transparent: true,
      opacity: this.fillOpacity || this.opacity
    });
    this.threeObject = new THREE.Mesh(geometry, material);
    this.threeObject.position.copy(this.position.toThree());
  }
}

class Rectangle extends VMobject {
  constructor(width = 4, height = 2, color = '#FFFFFF') {
    super();
    this.width = width;
    this.height = height;
    this.color = color;
    this.strokeColor = color;
    this.createGeometry();
  }
  
  createGeometry() {
    const shape = new THREE.Shape();
    const w = this.width / 2;
    const h = this.height / 2;
    shape.moveTo(-w, -h);
    shape.lineTo(w, -h);
    shape.lineTo(w, h);
    shape.lineTo(-w, h);
    shape.lineTo(-w, -h);
    
    const geometry = new THREE.ShapeGeometry(shape);
    const material = new THREE.MeshBasicMaterial({ 
      color: this.fillColor || this.strokeColor, 
      side: THREE.DoubleSide,
      transparent: true,
      opacity: this.fillOpacity || this.opacity
    });
    this.threeObject = new THREE.Mesh(geometry, material);
    this.threeObject.position.copy(this.position.toThree());
  }
}

class Line extends VMobject {
  constructor(start, end, color = '#FFFFFF') {
    super();
    this.start = start;
    this.end = end;
    this.color = color;
    this.strokeColor = color;
    this.createGeometry();
  }
  
  createGeometry() {
    const points = [this.start.toThree(), this.end.toThree()];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ color: this.strokeColor });
    this.threeObject = new THREE.Line(geometry, material);
  }
}

class Arrow extends VMobject {
  constructor(start, end, color = '#FFFFFF') {
    super();
    this.start = start;
    this.end = end;
    this.color = color;
    this.strokeColor = color;
    this.createGeometry();
  }
  
  createGeometry() {
    const dir = this.end.sub(this.start);
    const length = Math.sqrt(dir.x * dir.x + dir.y * dir.y + dir.z * dir.z);
    const arrowHelper = new THREE.ArrowHelper(
      dir.toThree().normalize(),
      this.start.toThree(),
      length,
      this.strokeColor,
      0.2,
      0.1
    );
    this.threeObject = arrowHelper;
  }
}

class Dot extends VMobject {
  constructor(point = ORIGIN, radius = 0.08, color = '#FFFFFF') {
    super();
    this.point = point;
    this.radius = radius;
    this.color = color;
    this.createGeometry();
  }
  
  createGeometry() {
    const geometry = new THREE.CircleGeometry(this.radius, 32);
    const material = new THREE.MeshBasicMaterial({ color: this.color, side: THREE.DoubleSide });
    this.threeObject = new THREE.Mesh(geometry, material);
    this.threeObject.position.copy(this.point.toThree());
  }
}

class Text extends Mobject {
  constructor(text, color = '#FFFFFF', fontSize = 1) {
    super();
    this.text = text;
    this.color = color;
    this.fontSize = fontSize;
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d');
    this.createGeometry();
  }
  
  createGeometry() {
    const canvas = this.canvas;
    const ctx = this.context;
    
    canvas.width = 512;
    canvas.height = 256;
    
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.font = `${this.fontSize * 48}px Arial`;
    ctx.fillStyle = this.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.text, canvas.width / 2, canvas.height / 2);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
    this.threeObject = new THREE.Sprite(material);
    this.threeObject.scale.set(this.fontSize * 2, this.fontSize, 1);
    this.threeObject.position.copy(this.position.toThree());
  }
}

class Tex extends Mobject {
  constructor(texString, color = '#FFFFFF', fontSize = 1) {
    super();
    this.texString = texString;
    this.color = color;
    this.fontSize = fontSize;
    this.ready = false;
  }
  
  async createGeometry() {
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.innerHTML = `\\[${this.texString}\\]`;
    document.body.appendChild(container);
    
    if (window.MathJax) {
      await window.MathJax.typesetPromise([container]);
      
      const svg = container.querySelector('svg');
      if (svg) {
        const svgData = new XMLSerializer().serializeToString(svg);
        const img = new Image();
        const blob = new Blob([svgData], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        
        await new Promise(resolve => {
          img.onload = resolve;
          img.src = url;
        });
        
        const canvas = document.createElement('canvas');
        canvas.width = img.width * 2;
        canvas.height = img.height * 2;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
        this.threeObject = new THREE.Sprite(material);
        this.threeObject.scale.set(this.fontSize * 2, this.fontSize, 1);
        this.threeObject.position.copy(this.position.toThree());
        
        URL.revokeObjectURL(url);
      }
      
      document.body.removeChild(container);
    }
    
    this.ready = true;
  }
}

class MathTex extends Tex {
  constructor(texString, color = '#FFFFFF', fontSize = 1) {
    super(texString, color, fontSize);
  }
}

class Animation {
  constructor(mobject, runTime = 1, rateFunc = null) {
    this.mobject = mobject;
    this.runTime = runTime;
    this.rateFunc = rateFunc || linear;
    this.startTime = 0;
  }
  
  interpolate(alpha) {}
  
  begin() {}
  
  finish() {}
}

class Create extends Animation {
  constructor(mobject, runTime = 1) {
    super(mobject, runTime);
    this.startOpacity = 0;
  }
  
  begin() {
    if (this.mobject.threeObject) {
      this.startOpacity = this.mobject.opacity;
      this.mobject.set_opacity(0);
    }
  }
  
  interpolate(alpha) {
    const a = this.rateFunc(alpha);
    this.mobject.set_opacity(this.startOpacity * a);
  }
  
  finish() {
    this.mobject.set_opacity(this.startOpacity);
  }
}

class FadeIn extends Animation {
  constructor(mobject, runTime = 1) {
    super(mobject, runTime);
    this.targetOpacity = 1;
  }
  
  begin() {
    if (this.mobject.threeObject) {
      this.startOpacity = this.mobject.opacity;
      this.targetOpacity = 1;
    }
  }
  
  interpolate(alpha) {
    const a = this.rateFunc(alpha);
    this.mobject.set_opacity(this.startOpacity + (this.targetOpacity - this.startOpacity) * a);
  }
}

class FadeOut extends Animation {
  constructor(mobject, runTime = 1) {
    super(mobject, runTime);
  }
  
  begin() {
    this.startOpacity = this.mobject.opacity;
  }
  
  interpolate(alpha) {
    const a = this.rateFunc(alpha);
    this.mobject.set_opacity(this.startOpacity * (1 - a));
  }
}

class Transform extends Animation {
  constructor(mobject, targetMobject, runTime = 1) {
    super(mobject, runTime);
    this.targetMobject = targetMobject;
  }
  
  begin() {
    this.startPos = new Vector3D(this.mobject.position.x, this.mobject.position.y, this.mobject.position.z);
    this.targetPos = this.targetMobject.position;
    this.startScale = new Vector3D(this.mobject.scale.x, this.mobject.scale.y, this.mobject.scale.z);
    this.targetScale = this.targetMobject.scale;
  }
  
  interpolate(alpha) {
    const a = this.rateFunc(alpha);
    const newPos = new Vector3D(
      this.startPos.x + (this.targetPos.x - this.startPos.x) * a,
      this.startPos.y + (this.targetPos.y - this.startPos.y) * a,
      this.startPos.z + (this.targetPos.z - this.startPos.z) * a
    );
    this.mobject.move_to(newPos);
    
    const newScale = new Vector3D(
      this.startScale.x + (this.targetScale.x - this.startScale.x) * a,
      this.startScale.y + (this.targetScale.y - this.startScale.y) * a,
      this.startScale.z + (this.targetScale.z - this.startScale.z) * a
    );
    this.mobject.scale = newScale;
    if (this.mobject.threeObject) {
      this.mobject.threeObject.scale.copy(newScale.toThree());
    }
  }
}

class Rotate extends Animation {
  constructor(mobject, angle, axis = OUT, runTime = 1) {
    super(mobject, runTime);
    this.angle = angle;
    this.axis = axis;
  }
  
  begin() {
    this.startRotation = 0;
  }
  
  interpolate(alpha) {
    const a = this.rateFunc(alpha);
    const deltaAngle = this.angle * a - this.startRotation;
    if (this.mobject.threeObject) {
      this.mobject.threeObject.rotateOnAxis(this.axis.toThree().normalize(), deltaAngle);
    }
    this.startRotation = this.angle * a;
  }
}

class Write extends Create {
  constructor(mobject, runTime = 1) {
    super(mobject, runTime);
  }
}

class AnimationGroup {
  constructor(animations, lagRatio = 0) {
    this.animations = animations;
    this.lagRatio = lagRatio;
    this.runTime = 0;
    
    if (animations.length > 0) {
      const maxTime = Math.max(...animations.map(a => a.runTime));
      this.runTime = maxTime * (1 + lagRatio * (animations.length - 1));
    }
  }
}

class Succession extends AnimationGroup {
  constructor(animations) {
    super(animations, 1);
    this.runTime = animations.reduce((sum, a) => sum + a.runTime, 0);
  }
}

function linear(t) {
  return t;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function there_and_back(t) {
  return 1 - Math.abs(2 * t - 1);
}

class Scene {
  constructor(container) {
    this.container = container || document.body;
    this.mobjects = [];
    this.animations = [];
    this.time = 0;
    this.isPlaying = false;
    
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(ManimConfig.pixelWidth, ManimConfig.pixelHeight);
    this.renderer.setClearColor(ManimConfig.backgroundColor);
    this.container.appendChild(this.renderer.domElement);
    
    this.scene = new THREE.Scene();
    
    this.camera = new THREE.PerspectiveCamera(
      45,
      ManimConfig.pixelWidth / ManimConfig.pixelHeight,
      0.1,
      1000
    );
    this.camera.position.set(...ManimConfig.cameraPosition);
    this.camera.lookAt(0, 0, 0);
    
    this.frameCount = 0;
    this.frames = [];
  }
  
  add(...mobjects) {
    for (const mobject of mobjects) {
      this.mobjects.push(mobject);
      if (mobject.threeObject) {
        this.scene.add(mobject.threeObject);
      }
    }
  }
  
  remove(...mobjects) {
    for (const mobject of mobjects) {
      const idx = this.mobjects.indexOf(mobject);
      if (idx > -1) {
        this.mobjects.splice(idx, 1);
      }
      if (mobject.threeObject) {
        this.scene.remove(mobject.threeObject);
      }
    }
  }
  
  play(...animations) {
    for (const anim of animations) {
      if (anim instanceof AnimationGroup) {
        for (let i = 0; i < anim.animations.length; i++) {
          const a = anim.animations[i];
          a.startTime = this.time + i * anim.lagRatio * a.runTime;
          this.animations.push(a);
        }
        this.time += anim.runTime;
      } else {
        anim.startTime = this.time;
        this.animations.push(anim);
        this.time += anim.runTime;
      }
    }
  }
  
  wait(duration = 1) {
    this.time += duration;
  }
  
  async render() {
    const frameTime = 1 / ManimConfig.frameRate;
    const totalFrames = Math.ceil(this.time * ManimConfig.frameRate);
    
    for (const anim of this.animations) {
      anim.begin();
    }
    
    for (let frame = 0; frame <= totalFrames; frame++) {
      const currentTime = frame * frameTime;
      
      for (const anim of this.animations) {
        if (currentTime >= anim.startTime && currentTime <= anim.startTime + anim.runTime) {
          const localTime = currentTime - anim.startTime;
          const alpha = Math.min(localTime / anim.runTime, 1);
          anim.interpolate(alpha);
        }
      }
      
      this.renderer.render(this.scene, this.camera);
      
      const imageData = this.renderer.domElement.toDataURL('image/png');
      this.frames.push(imageData);
      
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    
    for (const anim of this.animations) {
      anim.finish();
    }
  }
  
  async construct() {}
  
  async execute() {
    await this.construct();
    await this.render();
  }
  
  async exportVideo(filename = 'animation.mp4') {
    if (typeof FFmpeg === 'undefined') {
      console.error('FFmpeg.wasm not loaded');
      return;
    }
    
    const ffmpeg = FFmpeg.createFFmpeg({ log: true });
    await ffmpeg.load();
    
    for (let i = 0; i < this.frames.length; i++) {
      const response = await fetch(this.frames[i]);
      const blob = await response.blob();
      const buffer = await blob.arrayBuffer();
      ffmpeg.FS('writeFile', `frame${i.toString().padStart(5, '0')}.png`, new Uint8Array(buffer));
    }
    
    await ffmpeg.run(
      '-framerate', ManimConfig.frameRate.toString(),
      '-i', 'frame%05d.png',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      filename
    );
    
    const data = ffmpeg.FS('readFile', filename);
    const videoBlob = new Blob([data.buffer], { type: 'video/mp4' });
    const url = URL.createObjectURL(videoBlob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    
    URL.revokeObjectURL(url);
  }
}

window.Manim = {
  Scene,
  Mobject,
  VMobject,
  Circle,
  Square,
  Rectangle,
  Line,
  Arrow,
  Dot,
  Text,
  Tex,
  MathTex,
  Animation,
  Create,
  FadeIn,
  FadeOut,
  Transform,
  Rotate,
  Write,
  AnimationGroup,
  Succession,
  Vector3D,
  UP,
  DOWN,
  LEFT,
  RIGHT,
  IN,
  OUT,
  ORIGIN,
  linear,
  smooth,
  there_and_back,
  ManimConfig
};
