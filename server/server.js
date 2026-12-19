const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Kết nối Database
connectDB();
const authRoutes = require('./routes/authRoutes');
// ...
app.use('/api/auth', authRoutes);
app.use('/api/boards', require('./routes/boardRoutes'));
app.use('/api/columns', require('./routes/columnRoutes'));
app.use('/api/cards', require('./routes/cardRoutes'));
// Route kiểm tra server
app.get('/', (req, res) => {
  res.send('Mini Trello API đang chạy mượt mà!');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});