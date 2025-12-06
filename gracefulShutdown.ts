import { Server } from 'http';

export const gracefulShutdown = (server: Server) => {
    const shutdown = () => {
        console.log('gracefully shutting down');
        server.close(() => {
            process.exit(0);
        });
    };
    
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
};

