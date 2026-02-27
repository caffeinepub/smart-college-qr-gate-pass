# Smart College QR Gate Pass System

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Role-based authentication: Admin and Watchman roles
- Admin dashboard with CRUD for students and watchmen
- Dynamic QR code generation for students with 30-second expiry and countdown timer
- Watchman QR scanner using device camera for gate validation
- Green/red validation feedback screen for watchman
- Activity log (entry/exit events) with CSV export
- Seed data: default admin (admin/admin) and watchman (watchman/watchman) accounts

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan

### Backend (Motoko)
1. User management: store admins, watchmen, and students with hashed passwords
2. Student records: name, roll number, department, photo URL, status (active/inactive)
3. QR token generation: create short-lived tokens (30-second expiry) tied to a student ID
4. QR token validation: verify token is valid, not expired, and return student info
5. Activity log: record each scan event (student, watchman, timestamp, result: entry/exit/denied)
6. Role-based access: admin can manage all data; watchman can only scan and view logs
7. CSV export of activity logs

### Frontend (React)
1. Login page: username + password, routes to correct dashboard by role
2. Admin dashboard:
   - Student list with add/edit/delete
   - Watchman list with add/edit/delete
   - Activity log table with CSV export button
3. Student QR page (accessible by student or admin):
   - Displays dynamic QR code that refreshes every 30 seconds
   - Countdown timer showing seconds remaining
4. Watchman scanner page:
   - Camera QR code scanner
   - On scan: show green screen (valid) with student details, or red screen (invalid/expired/denied)
   - Log the event automatically
