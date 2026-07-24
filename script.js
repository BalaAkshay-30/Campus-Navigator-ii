// ===========================================
// VNRVJIET Smart Campus Navigator
// (with integrated Junction Editor)
// ===========================================

// ==========================
// Create Map
// ==========================

const map = L.map("map").setView([17.538668, 78.385446], 19);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap Contributors",
    maxZoom: 22
}).addTo(map);

// ==========================
// Buildings
// ==========================

const buildings = {

    "Main Gate": {
        coords: [17.541547154956778, 78.3867861008402],
        info: "Main Entrance"
    },

    "Bus Parking": {
        coords: [17.539150777856058, 78.3863032358324],
        info: "College Bus Parking"
    },

    "Sports Complex": {
        coords: [17.540565078951516, 78.38545022598052],
        info: "Indoor Sports Complex"
    },

    "Management Block": {
        coords: [17.54107913502416, 78.38554143456408],
        info: "Management Block"
    },

    "Admin Block": {
        coords: [17.536506073141094, 78.38491052364165],
        info: "Administrative Block"
    },

    "A Block": {
        coords: [17.537315217570676, 78.38476698471558],
        info: "Academic Block A"
    },

    "Silicon Bhavan": {
        coords: [17.53737116387948, 78.38478655069446],
        info: "Silicon Bhavan"
    },

    "B Block": {
        coords: [17.53774392533811, 78.38465444206423],
        info: "Academic Block B"
    },

    "C Block": {
        coords: [17.538090897330065, 78.38479011056663],
        info: "Academic Block C"
    },

    "Canteen": {
        coords: [17.538365085908858, 78.38479484963928],
        info: "Student Canteen"
    },

    "E Block": {
        coords: [17.537200, 78.385350],
        info: "CSE Departments"
    },

    "D Block": {
        coords: [17.53665302604159, 78.3850534160283],
        info: "Civil, Mechanical & Automobile"
    },

    "Civil Block": {
        coords: [17.536758418636587, 78.38495131885558],
        info: "Civil Engineering"
    },

    "PG Block": {
        coords: [17.536855498746466, 78.38434211839447],
        info: "Post Graduate Block"
    }

};

// ===============================
// Road Junctions
// ===============================

const junctions = {

    J1: [17.541339998742213, 78.38678332193798],

    J2: [17.540751776101697, 78.3867135636472],

    J3: [17.54027352411319, 78.38663041591646],

    J4: [17.541378361022034, 78.38633805925181],

    J5: [17.54107146255617, 78.38610872522301],

    J6: [17.540738988631794, 78.38624963376088],

    J7: [17.54053438899062, 78.38567026459532],

    J8: [17.54020191408117, 78.3861692026211],

    J9: [17.539935933714574, 78.38649647326073],

    J10: [17.53951138732083, 78.38606723753868],

    J11: [17.539102185036455, 78.38561656771905],

    J12: [17.538565105636515, 78.38527859875153],

    J13: [17.538068945157953, 78.38513910400621],

    J14: [17.537565110705142, 78.38499426656837],

    J15: [17.53711242576407, 78.38485210902836],

    J16: [17.53673646622508, 78.38459994278345],

    J17: [17.536700660514043, 78.3847555280094],

};

const roadGraph = {
    J1: ["J2"],
    J2: ["J1", "J3", "J4"],
    J3: ["J2", "J9"],
    J4: ["J2", "J5"],
    J5: ["J4", "J6", "J8"],
    J6: ["J5", "J7"],
    J7: ["J6", "J8"],
    J8: ["J5", "J7", "J10"],
    J9: ["J3", "J10"],
    J10: ["J8", "J9", "J11"],
    J11: ["J10", "J12"],
    J12: ["J11", "J13"],
    J13: ["J12", "J14"],
    J14: ["J13", "J15"],
    J15: ["J14", "J16", "J17"],
    J16: ["J15", "J17"],
    J17: ["J15", "J16"]
};

const buildingToRoad = {

    "Main Gate": "J1",
    "Bus Parking": "J2",
    "Sports Complex": "J3",
    "Management Block": "J4",
    "Admin Block": "J5",
    "Canteen": "J6",
    "A Block": "J7",
    "Silicon Bhavan": "J8",
    "B Block": "J9",
    "C Block": "J10",
    "E Block": "J11",
    "D Block": "J12",
    "PG Block": "J13",
    "Civil Block": "J12"

};

