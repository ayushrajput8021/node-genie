#!/usr/bin/env node

import { program } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import ora from 'ora';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { createMVCFiles, createConfigFiles } from './generators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ASCII Art Banner
const banner = chalk.cyan(`
╔═══════════════════════════════════════╗
║                                       ║
║         🧞‍♂️ NODE GENIE 🧞‍♂️               ║
║                                       ║
║    Interactive Node.js Project        ║
║           Scaffolding Tool            ║
║                                       ║
╚═══════════════════════════════════════╝
`);

console.log(banner);

program
	.name('node-genie')
	.description('Interactive CLI tool to scaffold Node.js projects')
	.version('2.0.0')
	.action(async () => {
		try {
			await runInteractiveCLI();
		} catch (error) {
			console.error(chalk.red('❌ Error:'), error.message);
			process.exit(1);
		}
	});

async function runInteractiveCLI() {
	console.log(chalk.yellow("🚀 Let's create your Node.js project!\n"));

	// Project basic info
	const projectAnswers = await inquirer.prompt([
		{
			type: 'input',
			name: 'projectName',
			message: chalk.blue('📁 What is your project name?'),
			default: 'my-node-project',
			validate: (input) => {
				if (input.trim() === '') {
					return 'Project name cannot be empty';
				}
				if (!/^[a-zA-Z0-9-_]+$/.test(input)) {
					return 'Project name can only contain letters, numbers, hyphens, and underscores';
				}
				return true;
			},
		},
		{
			type: 'list',
			name: 'language',
			message: chalk.blue('💻 Choose your project language:'),
			choices: [
				{ name: '🟦 TypeScript (Recommended)', value: 'typescript' },
				{ name: '🟨 JavaScript', value: 'javascript' },
			],
			default: 'typescript',
		},
		{
			type: 'list',
			name: 'architecture',
			message: chalk.blue('🏗️  Choose your project structure:'),
			choices: [
				{ name: '📂 Basic MVC Structure', value: 'mvc' },
				{ name: '📁 Simple Structure (just basic files)', value: 'simple' },
			],
			default: 'mvc',
		},
		{
			type: 'list',
			name: 'packageManager',
			message: chalk.blue(
				'🎯 Choose your package manager: (recommended: pnpm)'
			),
			choices: [
				{ name: 'npm', value: 'npm' },
				{ name: 'yarn', value: 'yarn' },
				{ name: 'pnpm', value: 'pnpm' },
			],
			default: 'pnpm',
		},
	]);

	// Auto-include all basic files for MVC architecture
	let mvcAnswers = {};
	if (projectAnswers.architecture === 'mvc') {
		mvcAnswers = {
			basicFiles: ['server', 'app', 'routes', 'middlewares', 'database'],
		};
	}

	const configAnswers = await inquirer.prompt([
		{
			type: 'confirm',
			name: 'codeQuality',
			message: chalk.blue(
				'🔍✨ Set up code quality tools (ESLint + Prettier)?'
			),
			default: true,
		},
	]);

	// Always include required files
	const requiredFiles = {
		gitignore: true,
		env: true,
		eslint: configAnswers.codeQuality,
		prettier: configAnswers.codeQuality,
	};

	// Combine all answers
	const config = {
		...projectAnswers,
		...mvcAnswers,
		...requiredFiles,
		packageManager: projectAnswers.packageManager,
	};

	console.log(
		chalk.green('\n✅ Configuration complete! Generating your project...\n')
	);

	await generateProject(config);
}

async function generateProject(config) {
	const spinner = ora('Creating project structure...').start();

	try {
		const projectPath = path.join(process.cwd(), config.projectName);

		// Check if directory already exists
		if (await fs.pathExists(projectPath)) {
			spinner.fail();
			throw new Error(`Directory ${config.projectName} already exists!`);
		}

		// Create project directory
		await fs.ensureDir(projectPath);

		spinner.text = 'Setting up folder structure...';
		await createFolderStructure(projectPath, config);

		spinner.text = 'Generating package.json...';
		await createPackageJson(projectPath, config);

		if (config.architecture === 'mvc') {
			spinner.text = 'Creating MVC files...';
			await createMVCFiles(projectPath, config);
		} else if (config.architecture === 'simple') {
			spinner.text = 'Creating simple server file...';
			await createSimpleServerFile(projectPath, config);
		}

		spinner.text = 'Setting up configuration files...';
		await createConfigFiles(projectPath, config);

		spinner.succeed(chalk.green('✅ Project created successfully!'));

		console.log(
			chalk.cyan(`\n🎉 Your project "${config.projectName}" is ready!`)
		);
		console.log(chalk.yellow('\n📋 What was included:'));
		console.log(
			chalk.white(`  📁 ${config.language} ${config.architecture} structure`)
		);
		console.log(
			chalk.white(`  📄 ${config.basicFiles?.length || 0} basic files`)
		);
		console.log(chalk.white(`  ✅ .gitignore and .env files`));
		if (config.eslint && config.prettier) {
			console.log(chalk.white(`  🔍✨ ESLint + Prettier setup`));
		}

		console.log(chalk.yellow('\n📋 Next steps:'));
		console.log(chalk.white(`  cd ${config.projectName}`));
		console.log(chalk.white(`  ${config.packageManager} install`));
		console.log(chalk.white(`  ${config.packageManager} run dev`));
		console.log(chalk.green('\n🚀 Happy coding!\n'));
	} catch (error) {
		spinner.fail();
		throw error;
	}
}

