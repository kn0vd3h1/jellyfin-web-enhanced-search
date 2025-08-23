#!/bin/bash

# Enhanced Search Plugin Release Verification Script
# Verifies integrity and functionality of plugin releases

set -euo pipefail

# Configuration
PLUGIN_NAME="enhanced-search"
DEFAULT_VERSION="latest"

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
Enhanced Search Plugin Release Verification Script

Usage: $0 [OPTIONS] [version]

Arguments:
  version         Version to verify (default: latest)

Options:
  -r, --repo      Repository in format owner/repo (default: auto-detect)
  -d, --download  Download and verify files
  -i, --install   Install after verification
  -c, --cleanup   Clean up downloaded files after verification
  -h, --help      Show this help message

Examples:
  $0                           # Verify latest release
  $0 1.0.0                     # Verify specific version
  $0 --download --install      # Download, verify, and install latest
  $0 1.2.0 --repo owner/repo   # Verify from specific repository

Verification Steps:
  ✓ Check release exists
  ✓ Verify file checksums
  ✓ Validate manifest format
  ✓ Test plugin loading
  ✓ Check compatibility
EOF
}

# Parse command line arguments
POSITIONAL_ARGS=()
DOWNLOAD=false
INSTALL=false
CLEANUP=false
REPO=""

while [[ $# -gt 0 ]]; do
    case $1 in
        -r|--repo)
            REPO="$2"
            shift 2
            ;;
        -d|--download)
            DOWNLOAD=true
            shift
            ;;
        -i|--install)
            INSTALL=true
            DOWNLOAD=true  # Auto-enable download if installing
            shift
            ;;
        -c|--cleanup)
            CLEANUP=true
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

# Set version
VERSION="${1:-$DEFAULT_VERSION}"

# Auto-detect repository if not provided
if [[ -z "$REPO" ]]; then
    if git remote -v &>/dev/null; then
        REPO=$(git remote get-url origin | sed -E 's|.*github\.com[/:](.*)(\.git)?$|\1|' | sed 's|\.git$||')
    else
        REPO="jellyfin/jellyfin-web-enhanced-search"
    fi
fi

log_info "Verifying Enhanced Search Plugin"
log_info "Repository: $REPO"
log_info "Version: $VERSION"

# Working directory for downloads
WORK_DIR="/tmp/enhanced-search-verify-$$"

# Cleanup function
cleanup() {
    if [[ "$CLEANUP" == "true" && -d "$WORK_DIR" ]]; then
        log_info "Cleaning up temporary files..."
        rm -rf "$WORK_DIR"
    fi
}

# Trap to ensure cleanup on exit
trap cleanup EXIT

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check if curl is available
    if ! command -v curl &> /dev/null; then
        log_error "curl is required but not installed"
        exit 1
    fi
    
    # Check if jq is available (for JSON parsing)
    if ! command -v jq &> /dev/null; then
        log_warning "jq not found - using basic JSON parsing"
        USE_JQ=false
    else
        USE_JQ=true
    fi
    
    # Check if sha256sum is available
    if ! command -v sha256sum &> /dev/null; then
        log_error "sha256sum is required but not installed"
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

