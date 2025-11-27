// processes the user/client's actions, computes deltaXY which are then used by camera
export class Controls {
  constructor(renderer) {
    this.renderer = renderer;
    this.canvas = renderer.canvas;
    this.camera = renderer.camera;

    // NEW: global state for mouse dragging
    this.isDragging = false;
    this.prevMouseX = 0;
    this.prevMouseY = 0;
    this.dragged = false;

    // Environment
    this.ppmInput = document.getElementById("ppmInput");

    // Object Model
    this.objectRotateX = document.getElementById("objectRotateXSlider");
    this.objectRotateXOut = document.getElementById("objectRotateXVal");
    this.objectRotateY = document.getElementById("objectRotateYSlider");
    this.objectRotateYOut = document.getElementById("objectRotateYVal");
    this.objectRotateZ = document.getElementById("objectRotateZSlider");
    this.objectRotateZOut = document.getElementById("objectRotateZVal");
    this.objectScale = document.getElementById("objectScaleSlider");
    this.objectScaleOut = document.getElementById("objectScaleVal");

    // DONE: Read step_size variables
    this.lookStep = document.getElementById("lookStepSlider");
    this.lookStepOut = document.getElementById("lookStepVal");
    this.walkStep = document.getElementById("walkStepSlider");
    this.walkStepOut = document.getElementById("walkStepVal");


    // Object
    this.objectPlyInput = document.getElementById("plyInput");
    this.objectPPMInput = document.getElementById("objectPPMInput");
    this.blend = document.getElementById("textureBlend");
    this.blendOut = document.getElementById("textureBlendVal");
    this.diffuse = false;
    this.diffuseCheckBox = document.getElementById("diffuseCheckbox");

    // Shader
    this.reloadShadersBtn = document.getElementById("reloadShadersBtn");

    // file input
    this.update(); // initialize output values
    this.setupEventListeners(renderer);
  }

  setupEventListeners(renderer) {
    // Environment
    this.ppmInput?.addEventListener("change", (e) =>
      renderer.loadPPMFile(e, "environment")
    );

    // Object Model
    this.objectRotateX?.addEventListener("input", () =>
      this.getObjectTransform()
    );
    this.objectRotateY?.addEventListener("input", () =>
      this.getObjectTransform()
    );
    this.objectRotateZ?.addEventListener("input", () =>
      this.getObjectTransform()
    );
    this.objectScale?.addEventListener("input", () =>
      this.getObjectTransform()
    );

    // Object: load files
    this.objectPlyInput?.addEventListener("change", (e) =>
      renderer.loadPLYFile(e)
    );
    this.objectPPMInput?.addEventListener("change", (e) =>
      renderer.loadPPMFile(e, "object")
    );
    this.diffuseCheckBox?.addEventListener("change", (e) => {
      this.diffuse = e.target.checked;
    });

    // Shader
    this.reloadShadersBtn?.addEventListener("click", () => {
      renderer.reloadShaders("inner");
      renderer.reloadShaders("outer");
    });

    // labels
    ["input", "change"].forEach((evt) => {
      this.walkStep?.addEventListener(evt, this.update);
      this.lookStep?.addEventListener(evt, this.update);
      this.objectRotateX?.addEventListener(evt, this.update);
      this.objectRotateY?.addEventListener(evt, this.update);
      this.objectRotateZ?.addEventListener(evt, this.update);
      this.objectScale?.addEventListener(evt, this.update);
      this.blend?.addEventListener(evt, this.update);
    });

    // DONE: add event listeners for mouse/trackpad controls
    if (this.canvas) {
      // HINT: events to look for: mousedown, mousemove, mouseup, mouseleave, wheel
      this.canvas.addEventListener("mousedown", (e) => { this.onMouseDown(e) });
      this.canvas.addEventListener("mousemove", (e) => { this.onMouseMove(e) });
      this.canvas.addEventListener("mouseup", (e) => { this.onMouseUp(e) });
      this.canvas.addEventListener("wheel", (e) => { this.onWheel(e) });
    }

    // DONE: listen for keyboard controls (WASD + arrows)
    window.addEventListener("keydown", (e) => this.onKeyDown(e));
  }

