const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const Redis = require('ioredis');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const sub = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// Subscribe to progress channel
sub.subscribe('video-progress', (err) => {
  if (err) console.error('Failed to subscribe to progress channel');
});

sub.on('message', (channel, message) => {
  if (channel === 'video-progress') {
    const data = JSON.parse(message);
    // Broadcast to the specific room for this job
    io.to(`job:${data.jobId}`).emit('progress', data);
  }
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('subscribe', (jobId) => {
    console.log(`Socket ${socket.id} joined job:${jobId}`);
    socket.join(`job:${jobId}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3003;
server.listen(PORT, () => {
  console.log(`WebSocket service running on port ${PORT}`);
});
