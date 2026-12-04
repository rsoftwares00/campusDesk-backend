// import http from 'http';
// import path from 'path';
// import { fileURLToPath } from 'url';
// import express from 'express';
// import cors from 'cors';
// import { Server } from 'socket.io';
// import { env } from './config/env.js';
// import { connectDB } from './config/db.js';
// import { getLocalUploadDir } from './config/cloudinary.js';
// import { verifyAuthToken } from './utils/token.js';
// import { setSocketIO } from './utils/notifyService.js';
// import { errorHandler, notFoundHandler } from './middlewares/errorMiddleware.js';
   
// import authRoutes from './routes/authRoutes.js';
// import lostFoundRoutes from './routes/lostFoundRoutes.js';
// import complaintRoutes from './routes/complaintRoutes.js';
// import volunteerRoutes from './routes/volunteerRoutes.js';
// import notificationRoutes from './routes/notificationRoutes.js';
// import chatRoutes from './routes/chatRoutes.js';
// import dashboardRoutes from './routes/dashboardRoutes.js';

// function getAllowedOrigins() {
//   const list = ['http://localhost:3000', 'http://localhost:5173','https://campus-desk-one.vercel.app'];
//   if (env.CLIENT_URL) list.push(env.CLIENT_URL);
//   if (env.APP_URL) list.push(env.APP_URL);
//   return list;
// }

// export function configureBackendMiddleware(app) {
//   app.set('trust proxy', 1);
//   const allowedOrigins = getAllowedOrigins();
//   app.use(
//     cors({
//       origin: (origin, cb) => {
//         if (!origin || allowedOrigins.includes(origin)) {
//           return cb(null, true);
//         }
//         try {
//           const parsed = new URL(origin);
//           // if (parsed.hostname === 'localhost' || parsed.hostname.endsWith('.run.app')) {
//           if (parsed.hostname === 'localhost' || parsed.hostname.endsWith('.vercel.app')) {
//             return cb(null, true);
//           }
//         } catch {
//           return cb(null, false);
//         }
//         return cb(null, false);
//       },
//       credentials: true,
//     })
//   );

//   app.use(express.json({ limit: '4mb' }));
//   app.use(express.urlencoded({ extended: true }));

//   // Serve local fallback uploads safely with nosniff
//   app.use(
//     '/uploads',
//     (_req, res, next) => {
//       res.setHeader('X-Content-Type-Options', 'nosniff');
//       next();
//     },
//     express.static(getLocalUploadDir())
//   );

//   app.get('/api/health', (_req, res) => {
//     res.json({ success: true, service: 'campusdesk-api', status: 'ok' });
//   });

//   app.use('/api/auth', authRoutes);
//   app.use('/api/lost-found', lostFoundRoutes);
//   app.use('/api/complaints', complaintRoutes);
//   app.use('/api/volunteers', volunteerRoutes);
//   app.use('/api/notifications', notificationRoutes);
//   app.use('/api/chat', chatRoutes);
//   app.use('/api/dashboard', dashboardRoutes);

//   // Return JSON 404 only for unmatched /api/* routes so SPA fallback works cleanly
//   app.use('/api', notFoundHandler);
//   app.use(errorHandler);
//   app.get("",(req,res)=>{
//   res.send("Hello World")})
// }

// export function initSocketServer(httpServer) {
//   const allowedOrigins = getAllowedOrigins();
//   const io = new Server(httpServer, {
//     cors: {
//       origin: allowedOrigins,
//       methods: ['GET', 'POST'],
//     },
//   });

//   io.use((socket, next) => {
//     try {
//       const token = socket.handshake.auth?.token;
//       if (!token) {
//         return next(new Error('Authentication required'));
//       }
//       const decoded = verifyAuthToken(token);
//       socket.user = {
//         _id: String(decoded.sub),
//         role: decoded.role,
//         email: decoded.email,
//       };
//       next();
//     } catch (_err) {
//       next(new Error('Invalid token'));
//     }
//   });

//   io.on('connection', (socket) => {
//     const userId = socket.user._id;
//     const role = socket.user.role;

//     socket.join(`user:${userId}`);
//     socket.join(`role:${role}`);
//     socket.join('conversation:campus-general');

//     socket.on('chat:join', (conversationId) => {
//       if (typeof conversationId !== 'string' || !conversationId) return;
//       if (
//         role === 'admin' ||
//         role === 'staff' ||
//         conversationId === 'campus-general' ||
//         conversationId === `support-${userId}` ||
//         conversationId.startsWith('item-') ||
//         conversationId.startsWith('complaint-')
//       ) {
//         socket.join(`conversation:${conversationId}`);
//       }
//     });

//     socket.on('chat:typing', ({ conversationId, name }) => {
//       if (typeof conversationId !== 'string' || !conversationId) return;
//       socket.to(`conversation:${conversationId}`).emit('chat:typing', {
//         conversationId,
//         userId,
//         name: typeof name === 'string' ? name : 'Member',
//       });
//     });

