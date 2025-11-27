// lab 7 camera
export class Camera {
  constructor() {
    this.rotU = 0; // look up/down (X)
    this.rotV = 0; // look left/right (Y)
    this.position = [0, 0, 3.0]; // NEW: camera's pos in world space, to allow 'walking'

    this.modelView = mat4.create();

    // NEW: distance clamp (for zoom / walk)
    this.minDist = 0.8; // prevent going into the object
    this.maxDist = 3.75; // prevent going outside the environment
  }

  // ---------- matrices ----------
  getMatrices(aspectRatio) {
    const projection = mat4.create();
    mat4.perspective(projection, Math.PI / 4, aspectRatio, 0.1, 100.0);

    const modelView = mat4.create();
    // rotate camera (look around)
    mat4.rotateX(modelView, modelView, this.rotU);
    mat4.rotateY(modelView, modelView, this.rotV);
    // NEW: then move the world opposite of the camera position
    mat4.translate(modelView, modelView, [
      -this.position[0], // now a variable instead of always 0
      -this.position[1], // now a variable instead of always 0
      -this.position[2],
    ]);

    // console.log("Setting model view param!");
    this.modelView = modelView;

    const normal = mat3.create();
    mat3.normalFromMat4(normal, modelView);

    return { projection, modelView, normal };
  }

  // ---------- rotation (look around) ----------
  rotate(deltaX, deltaY) {
    this.rotV += deltaX * 0.01; // 0.01 = sensitivity
    this.rotU += deltaY * 0.01;

    // OPTIONAL: clamp pitch so the camera doesn't flip
  }

  setRotate(rotateX, rotateY) {
    this.rotV = rotateX;
    this.rotU = rotateY;
  }

  // ---------- helpers for movement (walking) ----------
  // DONE: turn the direction the camera is looking, as a unit vector in world space
  getForward() {
    let invViewMat = mat4.create();
    mat4.invert(invViewMat, this.modelView);
    let worldLook = vec4.create();
    vec4.transformMat4(worldLook, [0.0, 0.0, -1.0, 0.0], invViewMat);
    let forward = vec3.fromValues(worldLook[0], worldLook[1], worldLook[2]);
    return vec3.normalize(forward, forward);
  }

  // right vector (walk left/right)
  getRight() {
    const up = [0, 1, 0]; // World up direction is fixed as +Y
    const forward = this.getForward(); // DONE: update forward vector
    const right = vec3.create();
    vec3.cross(right, forward, up); // DONE: right = forward × up
    return vec3.normalize(right, right);
  }

  // get distance from origin - “radius” from the origin, the center of the environment
  getDistance() {
    const [x, y, z] = this.position;
    return Math.hypot(x, y, z); // sqrt(x^2 + y^2 + z^2)
  }

  setDistance(newDist) {
    const d = this.getDistance();
    if (d === 0) return;
    const scale = newDist / d;
    this.position[0] *= scale;
    this.position[1] *= scale;
    this.position[2] *= scale;
  }

  // helper function to keep distance within min/max
  clampDistance() {
    const d = this.getDistance();
    const clamped = Math.max(this.minDist, Math.min(this.maxDist, d));
    if (clamped !== d) this.setDistance(clamped);
  }

  // ---------- NEW: walking movement, move camera ----------
  moveForward(amount) {
    console.log("THIS IS AMOUNT (in moveForward): ", amount);

    const fDir = this.getForward();
    const scaled = vec3.scale(vec3.create(), fDir, amount);

    console.log("fDir: ", fDir);
    console.log("scaled: ", scaled);
    vec3.add(this.position, this.position, scaled);
    this.clampDistance(); // call helper to keep within min/max distance
  }

  moveRight(amount) {
    const r = this.getRight();
    const scaled = vec3.scale(vec3.create(), r, amount);
    vec3.add(this.position, this.position, scaled);
    this.clampDistance(); // call helper to keep within min/max distance
  }

  // ---------- zoom (wheel / double-click) ----------
  setZoom(newZoom) {
    const z = Math.max(this.minDist, Math.min(this.maxDist, newZoom));
    this.setDistance(z);
  }

  adjustZoom(deltaY) {
    const ZOOM_SENSITIVITY = 0.003;
    const dist = this.getDistance(); // current radius from origin
    const newDist = dist + deltaY * ZOOM_SENSITIVITY;
    this.setZoom(newDist); // clamps to [minDist, maxDist] and rescales position
  }
}
