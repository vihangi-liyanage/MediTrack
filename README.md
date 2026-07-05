# MediTrack

MediTrack is a simple patient management web application built with Node.js, Express, MongoDB, and plain HTML/CSS/JavaScript. It allows healthcare staff to add, view, search, update, and delete patient records through a clean web interface.

## Features

- Add new patient records
- View all patient records in a table
- Search patients by ID, first name, last name, email, city, doctor, or guardian
- Update patient details
- Delete patient records
- Store patient information in MongoDB

## Tech Stack

- Frontend: HTML, CSS, Bootstrap, JavaScript, jQuery
- Backend: Node.js, Express.js
- Database: MongoDB Atlas / Mongoose

## Project Structure

```text
.
├── models/
│   └── Patient.js
├── public/
│   ├── css/
│   ├── images/
│   ├── js/
│   ├── Home.html
│   ├── addPatient.html
│   ├── deletePatient.html
│   ├── findPatient.html
│   ├── updatePatient.html
│   └── viewPatients.html
├── package.json
├── server.js
└── README.md
```

## Installation

1. Open the project folder.
2. Install dependencies:

```bash
npm install
```

## Running the Application

Start the server with:

```bash
node server.js
```

Then open the app in your browser:

```text
http://localhost:3000/Home.html
```

## Configuration

The application connects to MongoDB through the connection string in [server.js](server.js). If needed, update the MongoDB URI to match your own database configuration.

## API Overview

The backend exposes patient management endpoints for:

- Creating a patient
- Fetching all patients
- Fetching one patient by ID
- Searching patients
- Updating a patient
- Deleting a patient

## Notes

- Ensure MongoDB is reachable before starting the server.
- The app is intended for educational/demo purposes and can be expanded for real-world hospital workflows.