// ==========================
// Add Building Markers
// ==========================

for (let place in buildings) {

    L.marker(buildings[place].coords)
        .addTo(map)
        .bindPopup(
            `<b>${place}</b><br>${buildings[place].info}`
        );

}

// ==========================
// Populate Dropdowns
// ==========================

const source = document.getElementById("source");
const destination = document.getElementById("destination");

source.innerHTML = "";
destination.innerHTML = "";

for (let place in buildings) {

    source.innerHTML +=
        `<option value="${place}">${place}</option>`;

    destination.innerHTML +=
        `<option value="${place}">${place}</option>`;

}

source.selectedIndex = 0;
destination.selectedIndex = 1;

// ===========================================
// Distance Function (Haversine Formula)
// ===========================================

function getJunctionDistance(j1, j2) {

    const lat1 = junctions[j1][0] * Math.PI / 180;
    const lon1 = junctions[j1][1] * Math.PI / 180;

    const lat2 = junctions[j2][0] * Math.PI / 180;
    const lon2 = junctions[j2][1] * Math.PI / 180;

    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1) *
        Math.cos(lat2) *
        Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
    );

    return 6371000 * c;

}

// ===========================================
// Dijkstra Shortest Path Algorithm
// ===========================================

function dijkstra(start, end) {

    let distances = {};
    let previous = {};
    let unvisited = [];

    for (let place in roadGraph) {
        distances[place] = Infinity;
        previous[place] = null;
        unvisited.push(place);
    }

    distances[start] = 0;

    while (unvisited.length > 0) {

        unvisited.sort((a, b) => distances[a] - distances[b]);

        const current = unvisited.shift();

        if (current === end)
            break;

        roadGraph[current].forEach(neighbour => {

            const newDistance =
                distances[current] +
                getJunctionDistance(current, neighbour);

            if (newDistance < distances[neighbour]) {
                distances[neighbour] = newDistance;
                previous[neighbour] = current;
            }

        });

    }

    let path = [];
    let current = end;

    while (current !== null) {
        path.unshift(current);
        current = previous[current];
    }

    return {
        path: path,
        distance: distances[end]
    };

}

// ===========================================
// Draw Route
// ===========================================

let routeLine = null;

function findRoute() {

    const source = document.getElementById("source").value;
    const destination = document.getElementById("destination").value;

    if (source === destination) {
        alert("Please select different locations.");
        return;
    }

    const startRoad = buildingToRoad[source];
    const endRoad = buildingToRoad[destination];

    const result = dijkstra(startRoad, endRoad);

    if (routeLine) {
        map.removeLayer(routeLine);
    }

    let coordinates = [];

    coordinates.push(buildings[source].coords);

    result.path.forEach(j => {
        coordinates.push(junctions[j]);
    });

    coordinates.push(buildings[destination].coords);

    routeLine = L.polyline(coordinates, {
        color: "#0b8f47",
        weight: 6,
        opacity: 0.9
    }).addTo(map);

    map.fitBounds(routeLine.getBounds(), {
        padding: [40, 40]
    });

    const walkingTime = Math.ceil(result.distance / 80);

    document.getElementById("result").innerHTML = `
        <h2>Shortest Route</h2>
        <div class="route-box">
            <b>From:</b> ${source}<br><br>
            <b>To:</b> ${destination}<br><br>
            <b>Path:</b><br>
            ${result.path.join(" ➜ ")}
            <br><br>
            <b>Total Distance:</b>
            ${result.distance.toFixed(0)} meters
            <br><br>
            <b>Estimated Walking Time:</b>
            ${walkingTime} minutes
        </div>
    `;

}

// ===========================================
// JUNCTION EDITOR
// ===========================================

const junctionMarkers = {};
let editMode = false;

