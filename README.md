# Gym Exercise System

A full-stack React application for gym exercises with user authentication. The app features a modern UI for browsing exercises, user registration, and login functionality.

## Features

- **User Authentication**: Secure login and registration with bcrypt password hashing
- **Exercise Database**: Browse and search through various gym exercises
- **Responsive Design**: Mobile-friendly interface built with Material-UI
- **Protected Routes**: Main application requires authentication
- **MongoDB Database**: Cloud-based user data storage with Mongoose
- **Backend Dashboard**: Admin interface for user management and system stats

## Tech Stack

- **Frontend**: React, React Router, Material-UI
- **Backend**: Node.js, Express
- **Database**: MongoDB with Mongoose
- **Authentication**: bcrypt for password hashing

## Prerequisites

- Node.js v14+ (Windows)
- npm (bundled with Node)
- MongoDB (local or cloud instance)

## Installation

1. Clone or navigate to the project directory:
   ```
   cd C:\Users\gouda\Desktop\gym_exercise
   ```

2. Install dependencies:
   ```
   npm install
   ```

## Available Scripts

### `npm start`

Runs the React app in development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

### `npm test`

Launches the test runner in the interactive watch mode.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

## Running the Application

### Local Development

1. Start the backend server:
   ```
   node server.js
   ```

2. In a separate terminal, start the React development server:
   ```
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Deployment

#### Frontend (Netlify)

1. Push your code to GitHub
2. Connect your repository to Netlify
3. Netlify will automatically build and deploy using the `netlify.toml` configuration
4. Update the redirect URL in `netlify.toml` with your actual backend URL

#### Backend (Heroku/Render/Vercel)

1. Create a new app on your chosen platform
2. Set environment variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `NODE_ENV`: production
   - `PORT`: 3000 (or platform default)
3. Deploy your backend code
4. Update the proxy URL in `package.json` and `netlify.toml` with your deployed backend URL

#### Database (MongoDB Atlas)

1. Create a free cluster on MongoDB Atlas
2. Get your connection string
3. Add your IP address to the whitelist (or 0.0.0.0/0 for testing)
4. Update the `MONGODB_URI` in your backend environment variables

## Usage

- **Registration**: Create a new account using the registration form
- **Login**: Sign in with your credentials
- **Browse Exercises**: Once logged in, explore the exercise database
- **Backend Dashboard**: Access admin panel at `/backend.html` for user management and stats
- **Logout**: Use the logout button in the navigation bar

## Project Structure

```
gym_exercise/
├── public/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   └── backend.html
├── src/
│   ├── components/
│   │   ├── Login.js
│   │   ├── Navbar.js
│   │   └── ...
│   ├── context/
│   │   └── AuthContext.js
│   ├── pages/
│   │   ├── Home.js
│   │   └── ExerciseDetails.js
│   ├── App.js
│   └── index.js
├── server.js
├── database/
└── package.json
```

## API Endpoints

- `POST /api/register` - User registration
- `POST /api/login` - User login
- `GET /api/stats` - Get system statistics
- `GET /api/users` - Get all users (admin)
- `DELETE /api/users/:id` - Delete user by ID (admin)
- `GET /` - Serve React app (production build)

## Security Notes

- Passwords are hashed with bcrypt
- For production use, consider adding:
  - JWT tokens or secure sessions
  - HTTPS
  - Input validation and sanitization
  - Rate limiting
  - Environment-based configuration

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.