# Get release information
get_release_info() {
    log_info "Fetching release information..."
    
    if [[ "$VERSION" == "latest" ]]; then
        RELEASE_URL="https://api.github.com/repos/$REPO/releases/latest"
    else
        RELEASE_URL="https://api.github.com/repos/$REPO/releases/tags/v$VERSION"
    fi
    
    # Fetch release info
    RELEASE_INFO=$(curl -s "$RELEASE_URL")
    
    # Check if release exists
    if echo "$RELEASE_INFO" | grep -q "Not Found"; then
        log_error "Release not found: $VERSION"
        exit 1
    fi
    
    # Extract version from response
    if [[ "$USE_JQ" == "true" ]]; then
        ACTUAL_VERSION=$(echo "$RELEASE_INFO" | jq -r '.tag_name' | sed 's/^v//')
        RELEASE_NAME=$(echo "$RELEASE_INFO" | jq -r '.name')
        PRERELEASE=$(echo "$RELEASE_INFO" | jq -r '.prerelease')
    else
        ACTUAL_VERSION=$(echo "$RELEASE_INFO" | grep -o '"tag_name": *"[^"]*"' | sed 's/"tag_name": *"v*//;s/"//')
        RELEASE_NAME=$(echo "$RELEASE_INFO" | grep -o '"name": *"[^"]*"' | sed 's/"name": *"//;s/"//')
        PRERELEASE=$(echo "$RELEASE_INFO" | grep -o '"prerelease": *[^,}]*' | sed 's/"prerelease": *//')
    fi
    
    log_success "Found release: $RELEASE_NAME"
    log_info "Version: $ACTUAL_VERSION"
    
    if [[ "$PRERELEASE" == "true" ]]; then
        log_warning "This is a prerelease version"
    fi
}

# Download release files
download_files() {
    log_info "Downloading release files..."
    
    mkdir -p "$WORK_DIR"
    cd "$WORK_DIR"
    
    # Base download URL
    BASE_URL="https://github.com/$REPO/releases/download/v$ACTUAL_VERSION"
    
    # Files to download
    FILES=(
        "enhanced-search-v$ACTUAL_VERSION.js"
        "enhanced-search-v$ACTUAL_VERSION.css"
        "manifest-v$ACTUAL_VERSION.json"
        "checksums-v$ACTUAL_VERSION.sha256"
    )
    
    # Download each file
    for file in "${FILES[@]}"; do
        log_info "Downloading $file..."
        if curl -L -f -s -o "$file" "$BASE_URL/$file"; then
            log_success "Downloaded $file ($(stat -f%z "$file" 2>/dev/null || stat -c%s "$file") bytes)"
        else
            log_error "Failed to download $file"
            return 1
        fi
    done
    
    log_success "All files downloaded successfully"
}

# Verify file checksums
verify_checksums() {
    log_info "Verifying file checksums..."
    
    cd "$WORK_DIR"
    
    # Check if checksums file exists
    CHECKSUM_FILE="checksums-v$ACTUAL_VERSION.sha256"
    if [[ ! -f "$CHECKSUM_FILE" ]]; then
        log_error "Checksum file not found: $CHECKSUM_FILE"
        return 1
    fi
    
    # Verify checksums
    if sha256sum -c "$CHECKSUM_FILE" --quiet; then
        log_success "All checksums verified successfully"
    else
        log_error "Checksum verification failed"
        return 1
    fi
    
    # Show individual file hashes for reference
    log_info "File checksums:"
    while IFS= read -r line; do
        hash=$(echo "$line" | cut -d' ' -f1)
        file=$(echo "$line" | cut -d' ' -f2)
        log_info "  $file: ${hash:0:12}..."
    done < "$CHECKSUM_FILE"
}