  // update slider outputs
  update = () => {
    if (this.blend && this.blendOut) {
      this.blendOut.textContent = this.blend.value;
    }
    if (this.objectRotateX && this.objectRotateXOut) {
      this.objectRotateXOut.textContent = this.objectRotateX.value;
    }
    if (this.objectRotateY && this.objectRotateYOut) {
      this.objectRotateYOut.textContent = this.objectRotateY.value;
    }
    if (this.objectRotateZ && this.objectRotateZOut) {
      this.objectRotateZOut.textContent = this.objectRotateZ.value;
    }
    if (this.objectScale && this.objectScaleOut) {
      this.objectScaleOut.textContent = this.objectScale.value;
    }
    // DONE: update UI slider values for walkStep and lookStep
    if (this.lookStep & this.lookStepOut) {
      this.lookStepOut.textContent = this.lookStep.value;
    }
    if (this.walkStep & this.walkStepOut) {
      this.walkStepOut.textContent = this.walkStep.value;
    }
  };

  // DONE: helper functions to parse float for walkStep and lookStep from html
  getLookStep() {
    if (!this.lookStep) return;
    return parseFloat(this.lookStep.value);
  }

  getWalkStep() {
    if (!this.walkStep) return;
    return parseFloat(this.walkStep.value);
  }

  // parse float
  getObjectTransform() {
    if (!this.renderer?.objectTransform) return;
    this.renderer.objectTransform.rotateX = parseFloat(
      this.objectRotateX.value
    );
    this.renderer.objectTransform.rotateY = parseFloat(
      this.objectRotateY.value
    );
    this.renderer.objectTransform.rotateZ = parseFloat(
      this.objectRotateZ.value
    );
    this.renderer.objectTransform.scale = parseFloat(this.objectScale.value);
  }

  // ===================== Drag, Wheel, Pan =====================
  // TODO: handle mouse events
  onMouseDown(event) {
    // TODO: set variables: this.isDragging, this.prevMouseX, this.prevMouseY, this.dragged
    this.isDragging = true;
    this.prevMouseX = event.clientX;
    this.prevMouseY = event.clientY;
    this.dragged = false;
  }

  onMouseMove(event) {
    if (!this.isDragging) return; // error check: don't do anything if not in dragging mode

    // DONE: compute delta X and Y in pixel space (mouse movement)
    const deltaX = event.clientX - this.prevMouseX;
    const deltaY = event.clientY - this.prevMouseY;

    // DONE: orbit camera using Camera.rotate (delta is in pixels)
    this.camera.rotate(deltaX, deltaY);

    // DONE: update prevMouseX and prevMouseY
    this.prevMouseX = event.clientX;
    this.prevMouseY = event.clientY;
  }

  onMouseUp() {
    // DONE: set variables: this.isDragging
    this.isDragging = false;
  }

  onWheel(event) {
    // DONE: handle trackpad / mouse wheel zoom; HINT: by calling camera's zoom function
    this.camera.adjustZoom(event.deltaY);
    event.preventDefault(); // avoid page scroll while zooming
  }

  // ----------------- Keyboard controls: WASD + arrow keys: -----------------
  onKeyDown(event) {
    // DONE: get variables MOVE_STEP and LOOK_STEP
    const WALK_STEP = this.getWalkStep();
    const LOOK_STEP = this.getLookStep();
    let handled = false;

    switch (event.code) {
      // ----- LOOKING: Arrow keys -----
      case "ArrowLeft":
        this.camera.rotate(-LOOK_STEP, 0.0);
        handled = true;
        break;
      case "ArrowRight":
        this.camera.rotate(LOOK_STEP, 0.0);
        handled = true;
        break;
      case "ArrowUp":
        this.camera.rotate(0.0, -LOOK_STEP);
        handled = true;
        break;
      case "ArrowDown":
        this.camera.rotate(0.0, LOOK_STEP);
        handled = true;
        break;

      // ----- WALKING: WASD -----
      // DONE: handle W, A, S, D cases by calling camera.moveForward() and camera.moveRight()
      case "KeyW":
        console.log("Pressed w!");
        this.camera.moveForward(WALK_STEP);
        handled = true;
        break;
      case "KeyA":
        this.camera.moveRight(-WALK_STEP);
        handled = true;
        break;
      case "KeyS":
        this.camera.moveForward(-WALK_STEP);
        handled = true;
        break;
      case "KeyD":
        this.camera.moveRight(WALK_STEP);
        handled = true;
        break;
    }

    if (handled) {
      event.preventDefault(); // avoid scrolling the page with keys
    }
  }

  // ------------ OPTIONAL: Mouse controls: Single + Double Clicks -------------

  // onDoubleClick() {
  //   //small zoom-in (negative value = zoom in based on adjustZoom logic)
  // }

  // Google maps esque: click near an area → orient and then zoom toward it
  // onClick(event) {
  // }
}
