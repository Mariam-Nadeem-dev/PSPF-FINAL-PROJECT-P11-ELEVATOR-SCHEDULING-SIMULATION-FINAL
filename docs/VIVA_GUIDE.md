# P11 Elevator Scheduler – Beginner-Friendly Viva Guide

## 1. What does the project do?
It simulates two elevators serving floors 0 to 9. Users enter source floor, destination floor, passenger count and request arrival time. The program validates requests, assigns them to elevators, records movement/pickup/drop-off events and compares FCFS with Direction-Based scheduling.

## 2. Why are two elevators used?
Two elevators allow the scheduler to serve requests in parallel and compare how requests are distributed between independent elevator positions and routes.

## 3. Which data structures are used?
- `struct Request` stores one passenger group's request details: ID, source, destination, passenger count, arrival time, pickup time, assigned elevator, status, completion time and waiting time.
- `struct Elevator` stores one elevator's ID, current floor, direction, current passengers, capacity, floors travelled and availability.
- `Request requests[MAX_REQUESTS]` stores up to 100 requests.
- `Elevator elevators[ELEVATORS]` stores the two elevator records.
- `struct SimulationResult` stores the summary metrics of one algorithm run so both modes can be compared.

A structure groups related information under one name. An array stores multiple records of the same type.

## 4. How does validation work?
`readInteger()` safely handles nonnumeric console input by clearing the input error and asking again. `validRequest()` checks that both floors are from 0 to 9, source and destination differ, passenger count is from 1 to 6, and arrival time is not negative. An invalid request is rejected in full.

## 5. How is capacity enforced?
Each elevator has capacity 6. `reservedPassengers()` adds the passengers already onboard and groups already assigned to that elevator. `chooseElevator()` only assigns a request if the total reserved passengers plus the new group does not exceed capacity. A group is never divided between elevators.

## 6. What is FCFS?
FCFS means First Come First Serve. Requests are sorted by arrival time. The scheduler checks Elevator 1 and then Elevator 2 and assigns each eligible request to the first idle elevator that can take the whole group. An elevator handles one assigned request at a time in this baseline mode.

## 7. What is Direction-Based Scheduling?
It considers an elevator's current floor, direction, available capacity and the pickup floor of a new request. It can assign multiple suitable same-direction requests to one route. The elevator serves assigned stops ahead; when no stop remains ahead, it reverses if an assigned stop remains behind.

## 8. How are the algorithms compared?
`simulate()` runs each algorithm on a separate copy of the same accepted requests and the same starting floors. It calculates total, completed and pending requests; passenger-weighted average waiting time; total floors travelled; simulation time; and floors travelled by each elevator. `printComparison()` prints a side-by-side FCFS versus Direction-Based table and appends it to `results.txt`.

## 9. How is waiting time calculated?
Waiting time for one request is `pickupTime - requestTime`. Average waiting time is passenger-weighted:

`sum(waitingTime × passengerCount) / total passengers picked up`

Pending requests are not included. If nobody is picked up, the report shows `N/A`.

## 10. How does file handling work?
- `requests.txt`: accepted requests from the latest input batch.
- `results.txt`: both algorithm reports and the calculated comparison table.
- `simulation_log.txt`: readable event records.
- `simulation_log.csv`: structured events for the dashboard.
- `simulation_history.json`: JSON summaries for each mode and run.
- `elevator_state.txt`: final elevator floors loaded at the next program start.
- `project_counters.txt`: next request and run identifiers.

The program uses `ifstream` to read saved state/counters and `ofstream` to write output files. The Node.js server reads the CSV and JSON files and provides them to the dashboard at `/api/data`.

## 11. Important functions
| Function | Purpose |
|---|---|
| `readInteger()` | Reads an integer and recovers from nonnumeric input. |
| `validRequest()` | Checks request rules. |
| `loadState()` / `saveState()` | Load and save elevator floors and counters. |
| `reservedPassengers()` | Calculates reserved capacity for one elevator. |
| `elevatorHasWork()` | Checks whether an elevator has assigned/onboard requests. |
| `updateDirection()` | Keeps or changes the elevator's direction based on assigned stops. |
| `chooseElevator()` | Selects a suitable elevator for a request. |
| `assignRequests()` | Assigns eligible pending requests. |
| `processFloor()` | Handles drop-offs and pickups at the current floor. |
| `moveElevators()` | Moves elevators one floor and logs movement. |
| `simulate()` | Runs one scheduling algorithm and calculates its metrics. |
| `printComparison()` | Displays and saves the comparison table. |
| `writeJsonSummary()` | Appends one algorithm summary to JSON history. |

## 12. Likely viva questions

**Q: Why do you use a structure for a request?**  
A: A request has several related values. A structure keeps them together as one record.

**Q: Why use arrays instead of a queue or vector?**  
A: The course scope allows fixed-size arrays, and the project has a defined maximum of 100 requests and two elevators.

**Q: Can a group of seven passengers be split into two elevators?**  
A: No. A request must fit as a whole. More than six passengers is rejected.

**Q: What does direction mean in the code?**  
A: `1` means up, `-1` means down and `0` means idle.

**Q: How does the system know which request to serve next?**  
A: FCFS uses arrival order and an idle elevator. Direction-Based checks direction, current position, route suitability and reserved capacity.

**Q: Why do both algorithms get copies of the requests?**  
A: The first simulation changes request statuses and elevator assignments. Separate copies ensure both algorithms start with the same input data.

**Q: What happens if both elevators cannot fit a waiting group?**  
A: The request remains pending until an elevator has enough available capacity.

**Q: Is request time the real clock?**  
A: No. It is simulated time in seconds. Each floor movement advances the simulation clock by one second.

**Q: Why is average waiting time passenger-weighted?**  
A: A request with four passengers represents four people waiting, so the waiting time is multiplied by the passenger count before calculating the average.

**Q: How does the dashboard receive events?**  
A: The C++ program writes `simulation_log.csv`. The local Node.js server reads it and returns parsed event data through `/api/data`.

**Q: Does the project require a web server to run the C++ simulation?**  
A: No. The C++ simulation runs separately. The Node server is only used to serve the dashboard and its data API.

**Q: What is not yet verified?**  
A: The project still needs a run on the team's Windows/Dev-C++ submission computer, genuine screenshots, A2/A3 consistency review and the team's GitHub push.
