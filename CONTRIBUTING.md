# Contributing to Enhanced Search Plugin

Thank you for your interest in contributing to the Enhanced Search Plugin! This document provides guidelines and information for contributors.

## 🚀 Quick Start

1. **Fork** the repository on GitHub
2. **Clone** your fork locally
3. **Install** dependencies: `npm install`
4. **Create** a feature branch: `git checkout -b feature/your-feature-name`
5. **Make** your changes
6. **Test** your changes: `npm test`
7. **Submit** a pull request

## 🛠️ Development Setup

### Prerequisites
- Node.js 18+ and npm
- Git
- A text editor or IDE (VS Code recommended)

### Local Development
```bash
git clone https://github.com/your-username/jellyfin-web-enhanced-search.git
cd jellyfin-web-enhanced-search
npm install
npm run dev
```

### Testing
```bash
npm test              # Unit tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
npm run lint          # Code linting
npm run type-check    # TypeScript checking
```

## 📋 Contribution Guidelines

### Code Style
- Use TypeScript for all new code
- Follow existing code formatting (Prettier configured)
- Use meaningful variable and function names
- Add JSDoc comments for public APIs

### Git Commits
Use conventional commit format:
```
type(scope): description

feat(search): add metadata grouping
fix(ui): resolve mobile layout issue
docs(readme): update installation steps
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

### Pull Requests
- Keep PRs focused and atomic
- Update documentation if needed
- Add tests for new functionality
- Ensure all tests pass
- Link to relevant issues

### Issue Reporting
- Use GitHub Issues for bugs and feature requests
- Provide clear reproduction steps
- Include environment details (Jellyfin version, browser, etc.)
- Check for existing issues first

## 🏗️ Project Structure

```
src/
├── hooks/              # React hooks
├── components/         # React components  
├── utils/              # Utility functions
├── types.ts            # TypeScript definitions
└── plugin-entry.ts     # Main entry point
```

## 🧪 Testing Strategy

- **Unit Tests**: Test individual functions and components
- **Integration Tests**: Test component interactions
- **E2E Tests**: Test complete user workflows
- **Performance Tests**: Validate search performance

## 📝 Documentation

- Update README.md for user-facing changes
- Add JSDoc comments for new APIs
- Update CHANGELOG.md following Keep a Changelog format
- Document breaking changes clearly

## 🎯 Areas for Contribution

### 🐛 Bug Fixes
- Check the Issues tab for reported bugs
- Look for "good first issue" labels
- Reproduce the issue before fixing

### ✨ Features
- Propose new features via GitHub Discussions
- Start with smaller enhancements
- Consider backward compatibility

### 📚 Documentation
- Improve existing documentation
- Add examples and tutorials
- Fix typos and unclear explanations

### 🧪 Testing
- Add missing test coverage
- Improve existing tests
- Add performance benchmarks

### 🎨 UI/UX
- Improve component design
- Enhance accessibility
- Mobile responsiveness fixes

## 🔍 Code Review Process

1. **Automated Checks**: CI pipeline runs tests, linting, type checking
2. **Manual Review**: Maintainers review code quality, design, and documentation
3. **Testing**: Reviewers may test functionality locally
4. **Feedback**: Address review comments and suggestions
5. **Approval**: Once approved, maintainers will merge

## 📊 Performance Considerations

- Search operations should complete in <200ms
- Memory usage should remain minimal
- Bundle size impact should be considered
- Test with large libraries (10,000+ items)

## 🔒 Security Guidelines

- Never commit API keys or sensitive data
- Validate all user inputs
- Follow security best practices
- Report security issues privately

## 📞 Getting Help

- **Questions**: GitHub Discussions
- **Real-time Chat**: Jellyfin Discord/Matrix
- **Documentation**: Check existing docs first
- **Bugs**: GitHub Issues with reproduction steps

## 🏆 Recognition

Contributors are recognized in:
- CHANGELOG.md for significant contributions
- GitHub contributors section
- Special thanks in release notes

Thank you for contributing to make Jellyfin search better for everyone! 🎉