
const modeSelect = document.getElementById("modeSelect");
const speedSelect = document.getElementById("speedSelect");

const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

const fileStatus = document.getElementById("fileStatus");
const eventTable = document.getElementById("eventTable");
const journeyTable = document.getElementById("journeyTable");

let requestRecords = {};

let allEvents = [];
let events = [];
let currentIndex = 0;
let timer = null;
let totalFloorsTravelled = 0;
let latestRunID = null;
let initialFloors = { 1: 0, 2: 0 };

const elevators = {
    1: { floor: 0, passengers: 0, direction: 0, status: "Idle" },
    2: { floor: 0, passengers: 0, direction: 0, status: "Idle" }
};

// Checks values without treating numeric 0 as empty.
function hasValue(value) {
    return value !== undefined && value !== null && value !== "";
}

// Select events for the chosen mode and latest run.
function getModeEvents() {
    const selectedMode = modeSelect.value.toUpperCase();

    events = allEvents.filter(event => {
        const rowMode = (event.Mode || "").toUpperCase();

        const sameRun = latestRunID === null ||
            Number(event.RunID || 0) === Number(latestRunID);

        if (!sameRun) return false;

        if (selectedMode === "FCFS") {
            return rowMode === "FCFS";
        }

        return rowMode === "DIRECTION";
    });

    // Keep events in chronological order.
    events.sort((a, b) => Number(a.Time) - Number(b.Time));

    resetSimulation();
}

// Change between FCFS and Direction.
modeSelect.addEventListener("change", function () {
    pauseSimulation();

    if (allEvents.length > 0) {
        getModeEvents();
    }

    document.getElementById("activeMode").textContent =
        modeSelect.value === "FCFS" ? "FCFS" : "DIRECTION";
});

// Update the visual position and information of an elevator.
function updateElevatorDisplay(id) {
    const elevator = elevators[id];
    const car = document.getElementById("elevator" + id);

    // Floor 9 is at the top and Floor 0 is at the bottom.
    const position = (9 - elevator.floor) * 10;

    car.style.top = position + "%";

    document.getElementById("floor" + id).textContent =
        elevator.floor;

    document.getElementById("passengers" + id).textContent =
        elevator.passengers + " / 6";

    document.getElementById("capacity" + id).style.width =
        (elevator.passengers / 6 * 100) + "%";

    document.getElementById("status" + id).textContent =
        elevator.status;

    let directionText = "IDLE";

    if (elevator.direction === 1) {
        directionText = "↑ UP";
    } else if (elevator.direction === -1) {
        directionText = "↓ DOWN";
    }

    document.getElementById("direction" + id).textContent =
        directionText;
}

// Update dashboard statistics.
function updateStats(time) {
    document.getElementById("simTime").textContent = time;

    document.getElementById("floorsTravelled").textContent =
        totalFloorsTravelled;

    document.getElementById("completedEvents").textContent =
        currentIndex;

    document.getElementById("activeMode").textContent =
        modeSelect.value === "FCFS" ? "FCFS" : "DIRECTION";
}

// Add the current event to the Event Log table.
function addEventToTable(event) {
    if (currentIndex === 0) {
        eventTable.innerHTML = "";
    }

    const eventName = (event.Event || "EVENT").toUpperCase();
    const elevatorID = hasValue(event.ElevatorID) ? event.ElevatorID : "-";
    const requestID = hasValue(event.RequestID) ? event.RequestID : "-";
    const floor = hasValue(event.Floor) ? event.Floor : "-";
    const source = hasValue(event.Source) ? event.Source : "-";
    const destination = hasValue(event.Destination) ? event.Destination : "-";
    const passengers = hasValue(event.Passengers) ? event.Passengers : "0";

    let detail = "Simulation activity";

    if (eventName === "ASSIGNED") {
        detail = "Assigned: Floor " + source +
            " → Floor " + destination +
            " | " + passengers + " passenger(s)";
    } else if (eventName === "PICKUP") {
        detail = "Picked up " + passengers + " passenger(s) at Floor " +
            floor + " | Destination: Floor " + destination;
    } else if (eventName === "COMPLETED" || eventName === "DROPOFF") {
        detail = "Dropped off " + passengers + " passenger(s) at Floor " +
            floor + " | From Floor " + source;
    } else if (eventName === "MOVE") {
        detail = "Elevator moved to Floor " + floor +
            " | Request route: " + source + " → " + destination;
    }

    let eventClass = "";

    if (eventName === "MOVE") eventClass = "move";
    if (eventName === "ASSIGNED") eventClass = "assigned";
    if (eventName === "PICKUP") eventClass = "pickup";

    if (eventName === "DROPOFF" || eventName === "COMPLETED") {
        eventClass = "dropoff";
    }

    const row = document.createElement("tr");

    row.innerHTML = `
        <td>${event.Time || 0}</td>
        <td><span class="event-pill ${eventClass}">${eventName}</span></td>
        <td>${elevatorID}</td>
        <td>${requestID}</td>
        <td>${floor}</td>
        <td>${detail}</td>
    `;

    // Latest event appears at the top.
    eventTable.prepend(row);

    while (eventTable.children.length > 30) {
        eventTable.removeChild(eventTable.lastChild);
    }

    document.getElementById("eventCount").textContent =
        (currentIndex + 1) + " EVENTS";
}

