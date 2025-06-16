# ZenTask - Mindful Productivity App

A modern task management application with email reminders and dark mode support.

## Features

- ✨ Clean, intuitive interface
- 🌗 Dark/Light mode toggle
- 📧 Email reminders
- 🔍 Task search and filtering
- 📱 Responsive design
- 🔒 User authentication
- ⏰ Task deadlines and countdown

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)

## Quick Start with Docker

1. Clone the repository:
```bash
git clone https://github.com/yourusername/zentask.git
cd zentask
```

2. Create a `.env` file in the server directory with your configuration:
```
PORT=5001
MONGODB_URI=mongodb://mongo:27017/zentask
JWT_SECRET=your_jwt_secret_here
EMAIL_USER=your_email_here
EMAIL_PASS=your_email_password_here
```

3. Start the application:
```bash
docker-compose up
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5001

## Local Development

### Client
```bash
cd client
npm install
npm start
```

### Server
```bash
cd server
npm install
npm start
```

## Environment Variables

### Client
- `REACT_APP_API_URL`: Backend API URL

### Server
- `PORT`: Server port (default: 5001)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT authentication
- `EMAIL_USER`: Email service username
- `EMAIL_PASS`: Email service password

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details