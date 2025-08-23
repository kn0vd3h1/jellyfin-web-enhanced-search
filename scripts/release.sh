#!/bin/bash

# Enhanced Search Plugin Release Script
# Automates the release process for GitHub releases

set -euo pipefail

# Configuration
PLUGIN_NAME="enhanced-search"
REPO_OWNER="${GITHUB_REPOSITORY_OWNER:-jellyfin}"
REPO_NAME="${GITHUB_REPOSITORY_NAME:-jellyfin-web-enhanced-search}"
BRANCH="${GITHUB_REF_NAME:-main}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() { echo -e "${BLUE}ℹ️  $1${NC}"; }
log_success() { echo -e "${GREEN}✅ $1${NC}"; }
log_warning() { echo -e "${YELLOW}⚠️  $1${NC}"; }
log_error() { echo -e "${RED}❌ $1${NC}"; }

# Help function
show_help() {
    cat << EOF
Enhanced Search Plugin Release Script

Usage: $0 [OPTIONS] <version>

Arguments:
  version         Version to release (e.g., 1.0.0, 1.2.0-beta.1)

Options:
  -d, --dry-run   Perform a dry run without creating actual release
  -p, --prerelease Mark as prerelease
  -h, --help      Show this help message

Examples:
  $0 1.0.0                    # Release version 1.0.0
  $0 1.2.0-beta.1 --prerelease # Release beta version
  $0 2.0.0 --dry-run          # Test release process

Requirements:
  - gh CLI installed and authenticated
  - git repository with proper remotes
  - Node.js and npm installed
  - Valid package.json and plugin-manifest.json
EOF
}

# Parse command line arguments
POSITIONAL_ARGS=()
DRY_RUN=false
PRERELEASE=false

while [[ $# -gt 0 ]]; do
    case $1 in
        -d|--dry-run)
            DRY_RUN=true
            shift
            ;;
        -p|--prerelease)
            PRERELEASE=true
            shift
            ;;
        -h|--help)
            show_help
            exit 0
            ;;
        -*|--*)
            log_error "Unknown option $1"
            show_help
            exit 1
            ;;
        *)
            POSITIONAL_ARGS+=("$1")
            shift
            ;;
    esac
done

# Restore positional parameters
set -- "${POSITIONAL_ARGS[@]}"