function renderJunctionMarker(id) {

    if (junctionMarkers[id]) {
        map.removeLayer(junctionMarkers[id]);
    }

    const dragMarker = L.marker(junctions[id], {
        draggable: true,
        icon: L.divIcon({
            className: "junction-icon",
            html: `<div style="
                width:14px;height:14px;border-radius:50%;
                background:#ff4d4d;border:2px solid #7a0000;
            "></div>`,
            iconSize: [14, 14],
            iconAnchor: [7, 7]
        })
    }).addTo(map);

    dragMarker.bindTooltip(id, {
        permanent: true,
        direction: "top",
        offset: [0, -10]
    });

    dragMarker.on("dragend", (e) => {
        const { lat, lng } = e.target.getLatLng();
        junctions[id] = [lat, lng];
        console.log(`${id} moved to:`, junctions[id]);
    });

    dragMarker.on("click", () => {
        if (!editMode) return;
        if (confirm(`Delete junction ${id}? You'll need to remove it from roadGraph manually.`)) {
            map.removeLayer(dragMarker);
            delete junctionMarkers[id];
            delete junctions[id];
            delete roadGraph[id];
            console.log(`${id} deleted. Remember to remove references to it in roadGraph.`);
        }
    });

    junctionMarkers[id] = dragMarker;

}

for (let j in junctions) {
    renderJunctionMarker(j);
}

map.on("click", (e) => {

    if (!editMode) return;

    const newId = prompt("Enter an ID for this junction (e.g. J14):");

    if (!newId) return;

    if (junctions[newId]) {
        alert(`${newId} already exists. Choose a different ID.`);
        return;
    }

    junctions[newId] = [e.latlng.lat, e.latlng.lng];
    roadGraph[newId] = [];

    renderJunctionMarker(newId);

    console.log(`Added ${newId}:`, junctions[newId]);
    console.log("Don't forget to add its connections in roadGraph!");

});

// ---- Editor UI panel (built as a plain fixed div, not a Leaflet control,
//      so it can never be hidden by Leaflet's own control-container CSS) ----

function buildEditorPanel() {

    const panel = document.createElement("div");
    panel.id = "editorPanel";

    panel.style.position = "fixed";
    panel.style.top = "12px";
    panel.style.right = "12px";
    panel.style.zIndex = "99999";
    panel.style.background = "white";
    panel.style.padding = "10px";
    panel.style.borderRadius = "8px";
    panel.style.boxShadow = "0 2px 8px rgba(0,0,0,0.35)";
    panel.style.fontFamily = "sans-serif";
    panel.style.fontSize = "13px";
    panel.style.minWidth = "180px";

    panel.innerHTML = `
        <button id="toggleEditBtn" style="margin-bottom:6px;width:100%;padding:6px;">
            Enable Edit Mode
        </button>
        <button id="exportBtn" style="width:100%;padding:6px;">
            Export Junctions
        </button>
    `;

    document.body.appendChild(panel);

    document.getElementById("toggleEditBtn").addEventListener("click", (e) => {
        editMode = !editMode;
        e.target.textContent = editMode
            ? "Disable Edit Mode"
            : "Enable Edit Mode";
        e.target.style.background = editMode ? "#ffdddd" : "";
    });

    document.getElementById("exportBtn").addEventListener("click", () => {

        let output = "const junctions = {\n\n";

        for (let id in junctions) {
            output += `    ${id}: [${junctions[id][0]}, ${junctions[id][1]}],\n\n`;
        }

        output += "};";

        console.log(output);

        const textarea = document.createElement("textarea");
        textarea.value = output;
        textarea.style.position = "fixed";
        textarea.style.top = "10%";
        textarea.style.left = "10%";
        textarea.style.width = "80%";
        textarea.style.height = "60%";
        textarea.style.zIndex = "999999";
        textarea.style.fontFamily = "monospace";
        textarea.style.fontSize = "13px";
        document.body.appendChild(textarea);
        textarea.select();

        const closeNote = document.createElement("div");
        closeNote.textContent = "Copy this, then click anywhere to close.";
        closeNote.style.position = "fixed";
        closeNote.style.top = "8%";
        closeNote.style.left = "10%";
        closeNote.style.zIndex = "999999";
        closeNote.style.background = "#222";
        closeNote.style.color = "white";
        closeNote.style.padding = "4px 8px";
        document.body.appendChild(closeNote);

        const cleanup = () => {
            textarea.remove();
            closeNote.remove();
            document.removeEventListener("click", cleanupOnOutsideClick);
        };

        const cleanupOnOutsideClick = (ev) => {
            if (ev.target !== textarea) cleanup();
        };

        setTimeout(() => {
            document.addEventListener("click", cleanupOnOutsideClick);
        }, 100);

    });

}

buildEditorPanel();