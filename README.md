# School ERP Management System

**Live Demo:** https://itsairamkumar.github.io/school-erp-management-system/

I built this School ERP Management System as a lightweight, zero cost alternative to expensive school software.

## What You Can Do With It

* **Student Admissions and Directory:** Store and manage student records including admission numbers, class, section, roll numbers, parent details, blood groups, and annual fee amounts. Includes support for academic year promotion and student archiving.
* **Daily Attendance:** Mark class wise attendance quickly, add remarks, and check daily summaries or historical attendance logs.
* **Fees and Printable Receipts:** Set up class wise fee structures (tuition, exam, transport, lab), apply discounts, record payments across different modes, track pending balances, and print clean fee receipts.
* **Exams and Report Cards:** Enter subject wise marks, calculate grades automatically, filter by exam, and generate printable student marksheets.
* **Class Timetable:** Organize day wise and period wise schedules mapped to classes, sections, subjects, teachers, and rooms.
* **Notices and Circulars:** Publish announcements for the whole school, specific roles, or individual classes with priority levels.
* **Offline Support (PWA):** Install the app on desktop or mobile. Static files are cached locally via a service worker, and changes made while offline are queued and synced when the connection returns.

## User Roles and Access Control

The portal separates views and permissions based on four roles:

* **Admin:** Full access to the dashboard, students, attendance, fees, exams, timetable, notices, user management, audit logs, and database settings.
* **Teacher:** Access to dashboard, students, attendance, exam marks, class routine, and notices.
* **Accountant:** Access to dashboard, student directory, fee collection, receipts, and notices.
* **Parent or Student:** Read only access to child overview, attendance records, fee history, report cards, timetable, and school notices.

Made by Sairam | [itsairamkumar.com](https://itsairamkumar.com)
