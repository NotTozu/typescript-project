import express from "express";
import { createServer } from "node:http";
import { join } from "node:path";
import { Server, Socket } from "socket.io";
const PORT = 3000;
const app = express();
const server = createServer(app);
const io = new Server(server);
const connections = [];
// Show the chat page
app.get("/", (_req, res) => {
    res.sendFile(join(import.meta.dirname, "..", "index.html"));
});
io.on("connection", (socket) => {
    connections.push(socket);
    console.log(`Connected: ${connections.length} sockets`);
    socket.on("disconnect", () => {
        connections.splice(connections.indexOf(socket), 1);
        console.log(`Disconnected: ${connections.length} sockets`);
    });
    // Send each message to everyone
    socket.on("send message", (data) => {
        io.emit("new message", { msg: data });
    });
});
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
//# sourceMappingURL=server.js.map