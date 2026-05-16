#  CRDT Employee Task Manager

## Decentralized • Offline-First • CRDT-Powered Team Collaboration

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-22.x-green)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.x-blue)](https://reactjs.org/)
[![CRDT](https://img.shields.io/badge/CRDT-Powered-purple)](https://crdt.tech/)
[![Offline-First](https://img.shields.io/badge/Offline-First-orange)](https://offlinefirst.org/)

---

## 📖 Project Overview

**CRDT Employee Task Manager** is a decentralized, offline-first task management system designed for modern teams. Unlike traditional tools that require constant internet connectivity and central servers, our application leverages **Conflict-free Replicated Data Types (CRDTs)** to enable seamless collaboration even when team members are completely offline.

### 🎯 The Problem We Solve

┌─────────────────────────────────────────────────────────────────────────────┐
│ THE TRADITIONAL PROBLEM │
├─────────────────────────────────────────────────────────────────────────────┤
│ │
│ 👩‍💼 Alice (Offline at client site) 👨‍💻 Bob (Offline at home) │
│ │ │ │
│ │ Creates Task "Design Homepage" │ Updates Task Status │
│ │ │ to "In Progress" │
│ │ │ │
│ └────────────┬───────────────────────────┘ │
│ ↓ │
│ ❌ CONFLICT! Data Lost! │
│ Traditional databases can't handle concurrent offline edits │
│ │
└─────────────────────────────────────────────────────────────────────────────┘







### ✨ Our Solution
┌─────────────────────────────────────────────────────────────────────────────┐
│ OUR CRDT SOLUTION │
├─────────────────────────────────────────────────────────────────────────────┤
│ │
│ 👩‍💼 Alice (Offline) 👨‍💻 Bob (Offline) │
│ │ │ │
│ │ Task: "Design Homepage" │ Status: "In Progress" │
│ │ (Saved to LocalStorage) │ (Saved to LocalStorage) │
│ │ │ │
│ └────────────┬───────────────────────────┘ │
│ ↓ │
│ 🔄 SYNC When Online │
│ ↓ │
│ ┌─────────────────────────────────────┐ │
│ │ CRDT MERGE ENGINE │ │
│ │ ✓ Alice's Task Title Preserved │ │
│ │ ✓ Bob's Status Update Preserved │ │
│ │ ✓ NO DATA LOSS! │ │
│ └─────────────────────────────────────┘ │
│ ↓ │
│ ✅ Both see: "Design Homepage - In Progress" │
│ │
└─────────────────────────────────────────────────────────────────────────────┘





## Live Demo Features

### For Employees
- ✅ Create and manage personal tasks
- ✅ Assign tasks to team members
- ✅ Update task status (Todo → In Progress → Review → Done)
- ✅ View all team tasks
- ✅ Work completely offline (changes saved locally)
- ✅ Auto-sync when back online

### For Admin
- ✅ View all employee tasks
- ✅ Edit/Delete any task
- ✅ Monitor team activity
- ✅ Sync with all team members
- ✅ Verify convergence via snapshot hashes

### Core Capabilities
- ✅ **Offline-First**: Work without internet, sync when connected
- ✅ **CRDT-Powered**: Automatic conflict resolution
- ✅ **SQL Interface**: Execute raw SQL queries
- ✅ **Activity Logging**: Complete audit trail
- ✅ **Peer-to-Peer Sync**: Direct sync between team members
- ✅ **Convergence Guarantee**: Identical state across all devices









┌─────────────────────────────────────────────────────────────────────────────┐
│ SYSTEM ARCHITECTURE │
├─────────────────────────────────────────────────────────────────────────────┤
│ │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ FRONTEND (React) │ │
│ │ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │ │
│ │ │ Login │ │Dashboard │ │ SQL │ │ Team │ │ Activity │ │ │
│ │ │ │ │ │ │ Console │ │ Sync │ │ Log │ │ │
│ │ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘ │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│ │ │
│ │ HTTP/REST API │
│ ↓ │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ BACKEND (Node.js + TypeScript) │ │
│ │ │ │
│ │ ┌─────────────────────────────────────────────────────────────┐ │ │
│ │ │ CRDT ENGINE │ │ │
│ │ │ ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐ │ │ │
│ │ │ │MV-Register│ │ OR-Set │ │ Version │ │ Escrow │ │ │ │
│ │ │ │(Cell-level│ │(Membership│ │ Vector │ │(Uniqueness│ │ │ │
│ │ │ │ Merge) │ │ ) │ │ │ │ ) │ │ │ │
│ │ │ └───────────┘ └───────────┘ └───────────┘ └───────────┘ │ │ │
│ │ └─────────────────────────────────────────────────────────────┘ │ │
│ │ │ │
│ │ ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐ │ │
│ │ │ SQL │ │ Foreign │ │ Secondary │ │ Pairwise │ │ │
│ │ │ Parser │ │ Key │ │ Index │ │ Sync │ │ │
│ │ └───────────┘ └───────────┘ └───────────┘ └───────────┘ │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│ │ │
│ ↓ │
│ ┌───────────────┐ │
│ │ Persistence │ │
│ │ (JSON/IndexedDB)│ │
│ └───────────────┘ │
│ │
└─────────────────────────────────────────────────────────────────────────────┘






┌─────────────────────────────────────────────────────────────────────────────┐
│ OFFLINE → ONLINE SYNC FLOW │
├─────────────────────────────────────────────────────────────────────────────┤
│ │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ ONLINE MODE │ │
│ │ │ │
│ │ User Action ──→ Send to Backend ──→ CRDT Merge ──→ Save to Disk │ │
│ │ │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│ │ │
│ ↓ │
│ ┌─────────────────────────────────────┐ │
│ │ INTERNET DISCONNECTS │ │
│ └─────────────────────────────────────┘ │
│ ↓ │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ OFFLINE MODE │ │
│ │ │ │
│ │ User Action ──→ Save to LocalStorage ──→ Show "Saved offline" │ │
│ │ │ │
│ │ Queue: [Task1, Task2, Task3] (pending sync) │ │
│ │ │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│ │ │
│ ↓ │
│ ┌─────────────────────────────────────┐ │
│ │ INTERNET RECONNECTS │ │
│ └─────────────────────────────────────┘ │
│ ↓ │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ AUTO SYNC │ │
│ │ │ │
│ │ 1. Detect online connection │ │
│ │ 2. Read pending operations from LocalStorage │ │
│ │ 3. Send each operation to backend │ │
│ │ 4. CRDT merge with remote state │ │
│ │ 5. Remove synced operations from queue │ │
│ │ │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│ ↓ │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ CONVERGENCE ACHIEVED! ✅ │ │
│ │ │ │
│ │ All team members now have IDENTICAL data │ │
│ │ Snapshot hashes match across all devices │ │
│ │ │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│ │
└─────────────────────────────────────────────────────────────────────────────┘









## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd crdt-employee-task-manager

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install



cd backend
npx ts-node --transpile-only src/server-simple.ts




============================================================
🚀 CRDT EMPLOYEE TASK MANAGER BACKEND
============================================================
📍 http://localhost:3001

👥 Available Team Members:
   admin@gmail.com / 12345678 (Admin - System Administrator)
   ragu@example.com / 12345678 (Ragu - Designer)

✅ Ready to accept requests