async function createFolderStructure(projectPath, config) {
	const folders = [];

	if (config.architecture === 'mvc') {
		folders.push(
			'src',
			'src/controllers',
			'src/models',
			'src/routes',
			'src/middlewares',
			'src/utils',
			'src/configs',
			'src/services',
			'src/database'
		);

		// Only add types folder for TypeScript projects in MVC structure
		if (config.language === 'typescript') {
			folders.push('src/types');
		}
	}
	// For simple architecture, no folders are needed - files go in root

	for (const folder of folders) {
		await fs.ensureDir(path.join(projectPath, folder));
	}
}

async function createPackageJson(projectPath, config) {
	const isTS = config.language === 'typescript';

	const packageJson = {
		name: config.projectName,
		version: '1.0.0',
		description: `A ${config.language} ${config.architecture} project created with Node Genie`,
		main:
			config.architecture === 'simple'
				? isTS
					? 'dist/server.js'
					: 'server.js'
				: isTS
				? 'dist/server.js'
				: 'src/server.js',
		type: 'module',
		packageManager: config.packageManager,
		scripts: {
			start:
				config.architecture === 'simple'
					? isTS
						? 'node dist/server.js'
						: 'node server.js'
					: isTS
					? 'node dist/server.js'
					: 'node src/server.js',
			dev:
				config.architecture === 'simple'
					? isTS
						? 'tsx watch server.ts'
						: 'nodemon server.js'
					: isTS
					? 'tsx watch src/server.ts'
					: 'nodemon src/server.js',
			build: isTS ? 'tsc' : undefined,
			clean: isTS ? 'rimraf dist' : undefined,
			lint: config.eslint
				? config.architecture === 'simple'
					? 'eslint *.{js,ts}'
					: 'eslint src/**/*'
				: undefined,
			'lint:fix': config.eslint
				? config.architecture === 'simple'
					? 'eslint *.{js,ts} --fix'
					: 'eslint src/**/* --fix'
				: undefined,
			format: config.prettier
				? config.architecture === 'simple'
					? 'prettier --write *.{js,ts}'
					: 'prettier --write src/**/*'
				: undefined,
		},
		dependencies: {
			express: '^4.18.2',
			dotenv: '^16.3.1',
			cors: '^2.8.5',
		},
		devDependencies: {},
	};

	// Remove undefined values from scripts
	Object.keys(packageJson.scripts).forEach((key) => {
		if (packageJson.scripts[key] === undefined) {
			delete packageJson.scripts[key];
		}
	});

	if (isTS) {
		packageJson.devDependencies = {
			...packageJson.devDependencies,
			typescript: '^5.2.2',
			'@types/node': '^20.8.0',
			'@types/express': '^4.17.17',
			'@types/cors': '^2.8.14',
			tsx: '^3.14.0',
			rimraf: '^5.0.5',
		};
	} else {
		packageJson.devDependencies = {
			...packageJson.devDependencies,
			nodemon: '^3.0.1',
		};
	}

	if (config.eslint) {
		packageJson.devDependencies = {
			...packageJson.devDependencies,
			eslint: '^8.52.0',
			...(isTS
				? {
						'@typescript-eslint/parser': '^6.9.0',
						'@typescript-eslint/eslint-plugin': '^6.9.0',
				  }
				: {}),
		};
	}

	if (config.prettier) {
		packageJson.devDependencies = {
			...packageJson.devDependencies,
			prettier: '^3.0.3',
		};
	}

	await fs.writeJson(path.join(projectPath, 'package.json'), packageJson, {
		spaces: 2,
	});
}

async function createSimpleServerFile(projectPath, config) {
	const isTS = config.language === 'typescript';
	const ext = isTS ? 'ts' : 'js';

	const serverContent = isTS
		? `import express, { Express, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Single route
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Welcome to your ${config.language} server! 🎉',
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
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Start server
app.listen(PORT, () => {
  console.log(\`🚀 Server is running on port \${PORT}\`);
});
`
		: `import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Single route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to your ${config.language} server! 🎉',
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

// Start server
app.listen(PORT, () => {
  console.log(\`🚀 Server is running on port \${PORT}\`);
});
`;

	await fs.writeFile(path.join(projectPath, `server.${ext}`), serverContent);
}

program.parse();
