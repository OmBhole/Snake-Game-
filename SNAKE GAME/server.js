const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

let players = {};
let food = { x: 300, y: 200 };
let serverStats = { totalVisits: 0, onlineNow: 0 };

io.on('connection', (socket) => {
    serverStats.totalVisits++;
    serverStats.onlineNow++;
    
    // Player initialization
    players[socket.id] = {
        id: socket.id,
        x: Math.floor(Math.random() * 700),
        y: Math.floor(Math.random() * 400),
        score: 0,
        color: '#' + Math.floor(Math.random()*16777215).toString(16)
    };

    io.emit('gameState', { players, food, stats: serverStats });

    socket.on('move', (data) => {
        if (players[socket.id]) {
            players[socket.id].x = data.x;
            players[socket.id].y = data.y;
            
            // Collision detection with food
            let dist = Math.hypot(players[socket.id].x - food.x, players[socket.id].y - food.y);
            if (dist < 20) {
                players[socket.id].score += 10;
                food = { x: Math.random() * 750, y: Math.random() * 400 };
            }
            io.emit('gameState', { players, food, stats: serverStats });
        }
    });

    socket.on('disconnect', () => {
        delete players[socket.id];
        serverStats.onlineNow--;
        io.emit('gameState', { players, food, stats: serverStats });
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server chalu hai port ${PORT} par`));