# Windows XP Simulator – A Browser-Based Operating System Simulator

![Windows XP Simulator Screenshot](./src/assets/ss1.png)

This project is a high-fidelity web-based simulation of core operating system concepts. It is designed not just as a visual replica of Windows XP, but as an interactive demonstration of process control blocks (PCBs), dynamic CPU scheduling, virtual memory pooling, and hierarchical file system management within a browser environment.

---

## 1. Key Features

### Process Management
- **Kernel-Level Tracking**: Creation, maintenance, and termination of process metadata using an in-memory Process Control Block (PCB) structure.
- **State Visualizer**: A live diagram tracking process transitions across five standard lifecycle states.

### CPU Scheduling
- **Dynamic Scheduler**: Processes are allocated time slices on a periodic ticker.
- **Multiple Algorithms**: Real-time evaluation of FCFS, Round Robin (Time-Slice), and Priority-based scheduling.
- **Gantt Chart**: Visual history tracking CPU usage over time.

### Memory Management
- **Simulated Physical RAM**: Contiguous block tracking of physical memory availability.
- **Allocation & Deallocation**: Real-time memory calculation upon process instantiation and termination.
- **OOM Prevention**: Out Of Memory exceptions block process creation when required RAM exceeds current availability.

### Virtual File System
- **IndexedDB Storage Layer**: Persistent and hierarchical storage layer using IndexedDB and the Dexie wrapper.
- **Standard Operations**: Create, Read, Update, Delete, Move to Recycle Bin, and Empty Recycle Bin.

### Task Manager & Metrics
- **Real-Time Instrumentation**: Detailed process tracking including CPU time, memory usage, execution history, and state diagrams.

---

## 2. Tech Stack

- **Frontend**: React (v18+), TypeScript
- **State Management**: Zustand
- **Storage Layer**: IndexedDB via Dexie DB wrapper
- **Tooling**: Vite
- **UI & Layout**: TailwindCSS, Lucide-React, React-Rnd

---

## 3. System Architecture

The host browser acts as the hardware abstraction layer and execution environment, while the Zustand stores simulate the operating system kernel.

```
+-------------------------------------------------------------+
|                          UI LAYER                           |
|      React Desktop, Window Manager, Taskbar, Task Manager   |
+-------------------------------------------------------------+
                              |
+-------------------------------------------------------------+
|                     APPLICATION LAYER                       |
|           Notepad, File Explorer, System Apps              |
+-------------------------------------------------------------+
                              |
+-------------------------------------------------------------+
|                    KERNEL SIMULATION LAYER                  |
|  Process Store  |  Memory Store  |  Scheduler Store (Tick)  |
+-------------------------------------------------------------+
                              |
+-------------------------------------------------------------+
|                      STORAGE LAYER                          |
|             Persistent Filesystem (IndexedDB)               |
+-------------------------------------------------------------+
```

### Layers Breakdown
1. **UI Layer**: Renders desktop, windowed applications, taskbar, and contextual menus.
2. **Application Layer**: Executes user apps, translating UI commands into syscalls to the kernel layer.
3. **Kernel Layer**: The orchestration store managing threads, scheduling, memory space, and virtual file structures.
4. **Storage Layer**: Simulates persistent secondary storage using the browser's IndexedDB.

---

## 4. How to Run the Project

Follow these steps to run the simulator locally:

```bash
# Clone the repository
git clone <repository_url>

# Navigate to the project folder
cd "Windows Xp simulator"

# Install project dependencies
npm install

# Start the development server
npm run dev
```

### Other Commands
```bash
# Build production bundle
npm run build

# Preview production build
npm run preview
```

---

## 5. What is a "Process" in This System?

In this system, a **Process** is a distinct JavaScript object created in the Process Store that acts as the Process Control Block (PCB).

```typescript
export interface Process {
  pid: number;
  name: string;
  state: 'NEW' | 'READY' | 'RUNNING' | 'WAITING' | 'TERMINATED';
  requiredMemory: number;
  priority: number;
  cpuTime: number;
  burstTime: number;
  arrivalTime: number;
  initialData?: any;
}
```

- **Instantiation**: When a user launches an application, a new process entry is created, assigned a unique Process ID (PID), and registered in memory.
- **Termination**: When the process is closed, its PCB is removed, and its assigned memory block is immediately reclaimed.

---

## 6. Process Lifecycle Implementation

A process undergoes execution state transitions as managed by the scheduler:

```
    +----------------------------------+
    |               NEW                |
    +----------------------------------+
                     | (Admitted)
                     v
    +----------------------------------+
+-->|              READY               |
|   +----------------------------------+
|                    |
|                    | (Scheduled / Context Switch)
|                    v
|   +----------------------------------+
|   |             RUNNING              |
|   +----------------------------------+
|                    |
| (Preempted)        | (Interrupt / IO Wait)
+--------------------+-----------------+
                                       |
                                       v
                        +------------------------------+
                        |           WAITING            |
                        +------------------------------+
                                       |
                                       | (IO Completion)
                                       v
                        +------------------------------+
                        |          TERMINATED          |
                        +------------------------------+
```

