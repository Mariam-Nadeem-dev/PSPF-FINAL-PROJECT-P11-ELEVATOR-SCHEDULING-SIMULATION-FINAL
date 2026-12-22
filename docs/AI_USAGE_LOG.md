# AI Use Log

AI assistance was used to inspect the supplied project, review the procedural C++ source and dashboard integration, identify edge cases, make a small number of corrections, and run reproducible checks.

## Assistance used
- Reviewed the existing C++ structures, functions, request validation, scheduling flow and file handling.
- Added safe recovery from nonnumeric console input so a mistyped field can be re-entered.
- Changed the simulation start clock to the earliest accepted request time, avoiding an unnecessary long idle loop while preserving the request's absolute simulation time.
- Corrected CSV header detection so an existing but empty CSV file receives its header.
- Reviewed documentation and recorded the checks and limitations in `Test_Results/TEST_REPORT.md`.

## Verification
The revised source was compiled with C++11 warning flags. The tests listed in `Test_Results/TEST_REPORT.md` were executed in isolated folders. The local Node API and JavaScript syntax were also checked.

## Student responsibilities
The team must understand and explain the final code, open and run it in the submission Dev-C++ environment, capture genuine screenshots, compare it with the original A2/A3 documents, and complete any GitHub actions. This log does not claim that the students independently wrote AI-assisted changes or that GitHub deployment and desktop verification were completed.
