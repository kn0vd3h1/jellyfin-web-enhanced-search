# Enhanced Search User Guide

## Overview

Jellyfin Web now includes powerful enhanced search features that help you find and organize your media content more efficiently. These features include smart title matching, intelligent grouping, and the ability to create collections from search results.

## Key Features

### 🎯 Smart Title Matching
Automatically groups similar titles together, making it easier to find related content:
- **"The Matrix"** and **"Matrix"** are recognized as the same title
- **Sequel Detection**: Groups "Movie", "Movie 2", "Movie III" together
- **Series Recognition**: Handles various naming patterns for TV shows and film series
- **Article Handling**: Ignores "The", "A", "An" in multiple languages

### 📊 Metadata-Based Grouping
Organize search results by metadata fields:
- **Genre**: Group by Action, Drama, Comedy, etc.
- **Year**: Organize by release year or decade
- **Studio**: Group by production company
- **Director**: Find all works by specific directors
- **Rating**: Organize by MPAA ratings (G, PG, R, etc.)
- **Custom Fields**: Use custom NFO metadata fields
- **And more**: 14+ supported metadata fields

### 📚 Collection Creation
Create collections directly from search groups:
- **One-Click Creation**: Convert any search group into a collection
- **Smart Naming**: Automatically suggests collection names
- **Batch Operations**: Create multiple collections at once
- **Integration**: Works with existing Jellyfin collection system

### ⚙️ Flexible Controls
Customize your search experience:
- **Toggle Views**: Switch between grouped and traditional list views
- **Persistent Preferences**: Your settings are remembered
- **Performance Options**: Intelligent sampling for large libraries
- **Backward Compatibility**: All existing search features preserved

## Using Enhanced Search

### Accessing Search
1. Navigate to the **Search** section in Jellyfin Web
2. Enter your search term in the search box
3. Results will appear with grouping controls at the top

### Search Grouping Controls

#### Title-Based Grouping
- **Enable/Disable**: Toggle title-based grouping on/off
- **Grouping Strategy**:
  - **Conservative**: Higher similarity threshold (85%+)
  - **Moderate**: Balanced approach (70%+) - **Default**
  - **Aggressive**: Lower threshold (55%+) for broader matching

#### Metadata Grouping
1. **Enable Metadata Grouping**: Check the "Group by Metadata" option
2. **Select Primary Field**: Choose the main grouping field (Genre, Year, etc.)
3. **Optional Secondary Field**: Add a second level of organization
4. **Grouping Strategy**:
   - **Single**: Group by primary field only
   - **Hierarchical**: Create nested groups with secondary field
   - **Combined**: Merge primary and secondary into single group names

### Understanding Search Results

#### Grouped Results Display
When grouping is enabled, results are organized into expandable sections:
- **Group Header**: Shows the group name and item count
- **Representative Item**: The most relevant item from each group
- **Expand/Collapse**: Click to show/hide all items in the group
- **Collection Button**: Create a collection from this group

#### Group Information
- **Similarity Scores**: Hover over grouped items to see matching scores
- **Group Metadata**: View grouping statistics and processing time
- **Ungrouped Items**: Items that didn't match any group are shown separately

### Creating Collections

#### From Search Groups
1. Find a search group you want to turn into a collection
2. Click the **"Create Collection"** button on the group
3. **Review Collection Details**:
   - Collection name (auto-generated, but editable)
   - Items to include (all group items by default)
   - Collection description (optional)
4. Click **"Create"** to save the collection

#### Collection Naming
The system automatically suggests collection names based on:
- **Common titles**: "Matrix Collection" from Matrix movies
- **Metadata patterns**: "2023 Action Movies" from year + genre
- **Custom logic**: Intelligent naming for various content types

## Best Practices

### Search Tips
- **Use partial titles**: Search "Matrix" instead of "The Matrix" for broader results
- **Try different terms**: Use alternate spellings or titles
- **Combine with filters**: Use existing Jellyfin filters alongside enhanced search