//     socket.on('disconnect', () => {});
//   });

//   setSocketIO(io);
//   return io;
// }

// const __filename = fileURLToPath(import.meta.url);
// const isDirectExecution = process.argv[1] && path.resolve(process.argv[1]) === __filename;

// if (isDirectExecution) {
//   connectDB().then(() => {
//     const app = express();
//     const server = http.createServer(app);
//     configureBackendMiddleware(app);
//     initSocketServer(server);

//     server.listen(env.PORT, '0.0.0.0', () => {
//       console.log(`[Backend] CampusDesk API + Socket.io running on port ${env.PORT}`);
//     });
//   });
// }


import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { getLocalUploadDir } from './config/cloudinary.js';
import { verifyAuthToken } from './utils/token.js';
import { setSocketIO } from './utils/notifyService.js';
import { errorHandler, notFoundHandler } from './middlewares/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import lostFoundRoutes from './routes/lostFoundRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import volunteerRoutes from './routes/volunteerRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';

function getAllowedOrigins() {
  const list = [
    'http://localhost:3000',
    'http://localhost:5173',
    'https://campus-desk-vert.vercel.app',
  ];
  if (env.CLIENT_URL) list.push(env.CLIENT_URL.replace(/\/+$/, ''));
  if (env.APP_URL) list.push(env.APP_URL.replace(/\/+$/, ''));
  return [...new Set(list)];
}

export function configureBackendMiddleware(app) {
  app.set('trust proxy', 1);
  const allowedOrigins = getAllowedOrigins();

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return cb(null, true);
        }
        try {
          const parsed = new URL(origin);
          if (parsed.hostname === 'localhost' || parsed.hostname.endsWith('.vercel.app')) {
            return cb(null, true);
          }
        } catch {
          return cb(null, false);
        }
        return cb(null, false);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '4mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Serve local fallback uploads safely with nosniff
  // app.use(
  //   '/uploads',
  //   (_req, res, next) => {
  //     res.setHeader('X-Content-Type-Options', 'nosniff');
  //     next();
  //   },
  //   express.static(getLocalUploadDir())
  // );

  if (!process.env.VERCEL) {
  app.use(
    '/uploads',
    (_req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      next();
    },
    express.static(getLocalUploadDir())
  );
}

  app.get('/', (_req, res) => {
    res.send('Hello World');
  });

  app.get('/api/health', (_req, res) => {
    res.json({ success: true, service: 'campusdesk-api', status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/lost-found', lostFoundRoutes);
  app.use('/api/complaints', complaintRoutes);
  app.use('/api/volunteers', volunteerRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  // Return JSON 404 only for unmatched /api/* routes so SPA fallback works cleanly
  app.use('/api', notFoundHandler);
  app.use(errorHandler);
}

export function initSocketServer(httpServer) {
  const allowedOrigins = getAllowedOrigins();
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Authentication required'));
      }
      const decoded = verifyAuthToken(token);
      socket.user = {
        _id: String(decoded.sub),
        role: decoded.role,
        email: decoded.email,
      };
      next();
    } catch (_err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id;
    const role = socket.user.role;

    socket.join(`user:${userId}`);
    socket.join(`role:${role}`);
    socket.join('conversation:campus-general');

    socket.on('chat:join', (conversationId) => {
      if (typeof conversationId !== 'string' || !conversationId) return;
      if (
        role === 'admin' ||
        role === 'staff' ||
        conversationId === 'campus-general' ||
        conversationId === `support-${userId}` ||
        conversationId.startsWith('item-') ||
        conversationId.startsWith('complaint-')
      ) {
        socket.join(`conversation:${conversationId}`);
      }
    });

    socket.on('chat:typing', ({ conversationId, name }) => {
      if (typeof conversationId !== 'string' || !conversationId) return;
      socket.to(`conversation:${conversationId}`).emit('chat:typing', {
        conversationId,
        userId,
        name: typeof name === 'string' ? name : 'Member',
      });
    });

    socket.on('disconnect', () => {});
  });

  setSocketIO(io);
  return io;
}

const app = express();
configureBackendMiddleware(app);

let dbConnected = false;
async function ensureDB() {
  if (!dbConnected) {
    await connectDB();
    dbConnected = true;
  }
}

export default async function handler(req, res) {
  try {
    await ensureDB();
    return app(req, res);
  } catch (err) {
    console.error('Vercel handler error:', err);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
}

const __filename = fileURLToPath(import.meta.url);
const isDirectExecution = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectExecution) {
  ensureDB().then(() => {
    const server = http.createServer(app);
    initSocketServer(server);

    server.listen(env.PORT, '0.0.0.0', () => {
      console.log(`[Backend] CampusDesk API + Socket.io running on port ${env.PORT}`);
    });
  });
}