# Validate manifest format
validate_manifest() {
    log_info "Validating plugin manifest..."
    
    cd "$WORK_DIR"
    
    MANIFEST_FILE="manifest-v$ACTUAL_VERSION.json"
    
    if [[ ! -f "$MANIFEST_FILE" ]]; then
        log_error "Manifest file not found: $MANIFEST_FILE"
        return 1
    fi
    
    # Check if it's valid JSON
    if ! cat "$MANIFEST_FILE" | python3 -m json.tool > /dev/null 2>&1; then
        log_error "Manifest is not valid JSON"
        return 1
    fi
    
    # Extract and validate required fields
    if [[ "$USE_JQ" == "true" ]]; then
        GUID=$(cat "$MANIFEST_FILE" | jq -r '.guid // empty')
        NAME=$(cat "$MANIFEST_FILE" | jq -r '.name // empty')
        VERSION_MANIFEST=$(cat "$MANIFEST_FILE" | jq -r '.version // empty')
        TYPE=$(cat "$MANIFEST_FILE" | jq -r '.type // empty')
        CHECKSUM_MANIFEST=$(cat "$MANIFEST_FILE" | jq -r '.checksum // empty')
    else
        GUID=$(grep -o '"guid": *"[^"]*"' "$MANIFEST_FILE" | sed 's/"guid": *"//;s/"//')
        NAME=$(grep -o '"name": *"[^"]*"' "$MANIFEST_FILE" | sed 's/"name": *"//;s/"//')
        VERSION_MANIFEST=$(grep -o '"version": *"[^"]*"' "$MANIFEST_FILE" | sed 's/"version": *"//;s/"//')
        TYPE=$(grep -o '"type": *"[^"]*"' "$MANIFEST_FILE" | sed 's/"type": *"//;s/"//')
        CHECKSUM_MANIFEST=$(grep -o '"checksum": *"[^"]*"' "$MANIFEST_FILE" | sed 's/"checksum": *"//;s/"//')
    fi
    
    # Validate required fields
    if [[ -z "$GUID" ]]; then
        log_error "Missing required field: guid"
        return 1
    fi
    
    if [[ -z "$NAME" ]]; then
        log_error "Missing required field: name"
        return 1
    fi
    
    if [[ -z "$VERSION_MANIFEST" ]]; then
        log_error "Missing required field: version"
        return 1
    fi
    
    # Verify version matches
    if [[ "$VERSION_MANIFEST" != "$ACTUAL_VERSION" ]]; then
        log_warning "Version mismatch: manifest=$VERSION_MANIFEST, release=$ACTUAL_VERSION"
    fi
    
    log_success "Manifest validation passed"
    log_info "Plugin: $NAME"
    log_info "GUID: $GUID"
    log_info "Type: ${TYPE:-web-client}"
    
    if [[ -n "$CHECKSUM_MANIFEST" ]]; then
        log_info "Manifest checksum: ${CHECKSUM_MANIFEST:0:12}..."
    fi
}

# Test plugin loading
test_plugin_loading() {
    log_info "Testing plugin loading..."
    
    cd "$WORK_DIR"
    
    JS_FILE="enhanced-search-v$ACTUAL_VERSION.js"
    
    # Basic JavaScript syntax check using node (if available)
    if command -v node &> /dev/null; then
        if node -c "$JS_FILE" 2>/dev/null; then
            log_success "JavaScript syntax check passed"
        else
            log_error "JavaScript syntax check failed"
            return 1
        fi
    else
        log_warning "Node.js not available - skipping syntax check"
    fi
    
    # Check for required plugin exports
    if grep -q "export.*useGroupedSearch" "$JS_FILE"; then
        log_success "Found useGroupedSearch export"
    else
        log_warning "useGroupedSearch export not found"
    fi
    
    if grep -q "PLUGIN_CONFIG" "$JS_FILE"; then
        log_success "Found plugin configuration"
    else
        log_warning "Plugin configuration not found"
    fi
    
    # Check CSS file
    CSS_FILE="enhanced-search-v$ACTUAL_VERSION.css"
    if [[ -f "$CSS_FILE" && -s "$CSS_FILE" ]]; then
        log_success "CSS file present and not empty"
    else
        log_warning "CSS file missing or empty"
    fi
}

