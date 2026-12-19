# Release checklist

Work through it in order. Tick a box only when you have really checked. Open `release-checklist.csv` in Excel or Google Sheets if you prefer a table.

## Before the release

- [ ] Does every change in this release have a ticket, and has each one been tested?
- [ ] Are all known bugs either fixed or written down with a decision to ship anyway?
- [ ] Have the main user journeys been checked once more from start to finish?
- [ ] Have you tested on the browsers and devices that your users really use?
- [ ] Did you check what changes for existing users and existing data?
- [ ] Is there a backup of the data and a written way to roll back?
- [ ] Have the people who need to know (support, sales, the team) been told the date?
- [ ] Are the release notes written and checked for anything that might surprise users?

## During the release

- [ ] Is someone clearly in charge, and does everyone know who to ask?
- [ ] Did you follow the steps in the same order as the last successful release?
- [ ] Did the deployment finish without errors, and are the version numbers what you expect?
- [ ] Do the database changes finish correctly, and is the data still complete?
- [ ] Can you log in, open the main screen, and complete one real task?

## After the release

- [ ] Are the logs and error reports quiet, or is there something new?
- [ ] Have you checked the key numbers (orders, sign-ups, payments) against a normal day?
- [ ] Is support aware of what changed, and do they know how to spot problems?
- [ ] Did anyone report a bug in the first hour, and has it been triaged?
- [ ] Is the rollback plan still valid, and for how long?
- [ ] Have you written down what went well and what to change next time?
