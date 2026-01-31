import express, { Application } from 'express';
import { ExpressError } from './types';
import API_V1 from './v1/v1';
import http, { Server as HTTPServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { Sequelize } from 'sequelize';
import passport from 'passport';
import bodyParser from 'body-parser';
// import initPassportStrategy from './v1/auth/passport.strategy';
import cors from 'cors';
import initTables from './database/initTables';
import { runSeeders } from './database/seeds';
import morgan from 'morgan';
import 'dotenv/config';
import { stream, logger } from './utils/Logger/logger';

export class App {
  private server: HTTPServer;
  private app: Application;
  private port: number;
  private socket: SocketServer;

  constructor(port: number = 4000) {
    this.app = express();
    this.app.use(
      morgan(':method :url :status :response-time ms', {
        stream,
        skip: (req) => req.method === 'OPTIONS',
      }),
    );
    this.app.use(passport.initialize());
    this.app.use(bodyParser.json());
    this.app.use(bodyParser.urlencoded({ extended: true }));
    this.app.use(cors());
    this.port = port;
    this.server = http.createServer(this.app);
    this.socket = new SocketServer(this.server);
    this.connectDB();
    this.registerRoutes();
    // initPassportStrategy();
  }

  public getPort(): number {
    return this.port;
  }

  public getSocket(): SocketServer {
    return this.socket;
  }

  public async startListen() {
    return new Promise<void>((resolve, reject) => {
      this.server
        .listen(this.port, () => {
          resolve();
        })
        .on('error', async (error: ExpressError) => {
          reject(error);
        });
    });
  }

  public getApp(): Application {
    return this.app;
  }

  public attachSocket(object: any, req: any, res: any, next: any) {
    req.io = object;
    next();
  }

  private registerRoutes(): void {
    //You can remove this if you won't be using sockets
    // initRoutes(this.socket);
    this.app.use(
      '/api/v1/',
      (req, res, next) => this.attachSocket(this.socket, req, res, next),
      new API_V1().getAllRoutes(),
    );
    //Serving static files if needed
    // this.app.use('/', express.static(path.join(__dirname, 'dist')));
    // this.app.get('*', function (req, res) {
    //     res.sendFile('index.html', { root: path.join(__dirname, 'dist') });
    // });
  }

  private async connectDB() {
    try {
      const sequelize = new Sequelize(process.env.DB_URL || '', {
        logging: false,
      });
      
      // Test the connection
      await sequelize.authenticate();
      logger.info('Database connection established successfully');
      
      // Initialize models
      const { User } = await import('./v1/user/user.entity');
      User.initialize(sequelize);
      
      // Run migrations
      await initTables(sequelize);
      
      // Run seeders in development mode
      if (process.env.NODE_ENV !== 'production') {
        await runSeeders(sequelize);
      }
      
    } catch (error: any) {
      logger.error(`Database connection failed: ${error.message}`);
      throw error;
    }
  }

  private async dropTables() {
    //Use this if you want to wipe the database - now handled by migrations
    logger.info('Use migration rollback instead: yarn migrate:down');
  }
}
