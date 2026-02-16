let cam;

let tolerance = 30;
let threshold = 100;

let greyCount = 0;

function setup() {
  pixelDensity(1);

  const c = createCanvas(windowWidth, windowHeight);
  c.parent("app");

  cam = createCapture(VIDEO);
  cam.hide();

  if (cam.elt) {
    cam.elt.setAttribute("playsinline", "");
  }
}

function draw() {
  background(0);

  if (!cam.width) {
    drawWaitingText();
    return;
  }

  image(cam, 0, 0, width, height);

  loadPixels();

  greyCount = 0;

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];

    if (isGrey(r, g, b, tolerance, threshold)) {
      greyCount++;
      pixels[i] = 0;
      pixels[i + 1] = 255;
      pixels[i + 2] = 0;
    }
  }

  updatePixels();

  drawHud();
  drawGreyScaleGuide();
}

function isGrey(r, g, b, tol, minBrightness) {
  const maxDiff = max(abs(r - g), abs(r - b), abs(g - b));
  const brightness = (r + g + b) / 3;
  return maxDiff <= tol && brightness >= minBrightness;
}

function drawHud() {
  const total = width * height;
  const percent = (greyCount / total) * 100;

  textAlign(LEFT, TOP);

  stroke(0);
  strokeWeight(6);
  fill(255);

  textSize(width * 0.04);
  text("Grey pixels: " + greyCount, 20, 20);

  textSize(width * 0.03);
  text(nf(percent, 1, 1) + "% grey", 20, 80);

  noStroke();
  fill(255, 230);

  textSize(width * 0.015);
  text("Grey tolerance: " + tolerance, 20, 130);
  text("Min brightness: " + threshold, 20, 155);
  text("Q/A tolerance, W/S brightness", 20, 180);
}

function drawGreyScaleGuide() {
  const size = width * 0.03;
  const gap = width * 0.01;
  const x = 20;
  const y = 210;

  noStroke();
  for (let i = 0; i < 5; i++) {
    const v = i * 64;
    fill(min(v, 255));
    rect(x + i * (size + gap), y, size, size);
  }
}

function drawWaitingText() {
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(20);
  text("Waiting for camera permission", width / 2, height / 2);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function keyPressed() {
  if (key === "q" || key === "Q") tolerance = constrain(tolerance + 2, 0, 120);
  if (key === "a" || key === "A") tolerance = constrain(tolerance - 2, 0, 120);

  if (key === "w" || key === "W") threshold = constrain(threshold + 5, 0, 255);
  if (key === "s" || key === "S") threshold = constrain(threshold - 5, 0, 255);
}
