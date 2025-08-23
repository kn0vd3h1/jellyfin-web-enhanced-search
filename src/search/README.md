# Enhanced Search with Grouping (Phase 3)

This implementation adds comprehensive UI controls for grouped search results to the main Jellyfin Web search interface.

## Features

### Main Search Interface (`src/apps/stable/routes/search.tsx`)
- **Smart Component Switching**: Automatically switches between `SearchResults` and `GroupedSearchResults` based on user preferences
- **Persistent Preferences**: User grouping preferences are saved to localStorage and persist across sessions
- **Conditional Controls**: Grouping controls only appear when there's an active search query

### Search Grouping Controls (`SearchGroupingControls.tsx`)
- **Primary Toggle**: Material-UI switch to enable/disable result grouping with visual icons
- **Strategy Selection**: Dropdown to choose between Strict, Moderate, and Loose grouping strategies
- **Advanced Options**: Collapsible panel with fine-tuned controls:
  - Show/hide ungrouped items toggle
  - Use representatives mode toggle
  - Minimum and maximum group size selectors
- **Responsive Design**: Adapts layout for mobile and desktop viewing
- **Accessibility**: Full keyboard navigation and screen reader support

### Enhanced Results Display
- **Visual Status Indicators**: Chips showing current mode (grouped vs ungrouped) and statistics
- **Smooth Transitions**: Fade animations when switching between display modes
- **Live Statistics**: Real-time counts of groups, grouped items, and individual items
- **Toggle Controls**: Quick switch between grouped and flat view within results

## User Experience

### Getting Started
1. **Search**: Type any search query in the main search field
2. **Group Toggle**: Toggle the "Group Search Results" switch to enable grouping
3. **Choose Strategy**: Select from Strict, Moderate, or Loose grouping in the dropdown
4. **Advanced Options**: Click the settings icon for fine-tuned control

### Grouping Strategies
- **Strict**: Only groups items with very similar titles (highest precision)
- **Moderate**: Groups items with reasonably similar titles (balanced approach)  
- **Loose**: Groups items with any similar titles (maximum grouping)

### Advanced Features
- **Representatives Mode**: Shows only one item per group for cleaner display
- **Group Size Control**: Set minimum (2-5) and maximum (10-30) group sizes
- **Individual Items**: Choose whether to show ungrouped items separately

## Technical Implementation

### State Management
- **React Hooks**: useState and useCallback for local state and event handlers
- **localStorage Persistence**: Automatic saving and loading of user preferences
- **Debounced Search**: 500ms debounce on search input for optimal performance

### Component Architecture
```
Search (Route)
├── SearchFields (Input)
├── SearchGroupingControls (Phase 3)
├── GroupedSearchResults (Phase 2)
│   ├── useGroupedSearch hook
│   └── TitleGrouping utilities
└── SearchResults (Enhanced in Phase 3)
    └── useSearchItems hook
```

### Material-UI Integration
- **Consistent Design**: Uses MUI components throughout for consistency with Jellyfin Web
- **Theme Support**: Supports both light and dark themes
- **Responsive Layout**: Flexbox layouts that adapt to screen size
- **Accessibility**: ARIA labels, keyboard navigation, and focus management

### Performance Optimizations
- **Conditional Rendering**: Only renders grouping controls when needed
- **Lazy Loading**: Components load only when search is active
- **Memoized Handlers**: useCallback prevents unnecessary re-renders
- **Efficient Updates**: localStorage operations are debounced

## Browser Compatibility

Works with all browsers supported by Jellyfin Web:
- Modern browsers with ES2020+ support
- Material-UI v6 compatible browsers
- Browsers supporting CSS Grid and Flexbox

## Future Enhancements

### Potential Improvements
- **Group Expansion**: Click to expand/collapse individual groups
- **Custom Grouping Rules**: User-defined grouping criteria
- **Search Presets**: Save frequently used grouping configurations
- **Keyboard Shortcuts**: Quick toggles for power users
- **Analytics**: Track grouping effectiveness and user preferences

### Integration Points
- **Search Filters**: Combine with existing filter system
- **Sort Options**: Integrate with current sorting capabilities
- **View Modes**: Coordinate with grid/list view toggles
- **Recommendations**: Use grouping data to improve suggestions

## Development Notes

### Files Modified/Created
- `src/apps/stable/routes/search.tsx` - Enhanced main search route
- `src/apps/stable/features/search/components/SearchGroupingControls.tsx` - New controls component
- `src/apps/stable/features/search/components/searchGroupingControls.scss` - Styling
- `src/apps/stable/features/search/components/SearchResults.tsx` - Enhanced with status indicators
- `src/apps/stable/features/search/components/GroupedSearchResults.tsx` - Enhanced with improved UI

### Dependencies
- React 18+ with hooks support
- Material-UI v6 (Box, Switch, Select, Chip, Tooltip, etc.)
- Existing search hooks and utilities from Phase 2
- TypeScript with strict mode enabled

### Testing Recommendations
- Test grouping toggle functionality
- Verify localStorage persistence across browser sessions
- Check responsive design on mobile devices
- Validate accessibility with screen readers
- Test performance with large result sets

This implementation provides a complete, production-ready enhancement to Jellyfin Web's search functionality with intuitive controls and seamless integration with the existing design system.