# Check compatibility
check_compatibility() {
    log_info "Checking compatibility..."
    
    cd "$WORK_DIR"
    
    MANIFEST_FILE="manifest-v$ACTUAL_VERSION.json"
    
    # Extract target version from manifest
    if [[ "$USE_JQ" == "true" ]]; then
        TARGET_VERSION=$(cat "$MANIFEST_FILE" | jq -r '.targetClientVersion // empty')
        FEATURES=$(cat "$MANIFEST_FILE" | jq -r '.features[]? // empty' | tr '\n' ', ' | sed 's/,$//')
    else
        TARGET_VERSION=$(grep -o '"targetClientVersion": *"[^"]*"' "$MANIFEST_FILE" | sed 's/"targetClientVersion": *"//;s/"//')
        FEATURES=$(grep -A 10 '"features"' "$MANIFEST_FILE" | grep -o '"[^"]*"' | sed 's/"//g' | tr '\n' ', ' | sed 's/,$//')
    fi
    
    if [[ -n "$TARGET_VERSION" ]]; then
        log_success "Target Jellyfin version: $TARGET_VERSION"
    else
        log_warning "No target version specified"
    fi
    
    if [[ -n "$FEATURES" ]]; then
        log_info "Plugin features: $FEATURES"
    fi
    
    # Check file sizes (reasonable limits)
    JS_SIZE=$(stat -f%z "enhanced-search-v$ACTUAL_VERSION.js" 2>/dev/null || stat -c%s "enhanced-search-v$ACTUAL_VERSION.js")
    CSS_SIZE=$(stat -f%z "enhanced-search-v$ACTUAL_VERSION.css" 2>/dev/null || stat -c%s "enhanced-search-v$ACTUAL_VERSION.css")
    
    log_info "File sizes: JS=${JS_SIZE} bytes, CSS=${CSS_SIZE} bytes"
    
    # Warn about unusually large files
    if [[ $JS_SIZE -gt 1048576 ]]; then  # 1MB
        log_warning "JavaScript file is quite large (>1MB)"
    fi
    
    if [[ $CSS_SIZE -gt 102400 ]]; then  # 100KB
        log_warning "CSS file is quite large (>100KB)"
    fi
}

# Install plugin (if requested)
install_plugin() {
    if [[ "$INSTALL" != "true" ]]; then
        return 0
    fi
    
    log_info "Installing plugin..."
    
    # Determine installation path
    INSTALL_PATHS=(
        "/var/lib/jellyfin/plugins"
        "/usr/lib/jellyfin/bin/plugins"
        "$HOME/.local/share/jellyfin/plugins"
        "/opt/jellyfin/plugins"
    )
    
    INSTALL_PATH=""
    for path in "${INSTALL_PATHS[@]}"; do
        if [[ -d "$path" ]]; then
            INSTALL_PATH="$path"
            break
        fi
    done
    
    if [[ -z "$INSTALL_PATH" ]]; then
        log_error "Could not find Jellyfin plugins directory"
        log_info "Please manually copy files to your Jellyfin plugins directory"
        return 1
    fi
    
    log_info "Installing to: $INSTALL_PATH"
    
    cd "$WORK_DIR"
    
    # Copy files
    cp "enhanced-search-v$ACTUAL_VERSION.js" "$INSTALL_PATH/"
    cp "enhanced-search-v$ACTUAL_VERSION.css" "$INSTALL_PATH/"
    cp "manifest-v$ACTUAL_VERSION.json" "$INSTALL_PATH/enhanced-search-manifest.json"
    
    # Set proper permissions
    chmod 644 "$INSTALL_PATH/enhanced-search-v$ACTUAL_VERSION".*
    chmod 644 "$INSTALL_PATH/enhanced-search-manifest.json"
    
    log_success "Plugin installed successfully"
    log_warning "Please restart Jellyfin to load the plugin"
}

# Main execution
main() {
    log_info "Starting Enhanced Search Plugin verification"
    
    check_prerequisites
    get_release_info
    
    if [[ "$DOWNLOAD" == "true" ]]; then
        download_files
        verify_checksums
        validate_manifest
        test_plugin_loading
        check_compatibility
        install_plugin
    else
        log_info "Skipping file download (use --download to verify files)"
        log_success "Release $ACTUAL_VERSION exists and appears valid"
    fi
    
    log_success "🎉 Plugin verification completed successfully!"
    
    if [[ "$DOWNLOAD" == "true" ]]; then
        log_info "Files available in: $WORK_DIR"
        if [[ "$CLEANUP" != "true" ]]; then
            log_info "Use --cleanup flag to remove temporary files"
        fi
    fi
    
    log_info "Release URL: https://github.com/$REPO/releases/tag/v$ACTUAL_VERSION"
}

# Run main function
main "$@"