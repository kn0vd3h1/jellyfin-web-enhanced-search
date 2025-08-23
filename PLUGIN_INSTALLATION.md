# Enhanced Search Plugin Installation Guide

## 🚀 Quick Install

### Method 1: GitHub Releases (Recommended)

**Step 1: Download Plugin Files**
```bash
# Download latest release files
curl -L -O https://github.com/jellyfin/jellyfin-web-enhanced-search/releases/latest/download/enhanced-search-v1.0.0.js
curl -L -O https://github.com/jellyfin/jellyfin-web-enhanced-search/releases/latest/download/enhanced-search-v1.0.0.css
```

**Step 2: Install to Jellyfin Web**
```bash
# Copy to Jellyfin web plugins directory
cp enhanced-search-v1.0.0.js /path/to/jellyfin-web/plugins/
cp enhanced-search-v1.0.0.css /path/to/jellyfin-web/plugins/
```

**Step 3: Restart Jellyfin**
Restart your Jellyfin server to load the plugin.

---

## 📦 Installation Methods

### Method 1: Individual Files (Simple)

Perfect for quick installation and testing.

1. **Download Files**
   - Go to [Releases](https://github.com/jellyfin/jellyfin-web-enhanced-search/releases)
   - Download for your version:
     - `enhanced-search-v{VERSION}.js`
     - `enhanced-search-v{VERSION}.css`

2. **Install Files**
   ```bash
   # Create plugins directory if it doesn't exist
   mkdir -p /var/lib/jellyfin/plugins
   
   # Copy plugin files
   cp enhanced-search-v1.0.0.js /var/lib/jellyfin/plugins/
   cp enhanced-search-v1.0.0.css /var/lib/jellyfin/plugins/
   ```

3. **Verify Installation**
   ```bash
   ls -la /var/lib/jellyfin/plugins/enhanced-search*
   ```

### Method 2: Complete Package

For a full installation with all files and documentation.

1. **Download Package**
   ```bash
   curl -L -o enhanced-search-plugin.tar.gz \
     https://github.com/jellyfin/jellyfin-web-enhanced-search/releases/latest/download/enhanced-search-plugin-v1.0.0.tar.gz
   ```

2. **Extract and Install**
   ```bash
   # Extract package
   tar -xzf enhanced-search-plugin.tar.gz
   
   # Install files
   cp enhanced-search.js /var/lib/jellyfin/plugins/
   cp enhanced-search.css /var/lib/jellyfin/plugins/
   cp manifest.json /var/lib/jellyfin/plugins/enhanced-search-manifest.json
   ```

3. **Verify Integrity**
   ```bash
   # Verify checksums
   sha256sum -c checksums.sha256
   ```

### Method 3: Plugin Repository (Automatic)

For automatic updates and easy management through Jellyfin web interface.

1. **Add Repository**
   - Open Jellyfin Web Admin Dashboard
   - Go to **Plugins** → **Repositories**
   - Add new repository:
     ```
     https://raw.githubusercontent.com/jellyfin/jellyfin-web-enhanced-search/main/plugin-repo/
     ```

2. **Install Plugin**
   - Go to **Plugins** → **Catalog**
   - Find "Enhanced Search" plugin
   - Click **Install**

3. **Enable Plugin**
   - Go to **Plugins** → **Installed**
   - Enable "Enhanced Search" plugin

---

## 🔧 Configuration

### Basic Configuration

After installation, the plugin can be configured through:

1. **Web Interface** (if available)
   - Dashboard → Plugins → Enhanced Search → Settings

2. **Manual Configuration**
   Create `enhanced-search-config.json` in plugins directory:
   ```json
   {
     "groupingEnabled": true,
     "groupingStrategy": "moderate",
     "metadataGroupingEnabled": false,
     "minGroupSize": 2,
     "maxGroupSize": 15,
     "showUngroupedItems": true,
     "useRepresentatives": false,
     "primaryMetadataField": "Genre"
   }
   ```

### Advanced Configuration Options

```json
{
  "groupingEnabled": true,
  "groupingStrategy": "strict|moderate|loose",
  "metadataGroupingEnabled": false,
  "metadataGroupingStrategy": "single|hierarchical",
  "minGroupSize": 2,
  "maxGroupSize": 15,
  "showUngroupedItems": true,
  "useRepresentatives": false,
  "primaryMetadataField": "Genre|Year|Studio|Collection",
  "secondaryMetadataField": "Year|Studio|Genre",
  "customFieldName": "",
  "performance": {
    "enableCaching": true,
    "cacheTimeout": 300000,
    "maxCacheEntries": 1000
  },
  "ui": {
    "showGroupingControls": true,
    "defaultCollapsed": false,
    "enableAdvancedOptions": true
  }
}
```

---

## 📁 Directory Structure

### Standard Installation Paths

**Linux (Docker/Native):**
```
/var/lib/jellyfin/plugins/
├── enhanced-search-v1.0.0.js
├── enhanced-search-v1.0.0.css
├── enhanced-search-manifest.json
└── enhanced-search-config.json
```

**Windows:**
```
C:\ProgramData\Jellyfin\Server\plugins\
├── enhanced-search-v1.0.0.js
├── enhanced-search-v1.0.0.css
├── enhanced-search-manifest.json
└── enhanced-search-config.json
```

**macOS:**
```
/Users/[username]/.local/share/jellyfin/plugins/
├── enhanced-search-v1.0.0.js
├── enhanced-search-v1.0.0.css
├── enhanced-search-manifest.json
└── enhanced-search-config.json
```

### Custom Paths

If you're using custom Jellyfin configuration:
```bash
# Find your configuration directory
sudo find / -name "jellyfin" -type d 2>/dev/null | grep -E "(var|etc|home)"

# Or check Jellyfin logs for config path
journalctl -u jellyfin | grep -i "configuration directory"
```

---

## 🛡️ Security & Verification

### File Integrity

Always verify downloaded files using SHA256 checksums:

```bash
# Download checksums file
curl -L -O https://github.com/jellyfin/jellyfin-web-enhanced-search/releases/latest/download/checksums.sha256

# Verify main plugin file
echo "EXPECTED_CHECKSUM enhanced-search-v1.0.0.js" | sha256sum -c

# Verify all files
sha256sum -c checksums.sha256
```

### Permissions

Ensure proper file permissions for Jellyfin to read plugin files:

```bash
# Set correct ownership (adjust user as needed)
sudo chown jellyfin:jellyfin /var/lib/jellyfin/plugins/enhanced-search*

# Set correct permissions
sudo chmod 644 /var/lib/jellyfin/plugins/enhanced-search*
```

### Firewall Considerations

No additional firewall rules needed - the plugin runs within Jellyfin web client.

---

## 🔄 Updates

### Manual Updates

1. **Check for Updates**
   - Visit [Releases](https://github.com/jellyfin/jellyfin-web-enhanced-search/releases)
   - Check changelog for breaking changes

2. **Backup Current Installation**
   ```bash
   cp /var/lib/jellyfin/plugins/enhanced-search* /tmp/enhanced-search-backup/
   ```

3. **Install New Version**
   ```bash
   # Download new version
   curl -L -O https://github.com/jellyfin/jellyfin-web-enhanced-search/releases/latest/download/enhanced-search-v1.1.0.js
   curl -L -O https://github.com/jellyfin/jellyfin-web-enhanced-search/releases/latest/download/enhanced-search-v1.1.0.css
   
   # Replace old files
   cp enhanced-search-v1.1.0.js /var/lib/jellyfin/plugins/
   cp enhanced-search-v1.1.0.css /var/lib/jellyfin/plugins/
   
   # Remove old version files
   rm /var/lib/jellyfin/plugins/enhanced-search-v1.0.0.*
   ```

4. **Restart Jellyfin**

### Automated Updates (Plugin Repository)

If using plugin repository method, updates are handled automatically through Jellyfin's plugin system.

---

## 🐛 Troubleshooting

### Common Issues

**Plugin Not Loading**
```bash
# Check file permissions
ls -la /var/lib/jellyfin/plugins/enhanced-search*

# Check Jellyfin logs
journalctl -u jellyfin | grep -i enhanced-search

# Verify file integrity
sha256sum /var/lib/jellyfin/plugins/enhanced-search-v1.0.0.js
```

**Search Not Working**
1. Verify plugin is enabled in Admin Dashboard
2. Clear browser cache and reload
3. Check browser console for JavaScript errors
4. Verify Jellyfin web client version compatibility

**Performance Issues**
1. Reduce grouping options in configuration
2. Disable metadata grouping temporarily
3. Check system resources (CPU/Memory)
4. Enable performance debugging in browser DevTools

### Debug Mode

Enable debug logging by adding to configuration:
```json
{
  "debug": true,
  "logLevel": "debug"
}
```

### Getting Help

1. **Check Documentation**: Review [README](README.md) and [API Reference](docs/ENHANCED_SEARCH_API_REFERENCE.md)
2. **Search Issues**: Look through [existing issues](https://github.com/jellyfin/jellyfin-web-enhanced-search/issues)
3. **Create Issue**: [Report new issue](https://github.com/jellyfin/jellyfin-web-enhanced-search/issues/new) with:
   - Jellyfin version
   - Plugin version
   - Browser/OS details
   - Steps to reproduce
   - Log output

---

## ✅ Verification

### Test Installation

After installation, verify the plugin is working:

1. **Access Jellyfin Web**
   - Open Jellyfin web interface
   - Navigate to search page

2. **Test Basic Search**
   - Perform a search query
   - Verify grouping controls appear
   - Test different grouping options

3. **Check Browser Console**
   - Open Developer Tools (F12)
   - Look for Enhanced Search plugin messages
   - Verify no JavaScript errors

### Performance Check

Monitor plugin performance:
```bash
# Check CPU usage during search
top -p $(pgrep jellyfin)

# Monitor memory usage
free -h

# Check disk I/O
iostat -x 1 3
```

---

## 🎯 Next Steps

After successful installation:

1. **Configure Settings** - Adjust grouping options to your preferences
2. **Test Features** - Try different search scenarios and grouping modes
3. **Provide Feedback** - Report bugs or suggest improvements
4. **Stay Updated** - Watch repository for updates and new features

For advanced usage and API documentation, see [ENHANCED_SEARCH_DEVELOPER_GUIDE.md](docs/ENHANCED_SEARCH_DEVELOPER_GUIDE.md).