### Grouping Strategy Selection
- **Conservative**: Best for well-organized libraries with consistent naming
- **Moderate**: Good default for most libraries
- **Aggressive**: Useful for libraries with inconsistent naming or typos

### Metadata Grouping
- **Start simple**: Begin with single-field grouping (Genre or Year)
- **Progress to hierarchical**: Add secondary fields for more organization
- **Custom fields**: Leverage your existing NFO metadata

### Performance Optimization
- **Large libraries**: The system automatically uses intelligent sampling
- **Enable only needed features**: Turn off grouping if not needed for better performance
- **Clear cache**: Refresh the page if grouping seems inconsistent

## Troubleshooting

### Common Issues

#### Grouping Not Working
- **Check settings**: Ensure grouping is enabled in controls
- **Verify threshold**: Try adjusting grouping strategy
- **Data quality**: Inconsistent metadata may affect grouping

#### Missing Groups
- **Increase sensitivity**: Try "Aggressive" grouping strategy
- **Check naming**: Verify your content has consistent title formats
- **Metadata fields**: Ensure your media has the metadata fields you're grouping by

#### Performance Issues
- **Large libraries**: System uses intelligent sampling (>1000 items)
- **Disable features**: Turn off unused grouping features
- **Browser cache**: Clear cache and reload page

#### Collection Creation Fails
- **Permissions**: Ensure you have rights to create collections
- **Server connection**: Check connection to Jellyfin server
- **Duplicate names**: Collection names must be unique

### Getting Help
- **Check browser console**: Look for error messages in developer tools
- **Test with smaller datasets**: Try search with fewer results first
- **Report issues**: Use Jellyfin's issue tracking system for bugs

## Advanced Features

### Keyboard Shortcuts
- **Ctrl/Cmd + F**: Focus search box
- **Escape**: Clear search results
- **Tab**: Navigate through grouping controls

### URL Parameters
Bookmark searches with specific grouping settings:
- `?grouping=enabled` - Enable title grouping
- `?metadata=genre` - Enable genre-based metadata grouping
- `?strategy=aggressive` - Set grouping strategy

### Integration with Other Features
- **Playlists**: Create playlists from search groups
- **Favorites**: Mark entire groups as favorites
- **Sharing**: Share grouped search results with other users

## Supported Metadata Fields

The enhanced search supports grouping by these metadata fields:

| Field | Description | Example |
|-------|-------------|----------|
| **Genre** | Content genre/category | "Action", "Drama", "Comedy" |
| **Year** | Release year | "2023", "2022", "2021" |
| **Studio** | Production studio/network | "Disney", "Netflix", "HBO" |
| **Director** | Director name | "Christopher Nolan", "Steven Spielberg" |
| **Rating** | Content rating | "PG-13", "R", "TV-MA" |
| **Resolution** | Video resolution | "4K", "1080p", "720p" |
| **Video Codec** | Video compression format | "H.264", "H.265", "AV1" |
| **Audio Codec** | Audio format | "AAC", "DTS", "Dolby Atmos" |
| **Series** | TV series name | "Breaking Bad", "Game of Thrones" |
| **Season** | Season number | "Season 1", "Season 2" |
| **Album** | Music album | "Abbey Road", "Dark Side of the Moon" |
| **Artist** | Music artist | "The Beatles", "Pink Floyd" |
| **Country** | Country of origin | "USA", "UK", "Japan" |
| **Language** | Primary language | "English", "Spanish", "French" |
| **Custom** | Custom NFO fields | User-defined metadata |

## Privacy and Data

### Local Processing
- All grouping algorithms run locally in your browser
- No search data is sent to external servers
- Grouping preferences stored in browser localStorage

### Performance Data
- Processing times are measured for optimization
- No personal data is collected or transmitted
- All operations respect Jellyfin's existing privacy model

## Feedback and Support

We value your feedback on the enhanced search features:
- **Feature requests**: Submit through Jellyfin's feature request system
- **Bug reports**: Use the official Jellyfin bug tracker
- **Community**: Join discussions on Jellyfin forums and Discord

For technical support, please include:
- Browser version and type
- Search terms and expected behavior
- Console error messages if any
- Library size and content types