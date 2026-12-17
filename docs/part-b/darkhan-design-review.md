# Part B architecture and design review

This design describes the React/TypeScript application proposed in PR #4. The official `main` branch contains the earlier requirements documents until the integration PR is merged. Diagrams must be checked against the merged source before the final report is approved.

## Source-aligned class diagram

```mermaid
classDiagram
    direction TB
    class Simulation {
      +adaptive: Engine
      +fixed: Engine
      +time: number
      +trafficLevel: TrafficLevel
      +history: HistoryPoint[]
      +engine(mode: ControlMode): Engine
      +addCars(approach: Approach, count: number)
      +clear(approach: Approach)
      +setTraffic(level: TrafficLevel)
      +advance(seconds: number)
      +reset()
    }
    class Engine {
      +mode: ControlMode
      +phase: Phase
      +active: Approach
      +signals: Record
      +approaches: Record
      +stats: EngineStats
      +decisions: Decision[]
      +enqueue(spec: VehicleSpec)
      +clear(approach: Approach)
      +step(dt: number)
      +waitingNow: number
      +averageWait: number
    }
    class VehicleSpec {
      <<interface>>
      +id: number
      +approach: Approach
      +turn: Turn
      +kind: VehicleKind
    }
    class Vehicle {
      <<interface>>
      +lane: number
      +s: number
      +v: number
      +crossed: boolean
    }
    class ApproachState {
      <<interface>>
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
    }
    class HistoryPoint {
      <<interface>>
      +t: number
      +waitingAdaptive: number
      +waitingFixed: number
    }
    Simulation "1" *-- "2" Engine
    Simulation "1" o-- "many" HistoryPoint
    Engine "1" o-- "many" Vehicle
    Engine "1" o-- "4" ApproachState
    Engine "1" *-- "1" EngineStats
    Vehicle --|> VehicleSpec
```

This is a *logical* diagram: `VehicleSpec`, `Vehicle`, `ApproachState`, `EngineStats` and `HistoryPoint` are TypeScript interfaces, not runtime classes. Adaptive and fixed controllers are separate `Engine` instances selected by `mode`; the code does not implement two controller subclasses.

## Sequence: a simulation update

```mermaid
sequenceDiagram
    actor Operator
    participant UI as React controls
    participant Hook as useSimulation
    participant Sim as Simulation
    participant Adaptive as Adaptive Engine
    participant Fixed as Fixed Engine
    Operator->>UI: Add cars to road A
    UI->>Hook: addCars(A, n)
    Hook->>Sim: addCars(A, n)
    loop n vehicles
        Sim->>Sim: makeSpec(A)
        Sim->>Adaptive: enqueue(spec)
        Sim->>Fixed: enqueue(same spec)
    end
    Operator->>UI: Start run
    loop Each time step
        Hook->>Sim: advance(dt)
        Sim->>Sim: Generate due arrivals
        Sim->>Adaptive: step(dt)
        Sim->>Fixed: step(dt)
        Sim->>Sim: Save comparison history
        Hook-->>UI: Updated view state
    end
    UI-->>Operator: Signals, queues, KPIs, charts
```

The same generated `VehicleSpec` is sent to both controllers; their measured outcomes can differ because the signal strategies differ.

## Controller state diagram

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> green: fixed cycle or adaptive demand exists
    idle --> idle: adaptive has no demand
    green --> yellow: green ending condition met
    yellow --> allred: yellow clearance elapsed
    allred --> idle: all-red clearance elapsed
```

**Signal invariant:** at most one approach is green. The former approach turns yellow, then every approach is red during clearance, before a new green is assigned. For adaptive mode, no demand means idle/all red; fixed mode advances through A, B, C and D, including empty approaches.

## Three source-grounded SOLID observations

1. **Single Responsibility — simulation coordination:** `src/sim/simulation.ts` owns demand generation, paired controller execution and history sampling. It does not draw the map.
2. **Single Responsibility — geometric calculations:** `src/sim/geometry.ts` computes travel paths; `src/render/` consumes geometry to draw the junction and vehicles. Rendering styles are not embedded in path planning.
3. **Interface Segregation (partial):** `VehicleSpec` describes arrival inputs separately from the runtime `Vehicle` interface, so arrival producers need not supply motion state. UI components still accept the full `Engine`, leaving room for narrower read-only interfaces.

These are *examples of responsibility separation and partial interface segregation*, not evidence that the entire implementation meets all five SOLID principles. In particular, `Engine` still combines motion dynamics, priority measurement and signal transitions, so it has refactoring opportunities.

## Changes and limitations compared with the Part A design

| Aspect | Part A concept | Current implementation from PR #4 | Impact |
|---|---|---|---|
| Junction | One four-way junction | Roads A, B, C and D with lane geometry | Meets the educational single-junction scope |
| Strategies | Adaptive versus fixed | One parameterized `Engine` class, instantiated twice by `Simulation` | UML must not invent strategy subclasses |
| Traffic demand | Traffic levels and manual input | Shared random arrivals and manual vehicle specs | Enables side-by-side controller comparison |
| Safety | Signal phases | `idle`, `green`, `yellow`, `allred` in `Engine.control` | Verify the transition sequence in acceptance testing |
| Fairness | Prevent starvation | Red-time and oldest-wait measurements; starvation guard in `Engine.decide` | Requires long-run regression testing |
| Priority density | Queue, wait and density mentioned in requirements | Density category is derived from queue; score calculation uses queue, approaching, wait and red-time weights | A distinct density weight is **not** present in PR #4; clarify the Part A acceptance criterion |

## Evidence required to close this design review

- Confirm the final merged commit and compare these diagrams with it.
- Verify yellow/all-red transitions and non-overlapping greens with both automated and browser scenarios.
- Keep actual test output, browser screenshots and meaningful independent review records.
- Use the authoritative Part A story IDs documented in [the requirements crosswalk](darkhan-story-crosswalk.md).
