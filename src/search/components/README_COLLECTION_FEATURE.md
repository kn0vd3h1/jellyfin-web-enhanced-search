# Collection Creation from Grouped Search Results

This implementation adds the ability to create Jellyfin collections directly from grouped search results.

## Features

### 🎯 Smart Collection Creation
- **Auto-generated names**: Based on group metadata (genre, year, director, studio, etc.)
- **Validation**: Name validation with helpful error messages and suggestions
- **Batch operations**: Create collections from groups of 2-1000+ items
- **Existing collections**: Add items to existing collections or create new ones

### 🚀 User Interface
- **Collection buttons**: Added to all group headers (title groups and metadata groups)
- **Intuitive icons**: Green collection icons with item count badges
- **Context menus**: Quick access to "Create New" vs "Add to Existing"
- **Progress feedback**: Loading states and success confirmations

### 🧠 Smart Naming Algorithm
The system generates intelligent collection names based on:
- **Genre + Type**: "Action Movies", "Comedy Shows"
- **Studio**: "Marvel Studios Collection"
- **Director**: "Christopher Nolan Films"
- **Year + Genre**: "2023 Action Movies"
- **Series**: "Star Wars Collection"
- **Title patterns**: "The Matrix Collection" (from similar titles)

## Components

### Core Components
1. **`CollectionCreationDialog.tsx`** - Main dialog for collection creation
2. **`GroupCollectionButton.tsx`** - Reusable button component for groups
3. **`collectionManager.ts`** - Utility functions and API integration

### Enhanced Components
1. **`GroupedSearchResults.tsx`** - Added collection buttons to title groups
2. **`MetadataGroupDisplay.tsx`** - Added collection buttons to metadata groups and subgroups

## API Integration

### Jellyfin SDK Integration
- Uses modern `@jellyfin/sdk` APIs
- `getCollectionApi()` for collection management
- `getUserLibraryApi()` for fetching existing collections
- Proper error handling and user feedback

### Collection Operations
- **Create Collection**: `createCollection(api, options)`
- **Add to Collection**: `addToCollection(api, collectionId, itemIds)`
- **List Collections**: `getExistingCollections(api)`
- **Smart Suggestions**: `generateCollectionSuggestions(items, metadata)`

## Usage Examples

### In Grouped Search Results
1. **Search for content**: Use any search with grouping enabled
2. **Find a group**: Look for title groups or metadata groups
3. **Create collection**: Click the green collection icon in the group header
4. **Choose action**: Select "Create New" or "Add to Existing"
5. **Customize name**: Use suggested names or create your own
6. **Create**: Confirm to create the collection

### Supported Group Types
- **Title Groups**: Similar movie titles ("The Matrix", "The Matrix Reloaded", etc.)
- **Genre Groups**: Movies/shows grouped by genre
- **Studio Groups**: Content from the same studio
- **Director Groups**: Films by the same director
- **Year Groups**: Content from the same year
- **Actor Groups**: Content featuring the same actor
- **Tag Groups**: Content with common tags

## Smart Features

### Collection Name Suggestions
The system analyzes group content and suggests names like:
- "Action Movies" (genre-based)
- "2023 Sci-Fi" (year + genre)
- "Marvel Studios Collection" (studio-based)
- "Christopher Nolan Films" (director-based)
- "Star Trek Collection" (series-based)

### Validation and Error Handling
- **Name validation**: Checks for invalid characters, length limits
- **Duplicate prevention**: Warns about existing collection names
- **API error handling**: Graceful fallbacks with user feedback
- **Network resilience**: Offline detection and retry logic

### Performance Optimizations
- **Lazy loading**: Collections loaded only when dialog opens
- **Caching**: Existing collections cached during session
- **Batch operations**: Efficient bulk item addition
- **Minimal re-renders**: Optimized React state management

## Technical Details

### Dependencies
- Material-UI components for consistent styling
- Jellyfin SDK for API operations
- React hooks for state management
- TypeScript for type safety

### Error Handling
- Network errors with retry options
- Permission errors with helpful messages
- Validation errors with inline suggestions
- API timeouts with graceful degradation

### Accessibility
- Keyboard navigation support
- Screen reader compatible
- High contrast mode support
- Focus management in dialogs

## Integration Points

### With Existing Jellyfin Web Features
- **Collection Editor**: Compatible with existing collection management
- **Library Views**: Created collections appear in library immediately
- **Search**: Integrates seamlessly with search workflows
- **Permissions**: Respects user collection management permissions

### With Search Features
- **Title Grouping**: Works with existing title-based grouping
- **Metadata Grouping**: Works with metadata-based grouping
- **Mixed Grouping**: Supports both grouping types simultaneously
- **Search Filters**: Respects existing search filters and constraints

## Future Enhancements

### Potential Improvements
1. **Bulk Collection Operations**: Create multiple collections at once
2. **Collection Templates**: Save common collection patterns
3. **Auto-Collection Rules**: Automatically create collections based on rules
4. **Collection Merging**: Combine similar collections
5. **Collection Analytics**: Show collection usage statistics
6. **Advanced Naming**: ML-powered name suggestions

### Configuration Options
1. **Default Naming Patterns**: User-customizable naming templates
2. **Auto-Creation Thresholds**: Minimum group sizes for suggestions
3. **Collection Organization**: Folder-based collection hierarchy
4. **Metadata Preferences**: Preferred metadata sources for naming

## Testing

### Manual Testing Scenarios
1. **Basic Creation**: Create collection from a simple genre group
2. **Large Groups**: Test with 100+ items
3. **Empty Groups**: Handle edge cases gracefully
4. **Network Issues**: Test offline/timeout scenarios
5. **Permissions**: Test with limited user permissions
6. **Name Conflicts**: Test duplicate name handling

### Integration Testing
1. **API Compatibility**: Test with different Jellyfin server versions
2. **Cross-Browser**: Test in Chrome, Firefox, Safari, Edge
3. **Mobile**: Test responsive design on mobile devices
4. **Performance**: Test with large libraries (10K+ items)

## Troubleshooting

### Common Issues
1. **Button not appearing**: Check user permissions for collection management
2. **API errors**: Verify Jellyfin server connectivity and version
3. **Slow loading**: Check network connection and server performance
4. **Name validation**: Ensure collection names meet requirements

### Debug Information
- Check browser console for API errors
- Verify user has collection management permissions
- Confirm Jellyfin server supports collection APIs
- Check for JavaScript errors in component rendering

## Localization

### Existing Keys Used
- `Collections`, `AddToCollection`, `HeaderAddToCollection`
- `NewCollection`, `NewCollectionHelp`, `NewCollectionNameExample`
- `LabelCollection`, `MessageNoCollectionsAvailable`
- `ButtonCancel`, `ButtonOk`, `Creating`

### Additional Keys Needed
Consider adding these localization keys for enhanced UX:
- `CreateCollectionFromGroup`
- `CollectionSummary`
- `SuggestedNames`
- `AdvancedOptions`
- `LockCollectionMetadata`
- `LoadingCollections`
- `NoExistingCollections`
- `SelectCollection`
- `SearchCollections`