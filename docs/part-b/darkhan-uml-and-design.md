# SMARTFLOW Part B — Source-aligned UML design (Darkhan workstream)

**Status:** Design documentation prepared from the application on PR #4 (`feature/application-integration`), not yet on `main` when drafted. This is a proposal for team review, not evidence of merged implementation. The screenshots, browser acceptance tests and final code/diagram sign-off remain outstanding.

## 1. Class diagram

The real application separates traffic-domain objects from its React UI. An `Engine` owns **one** junction/controller and a `Simulation` owns both engines. `VehicleSpec`, `Vehicle`, `ApproachState`, `Decision`, `EngineStats` and `HistoryPoint` are TypeScript interfaces, not runtime classes. The functional `useSimulation` hook is not a class.

```mermaid
classDiagram
direction TB
class Simulation {
  +adaptive: Engine
  +fixed: Engine
  +time: number
  +trafficLevel: TrafficLevel
  +history: HistoryPoint[]
  +engine(mode): Engine
  +setTraffic(level): void
  +addCars(approach,count): void
  +clear(approach): void
  +advance(seconds): void
  +reset(): void
}
class Engine {
  +mode: ControlMode
  +signals: Record
  +approaches: Record
  +phase: Phase
  +active: Approach
  +stats: EngineStats
  +decisions: Decision[]
  +enqueue(spec): void
  +clear(approach): void
  +step(dt): void
  +waitingNow: number
  +averageWait: number
}
class VehicleSpec {
  <<interface>>
  +id: number
  +approach: Approach
  +turn: Turn
  +kind: VehicleKind
  +length: number
  +width: number
}
class Vehicle {
  <<interface>>
  +lane: 0-or-1
  +s: number
  +v: number
  +waited: number
  +crossed: boolean
}
class ApproachState {
  <<interface>>
  +signal: SignalColor
  +queue: number
  +approaching: number
  +oldestWait: number
  +redTime: number
  +score: number
  +density: string
}
class EngineStats {
  <<interface>>
  +generated: number
  +processed: number
  +removed: number
  +lightChanges: number
}
class Decision {
  <<interface>>
  +time: number
  +approach: Approach
  +reason: string
  +plannedGreen: number
}
class HistoryPoint {
  <<interface>>
  +t: number
  +waitingAdaptive: number
  +waitingFixed: number
  +processedAdaptive: number
  +processedFixed: number
}
Simulation "1" *-- "2" Engine : maintains
Simulation ..> VehicleSpec : creates equal arrivals
Simulation "1" o-- "many" HistoryPoint : samples
Engine "1" o-- "many" Vehicle : lanes
Engine "1" o-- "4" ApproachState : measures
Engine "1" *-- "1" EngineStats : tracks
Engine "1" o-- "many" Decision : records
Vehicle --|> VehicleSpec
```

**Source references:** `src/sim/simulation.ts`, `src/sim/engine.ts`, `src/sim/types.ts`; the diagram intentionally does not invent separate `AdaptiveController` or `FixedController` subclasses. They are currently two `Engine` instances constructed with distinct `mode` values.

## 2. Runtime sequence: manual traffic and a simulation step

```mermaid
sequenceDiagram
actor Operator
participant UI as React controls
participant Hook as useSimulation
participant Sim as Simulation
participant AE as Adaptive Engine
participant FE as Fixed Engine
Operator->>UI: Add cars to approach A
UI->>Hook: addCars(A, count)
Hook->>Sim: addCars(A, count)
loop Each requested vehicle
  Sim->>Sim: makeSpec(A) once
  Sim->>AE: enqueue(same spec)
  Sim->>FE: enqueue(same spec)
end
Operator->>UI: Start
UI->>Hook: set running
loop Each animation advance
  Hook->>Sim: advance(dt)
  Sim->>Sim: generate due arrivals
  Sim->>AE: step(dt)
  Sim->>FE: step(dt)
  Sim->>Sim: record periodic comparison history
  Hook-->>UI: updated state
end
UI-->>Operator: queues, signals, KPIs and charts
```

This captures the *paired-arrival design*. The two controllers receive the same generated `VehicleSpec`, but their queue lengths, green decisions and processed counts can diverge.

## 3. Signal-controller state machine

```mermaid
stateDiagram-v2
[*] --> idle
idle --> green: fixed next phase or adaptive has demand
idle --> idle: adaptive has no demand
green --> yellow: shouldEndGreen
yellow --> allred: yellow interval elapsed
allred --> idle: all-red interval elapsed
green: exactly one approach green
yellow: outgoing approach yellow
allred: all approaches red
idle: adaptive no demand means all red
```

**Key invariants:** no conflicting greens; yellow then all-red clearance before choosing another green. `fixed` rotates A → B → C → D; `adaptive` selects an eligible approach using measured score, with a starvation guard. Durations and weights are in `src/sim/config.ts`.

## 4. Design principles and limitations (actual source)

1. **Single Responsibility — Simulation vs Engine.** `Simulation` coordinates one arrival stream and paired comparisons; `Engine` owns individual-junction vehicle and signal dynamics. Changing comparison orchestration should not require rewriting the renderer.
2. **Single Responsibility — geometry vs rendering.** `src/sim/geometry.ts` computes paths and stop lines; `src/render/` draws frames, vehicles and signal indicators. New visual styling can be handled without rewriting vehicle path formulas.
3. **Single Responsibility — focused display components.** `ApproachTable`, `KpiStrip`, `Charts` and `Comparison` render separate parts of the same simulation state; controller decisions remain in `Engine`.

**Trade-off:** this is evidence of responsibility separation, not a claim that all five SOLID principles are fully satisfied. `Engine` still combines queue measurement, signal phases and vehicle dynamics; the two strategies use `mode` checks rather than interchangeable controller subclasses. Consider extraction as future technical debt, but do not introduce risky refactoring without passing tests.

## 5. Required acceptance evidence before marking the design final

- Check the class/sequence/state diagrams against the exact merged application commit.
- Execute transitions showing green → yellow → all-red → next green and verify no two greens.
- Capture the PR/commit ID, reviewer approval and actual test results.
- Confirm final Part A story numbering with the team: the currently committed `docs/requirements/03-requirements.md` uses **US-01–US-08**, while the team's Part A report lists a different **US-01–US-17** scheme. See [traceability](darkhan-requirement-traceability.md). Never silently equate IDs.
- Document AI assistance in the course report; review and understand these diagrams before submission.
