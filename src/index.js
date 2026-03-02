/**
 * To-Do 백엔드 진입점
 * MongoDB(Mongoose) 연결 후 Express 서버 실행
 */

const path = require('path');
const fs = require('fs');

// .env 경로를 프로젝트 루트로 고정 (실행 위치와 무관)
const envPath = path.resolve(__dirname, '..', '.env');
require('dotenv').config({ path: envPath });

// dotenv로 읽히지 않았을 때 직접 .env 파일에서 MONGODB_URI 로드
if (!process.env.MONGODB_URI && fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/MONGODB_URI=(.+)/);
  if (match) {
    process.env.MONGODB_URI = match[1].trim().replace(/\r?\n.*$/s, '').trim().replace(/\r$/, '');
  }
}

const express = require('express');
const mongoose = require('mongoose');

const todosRouter = require('./routes/todos');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';

if (process.env.MONGODB_URI) {
  console.log('MONGODB_URI: .env에서 로드됨 (Atlas 사용)');
} else {
  console.warn('경고: .env에서 MONGODB_URI를 읽지 못했습니다. 기본값(localhost)을 사용합니다.');
}

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  res.setHeader('Access-Control-Max-Age', '86400');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});
app.use(express.json());
app.use('/api/todos', todosRouter);

app.get('/', (req, res) => {
  res.json({
    ok: true,
    message: 'To-Do Backend is running',
    timestamp: new Date().toISOString(),
  });
});

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    const dbName = mongoose.connection.db?.databaseName || 'todo_db';
    console.log('연결성공');
    console.log(`MongoDB DB 이름: ${dbName}, 컬렉션: todos (Compass에서 이 경로를 확인하세요)`);
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('MongoDB 연결 실패:', err.message);
    process.exit(1);
  }
}

start();
