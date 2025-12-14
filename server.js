require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { PythonShell } = require('python-shell');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    maxHttpBufferSize: 1e8 // Allow large image uploads
});
const PORT = 3000;

// Setup Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Use gemini-1.5-pro or 3-preview if available

app.use(express.static('public'));

// --- HELPER FUNCTIONS ---
function getLocalIP() {
    const interfaces = require('os').networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) return iface.address;
        }
    }
    return 'localhost';
}

// 2. THEME CONFIGURATION
const ERAS = {
    'pirates': { prompt: "18th century pirate captain, tricorn hat, ocean background, oil painting style", color: "#d4af37" },
    'dnd': { prompt: "Dungeons and Dragons high fantasy hero, glowing magical aura, mystical forest background", color: "#50c878" },
    'scifi': { prompt: "Cyberpunk 2077 style hacker, neon lights, futuristic visor, circuit board background", color: "#00ffff" }
};

io.on('connection', (socket) => {
    console.log('🔌 Device Connected:', socket.id);

    // 1. RELAY VOLUME (Conductor -> Phones)
    socket.on('conductor-gesture', (data) => {
        // Broadcast to everyone EXCEPT the sender (the laptop)
        socket.broadcast.emit('update-volume', data);
    });

    // 2. RELAY PLAY/PAUSE (Conductor -> Phones)
    socket.on('conductor-state', (state) => {
        console.log("State Change:", state);
        socket.broadcast.emit('update-state', state);
    });

    socket.on('disconnect', () => console.log('❌ Device Disconnected'));
});
const IP = getLocalIP();
server.listen(PORT, () => {
    console.log(`\n--- GEMINI MAESTRO READY ---`);
    console.log(`Conductor: http://${IP}:${PORT}/conductor.html`);
    console.log(`Speaker:   http://${IP}:${PORT}/speaker.html`);
});