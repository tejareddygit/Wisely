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

## Activity 3: Financial Logic Review and Improvements

**Date:** 17 December 2026

**Tool:** Code0 VS Code Extension

**Purpose:** Review the backend financial logic and identify potential inconsistencies in transaction management, budget calculations, savings goals, and dashboard insights.

### Task Given to Code0

I asked Code0 to review the existing backend implementation, focusing on:

- Transaction validation and account ownership.
- Income, expense, and transfer calculations.
- Account balance consistency after transaction updates and deletions.
- Dream Goals and Emergency Fund contributions.
- Monthly budget calculations.
- Monetary precision and safe integer validation.
- Dashboard calculations and financial insights.

I requested Code0 to identify issues, explain their impact, and suggest minimal improvements without directly modifying the source files.

### How Code0 Helped

Code0 reviewed the backend implementation and identified the following issues:

| Issue                                                                        | Severity |
| ---------------------------------------------------------------------------- | -------- |
| Dream-classified expenses were missing from actual budget expenditure        | Medium   |
| Direct income and expense transactions were allowed on savings goal accounts | Medium   |
| Budget model lacked safe integer validation                                  | Low      |
| Budget aggregation lacked safe integer checks                                | Low      |
| Dashboard savings terminology could be misleading                            | Low      |
| Negative account balances were permitted                                     | Low      |
| Monetary units were not explicitly documented                                | Low      |

Code0 also identified correctly implemented features, including user-specific

## Activity 4: Final Application Review, Financial Safety and Automated Testing

### Objective

Conduct a final review of SpendWise to identify financial consistency issues, authentication problems, deployment risks and gaps in testing before releasing the application.

### How Code0 Was Used

I used the Code0 VS Code extension to review the existing MERN application, focusing on backend services, transaction controllers, authentication, financial calculations and frontend components.

Code0 analysed the implementation and provided recommendations without directly modifying the source files.

### Key Findings

- Savings withdrawals could exceed the available balance when requests were made directly through the API.
- Authentication failures caused by network or server errors could incorrectly appear as logged-out sessions.
- Cross-site deployment could cause problems with cookie-based authentication.
- Certain financial aggregations lacked safe integer overflow protection.
- Monthly savings terminology could be misleading because the calculation represented income minus expenses.
- Automated tests were missing.
- MongoDB transactions required a transaction-compatible database deployment.

### Implementation and Improvements

Following the review, I worked on the following improvements:

- Introduced server-side savings balance validation for transaction creation, modification and deletion.
- Separated savings validation logic from database operations to improve testability.
- Normalized MongoDB ObjectIds to prevent case-sensitive validation bypasses.
- Distinguished authentication errors from network and server failures.
- Introduced an authentication retry interface.
- Added reusable safe integer monetary calculation utilities.
- Improved financial aggregation and error handling across dashboard, accounts and savings components.
- Clarified the distinction between monthly surplus and allocated savings.
- Added automated tests using Node.js's built-in testing framework.

### Independent Verification

I executed the automated test suite locally using `npm test`.

| Test Module                | Test Cases | Result     |
| -------------------------- | ---------: | ---------- |
| Monetary precision         |         14 | Passed     |
| Transaction validation     |         32 | Passed     |
| Budget validation          |         28 | Passed     |
| Savings balance protection |         24 | Passed     |
| **Total**                  |     **98** | **Passed** |

The tests covered valid operations, invalid inputs, boundary conditions, monetary overflow, transaction editing and deletion, excessive savings withdrawals and budget allocation limits.

All 98 unit tests passed successfully.

### Independent Understanding

I understood why savings balances must be validated on the server rather than relying exclusively on frontend restrictions.

For transaction updates, the previous transaction's financial effect is reversed before applying the proposed transaction. This allows the application to calculate the projected savings balance before accepting the modification.

I also understood the importance of storing monetary amounts as integer paise and validating arithmetic operations to avoid JavaScript number precision problems.

### Outcome

The review helped improve financial safety, error handling, maintainability and automated test coverage.

Code0 was used as a review and problem-identification tool. I reviewed the recommendations, worked through the implementation changes and independently executed the automated test suite.

### Known Limitations

- Concurrent transaction requests may require additional database-level concurrency protection.
- Unit tests do not replace database integration and production testing.
- Ordinary account overdrafts are permitted by the current implementation.
- Investment learning calculators are educational and do not execute or track actual investments.
- Production cookie authentication and deployment behaviour require final verification.

### Production Deployment and Verification

The application was successfully deployed on Render as a single web service serving both the React frontend and Express backend, with MongoDB Atlas providing persistent database storage.

Same-origin deployment was selected to simplify cookie-based authentication and avoid cross-site cookie restrictions.

All 13 production verification checks passed, including authentication, transaction management, financial dashboards, savings goals, budget planning, investment calculators, theme switching and session persistence.

**Live application:** https://wisely-9lib.onrender.com

**Repository:** https://github.com/tejareddygit/Wisely

The application uses Render's free hosting instance, which may introduce startup delays after periods of inactivity. Concurrent transaction protection remains a known limitation for future development.
