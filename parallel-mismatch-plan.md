
# Parallel Task Plan: Frontend ↔ Arkived Backend Mismatch Report

## Overview
Identify API/contract mismatches between the frontend and the **Arkived remote worker** you are previewing, plus doc drift. Produce a concrete fix list for beta readiness.

## Tasks

### T1: Frontend API Inventory
- **depends_on**: []
- **Description**: Enumerate all frontend API calls, methods, payloads, and expected response shapes.
- **Locations**:
  - frontend/src/**
  - frontend/src/lib/api.ts
- **Acceptance Criteria**:
  - List of endpoints with file references
  - Expected request/response shape summary
- **Validation**: grep/find results captured in report

### T2: Arkived Remote Endpoint Probe
- **depends_on**: []
- **Description**: Probe Arkived remote worker to identify available endpoints, auth requirements, and response shapes.
- **Locations**:
  - https://arkived.clawdbotinstaller.workers.dev
- **Acceptance Criteria**:
  - List of confirmed endpoints + sample status/shape
  - Notes on auth-required endpoints
- **Validation**: curl outputs summarized in report

### T4: Mismatch Report + Beta Fix List
- **depends_on**: [T1, T2, T3]
- **Description**: Produce a consolidated mismatch report and prioritized fix list.
- **Acceptance Criteria**:
  - Frontend↔Backend mismatch table
  - Beta-ready checklist
  - High-priority fixes identified
- **Validation**: report delivered in response

## Work Log
- (empty)
