# Spec Delta

## Purpose

Prevents broken code or vulnerable dependencies from reaching production.

## ADDED Requirements

### Requirement: CI runs all quality gates

CI SHALL run backend tests, frontend lint, frontend build, Composer audit, and npm audit on every push and pull request.

#### Scenario: Backend failure

- **WHEN** PHPUnit fails
- **THEN** CI fails

#### Scenario: Dependency advisory

- **WHEN** Composer or npm reports a vulnerability
- **THEN** CI fails

### Requirement: CI uses the supported PHP/Node versions

The workflow SHALL use PHP 8.2+ with required extensions and a Node version compatible with the Next.js app.

#### Scenario: Environment setup

- **WHEN** CI starts
- **THEN** PHP extensions and Node dependencies are installed before tests/build run