// Update the journey details of each request.
function updateRequestHistory(event) {
    const requestID = event.RequestID;

    if (!hasValue(requestID) || requestID === "-") return;

    const recordKey = String(requestID);

    if (!requestRecords[recordKey]) {
        requestRecords[recordKey] = {
            requestID: requestID,
            elevatorID: hasValue(event.ElevatorID) ? event.ElevatorID : "-",
            source: hasValue(event.Source) ? event.Source : "-",
            destination: hasValue(event.Destination) ? event.Destination : "-",
            passengers: hasValue(event.Passengers) ? event.Passengers : "0",
            requestTime: hasValue(event.RequestTime) ? event.RequestTime : "-",
            pickupTime: "-",
            waitingTime: "-",
            completionTime: "-",
            status: "Waiting"
        };
    }

    const request = requestRecords[recordKey];
    const eventName = (event.Event || "").toUpperCase();

    if (hasValue(event.ElevatorID)) {
        request.elevatorID = event.ElevatorID;
    }

    if (hasValue(event.Source)) {
        request.source = event.Source;
    }

    if (hasValue(event.Destination)) {
        request.destination = event.Destination;
    }

    if (hasValue(event.Passengers)) {
        request.passengers = event.Passengers;
    }

    // Preserve request time even when it is 0.
    if (hasValue(event.RequestTime)) {
        request.requestTime = event.RequestTime;
    }

    if (eventName === "PICKUP") {
        // Use PickupTime when valid; otherwise use the event time.
        if (hasValue(event.PickupTime) && Number(event.PickupTime) >= 0) {
            request.pickupTime = event.PickupTime;
        } else {
            request.pickupTime = event.Time;
        }

        request.waitingTime =
            Number(request.pickupTime) - Number(request.requestTime);

        request.status = "Onboard";
    }

    if (eventName === "COMPLETED" || eventName === "DROPOFF") {
        request.completionTime = hasValue(event.CompletionTime) &&
            Number(event.CompletionTime) >= 0
            ? event.CompletionTime
            : event.Time;

        request.status = "Completed";
    }

    renderRequestHistory();
}

