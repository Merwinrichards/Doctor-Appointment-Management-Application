# Doctor Appointment Management Application

A full-stack MERN application for managing doctor appointments with role-based access control.

## Features

- **User Roles**: Patient, Doctor, Admin
- **Patient Features**: Search doctors, book appointments, view history
- **Doctor Features**: Manage profile, view appointments, approve/reject requests
- **Admin Features**: Manage users, view analytics, approve doctors
- **Authentication**: JWT-based login/signup
- **Responsive Design**: Works on desktop and mobile

## Tech Stack

- **Frontend**: React, Tailwind CSS, React Router, Axios
- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Authentication**: JWT tokens
- **Database**: MongoDB

## Quick Start

1. **Install dependencies**:
   ```bash
   npm run install-all
   ```

2. **Set up environment variables**:
   - Copy `backend/.env.example` to `backend/.env`
   - Copy `frontend/.env.example` to `frontend/.env`
   - Update the values in both files

3. **Seed the database**:
   ```bash
   npm run seed
   ```

4. **Start the application**:
   ```bash
   npm run dev
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Default Accounts

After seeding, you can use these accounts:

**Admin**:
- Email: admin@example.com
- Password: admin123

**Doctor**:
- Email: doctor@example.com
- Password: doctor123

**Patient**:
- Email: patient@example.com
- Password: patient123

## Project Structure

```
doctor-appointment-app/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile

### Appointments
- `GET /api/appointments` - Get appointments (role-based)
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Users
- `GET /api/users` - Get users (admin only)
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/search` - Search doctors
- `PUT /api/doctors/profile` - Update doctor profile

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License