### Transitions
- **NEW &rarr; READY**: Process admitted into memory and placed into the Ready queue.
- **READY &rarr; RUNNING**: Selected by the Scheduler on the next tick.
- **RUNNING &rarr; WAITING**: Interrupted via I/O blocking or state pause.
- **RUNNING &rarr; TERMINATED**: The process completes its burst time or is explicitly ended by the user.

---

## 7. CPU Scheduling System

The CPU Scheduler runs on an interval simulation (**500ms ticker**). It processes and preempts threads according to the selected scheduling discipline:

### Scheduling Disciplines

| Algorithm | Description | Selection Metric |
|---|---|---|
| **First-Come, First-Served (FCFS)** | Non-preemptive execution where the process that enters the queue first executes until completion. | Arrival Time |
| **Round Robin (RR)** | Preemptive scheduling with a defined time slice. Forces alternation across active threads. | CPU Time / Time Slice |
| **Priority** | Execution priority assigned dynamically. | Highest Priority Value |

### Simulation of Context Switching
On every tick, the scheduler examines the ready queue, saves the current instruction context (CPU time, state), selects the next matching process, and sets its state to `RUNNING`.

---

## 8. Process Lifecycle in the System

```
User clicks an icon
    │
    ▼
Process Object Created (Assigned Unique PID)
    │
    ▼
Validation of RAM Availability (Out of Memory Check)
    │
    ▼
Admitted into Memory & Added to Ready Queue
    │
    ▼
On Next Scheduler Tick &rarr; Sets to RUNNING State
    │
    ▼
UI Subscribes to Kernel Stores &rarr; Displays Application Window
    │
    ▼
Process Terminates &rarr; Memory Reclaimed & UI Closes
```

---

## 9. Memory Management System

The simulator initializes with a **fixed physical memory pool** (e.g., 256MB) tracked within the Memory Store.

- **Allocation**: Every application defines a required allocation size in its configuration. Upon instantiation, this block size is reserved from the contiguous memory space.
- **Deallocation**: When a process reaches its terminated state, the allocated space returns to the free memory pool.
- **OOM Conditions**: If the required memory exceeds the current free RAM, a visual exception alert blocks execution.

---

## 10. Virtual File System

The simulated file storage architecture uses **IndexedDB** for structured, multi-drive persistence.

- **Hierarchical Storage**: Folders are structured using unique identifier pointers (`parentId`), forming recursive tree paths from root (`0`) to local subfolders.
- **Recycle Bin Engine**: Files/folders targeted for deletion are not initially purged from the file system. Instead, their `parentId` changes to the Recycle Bin's pointer (`Recycle Bin`).
- **Persistence Scope**: Supports file reading and updating within apps like Notepad, as well as direct creation of folders and files from the Desktop.

---

## 11. Task Manager Modules

| Module | Description |
|---|---|
| **Processes** | Displays currently active tasks, PIDs, states, memory footprints, and enables thread termination. |
| **CPU Monitor** | Visualizes live CPU scheduling history over a moving time scale. |
| **Memory** | Tracks memory consumption across total available RAM. |
| **Gantt Chart** | Real-time horizontal bar tracking thread execution order and duration. |
| **State Flow** | An absolute-coordinate SVG graph visualizing process transitions. |
| **Performance** | Lists execution benchmarks including arrival and burst times. |

---

## 12. Operating System Concepts Demonstrated

1. **Process Control Block (PCB)**: Represented via standard JavaScript objects in process states.
2. **Dynamic Scheduling**: Explicit calculation of scheduling algorithms like RR, FCFS, and Priority on continuous interval ticks.
3. **Multiprogramming**: Simulates the concurrent hosting of multiple apps across a fixed resource ceiling.
4. **Virtual File Systems**: Drive-letter mappings and root path resolution using secondary database tables.

---

## 13. System Limitations

- **Browser Sandboxing**: JavaScript lacks low-level hardware or paging file access.
- **Execution Concurrency**: Relies on browser-level single-thread execution loops without access to actual OS CPU affinity or multi-core distribution.
- **Simplified Addressing**: Uses logical IDs for file and memory indexing rather than hardware-mapped direct memory addresses.

---

## 14. Future Improvements

- **Paging / Segmentation**: Simulating virtual memory segmentation with page replacement algorithms (LRU).
- **Inter-Process Communication (IPC)**: Exchanging data between running process instances using standard message queues.
- **Deadlock Visualization**: Adding detection and resolution algorithms (e.g., Banker's Algorithm) to show thread locks.
