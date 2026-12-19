// Tentacle2.js 
// Matthew Carney (matthewcarney.net), Aug 2026

let count = 400;
let seed = 0.1;
let reset = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  noStroke();
}

function draw() {
	background(0,60);
	translate(width/2, height/2);
	
	var time = (millis() / 1000);
	time = sin(time/4) * 10;
  
	if (abs(time) < 0.1 && !reset) {
      seed = random(0, 0.5);
      reset = true;
	} else {
      reset = false;
    }

	for (let i = count; i > 0; i--) {
        var index = i;
        if (index > count / 2) {
          index -= count / 2;
        }
      
		var rand = (sin(index * 52.12) * 32087) % 1;
		var miniIndex = index * 0.0065;      

		var x = Math.sin((miniIndex * time) * seed) * (3 * index);
		var y = Math.cos((miniIndex * time) + (seed/index)) * (0.4 * index);

        if (i > count / 2) {
          x = -x; 
          y = -y;
        }

        var baseColor = lerp(0, 255, index / count);
		fill(baseColor, 0, (baseColor / sin(((count/2) - index)  * (abs(time) * 0.001))))
		rect(x, y, (rand*10) + 2, (rand*7) + 2);
	}
}