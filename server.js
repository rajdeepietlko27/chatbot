const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require("path");   // ✅ THIS LINE WAS MISSING

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const users = new Set();

io.on('connection', (socket) => {
    console.log('A user is now connected');

    socket.on('join', (username) => {
        users.add(username);
        socket.username = username;

        io.emit('userJoined', username);
        io.emit('userList', Array.from(users));
    });

    socket.on('chatMessage', (message) => {
        io.emit('chatMessage', message);
    });

    socket.on('disconnect', () => {
        if(socket.username){
            users.delete(socket.username);
            io.emit('userLeft', socket.username);
            io.emit('userList', Array.from(users));
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running`);
});
