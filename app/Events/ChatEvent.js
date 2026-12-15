const joinRoom = (socket, room) => socket.join(room);

const broadcastMessage = (io, room, message) => {
    io.to(room).emit('chat:message', message);
};

const broadcastTyping = (io, room, userId, isTyping) => {
    io.to(room).emit('chat:typing', { userId, isTyping });
};

export default { joinRoom, broadcastMessage, broadcastTyping };