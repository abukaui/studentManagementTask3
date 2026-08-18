# Student Management Task 2

## Project Title
Student Management Task 2

## Project Description
This project is a student management application with a React frontend and an Express backend. The backend stores student records in a PostgreSQL database and exposes a REST API for managing students. The frontend is built with React, TypeScript, and Vite to provide an interactive UI for viewing, creating, updating, and deleting student data.

## Technologies Used
- Frontend:
  - React
  - TypeScript
  - Vite
  - Tailwind CSS
  - React Router
- Backend:
  - Node.js
  - Express
  - PostgreSQL
  - `pg` (PostgreSQL client)
  - dotenv
  - cors

## Features
- List all students
- View a single student record
- Add a new student
- Update existing student details
- Delete a student
- Backend API connected to PostgreSQL
- Environment-based database configuration

## How to Run the Project

### Backend
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd studentManagmentTask2/backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Ensure PostgreSQL is running locally.
4. Create the database if it does not exist:
   ```bash
   createdb studentmanagment
   ```
5. Create or confirm the `.env` file contains the correct connection values:
   ```env
   DB_USER=""
   DB_PASSWORD=""
   DB_HOST=localhost
   DB_PORT=""
   DB_NAME=studentmanagment || insa
   PORT=5000
   ```
6. Start the backend server:
   ```bash
   npm run dev
   ```
7. The backend should be available at `http://localhost:5000`.

### Frontend
1. Open a terminal and navigate to the frontend folder:
   ```bash
   cd studentManagmentTask2/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
4. Open the URL shown in the terminal, typically `http://localhost:5173`.

## Notes
- Make sure the backend is running before using the frontend if the UI depends on the API.
- If you change database credentials, update the backend `.env` file accordingly.
