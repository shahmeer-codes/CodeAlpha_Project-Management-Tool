const ioHandler = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        socket.on('join_project', (projectId) => {
            socket.join(projectId);
            console.log(`User joined project room: ${projectId}`);
        });

        socket.on('leave_project', (projectId) => {
            socket.leave(projectId);
            console.log(`User left project room: ${projectId}`);
        });

        socket.on('send_message', (data) => {
            // Broadcast to the project room
            io.to(data.project).emit('receive_message', data);
        });

        socket.on('typing', (data) => {
            socket.to(data.project).emit('user_typing', data);
        });

        socket.on('stop_typing', (data) => {
            socket.to(data.project).emit('user_stop_typing', data);
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });
};

module.exports = ioHandler;
