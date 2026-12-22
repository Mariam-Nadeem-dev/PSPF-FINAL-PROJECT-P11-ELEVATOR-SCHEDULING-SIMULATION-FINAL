# P11 – Elevator Scheduler Simulation

A first-semester procedural C++ simulation of two elevators serving floors 0–9. Each elevator can carry up to six passengers. The project compares a First Come First Serve (FCFS) baseline with a proposed Direction-Based multi-stop scheduler and displays the generated event history in a local web dashboard.

## Team
- Mariam Nadeem — Roll No. 017
- Maryam Nasir — Roll No. 004
- Araf Khan — Roll No. 009

## System configuration
- Two elevators; saved starting floors are loaded from `devCpp/elevator_state.txt`.
- Floors 0 through 9.
- Maximum capacity: six passengers per elevator.
- A request must have different source and destination floors, a passenger count from 1 to 6, and a non-negative arrival time.
- A group is never split between elevators. A request above six passengers is rejected in full.
- Up to 100 requests can be entered in one run.

## Project objectives
1. Accept and validate passenger requests.
2. Store requests using structures and fixed-size arrays.
3. Schedule requests according to elevator position and direction.
4. Enforce elevator capacity without splitting passenger groups.
5. Coordinate two elevators through one scheduler.
6. Calculate total floors travelled.
7. Calculate passenger-weighted average waiting time.
8. Compare the proposed scheduler with FCFS.

## Scheduling algorithms
- **FCFS:** requests are considered in arrival-time order and assigned to the first available elevator (Elevator 1 is checked first).
- **Direction-Based:** suitable same-direction requests can be reserved on an elevator's current route, subject to capacity. The elevator serves stops ahead and reverses when no assigned stop remains in its current direction.

Both algorithms receive separate copies of the same accepted requests and the same initial elevator positions. Their results are calculated by the simulation.

## Technologies
- C++11 procedural programming: functions, structures, fixed-size arrays, loops, conditionals and file streams.
- HTML, CSS and JavaScript for the dashboard.
- Node.js built-in HTTP and file-system modules for the local API.

## Folder structure
```text
P11-Elevator-Scheduler-Final/
├── devCpp/
│   ├── main.cpp
│   ├── ElevatorScheduler.dev
│   ├── Makefile.win
│   └── generated data files (requests, logs, results, state, counters)
├── vs code/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── docs/
│   ├── scheduling and implementation notes
│   ├── setup, testing and viva documentation
│   └── screenshots/README.txt
├── Screenshots/
│   └── README.md
├── Test_Results/
│   └── TEST_REPORT.md
├── server.js
├── FRONTEND-SETUP.txt
└── README.md
```

## Compile and run the C++ program
1. Open `devCpp/ElevatorScheduler.dev` in Dev-C++ (or open `devCpp/main.cpp`).
2. Compile using F9 and run using F10.
3. Enter a request count from 1 to 100.
4. For each request, enter source floor, destination floor, passenger count and arrival time.
5. Nonnumeric entries are cleared and the relevant field is requested again. Invalid numeric request values are rejected.

A request's arrival time is a simulation-clock value in seconds, not Windows wall-clock time. The simulation begins at the earliest accepted request time so long idle periods before the first request do not waste simulation steps.

## Run the dashboard
1. Install Node.js if it is not already installed.
2. Open the project root (the folder containing `server.js`) in VS Code.
3. In the terminal, run `node server.js`.
4. Open `http://localhost:3000` in a browser.
5. Run the C++ simulation, then refresh the dashboard. The Node API reads `devCpp/simulation_log.csv` and `devCpp/simulation_history.json`.

Manual CSV upload is not part of this version; the dashboard reads the generated CSV automatically through the local Node server. GitHub Pages alone cannot run the C++ simulation or this Node API.

## Generated files
| File | Purpose |
|---|---|
| `requests.txt` | Accepted requests for the latest input batch |
| `results.txt` | Appended FCFS and Direction-Based performance reports |
| `simulation_log.txt` | Readable event log |
| `simulation_log.csv` | Structured events used by the dashboard |
| `simulation_history.json` | JSON summaries for each algorithm run |
| `elevator_state.txt` | Final elevator floors saved for the next run |
| `project_counters.txt` | Next request ID and run ID |

## Metrics
Waiting time is measured from request arrival to pickup. Average waiting time is passenger-weighted: `sum(waiting time × passenger count) / passengers picked up`. Pending requests are not included in the average. Total floors travelled is counted one floor movement at a time.

## Testing and current limitations
The program prints and saves a calculated side-by-side FCFS versus Direction-Based comparison table. The included `docs/VIVA_GUIDE.md` explains the actual structures, functions, algorithms and likely questions. The included `Test_Results/TEST_REPORT.md` records checks actually performed in the available Linux/Node environment. The C++ source compiled with C++11 warning flags; request validation, nonnumeric recovery, delayed arrival handling, scheduling runs, output formats, state persistence and the local dashboard API were checked.

The project has not been opened on the team's Windows/Dev-C++ submission laptop. Genuine desktop screenshots have not been captured. The uploaded ZIP did not contain a `.git` repository or GitHub remote, so no existing Git history could be preserved and no GitHub push was performed. A2/A3 source documents were not included, so final consistency against those documents still needs checking.

## Team's final submission steps
- Open and run the project in Dev-C++ on the submission laptop.
- Capture genuine screenshots of compilation, console input/validation, both reports, dashboard playback and generated files; place them in `Screenshots/`.
- Compare the final code and presentation against the original A2/A3 documents.
- Connect the project to the team's existing GitHub repository, preserve its history, commit the final changes and verify the push.
