# 🧞‍♂️ Node Genie

Interactive CLI tool to quickly scaffold Node.js projects with TypeScript/JavaScript support and MVC architecture.

## ✨ Features

- 🎨 **Colored Interactive CLI** - Beautiful interface with cursor navigation
- 💻 **Language Support** - Choose between TypeScript (recommended) or JavaScript
- 🏗️ **MVC Architecture** - Structured project with controllers, models, routes, and more
- 📄 **Selective File Generation** - Choose which basic files to include
- 🔧 **Code Quality** - Optional ESLint + Prettier setup (combined choice)
- 📝 **Essential Files** - Always includes .gitignore, .env template, and configuration files
- 🚀 **Ready to Run** - Complete project setup with package.json and scripts

## 🚀 Quick Start

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd node-genie

# Install dependencies
npm install

# Link the CLI globally (for development)
npm link
```

### Usage

```bash
# Run the interactive CLI
node-genie
```

The CLI will guide you through:

1. **Project Name** - Enter your project name
2. **Language Choice** - TypeScript or JavaScript
3. **Architecture** - MVC structure or simple structure
4. **Code Quality** - Set up ESLint + Prettier (single choice)

**MVC Architecture includes all essential files:**

- `server.ts/js` - Main server file
- `app.ts/js` - Express app setup
- `routes/index.ts/js` - Basic routing
- `middlewares/auth.ts/js` - Authentication middleware
- `database/connection.ts/js` - Database setup

**Always included:** `.gitignore`, `.env` template, and appropriate configuration files

## 📁 Generated Project Structure

```bash
my-project/
├── src/
│   ├── configs/
│   │   └── index.ts/js          # Configuration management
│   ├── controllers/             # Request handlers
│   ├── database/
│   │   └── connection.ts/js     # Database connection setup
│   ├── middlewares/
│   │   └── auth.ts/js           # Authentication middleware
│   ├── models/                  # Data models
│   ├── routes/
│   │   └── index.ts/js          # API routes
│   ├── services/                # Business logic
│   ├── types/                   # TypeScript types (TS projects only)
│   ├── utils/
│   │   └── index.ts/js          # Utility functions
│   ├── app.ts/js                # Express app setup
│   └── server.ts/js             # Main server file
├── .env                         # Environment variables
├── .gitignore                   # Git ignore rules
├── .eslintrc.json              # ESLint configuration
├── .prettierrc.json            # Prettier configuration
├── tsconfig.json               # TypeScript configuration (if TS)
└── package.json                # Project dependencies and scripts
```

## 📦 Generated Dependencies

### For TypeScript Projects:

- **Runtime**: `express`, `dotenv`, `cors`
- **Development**: `typescript`, `@types/*`, `tsx`, `rimraf`
- **Code Quality**: `eslint`, `prettier`, `@typescript-eslint/*`

### For JavaScript Projects:

- **Runtime**: `express`, `dotenv`, `cors`
- **Development**: `nodemon`
- **Code Quality**: `eslint`, `prettier`

## 🎯 Available Scripts

After project generation, you can use these scripts:

```bash
# Install dependencies
npm install

# Start the server (production)
npm start

# Start development server with auto-reload
npm run dev

# Build TypeScript to JavaScript (TS projects only)
npm run build

# Clean build directory (TS projects only)
npm run clean

# Run ESLint
npm run lint

# Fix ESLint issues automatically
npm run lint:fix

# Format code with Prettier
npm run format
```

## 🔧 Development

To contribute to node-genie:

```bash
# Install dependencies
npm install

# Clone and setup
git clone <repo-url>
cd node-genie
npm install

# Link for local development
npm link

# Test the CLI
node-genie

# Unlink when done
npm unlink node-genie
```

## 📋 Roadmap

### Phase 1 (Current) ✅

- Interactive CLI with colors
- TypeScript/JavaScript support
- MVC structure generation
- Basic file selection
- ESLint, Prettier, configs

### Phase 2 (Coming Soon)

- ORM integration (Prisma, Sequelize)
- Database setup options
- Testing framework selection
- User preference memory

### Phase 3 (Future)

- Advanced architecture options
- Plugin system
- Team templates
- CI/CD configurations

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Author

- [@ayushrajput8021](https://github.com/ayushrajput8021)

## 📄 License

MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Commander.js](https://github.com/tj/commander.js/), [Inquirer.js](https://github.com/SBoudrias/Inquirer.js/), and [Chalk](https://github.com/chalk/chalk)
- Inspired by create-react-app and other scaffolding tools
