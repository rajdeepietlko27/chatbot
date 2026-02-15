const express = require('express');
const http = require('http');
const { SocketAddress } = require('net');
const socketIo = require('socket.io');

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
    // handle incoming chat message
    socket.on('chatMessage' , (message) => {
        // broadcast the received message to all connnected alients
        io.emit('chatMessage' , message);
    });

    socket.on('disconnect', () => {
        console.log('A user disconnected');
        users.forEach(user => {
            if(user === socket.username){
                users.delete(user);
                io.emit('userLeft' , user);
                io.emit('userList' . Array.from(users));
            }
        })
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
