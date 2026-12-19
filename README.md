# Mini Trello - Kanban Task Management App
## Live Demo
- **Frontend:** https://mini-trello-topaz-eight.vercel.app
- **Backend API:** https://mini-trello-api-psnn.onrender.com
*(Lưu ý: Backend chạy trên gói Free của Render nên lần đầu truy cập có thể mất 30–50 giây để khởi động server.)*

A full-stack Kanban task management web application inspired by Trello/Jira, built with the MERN stack.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios, `@dnd-kit` (Drag & Drop), Lucide Icons
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT Authentication, bcryptjs

## Key Features
- User authentication (Register, Login, JWT-protected routes)
- Board management (Create, View, Delete boards with default Kanban columns)
- Drag-and-drop cards within and across columns with persistent ordering in MongoDB
- Card detail modal (Edit title, description, priority, due date, and add comments)
- Team collaboration (Invite members to a board by email)

## Local Setup
1. **Backend:**
   ```bash
   cd server
   npm install
   # Create .env with PORT, MONGODB_URI, JWT_SECRET
   npm run dev