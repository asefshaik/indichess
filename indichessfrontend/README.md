A full-stack, interactive chess application built with Spring Boot and React. This project implements complex move validation, real-time game state management, and a sleek, modern UI designed for high-performance gameplay.

🚀 Features
Full Move Validation: Implements standard chess rules including castling, en passant, and pawn promotion.

Real-time State Sync: Powered by a Spring Boot backend to ensure game integrity.

Modern UI: Responsive chessboard interface built with React and custom CSS/Tailwind.

Move History: Tracks every move in standard Algebraic Notation (e.g., e4, Nf3).

Architecture: Microservices-ready design with a clear separation between the game logic (Java) and the presentation layer (JavaScript).

🛠️ Tech Stack
Frontend
Library: React.js

State Management: Context API / Hooks

Styling: CSS3 / Styled Components

Backend
Framework: Java Spring Boot

Database: MySQL (for user profiles and game history)

Build Tool: Maven

💻 Installation & Setup
1. Prerequisites
Java 17+

Node.js (v16 or higher)

MySQL Server

2. Backend Setup
Bash
# Navigate to the backend directory
cd backend
# Update application.properties with your DB credentials
# Run the application
./mvnw spring-boot:run
3. Frontend Setup
Bash
# Navigate to the frontend directory
cd frontend
# Install dependencies
npm install
# Start the development server
npm start


📂 Project Structure
/src/components: UI components like Board, Square, and Piece.

/src/logic: Frontend-side move prediction and highlighting.

Backend/controller: API endpoints for move validation and game persistence.

Backend/service: Core Java business logic for chess rules.

📝 License
This project is licensed under the MIT License - see the LICENSE file for details.