import fs from 'fs-extra';
import path from 'path';

export async function createMVCFiles(projectPath, config) {
	const isTS = config.language === 'typescript';
	const ext = isTS ? 'ts' : 'js';

	// Create basic files based on user selection
	if (config.basicFiles.includes('server')) {
		await createServerFile(projectPath, config, ext);
	}

	if (config.basicFiles.includes('app')) {
		await createAppFile(projectPath, config, ext);
	}

	if (config.basicFiles.includes('routes')) {
		await createRoutesFile(projectPath, config, ext);
	}

	if (config.basicFiles.includes('middlewares')) {
		await createAuthMiddleware(projectPath, config, ext);
	}

	if (config.basicFiles.includes('database')) {
		await createDatabaseFile(projectPath, config, ext);
	}

	// Always create some basic utility files
	await createUtilsFile(projectPath, config, ext);
	await createConfigFile(projectPath, config, ext);
}

async function createServerFile(projectPath, config, ext) {
	const isTS = ext === 'ts';
	const serverContent = isTS
		? `import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { app } from './app.js';

dotenv.config();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(\`🚀 Server is running on port \${PORT}\`);
});
`
		: `import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { app } from './app.js';

dotenv.config();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(\`🚀 Server is running on port \${PORT}\`);
});
`;

	await fs.writeFile(
		path.join(projectPath, `src/server.${ext}`),
		serverContent
	);
}

async function createAppFile(projectPath, config, ext) {
	const isTS = ext === 'ts';
	const appContent = isTS
		? `import express, { Express, Request, Response,NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

export const app: Express = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Welcome to your Node.js ${config.language} API! 🎉',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// 404 handler
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});
`
		: `import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

export const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to your Node.js ${config.language} API! 🎉',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});
`;

	await fs.writeFile(path.join(projectPath, `src/app.${ext}`), appContent);
}

async function createRoutesFile(projectPath, config, ext) {
	const isTS = ext === 'ts';
	const routesContent = isTS
		? `import { Router, Request, Response } from 'express';

const router = Router();

// GET /api/health
router.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// GET /api/info
router.get('/info', (req: Request, res: Response) => {
  res.json({
    name: '${config.projectName}',
    version: '1.0.0',
    language: '${config.language}',
    architecture: '${config.architecture}'
  });
});

export default router;
`
		: `import { Router } from 'express';

const router = Router();

// GET /api/health
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// GET /api/info
router.get('/info', (req, res) => {
  res.json({
    name: '${config.projectName}',
    version: '1.0.0',
    language: '${config.language}',
    architecture: '${config.architecture}'
  });
});

export default router;
`;

	await fs.writeFile(
		path.join(projectPath, `src/routes/index.${ext}`),
		routesContent
	);
}

async function createAuthMiddleware(projectPath, config, ext) {
	const isTS = ext === 'ts';
	const authContent = isTS
		? `import { Request, Response, NextFunction } from 'express';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      message: 'Access denied. No token provided.'
    });
  }

  // TODO: Implement actual token verification
  console.log('Token received:', token);

  next();
};
`
		: `export const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      message: 'Access denied. No token provided.'
    });
  }

  // TODO: Implement actual token verification
  console.log('Token received:', token);

  next();
};
`;

	await fs.writeFile(
		path.join(projectPath, `src/middlewares/auth.${ext}`),
		authContent
	);
}

async function createDatabaseFile(projectPath, config, ext) {
	const isTS = ext === 'ts';
	const dbContent = isTS
		? `// Database connection setup
// TODO: Configure your preferred database (MongoDB, PostgreSQL, MySQL, etc.)

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username?: string;
  password?: string;
}

export class Database {
  private config: DatabaseConfig;

  constructor(config: DatabaseConfig) {
    this.config = config;
  }

  async connect(): Promise<void> {
    // TODO: Implement database connection logic
    console.log('Connecting to database...', this.config);
  }

  async disconnect(): Promise<void> {
    // TODO: Implement database disconnection logic
    console.log('Disconnecting from database...');
  }
}

// Export a default database instance
export const db = new Database({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || '${config.projectName}',
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});
`
		: `// Database connection setup
// TODO: Configure your preferred database (MongoDB, PostgreSQL, MySQL, etc.)

export class Database {
  constructor(config) {
    this.config = config;
  }

  async connect() {
    // TODO: Implement database connection logic
    console.log('Connecting to database...', this.config);
  }

  async disconnect() {
    // TODO: Implement database disconnection logic
    console.log('Disconnecting from database...');
  }
}

// Export a default database instance
export const db = new Database({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || '${config.projectName}',
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});
`;

	await fs.writeFile(
		path.join(projectPath, `src/database/connection.${ext}`),
		dbContent
	);
}

