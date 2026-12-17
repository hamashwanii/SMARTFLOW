# SMARTFLOW architecture diagrams from the current source

These logical UML-style views describe the source in `src/sim/`, `src/state/` and `src/render/`. `Engine`, `Simulation` and the React hook are runtime code; the other named domain objects are TypeScript interfaces or data records. This is a browser simulation, not a hardware controller.

## Class and module relationships

```mermaid
classDiagram
    class Simulation {
      +adaptive: Engine
      +fixed: Engine
      +time: number
      +trafficLevel: TrafficLevel
      +history: HistoryPoint[]
      +engine(mode): Engine
      +addCars(approach, count)
      +clear(approach)
      +advance(seconds, stepSize)
      +reset()
    }
    class Engine {
      +mode: ControlMode
      +phase: Phase
      +active: Approach | null
      +signals: Record~Approach, SignalColor~
      +approaches: Record~Approach, ApproachState~
      +stats: EngineStats
      +decisions: Decision[]
      +enqueue(spec)
      +step(dt)
      +clear(approach)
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
      +lane: 0 | 1
      +s: number
      +v: number
      +waited: number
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
    Simulation "1" *-- "2" Engine : adaptive and fixed
    Engine "1" o-- "many" Vehicle : lane state
    Engine "1" o-- "4" ApproachState : measurements
    Vehicle --|> VehicleSpec : adds motion state
```

`active` is nullable because an idle adaptive engine has no selected approach. The `density` field is the inline union `empty | light | moderate | heavy | jammed` on `ApproachState` in `src/sim/types.ts`. The `useSimulation()` React hook owns and advances the `Simulation`; it is shown in the sequence rather than misrepresented as a class.

## Run and compare sequence

```mermaid
sequenceDiagram
    actor Operator
    participant UI as React controls
    participant Hook as useSimulation
    participant Sim as Simulation
    participant Adapt as adaptive Engine
    participant Fixed as fixed Engine
    Operator->>UI: Add traffic to an approach
    UI->>Hook: addCars(approach, count)
    Hook->>Sim: addCars(approach, count)
    loop For each added vehicle
        Sim->>Sim: create one VehicleSpec
        Sim->>Adapt: enqueue(spec)
        Sim->>Fixed: enqueue(the same spec)
    end
    Operator->>UI: Start or resume
    loop Animation frames while running
        Hook->>Sim: advance(real time × selected speed)
        Sim->>Adapt: step(dt)
        Sim->>Fixed: step(dt)
        Sim->>Sim: sample comparison history
        Hook-->>UI: bump visible state version
    end
```

## Signal phase state

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> green: adaptive demand or fixed rotation begins
    idle --> idle: adaptive mode has no demand; all signals red
    green --> yellow: ending condition and clearance starts
    yellow --> allred: yellow interval elapsed
    allred --> green: next fixed approach or adaptive choice
    allred --> idle: adaptive mode has no eligible demand
```

Only one approach may be green. The controller transitions through yellow and all-red before another approach is selected. Fixed mode continues its configured rotation through empty approaches; adaptive mode returns to idle/all-red when demand is empty. Existing engine tests check these invariants throughout simulated steps.
