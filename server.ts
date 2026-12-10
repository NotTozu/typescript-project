import express from "express";
import { createServer } from "node:http";
import { join } from "node:path";
import { Server, Socket } from "socket.io";

// Shape of a chat message
interface ChatMessage {
    msg: string;
}

// Events the browser sends
interface ClientToServerEvents {
    "send message": (data: string) => void;
}

// Events the server sends
interface ServerToClientEvents {
    "new message": (data: ChatMessage) => void;
}

type ChatSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

const PORT = 3000;
const app = express();
const server = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(server);
const connections: ChatSocket[] = [];

// Show the chat page
app.get("/", (_req, res) => {
    res.sendFile(join(import.meta.dirname, "..", "index.html"));
});

io.on("connection", (socket: ChatSocket) => {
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