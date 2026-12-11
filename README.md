# Dark Tower Super Computer

Dark Tower is a browser-based prototype of a high-performance computing (HPC) cluster control plane. It provides a dashboard for cluster health, node inventory, workload queues, shared storage, and a safe simulated command line.

## Run locally

Open `index.html` in a modern browser, or serve this directory with any static web server:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

No build step, dependencies, backend, or hardware are required. The dashboard's node, job, and storage data are illustrative and are not connected to a real cluster. The terminal accepts a small allowlist of local demo commands; it does not execute shell commands. Submitted workloads only appear in the page's in-memory queue and are discarded on reload.

## Design direction

The prototype uses familiar HPC control-plane concepts: Linux-based compute nodes, queue- and partition-based workload scheduling, and shared parallel storage. These are broad architectural patterns also found in IBM's HPC software portfolio (including IBM Spectrum LSF and IBM Storage Scale); Dark Tower is an independent project, not an IBM product, operating system, or compatibility layer.

## Current scope

- Cluster overview with simulated resource utilization and health
- Searchable compute-node inventory and partition filtering
- Workload queue with status filtering and local demo submission
- Storage-pool capacity overview
- Read-only configuration notes and safe simulated terminal

This is a front-end concept, not a production operating system or cluster manager. A real deployment would need authenticated APIs, a supported Linux distribution, scheduler and storage integrations, observability, authorization, and operational safeguards.
