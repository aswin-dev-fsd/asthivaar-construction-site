---
trigger: manual
---

# Planning Mode Protocol

## 1. Initial Constraint
* **Never** write, modify, or execute code during the planning phase.
* Do not apply structural refactors or file changes without authorization.
* Restrict actions strictly to research, file reading, and logic map drafting.

## 2. Mandatory Artifact Structure
* Every complex request must initiate a structured Implementation Plan.
* List all targeted files, new dependencies, and logic overrides explicitly.
* Map dependencies between steps and explicitly define expected outcomes.

## 3. Explicit Checkpoints
* Halt execution immediately after generating the Implementation Plan artifact.
* Explicitly prompt the user for feedback, revisions, or approval.
* Wait for the user to explicitly trigger "Proceed" before modifying code.

## 4. Context Verification
* Scan the existing workspace and related documentation before defining tasks.
* Ask up to two clarifying questions regarding scope boundaries or constraints.
* Acknowledge legacy architecture quirks before deciding on a technical stack.
