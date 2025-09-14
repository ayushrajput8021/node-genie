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
		console.log(chalk.white('  npm install'));
		console.log(chalk.white('  npm run dev'));
		console.log(chalk.green('\n🚀 Happy coding!\n'));
	} catch (error) {
		spinner.fail();
		throw error;
	}
}

async function createFolderStructure(projectPath, config) {
	const folders = ['src'];

	if (config.architecture === 'mvc') {
		folders.push(
			'src/controllers',
			'src/models',
			'src/routes',
			'src/middlewares',
			'src/utils',
			'src/configs',
			'src/services',
			'src/database'
		);
	}

	// Only add types folder for TypeScript projects
	if (config.language === 'typescript') {
		folders.push('src/types');
	}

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
		main: isTS ? 'dist/server.js' : 'src/server.js',
		type: 'module',
		scripts: {
			start: isTS ? 'node dist/server.js' : 'node src/server.js',
			dev: isTS ? 'tsx watch src/server.ts' : 'nodemon src/server.js',
			build: isTS ? 'tsc' : undefined,
			clean: isTS ? 'rimraf dist' : undefined,
			lint: config.eslint ? 'eslint src/**/*' : undefined,
			'lint:fix': config.eslint ? 'eslint src/**/* --fix' : undefined,
			format: config.prettier ? 'prettier --write src/**/*' : undefined,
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

program.parse();
