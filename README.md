# MEAL NGO School Support

A lightweight web application for recording and reviewing school support provided by an NGO. It helps a team maintain a school register, track learning materials delivered to schools, and summarize the number of students reached.

**Created by Denis Ambetsa**  
Email: [dennisambetsa63@gmail.com](mailto:dennisambetsa63@gmail.com)

## What the app does

The app has four sections:

### Dashboard

Shows a quick summary of the current browser's records:

- Number of schools in the register
- Number of school-support records
- Total quantity of learning materials delivered
- Total number of students reached

The dashboard also provides CSV export buttons for the school register and support records.

### Schools

Provides a searchable register of schools and their coverage details:

- School ID and school name
- Regional director
- Region
- County or district
- School group or cluster
- School contact

A regional director can be associated with many schools. Each school has its own record and may belong to a school group or cluster.

### Record Support

Records a learning-material delivery or other school support. A support record includes:

- Support date
- School ID and name
- Regional director and location
- School group or cluster and contact
- Learning material and quantity delivered
- Number of students reached
- Person recording the support and notes

Enter the ID or name of a school already in the register to fill its school details into the form. When a region has exactly one known regional director, entering that region fills in the director. When saving a support record, the app adds a new school to the register or updates the details for an existing School ID.

All fields in this form are required. Quantity must be a positive whole number; students reached must be a non-negative whole number. A school name already assigned to another School ID is rejected to help avoid duplicate school records.

### Materials Tracker

Lists all saved support records, one row per delivery, including the school, regional director, location, material, quantity, students reached, and notes.

## Getting started

### Requirements

- Node.js and npm

### Install and run locally

From the project directory:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite in your terminal.

### Build and lint

```sh
npm run build
npm run lint
```

To serve the production build locally after building:

```sh
npm run preview
```

## Data and privacy

This version stores the school register and support records in the browser's `localStorage` under the keys `meal_schools` and `meal_support_entries`. The data stays in that browser on that device; it is not sent to a server or automatically shared with other staff or devices. Clearing browser site data can remove these records.

Export CSV files regularly and store them in an approved, secure location for backup and sharing. CSV exports contain the records currently saved in the browser.

## Technology

- React
- Vite
- Lucide React icons
- Browser `localStorage` for persistence

## Project repository

[github.com/dzulee/meal-data-system](https://github.com/dzulee/meal-data-system)