// Display all request records in the journey table.
function renderRequestHistory() {
    const records = Object.values(requestRecords).sort(
        (a, b) => Number(a.requestID) - Number(b.requestID)
    );

    document.getElementById("requestCount").textContent =
        records.length + " REQUESTS";

    if (records.length === 0) {
        journeyTable.innerHTML = `
            <tr>
                <td colspan="10" class="empty-message">
                    Request details will appear when the simulation starts.
                </td>
            </tr>
        `;
        return;
    }

    journeyTable.innerHTML = "";

    records.forEach(request => {
        const statusClass = request.status.toLowerCase();
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>#${request.requestID}</td>
            <td>${request.elevatorID}</td>
            <td>Floor ${request.source}</td>
            <td>Floor ${request.destination}</td>
            <td>${request.passengers}</td>
            <td>${request.requestTime}</td>
            <td>${request.pickupTime}</td>
            <td>${request.waitingTime}</td>
            <td>${request.completionTime}</td>
            <td><span class="request-status ${statusClass}">${request.status}</span></td>
        `;

        journeyTable.appendChild(row);
    });
}

// Process one simulation event.
function processEvent(event) {
    const elevatorID = Number(event.ElevatorID);
    const eventName = (event.Event || "").toUpperCase();
    const floor = Number(event.Floor);

    if (elevators[elevatorID]) {
        const elevator = elevators[elevatorID];

        if (eventName === "MOVE") {
            if (Number.isFinite(floor)) {
                elevator.floor = floor;
            }

            const directionValue = Number(event.Direction);

            if (directionValue === 1 || directionValue === -1) {
                elevator.direction = directionValue;
            }

            elevator.status = "Moving";
            totalFloorsTravelled++;
        }

        if (eventName === "ASSIGNED") {
            elevator.status = "Assigned";

            const directionValue = Number(event.Direction);

            if (directionValue === 1 || directionValue === -1) {
                elevator.direction = directionValue;
            }
        }

        if (eventName === "PICKUP") {
            const passengers = Number(event.Passengers) || 0;

            elevator.passengers += passengers;
            elevator.status = "Picking Up";
        }

        if (eventName === "DROPOFF" || eventName === "COMPLETED") {
            const passengers = Number(event.Passengers) || 0;

            elevator.passengers = Math.max(
                0,
                elevator.passengers - passengers
            );

            elevator.status = "Dropping Off";
        }

        if (eventName === "IDLE") {
            elevator.status = "Idle";
            elevator.direction = 0;
        }

        updateElevatorDisplay(elevatorID);
    }

    updateStats(event.Time || 0);
    updateRequestHistory(event);
    addEventToTable(event);
}

// Start or resume the simulation.
function playSimulation() {
    if (events.length === 0) {
        alert("Pehle Dev-C++ mein simulation run karo, phir dashboard refresh karo.");
        return;
    }

    if (currentIndex >= events.length) {
        resetSimulation();
    }

    if (timer !== null) return;

    timer = setInterval(function () {
        if (currentIndex >= events.length) {
            pauseSimulation();

            Object.keys(elevators).forEach(id => {
                elevators[id].status = "Completed";
                elevators[id].direction = 0;
                updateElevatorDisplay(id);
            });

            return;
        }

        const event = events[currentIndex];

        processEvent(event);
        currentIndex++;

        updateStats(event.Time || 0);

        if (currentIndex >= events.length) {
            pauseSimulation();

            Object.keys(elevators).forEach(id => {
                elevators[id].status = "Completed";
                elevators[id].direction = 0;
                updateElevatorDisplay(id);
            });
        }

    }, Number(speedSelect.value));
}

// Pause the simulation.
function pauseSimulation() {
    if (timer !== null) {
        clearInterval(timer);
        timer = null;
    }
}

// Reset the selected simulation mode.
function resetSimulation() {
    pauseSimulation();

    currentIndex = 0;
    totalFloorsTravelled = 0;
    requestRecords = {};

    elevators[1] = {
        floor: initialFloors[1],
        passengers: 0,
        direction: 0,
        status: "Idle"
    };

    elevators[2] = {
        floor: initialFloors[2],
        passengers: 0,
        direction: 0,
        status: "Idle"
    };

    updateElevatorDisplay(1);
    updateElevatorDisplay(2);

    updateStats(0);

    eventTable.innerHTML = `
        <tr>
            <td colspan="6" class="empty-message">
                Press Play to start the simulation.
            </td>
        </tr>
    `;

    document.getElementById("eventCount").textContent = "0 EVENTS";
    document.getElementById("requestCount").textContent = "0 REQUESTS";

    journeyTable.innerHTML = `
        <tr>
            <td colspan="10" class="empty-message">
                Press Play to view request journeys.
            </td>
        </tr>
    `;
}

// Button events.
playBtn.addEventListener("click", playSimulation);
pauseBtn.addEventListener("click", pauseSimulation);
resetBtn.addEventListener("click", resetSimulation);

function createDemoEvents() {
    const sampleEvents = [
        { Time: 1, Event: "ASSIGNED", ElevatorID: 1, RequestID: 1, Floor: 2, Source: 2, Destination: 7, Passengers: 2, RequestTime: 1, Direction: 1 },
        { Time: 1, Event: "ASSIGNED", ElevatorID: 2, RequestID: 2, Floor: 8, Source: 8, Destination: 3, Passengers: 1, RequestTime: 1, Direction: -1 },

        { Time: 2, Event: "MOVE", ElevatorID: 1, RequestID: 1, Floor: 3, Source: 2, Destination: 7, Passengers: 2, Direction: 1 },
        { Time: 2, Event: "MOVE", ElevatorID: 2, RequestID: 2, Floor: 7, Source: 8, Destination: 3, Passengers: 1, Direction: -1 },

        { Time: 3, Event: "MOVE", ElevatorID: 1, RequestID: 1, Floor: 2, Source: 2, Destination: 7, Passengers: 2, Direction: 1 },
        { Time: 3, Event: "PICKUP", ElevatorID: 1, RequestID: 1, Floor: 2, Source: 2, Destination: 7, Passengers: 2, RequestTime: 1, PickupTime: 3, Direction: 1 },

        { Time: 4, Event: "MOVE", ElevatorID: 1, RequestID: 1, Floor: 3, Source: 2, Destination: 7, Passengers: 2, Direction: 1 },
        { Time: 4, Event: "MOVE", ElevatorID: 2, RequestID: 2, Floor: 6, Source: 8, Destination: 3, Passengers: 1, Direction: -1 },

        { Time: 5, Event: "MOVE", ElevatorID: 1, RequestID: 1, Floor: 4, Source: 2, Destination: 7, Passengers: 2, Direction: 1 },
        { Time: 5, Event: "MOVE", ElevatorID: 2, RequestID: 2, Floor: 5, Source: 8, Destination: 3, Passengers: 1, Direction: -1 },

        { Time: 6, Event: "MOVE", ElevatorID: 1, RequestID: 1, Floor: 5, Source: 2, Destination: 7, Passengers: 2, Direction: 1 },
        { Time: 6, Event: "MOVE", ElevatorID: 2, RequestID: 2, Floor: 4, Source: 8, Destination: 3, Passengers: 1, Direction: -1 },

        { Time: 7, Event: "MOVE", ElevatorID: 1, RequestID: 1, Floor: 6, Source: 2, Destination: 7, Passengers: 2, Direction: 1 },
        { Time: 7, Event: "MOVE", ElevatorID: 2, RequestID: 2, Floor: 3, Source: 8, Destination: 3, Passengers: 1, Direction: -1 },

        { Time: 8, Event: "MOVE", ElevatorID: 1, RequestID: 1, Floor: 7, Source: 2, Destination: 7, Passengers: 2, Direction: 1 },
        { Time: 8, Event: "PICKUP", ElevatorID: 2, RequestID: 2, Floor: 3, Source: 8, Destination: 3, Passengers: 1, RequestTime: 1, PickupTime: 8, Direction: -1 },

        { Time: 9, Event: "DROPOFF", ElevatorID: 1, RequestID: 1, Floor: 7, Source: 2, Destination: 7, Passengers: 2, CompletionTime: 9 },
        { Time: 10, Event: "DROPOFF", ElevatorID: 2, RequestID: 2, Floor: 3, Source: 8, Destination: 3, Passengers: 1, CompletionTime: 10 },

        { Time: 11, Event: "IDLE", ElevatorID: 1, Floor: 7 },
        { Time: 11, Event: "IDLE", ElevatorID: 2, Floor: 3 }
    ];

    return ["FCFS", "DIRECTION"].flatMap(mode =>
        sampleEvents.map(event => ({
            ...event,
            Mode: mode,
            RunID: 1
        }))
    );
}


// Load the latest simulation data from the Node.js backend.
async function loadSimulationAutomatically() {
    try {
        const response = await fetch("/api/data");

        if (!response.ok) {
            throw new Error("Backend server not available");
        }

        const data = await response.json();

        allEvents = data.events || [];

        // Read the saved elevator positions.
        const savedFloors = String(data.state || "0\n0")
            .trim()
            .split(/\s+/);

        if (savedFloors.length >= 2) {
            initialFloors[1] = Number(savedFloors[0]) || 0;
            initialFloors[2] = Number(savedFloors[1]) || 0;
        }

        if (allEvents.length > 0) {
            // Find the latest simulation run.
            latestRunID = Math.max(
                ...allEvents.map(event => Number(event.RunID || 0))
            );

            const latestEvents = allEvents.filter(
                event => Number(event.RunID || 0) === latestRunID
            );

            // Get the starting floor of each elevator from its first
            // assignment in the latest run.
            [1, 2].forEach(id => {
                const firstAssignment = latestEvents.find(event =>
                    Number(event.ElevatorID) === id &&
                    (event.Event || "").toUpperCase() === "ASSIGNED"
                );

                if (firstAssignment && hasValue(firstAssignment.Floor)) {
                    initialFloors[id] = Number(firstAssignment.Floor);
                }
            });

            getModeEvents();

            fileStatus.textContent =
                "Latest run " + latestRunID +
                " loaded automatically from the C++ output";

            fileStatus.style.color = "#25875f";

        } else {
            fileStatus.textContent =
                "Backend connected. Run the C++ simulation first, then refresh this page.";
        }

    } 
 catch (error) {
    allEvents = createDemoEvents();
    latestRunID = 1;

    initialFloors[1] = 0;
    initialFloors[2] = 0;

    getModeEvents();

    fileStatus.textContent =
        "Demo Mode: Sample simulation loaded successfully.";

    fileStatus.style.color = "#25875f";
}

}

// Initial dashboard state.
updateElevatorDisplay(1);
updateElevatorDisplay(2);
updateStats(0);

loadSimulationAutomatically();
