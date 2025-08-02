const status = document.getElementById("status");
const arrow = document.getElementById("arrow");

let userLat, userLon, pubLat, pubLon, currentHeading;

function getBearing(lat1, lon1, lat2, lon2) {
  const toRad = x => x * Math.PI / 180;
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
            Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

// Get current position
navigator.geolocation.getCurrentPosition((position) => {
  userLat = position.coords.latitude;
  userLon = position.coords.longitude;
  status.textContent = "Searching for nearby pubs...";

  const query = `
    [out:json];
    (
      node["amenity"="bar"](around:1500,${userLat},${userLon});
      node["amenity"="pub"](around:1500,${userLat},${userLon});
    );
    out body;
  `;

  fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: query
  })
  .then(res => res.json())
  .then(data => {
    if (!data.elements.length) {
      status.textContent = "No bars or pubs found nearby.";
      return;
    }

    const place = data.elements[0];
    pubLat = place.lat;
    pubLon = place.lon;
    status.textContent = `Pointing to: ${place.tags.name || "a nearby pub"}`;
  });
});

// Listen to device orientation
window.addEventListener('deviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', (event) => {
  if (pubLat === undefined) return;

  let heading = event.alpha;
  if (typeof event.webkitCompassHeading !== "undefined") {
    heading = event.webkitCompassHeading;
  }

  if (heading !== null && heading !== undefined) {
    const bearingToPub = getBearing(userLat, userLon, pubLat, pubLon);
    const rotation = (bearingToPub - heading + 360) % 360;
    arrow.style.transform = `rotate(${rotation}deg)`;
  }
});