# Validate arguments
if [[ $# -eq 0 ]]; then
    log_error "Version argument is required"
    show_help
    exit 1
fi

VERSION="$1"

# Validate version format
if ! [[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-[a-zA-Z0-9\.-]+)?$ ]]; then
    log_error "Invalid version format. Use semantic versioning (e.g., 1.0.0, 1.2.0-beta.1)"
    exit 1
fi

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check if gh CLI is installed
    if ! command -v gh &> /dev/null; then
        log_error "GitHub CLI (gh) is required but not installed"
        log_info "Install from: https://cli.github.com/"
        exit 1
    fi
    
    # Check if authenticated
    if ! gh auth status &> /dev/null; then
        log_error "GitHub CLI is not authenticated"
        log_info "Run: gh auth login"
        exit 1
    fi
    
    # Check if in git repository
    if ! git rev-parse --git-dir &> /dev/null; then
        log_error "Not in a git repository"
        exit 1
    fi
    
    # Check if working directory is clean
    if ! git diff-index --quiet HEAD --; then
        log_error "Working directory is not clean. Commit or stash changes first."
        exit 1
    fi
    
    # Check if on main/master branch
    CURRENT_BRANCH=$(git branch --show-current)
    if [[ "$CURRENT_BRANCH" != "main" && "$CURRENT_BRANCH" != "master" ]]; then
        log_warning "Not on main/master branch (current: $CURRENT_BRANCH)"
        read -p "Continue anyway? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
    
    # Check required files
    for file in package.json plugin-manifest.json; do
        if [[ ! -f "$file" ]]; then
            log_error "Required file missing: $file"
            exit 1
        fi
    done
    
    # Check if Node.js and npm are available
    if ! command -v node &> /dev/null || ! command -v npm &> /dev/null; then
        log_error "Node.js and npm are required"
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

# Update version in files
update_version() {
    log_info "Updating version to $VERSION..."
    
    # Update package.json
    npm version "$VERSION" --no-git-tag-version --allow-same-version
    
    # Update plugin manifest
    node -e "
        const fs = require('fs');
        const manifest = JSON.parse(fs.readFileSync('plugin-manifest.json', 'utf8'));
        manifest.version = '$VERSION';
        manifest.timestamp = new Date().toISOString();
        fs.writeFileSync('plugin-manifest.json', JSON.stringify(manifest, null, 2));
        console.log('Updated plugin manifest version to $VERSION');
    "
    
    log_success "Version updated to $VERSION"
}

# Build plugin
build_plugin() {
    log_info "Building plugin..."
    
    # Install dependencies
    npm ci
    
    # Run build
    npm run build
    
    if [[ ! -d "dist/plugin" ]]; then
        log_error "Build failed - dist/plugin directory not found"
        exit 1
    fi
    
    # Verify essential files exist
    for file in enhanced-search.js enhanced-search.css manifest.json; do
        if [[ ! -f "dist/plugin/$file" ]]; then
            log_error "Build failed - $file not found in dist/plugin/"
            exit 1
        fi
    done
    
    log_success "Plugin built successfully"
}

# Generate checksums
generate_checksums() {
    log_info "Generating checksums..."
    
    cd dist/plugin
    
    # Generate SHA256 checksums
    sha256sum *.js *.css manifest.json > checksums.sha256
    
    # Get main plugin file checksum
    MAIN_CHECKSUM=$(sha256sum enhanced-search.js | cut -d' ' -f1)
    
    # Update manifest with checksum
    node -e "
        const fs = require('fs');
        const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
        manifest.checksum = '$MAIN_CHECKSUM';
        fs.writeFileSync('manifest.json', JSON.stringify(manifest, null, 2));
    "
    
    cd ../..
    
    log_success "Checksums generated (main: ${MAIN_CHECKSUM:0:12}...)"
}

# Create release package
create_package() {
    log_info "Creating release package..."
    
    cd dist/plugin
    
    # Create release package
    tar -czf "../enhanced-search-plugin-v${VERSION}.tar.gz" \
        enhanced-search.js \
        enhanced-search.css \
        manifest.json \
        checksums.sha256
        
    # Create individual versioned files
    cp enhanced-search.js "../enhanced-search-v${VERSION}.js"
    cp enhanced-search.css "../enhanced-search-v${VERSION}.css"
    cp manifest.json "../manifest-v${VERSION}.json"
    cp checksums.sha256 "../checksums-v${VERSION}.sha256"
    
    cd ../..
    
    log_success "Release package created"
}

# Create git tag and commit
create_git_tag() {
    log_info "Creating git tag..."
    
    # Commit version updates
    git add package.json plugin-manifest.json
    git commit -m "chore: bump version to $VERSION" || log_warning "No changes to commit"
    
    # Create and push tag
    git tag "v$VERSION" -m "Release version $VERSION"
    git push origin "v$VERSION"
    git push origin HEAD
    
    log_success "Git tag v$VERSION created and pushed"
}

# Generate release notes
generate_release_notes() {
    log_info "Generating release notes..."
    
    # Extract changelog for this version if available
    CHANGELOG=""
    if [[ -f "CHANGELOG.md" ]]; then
        CHANGELOG=$(awk "/^## \\[$VERSION\\]/{flag=1; next} /^## \\[/{flag=0} flag" CHANGELOG.md || echo "")
    fi
    
    # Create release notes
    cat > release_notes.md << EOF
# Enhanced Search Plugin v$VERSION

Advanced search functionality with intelligent grouping and metadata organization for Jellyfin Web.

## ✨ Features
- Intelligent title-based grouping
- Metadata-based organization (Genre, Year, Studio) 
- Customizable grouping strategies
- Representative item display
- Search result optimization
- Backward compatibility with existing search

## 📦 Installation

### Method 1: Direct Download
1. Download \`enhanced-search-v$VERSION.js\` and \`enhanced-search-v$VERSION.css\`
2. Place files in your Jellyfin web \`plugins/\` directory
3. Restart Jellyfin web client

### Method 2: Plugin Repository
1. Add this repository to Jellyfin web plugin repositories:
   \`https://raw.githubusercontent.com/$REPO_OWNER/$REPO_NAME/main/plugin-repo/\`
2. Install from plugin catalog

### Method 3: Complete Package
Download and extract \`enhanced-search-plugin-v$VERSION.tar.gz\`

## 🔒 File Verification
Verify downloads using SHA256 checksums provided in \`checksums-v$VERSION.sha256\`

## 📋 Compatibility
- Jellyfin Web: 10.9.0+
- Browsers: Chrome 27+, Firefox 60+, Safari 12+, Edge 18+

## 🐛 Issues & Support
Report issues at: https://github.com/$REPO_OWNER/$REPO_NAME/issues

---

$CHANGELOG
EOF
    
    log_success "Release notes generated"
}

# Create GitHub release
create_github_release() {
    log_info "Creating GitHub release..."
    
    RELEASE_FLAGS=""
    if [[ "$PRERELEASE" == "true" || "$VERSION" =~ -[a-zA-Z] ]]; then
        RELEASE_FLAGS="--prerelease"
        log_info "Marking as prerelease"
    fi
    
    if [[ "$DRY_RUN" == "true" ]]; then
        log_info "DRY RUN: Would create release with files:"
        ls -la dist/enhanced-search-* dist/manifest-* dist/checksums-* 2>/dev/null || true
        return 0
    fi
    
    # Create release using GitHub CLI
    gh release create "v$VERSION" \
        --title "Enhanced Search Plugin v$VERSION" \
        --notes-file release_notes.md \
        $RELEASE_FLAGS \
        dist/enhanced-search-plugin-v${VERSION}.tar.gz \
        dist/enhanced-search-v${VERSION}.js \
        dist/enhanced-search-v${VERSION}.css \
        dist/manifest-v${VERSION}.json \
        dist/checksums-v${VERSION}.sha256
    
    log_success "GitHub release created: https://github.com/$REPO_OWNER/$REPO_NAME/releases/tag/v$VERSION"
}

# Cleanup temporary files
cleanup() {
    log_info "Cleaning up..."
    rm -f release_notes.md
    log_success "Cleanup completed"
}

# Main execution
main() {
    log_info "Starting release process for Enhanced Search Plugin v$VERSION"
    
    if [[ "$DRY_RUN" == "true" ]]; then
        log_warning "DRY RUN MODE - No actual release will be created"
    fi
    
    check_prerequisites
    update_version
    build_plugin
    generate_checksums
    create_package
    generate_release_notes
    
    if [[ "$DRY_RUN" != "true" ]]; then
        create_git_tag
    else
        log_info "DRY RUN: Skipping git tag creation"
    fi
    
    create_github_release
    cleanup
    
    if [[ "$DRY_RUN" != "true" ]]; then
        log_success "🎉 Enhanced Search Plugin v$VERSION released successfully!"
        log_info "Download: https://github.com/$REPO_OWNER/$REPO_NAME/releases/tag/v$VERSION"
        log_info "Installation docs: https://github.com/$REPO_OWNER/$REPO_NAME#installation"
    else
        log_info "DRY RUN completed successfully"
    fi
}

# Trap to ensure cleanup on exit
trap cleanup EXIT

# Run main function
main "$@"