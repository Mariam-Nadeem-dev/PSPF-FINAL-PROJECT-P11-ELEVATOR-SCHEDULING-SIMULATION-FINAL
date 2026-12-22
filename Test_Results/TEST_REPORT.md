# P11 Test Report

## Environment
- C++ compiler: g++ 14.2.0, compiled with `-std=c++11 -Wall -Wextra -pedantic`.
- JavaScript runtime: Node.js v22.16.0.
- Tests were run in isolated temporary folders so the included sample output files were not overwritten.

## Results actually verified

| Test | Result | Evidence / observation |
|---|---|---|
| C++11 compile with warnings enabled | PASS | Compile completed without warnings. |
| Invalid source floor | PASS | Request rejected; not simulated. |
| Invalid destination floor | PASS | Request rejected; not simulated. |
| Same source and destination | PASS | Request rejected. |
| Passenger count 0 | PASS | Request rejected. |
| Passenger count 7 | PASS | Entire group rejected; no split request created. |
| Negative request time | PASS | Request rejected. |
| Nonnumeric input | PASS | Input stream recovered and the field was requested again. |
| Delayed arrival at time 200001 | PASS | Request completed; simulation clock reached 200010 seconds. |
| FCFS and Direction-Based comparison | PASS | Both modes processed independent copies of the same accepted request set; a calculated side-by-side comparison table was printed and appended to `results.txt`. |
| Same-direction capacity reservation (2 + 4 passengers) | PASS | Direction-Based mode assigned both groups on a route with total reserved capacity six. |
| Opposite-direction request | PASS | Request was assigned to the other suitable elevator in the tested scenario. |
| CSV output | PASS | Header and event rows parsed using a CSV reader. Empty pre-existing CSV also received a header. |
| JSON output | PASS | `simulation_history.json` parsed successfully; two mode summaries were present per run. |
| Text output files | PASS | Requests, readable event log and results were generated. |
| Saved elevator state | PASS | Second run loaded the floors saved by the first run. |
| Project counters | PASS | Counter file was generated and updated. |
| Node and frontend JavaScript syntax | PASS | `node --check` succeeded for `server.js` and `vs code/script.js`. |
| Local dashboard HTTP/API | PASS | Root HTML and `/api/data` returned successfully; API JSON contained events, history and state. |

## Not verified in this environment
- Running the `.dev` project in the team's Windows Dev-C++ installation.
- Visual appearance and real-time animation in a graphical browser on the submission laptop.
- Every possible capacity/pending-request combination and all equal-distance tie cases.
- A2/A3 consistency, because those documents were not included in the uploaded files.
- Git history, remote URL, commits or GitHub push, because the ZIP contained no `.git` directory or remote configuration.
- Genuine desktop screenshots, because desktop capture from the student's machine was unavailable.

## Important interpretation
These checks do not establish that every requirement is complete. The remaining checks above must be performed before claiming a fully verified final submission.