async function createUtilsFile(projectPath, config, ext) {
	const isTS = ext === 'ts';
	const utilsContent = isTS
		? `// Utility functions

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
  return emailRegex.test(email);
};

export const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};
`
		: `// Utility functions

export const formatDate = (date) => {
  return date.toISOString().split('T')[0];
};

export const generateId = () => {
  return Math.random().toString(36).substr(2, 9);
};

export const validateEmail = (email) => {
  const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
  return emailRegex.test(email);
};

export const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};
`;

	await fs.writeFile(
		path.join(projectPath, `src/utils/index.${ext}`),
		utilsContent
	);
}

async function createConfigFile(projectPath, config, ext) {
	const isTS = ext === 'ts';
	const configContent = isTS
		? `import dotenv from 'dotenv';

dotenv.config();

export interface AppConfig {
  port: number;
  nodeEnv: string;
  corsOrigin: string;
  jwtSecret?: string;
  dbUrl?: string;
}

export const config: AppConfig = {
  port: parseInt(process.env.PORT || '3000'),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  jwtSecret: process.env.JWT_SECRET,
  dbUrl: process.env.DATABASE_URL
};

export default config;
`
		: `import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000'),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  jwtSecret: process.env.JWT_SECRET,
  dbUrl: process.env.DATABASE_URL
};

export default config;
`;

	await fs.writeFile(
		path.join(projectPath, `src/configs/index.${ext}`),
		configContent
	);
}

export async function createConfigFiles(projectPath, config) {
	// Create .gitignore
	if (config.gitignore) {
		const gitignoreContent = `# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/
*.lcov

# nyc test coverage
.nyc_output

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
logs
*.log

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Build outputs
dist/
build/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Temporary folders
tmp/
temp/
`;
		await fs.writeFile(path.join(projectPath, '.gitignore'), gitignoreContent);
	}

	// Create .env template
	if (config.env) {
		const envContent = `# Environment Configuration
NODE_ENV=development
PORT=3000

# CORS Configuration
CORS_ORIGIN=*

# Database Configuration (uncomment and configure as needed)
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=${config.projectName}
# DB_USER=your_db_user
# DB_PASSWORD=your_db_password
# DATABASE_URL=postgresql://user:password@localhost:5432/${config.projectName}

# Authentication (uncomment and configure as needed)
# JWT_SECRET=your_super_secret_jwt_key_here

# API Keys (add your API keys here)
# API_KEY=your_api_key_here
`;
		await fs.writeFile(path.join(projectPath, '.env'), envContent);
	}

	// Create ESLint config
	if (config.eslint) {
		const isTS = config.language === 'typescript';
		const eslintConfig = {
			env: {
				node: true,
				es2022: true,
			},
			extends: [
				'eslint:recommended',
				...(isTS ? ['@typescript-eslint/recommended'] : []),
			],
			parser: isTS ? '@typescript-eslint/parser' : undefined,
			plugins: isTS ? ['@typescript-eslint'] : undefined,
			parserOptions: {
				ecmaVersion: 2022,
				sourceType: 'module',
			},
			rules: {
				'no-console': 'warn',
				'no-unused-vars': 'warn',
				'prefer-const': 'error',
			},
			ignorePatterns: ['dist/', 'node_modules/'],
		};

		// Remove undefined values
		Object.keys(eslintConfig).forEach((key) => {
			if (eslintConfig[key] === undefined) {
				delete eslintConfig[key];
			}
		});

		await fs.writeJson(path.join(projectPath, '.eslintrc.json'), eslintConfig, {
			spaces: 2,
		});
	}

	// Create Prettier config
	if (config.prettier) {
		const prettierConfig = {
			semi: true,
			trailingComma: 'es5',
			singleQuote: true,
			printWidth: 80,
			tabWidth: 2,
			useTabs: false,
		};
		await fs.writeJson(
			path.join(projectPath, '.prettierrc.json'),
			prettierConfig,
			{ spaces: 2 }
		);
	}

	// Create TypeScript config if TypeScript is selected
	if (config.language === 'typescript') {
		const tsConfig = {
			compilerOptions: {
				target: 'ES2022',
				module: 'ESNext',
				moduleResolution: 'node',
				allowSyntheticDefaultImports: true,
				esModuleInterop: true,
				allowJs: true,
				outDir: './dist',
				rootDir: config.architecture === 'simple' ? './' : './src',
				strict: true,
				noImplicitAny: true,
				strictNullChecks: true,
				strictFunctionTypes: true,
				noImplicitThis: true,
				noImplicitReturns: true,
				noUnusedLocals: true,
				noUnusedParameters: true,
				exactOptionalPropertyTypes: true,
				declaration: true,
				declarationMap: true,
				sourceMap: true,
				removeComments: false,
				skipLibCheck: true,
				forceConsistentCasingInFileNames: true,
				resolveJsonModule: true,
			},
			include: config.architecture === 'simple' ? ['*.ts'] : ['src/**/*'],
			exclude: ['node_modules', 'dist'],
		};
		await fs.writeJson(path.join(projectPath, 'tsconfig.json'), tsConfig, {
			spaces: 2,
		});
	}
}
