// What is this:
// A super basic proof of concept that shows how to request OSM data from inside of a p5js sketch. 

// Where I was at
// - It current quests data for a small area of central london and just draws roads
// - I was part way through implementing a heatmap that I could use to guide particles (half implemented) along roads
// - The idea was going to be that particles are attracted to cells on the heat map (which would be weighted based on how big of a road passes through the grid)

// Other ideas 
// - Draw all building outlines in an area (overpass QL below for fetching buildings)

// General thoughts
// - Seems fun but needs a fair amout of boilerplate but once that is done there are quite a few applications and fun things
// - Requesting live seems doable but the size of the data could be a lot for some connections so might be best to encode the data for the actual sketch


// Link
//https://overpass-turbo.eu/#
//https://wiki.openstreetmap.org/wiki/Key:highway
//https://bboxfinder.com/#51.484804,-0.205994,51.531590,-0.110893

/**
[out:json][timeout:25];
    (
      way["building"](51.484,-0.205,51.531,-0.110);
      relation["building"](51.484,-0.205,51.531,-0.110);
      way["highway"](51.484,-0.205,51.531,-0.110);
    );
    out geom;
*/

const WIDTH = 500;
const HEIGHT = 500;

const BOUNDS = [51.484,-0.205,51.531,-0.110];
const VALID_HIGHWAYS = new Set([
  "motorway",
  "trunk",
  "primary",
  "secondary",
  "tertiary",
  // "unclassified",
  // "residential"
]);

const COUNT  = 100;
const LIFETIME = 200;
const HEAT_MAP_RESOLUTION = 10;

let route = [];
let particles = [];
let heatMap = [];

function setup() {
  createCanvas(WIDTH, HEIGHT);
  // Help blind or low-vision users understand your sketch
  describe("A 400 by 400 pixel gray canvas.");
  strokeWeight(2);

  for (let i = 0; i < COUNT; i++) {
    particles.push({
      pos: createVector(width/2, height/2),
      vel: createVector(random(-1, 1), random(-1, 1))
    });
  }

  for (let x = 0; x < WIDTH; x += HEAT_MAP_RESOLUTION) {
    let row = parseInt(x/HEAT_MAP_RESOLUTION);
    heatMap[row] = [];
    for (let y = 0; y < HEIGHT; y += HEAT_MAP_RESOLUTION) {
      heatMap[row].push(255);
    }
  }

  test();
}

function draw() {
  //background(220);

  stroke(0);
  ellipse(width/2, height/2, 20, 20);
  for (let p of particles) {

    stroke(255, 0, 255);
    p.pos.add(p.vel);
    //point(p.pos.x, p.pos.y);
  }
  
  for (let x = 0; x < WIDTH; x += HEAT_MAP_RESOLUTION) {
    for (let y = 0; y < HEIGHT; y += HEAT_MAP_RESOLUTION) {
      point(x, y);
    }
  }
}

async function test() {
  var query = `
    [bbox:${BOUNDS[0]}, ${BOUNDS[1]}, ${BOUNDS[2]}, ${BOUNDS[3]}]
    [out:json]
    [timeout:90]
    ;
    way["highway"](${BOUNDS[0]}, ${BOUNDS[1]}, ${BOUNDS[2]}, ${BOUNDS[3]});
    out geom;
  `;
  var result = await fetch(
    "https://overpass-api.de/api/interpreter",
    {
      method: "POST",
      body: "data=" + encodeURIComponent(query),
    }
  ).then((data) => data.json());

  print(result);
  if (result.ok) {
    print("problem");
    return;
  }

  result["elements"].forEach((element) => {
    if (element.tags?.highway && VALID_HIGHWAYS.has(element.tags.highway)) {
      let prev = null;
      element.geometry.forEach((geo) => {
        let coord = convertCoord(geo.lat, geo.lon);
        if (prev != null) {
          line(prev.x, prev.y, coord.x, coord.y);
        }

        let testX = constrain(parseInt(coord.x / HEAT_MAP_RESOLUTION) - 1, 0, parseInt(WIDTH / HEAT_MAP_RESOLUTION)-1);
        let testY = constrain(parseInt(coord.y / HEAT_MAP_RESOLUTION) - 1, 0, parseInt(HEIGHT / HEAT_MAP_RESOLUTION)-1);
        print(testX);
        print(testY);
        print(heatMap[testX][testY]);
        
        prev = coord;
      });
    }

  });
  

  // console.log(JSON.stringify(result, null, 2));
}

function convertCoord(inLat, inLong) {
    return createVector(
      map(inLat, BOUNDS[0], BOUNDS[2], 0, WIDTH),
      map(inLong, BOUNDS[1], BOUNDS[3], 0, HEIGHT));
}