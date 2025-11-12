# Quiz Application

A full-stack web-based quiz application built with **Spring Boot** backend and **React + Tailwind CSS** frontend. The application allows teachers to create and manage quizzes, while students can take quizzes with automatic grading and timer support.

## 🎯 Features

### User Authentication & Roles
- Secure login and registration with JWT authentication
- Role-based access control (Teacher/Student)
- BCrypt password hashing

### Quiz Creation Module (Teacher)
- Create quizzes with multiple question types:
  - Multiple Choice
  - True/False
  - Short Answer
- Set quiz duration, marks, and difficulty level
- Option to randomize questions and answer options
- Edit and delete existing quizzes
- View detailed quiz results and analytics

### Quiz Participation (Student)
- Browse available quizzes
- Take quizzes with countdown timer
- Auto-save feature to prevent data loss
- Automatic grading for objective questions
- Instant result display with score and answers review

### Reports & Analytics
- Export quiz results to CSV format
- View student performance statistics
- Track quiz attempt history
- Calculate pass rates and average scores

### Timer & Anti-Cheating
- Countdown timer for each quiz
- Time limit enforcement on submission
- Randomization options to prevent cheating
- Auto-submission when time expires

## 🛠️ Tech Stack

### Backend
- **Spring Boot 3.5.7** (Java 17)
- **Spring Data MongoDB** - Database
- **Spring Security** - Authentication & Authorization
- **JWT (JJWT 0.11.5)** - Token-based authentication
- **Maven** - Dependency management

### Frontend
- **React 19** with **Vite**
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Axios** - API communication

### Database
- **MongoDB** - NoSQL document database

## 📋 Prerequisites

Before running this application, ensure you have the following installed:

- **Java 17** or higher
- **Maven 3.8+** (or use included Maven wrapper)
- **Node.js 18+** and **npm**
- **MongoDB** (local or cloud instance)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
cd "c:\Users\laves\Desktop\Java project Quiz\quizapp"
```

### 2. Setup MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB and start the service
mongod --dbpath /path/to/your/data/folder
```

**Option B: MongoDB Atlas (Cloud)**
- Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Get your connection string

### 3. Configure Backend

Edit `src/main/resources/application.properties`:

```properties
# MongoDB connection
spring.data.mongodb.uri=mongodb://localhost:27017/quizapp
# For MongoDB Atlas, use:
# spring.data.mongodb.uri=mongodb+srv://<username>:<password>@cluster.mongodb.net/quizapp

# JWT Secret (change this in production!)
app.security.jwt.secret=your-secret-key-at-least-32-characters-long
app.security.jwt.expiration-seconds=86400

# CORS - allow React dev server
app.cors.allowed-origins=http://localhost:5173
```

### 4. Run the Backend

**Using Maven Wrapper (Recommended):**
```powershell
# Windows
.\mvnw.cmd spring-boot:run

# Linux/Mac
./mvnw spring-boot:run
```

**Or using installed Maven:**
```bash
mvn spring-boot:run
```

The backend will start at **http://localhost:8080**

### 5. Setup Frontend

Open a new terminal and navigate to the client folder:

```powershell
cd client
npm install
```

### 6. Run the Frontend

```powershell
npm run dev
```

The frontend will start at **http://localhost:5173**

### 7. Access the Application

Open your browser and navigate to:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8080/api

## 📱 Usage Guide

### For Teachers

1. **Register** as a Teacher on the registration page
2. **Login** with your credentials
3. **Create Quiz:**
   - Click "Create New Quiz"
   - Fill in quiz details (title, description, duration, difficulty)
   - Add questions with correct answers
   - Enable randomization options if desired
   - Click "Create Quiz"
4. **Manage Quizzes:**
   - Edit existing quizzes
   - View detailed results and analytics
   - Export results to CSV
   - Delete quizzes

### For Students

1. **Register** as a Student
2. **Login** with your credentials
3. **Take Quiz:**
   - Browse available quizzes
   - Click "Start Quiz"
   - Answer questions within the time limit
   - Submit when done (or auto-submit on timeout)
4. **View Results:**
   - See your score and percentage
   - Review correct/incorrect answers
   - Check attempt history

## 🏗️ Project Structure

```
quizapp/
├── src/main/java/com/quizapp/quizapp/
│   ├── config/              # Configuration classes (JWT, CORS)
│   ├── controller/          # REST API endpoints
│   ├── dto/                 # Data Transfer Objects
│   ├── exception/           # Global exception handlers
│   ├── model/               # MongoDB document entities
│   ├── repository/          # Data access layer
│   ├── security/            # Security & JWT services
│   └── service/             # Business logic
├── src/main/resources/
│   └── application.properties
├── client/
│   ├── src/
│   │   ├── api/            # API client & endpoints
│   │   ├── components/     # Reusable React components
│   │   ├── context/        # Auth context
│   │   ├── pages/          # Page components
│   │   ├── App.jsx         # Main routing
│   │   └── main.jsx        # Entry point
│   ├── package.json
│   └── tailwind.config.js
├── pom.xml
└── README.md
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Quiz Management (Teacher only)
- `POST /api/quizzes` - Create quiz
- `GET /api/quizzes` - Get all quizzes
- `GET /api/quizzes/{id}` - Get quiz by ID
- `PUT /api/quizzes/{id}` - Update quiz
- `DELETE /api/quizzes/{id}` - Delete quiz
- `GET /api/quizzes/{id}/export` - Export results to CSV
- `GET /api/quizzes/{id}/attempts` - Get quiz attempts

### Quiz Participation (Student)
- `POST /api/quizzes/{id}/start` - Start quiz attempt
- `POST /api/quizzes/{id}/submit` - Submit quiz answers
- `POST /api/quizzes/{id}/autosave` - Auto-save answers
- `GET /api/attempts` - Get student's attempts
- `GET /api/attempts/{id}` - Get specific attempt

## 🧪 Testing

### Test User Accounts

After starting the app, you can register test accounts:

**Teacher:**
- Name: John Teacher
- Email: teacher@test.com
- Password: password123
- Role: TEACHER

**Student:**
- Name: Jane Student
- Email: student@test.com
- Password: password123
- Role: STUDENT

## 🔧 Development

### Backend Development

```bash
# Run with hot reload
.\mvnw.cmd spring-boot:run

# Build JAR
.\mvnw.cmd clean package

# Run tests
.\mvnw.cmd test
```

### Frontend Development

```bash
cd client

# Run dev server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📦 Production Deployment

### Backend
```bash
# Build JAR
.\mvnw.cmd clean package -DskipTests

# Run JAR
java -jar target/quizapp-0.0.1-SNAPSHOT.jar
```

### Frontend
```bash
cd client
npm run build
# Deploy the 'dist' folder to your web server
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check connection string in `application.properties`
- Verify network connectivity for MongoDB Atlas

### CORS Errors
- Update `app.cors.allowed-origins` in `application.properties`
- Restart the backend after changes

### Port Already in Use
- Backend (8080): Change `server.port` in `application.properties`
- Frontend (5173): Vite will automatically try the next available port

### JWT Token Errors
- Ensure JWT secret is at least 32 characters
- Clear browser localStorage and login again

## 📄 License

This project is created for educational purposes.

## 👥 Contributors

- Backend: Spring Boot + MongoDB
- Frontend: React + Tailwind CSS

## 🙏 Acknowledgments

- Spring Boot Documentation
- React Documentation
- Tailwind CSS
- MongoDB Documentation
