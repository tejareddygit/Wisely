# AI-Assisted Development Log

**Project:** SpendWise

**AI Tool:** CodeZero VS Code Extension

## Activity 1: Architecture and Database Planning

**Date:** 17 December 2026

### Task

Design a modular MERN architecture, MongoDB collections, REST API endpoints, authentication strategy and implementation roadmap.

### How Code0 helped

- Suggested a modular frontend and backend architecture.
- Recommended account-based financial tracking.
- Proposed storing monetary amounts as integer paise.
- Identified validation and security requirements.
- Suggested separating expenses from savings and investment transfers.
- Recommended MVP priorities.

### Independent Review

- Reviewed the suggested database relationships.
- Manually verified the accounting logic using sample income, expenses and transfers.
- Selected a simplified architecture suitable for the assessment deadline.

### Decisions and Modifications

- Used frontend and backend as directory names.
- Selected INR as the initial currency.
- Adopted JWT authentication and Zod validation.
- Deferred multiple currencies and advanced session management.

### Outcome

Established the initial architecture and implementation roadmap. No application files were modified by Code0.

### Pending Verification

Validate the architecture and accounting logic through implementation and API testing.

## Activity 2 — Authentication Security Review

**Task:** Review the authentication implementation for security vulnerabilities and validation issues.

**How Code0 helped:** Code0 reviewed the authentication implementation and identified JWT replay after logout, inconsistent password validation, missing email length limits, missing Origin validation and insufficient JWT secret validation.

**Actions taken:**

- Reduced JWT and cookie expiry to one hour.
- Added consistent password byte-length validation.
- Added email length validation.
- Added JWT secret validation during startup.
- Implemented Origin validation for state-changing requests.

**Independent verification:** Manually tested registration, login, logout, duplicate emails, invalid credentials, password hashing, input validation, protected routes, cookie behaviour, Origin validation and JWT secret configuration using Postman, MongoDB Atlas and the backend terminal.

**Outcome:** Authentication and security validation tests passed in the local development environment.

**Known limitations:** Previously issued JWTs remain valid until expiry. Production cookie behaviour and browser-based CSRF protection require deployment testing.
