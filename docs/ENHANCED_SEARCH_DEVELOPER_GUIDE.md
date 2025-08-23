# Enhanced Search Developer Guide

## Architecture Overview

The enhanced search functionality is built as a modular system that extends Jellyfin Web's existing search capabilities without breaking backward compatibility. The architecture follows React hooks patterns with TypeScript for type safety and Material-UI for consistent styling.

### High-Level Architecture

```
src/apps/stable/features/search/
├── hooks/
│   ├── useGroupedSearch.ts      # Main search hook with grouping
│   └── useSearchItems.ts        # Base search API integration
├── components/
│   ├── SearchGroupingControls.tsx    # User controls for grouping
│   ├── GroupedSearchResults.tsx      # Main results display
│   ├── MetadataGroupDisplay.tsx      # Metadata group visualization
│   └── CollectionCreationDialog.tsx  # Collection creation UI
├── routes/
│   └── search.tsx               # Main search route integration
└── types.ts                     # TypeScript type definitions

src/utils/
├── titleMatching.ts              # Fuzzy title matching algorithms
├── titleGrouping.ts              # Title-based grouping strategies
├── metadataGrouping.ts           # Metadata-based grouping engine
└── collectionManager.ts          # Collection creation and management
```

### Key Design Patterns

#### Hooks-Based Architecture
- **useGroupedSearch**: Primary hook that wraps base search with grouping
- **useSearchItems**: Existing hook preserved for backward compatibility
- **Custom hooks**: Modular, reusable, testable components

#### Strategy Pattern
- **Grouping strategies**: Conservative, Moderate, Aggressive algorithms
- **Metadata strategies**: Single, Hierarchical, Combined approaches
- **Extensible design**: Easy to add new strategies

#### Observer Pattern
- **User preferences**: Persistent settings with localStorage
- **State management**: React state with proper memoization
- **Event handling**: Consistent UI interaction patterns

## Core Algorithms

### Title Matching Algorithm

#### Levenshtein Distance Implementation
```typescript
// Optimized with early termination and memory efficiency
export function levenshteinDistance(
    str1: string, 
    str2: string, 
    maxDistance?: number
): number {
    // Implementation details in titleMatching.ts
    // Features:
    // - Early termination for performance
    // - Memory-optimized row storage
    // - Configurable maximum distance threshold
}
```

**Performance Characteristics**:
- **Time Complexity**: O(m*n) where m, n are string lengths
- **Space Complexity**: O(min(m,n)) - memory optimized
- **Early Termination**: Stops when threshold exceeded
- **Benchmark**: <1ms for typical movie titles

#### Title Normalization Pipeline
```typescript
1. Convert to lowercase
2. Remove special characters (preserve spaces, hyphens, colons)
3. Normalize whitespace
4. Remove leading articles ("the", "a", "an", etc.) in multiple languages
5. Extract base title (remove sequel indicators)
```

**Supported Article Patterns**:
- English: "the", "a", "an"
- French: "le", "la", "les"
- Spanish: "el", "los"
- German: "das", "der", "die"

#### Sequel Detection Patterns
```typescript
const SEQUEL_PATTERNS = [
    / \d+$/i,              // "Movie 2"
    / (?:ii|iii|iv|v|vi|vii|viii|ix|x)$/i, // "Movie III"
    /: part \d+$/i,        // "Movie: Part 2"
    /: chapter \d+$/i,     // "Movie: Chapter 2"
    / part \d+$/i,         // "Movie Part 2"
    / volume \d+$/i,       // "Movie Volume 2"
    / - \d+$/i             // "Movie - 2"
];
```

### Metadata Grouping Engine

#### Field Extraction
```typescript
// Dynamic metadata field detection
export function detectAvailableMetadataFields(
    items: BaseItemDto[]
): MetadataGroupingField[] {
    // Analyzes items to determine which metadata fields are available
    // Returns fields with sufficient data coverage
    // Supports custom NFO fields through dynamic detection
}
```

#### Grouping Strategies

**Single Strategy**:
```typescript
// Groups items by a single metadata field
// Example: All "Action" movies in one group
strategy: MetadataGroupingStrategy.Single
```

**Hierarchical Strategy**:
```typescript
// Creates nested groups with primary and secondary fields
// Example: "Action" -> "2023", "2022", etc.
strategy: MetadataGroupingStrategy.Hierarchical
```

**Combined Strategy**:
```typescript
// Merges multiple fields into single group names
// Example: "Action 2023", "Drama 2022"
strategy: MetadataGroupingStrategy.Combined
```

## Performance Optimization

### Intelligent Sampling
```typescript
// For large datasets (>1000 items), use representative sampling
if (items.length > LARGE_DATASET_THRESHOLD) {
    const sampleSize = Math.min(1000, Math.max(100, items.length * 0.1));
    const sampledItems = intelligentSample(items, sampleSize);
    // Process sample, then apply results to full dataset
}
```

### Memoization Strategy
```typescript
// React.useMemo for expensive computations
const groupedResults = useMemo(() => {
    return processGrouping(searchResults, groupingOptions);
}, [searchResults, groupingOptions]);

// Debounced user input
const debouncedSearchTerm = useDebounce(searchTerm, 300);
```

### Early Termination
- **Distance calculations**: Stop when threshold exceeded
- **Similarity scoring**: Skip processing when length ratio too high
- **Grouping algorithms**: Limit group size to prevent runaway matching

## API Integration

### Jellyfin SDK Integration
```typescript
// Uses existing Jellyfin SDK patterns
import { Api } from '@jellyfin/sdk';
import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';

// Collection creation via API
export async function createCollection(
    api: Api,
    name: string,
    itemIds: string[]
): Promise<BaseItemDto> {
    // Implementation in collectionManager.ts
}
```

### Search API Wrapper
```typescript
// Enhanced hook wraps existing search functionality
export const useGroupedSearch = (
    parentId?: string,
    collectionType?: CollectionType,
    searchTerm?: string,
    groupingOptions: Partial<SearchGroupingOptions> = {}
): UseQueryResult<GroupedSection[], Error> => {
    const baseSearchResult = useSearchItems(parentId, collectionType, searchTerm);
    
    // Apply grouping transformations
    const transformedData = useMemo(() => {
        return applyGroupingTransformations(baseSearchResult.data, groupingOptions);
    }, [baseSearchResult.data, groupingOptions]);
    
    return {
        ...baseSearchResult,
        data: transformedData
    };
};
```

## Component Architecture

### SearchGroupingControls Component
```typescript
interface SearchGroupingControlsProps {
    options: SearchGroupingOptions;
    onOptionsChange: (options: SearchGroupingOptions) => void;
    availableMetadataFields: MetadataGroupingField[];
    isProcessing?: boolean;
}

// Features:
// - Material-UI components for consistency
// - Persistent preferences via localStorage
// - Real-time preview of grouping changes
// - Accessibility support (ARIA labels, keyboard navigation)
```

### GroupedSearchResults Component
```typescript
interface GroupedSearchResultsProps {
    sections: GroupedSection[];
    cardOptions?: CardOptions;
    onCollectionCreate?: (groupData: TitleGroup | MetadataGroup) => void;
}

// Features:
// - Expandable/collapsible groups
// - Representative item display
// - Collection creation buttons
// - Performance virtualization for large groups
```

### CollectionCreationDialog Component
```typescript
interface CollectionCreationDialogProps {
    open: boolean;
    groupData: TitleGroup | MetadataGroup;
    onClose: () => void;
    onConfirm: (collectionData: CollectionCreationData) => void;
}

// Features:
// - Smart collection naming suggestions
// - Item selection/deselection
// - Validation and error handling
// - Integration with Jellyfin API
```

## Type System

### Core Types
```typescript
// Title matching types
export interface TitleMatchConfig {
    threshold: number;          // 0-100 similarity threshold
    ignoreArticles: boolean;    // Remove "the", "a", "an"
    detectSequels: boolean;     // Group sequels together
    maxLengthRatio: number;     // Max length difference ratio
}

export interface TitleMatchResult {
    score: number;              // Similarity score 0-100
    normalizedTitles: [string, string];
    isMatch: boolean;
    isSequel: boolean;
}

// Grouping types
export interface TitleGroup {
    items: BaseItemDto[];
    metadata: TitleGroupMetadata;
}

export interface MetadataGroup {
    key: string;
    displayName: string;
    items: BaseItemDto[];
    metadata: MetadataGroupMetadata;
    subGroups?: MetadataGroup[];
}

// Search result types
export interface GroupedSection extends Section {
    groups?: TitleGroup[];
    metadataGroups?: MetadataGroup[];
    ungrouped?: BaseItemDto[];
    groupingMetadata?: GroupingMetadata;
    metadataGroupingMetadata?: MetadataGroupingMetadata;
}
```

### Enum Definitions
```typescript
export enum GroupingStrategy {
    Conservative = 'conservative',  // 85% threshold
    Moderate = 'moderate',         // 70% threshold
    Aggressive = 'aggressive'      // 55% threshold
}

export enum MetadataGroupingField {
    Genre = 'genre',
    Year = 'year',
    Studio = 'studio',
    Director = 'director',
    Rating = 'rating',
    Resolution = 'resolution',
    VideoCodec = 'videoCodec',
    AudioCodec = 'audioCodec',
    Series = 'series',
    Season = 'season',
    Album = 'album',
    Artist = 'artist',
    Country = 'country',
    Language = 'language',
    Custom = 'custom'
}

export enum MetadataGroupingStrategy {
    Single = 'single',
    Hierarchical = 'hierarchical',
    Combined = 'combined'
}

export enum GroupingMode {
    None = 'none',
    TitleOnly = 'title',
    MetadataOnly = 'metadata',
    Mixed = 'mixed'
}
```

## Testing Strategy

### Unit Tests
```typescript
// Core algorithm testing
describe('titleMatching', () => {
    test('calculates similarity correctly', () => {
        expect(calculateSimilarityScore('The Matrix', 'Matrix')).toBeGreaterThan(90);
    });
    
    test('detects sequels', () => {
        expect(isSequel('Matrix 2')).toBe(true);
        expect(isSequel('Matrix')).toBe(false);
    });
});

// Hook testing with React Testing Library
describe('useGroupedSearch', () => {
    test('applies grouping to search results', async () => {
        const { result } = renderHook(() => 
            useGroupedSearch(undefined, undefined, 'matrix', { enabled: true })
        );
        
        await waitFor(() => {
            expect(result.current.data).toBeDefined();
            expect(result.current.data?.[0]?.groups).toBeDefined();
        });
    });
});
```

### Integration Tests
```typescript
// Component integration testing
describe('SearchGroupingControls', () => {
    test('updates grouping options', async () => {
        const onOptionsChange = jest.fn();
        render(
            <SearchGroupingControls 
                options={defaultOptions} 
                onOptionsChange={onOptionsChange}
                availableMetadataFields={[MetadataGroupingField.Genre]}
            />
        );
        
        fireEvent.click(screen.getByLabelText('Enable grouping'));
        expect(onOptionsChange).toHaveBeenCalledWith(
            expect.objectContaining({ enabled: true })
        );
    });
});
```

### Performance Tests
```typescript
// Performance benchmarking
describe('Performance', () => {
    test('handles large datasets efficiently', () => {
        const largeDataset = generateMockItems(5000);
        const startTime = performance.now();
        
        const result = groupItemsByTitle(largeDataset, {
            strategy: GroupingStrategy.Moderate
        });
        
        const duration = performance.now() - startTime;
        expect(duration).toBeLessThan(100); // <100ms target
        expect(result.groups.length).toBeGreaterThan(0);
    });
});
```

## Extension Points

### Adding New Grouping Strategies
```typescript
// 1. Add to enum
export enum GroupingStrategy {
    // ... existing strategies
    Custom = 'custom'
}

// 2. Implement strategy
export function customGroupingStrategy(
    items: BaseItemDto[], 
    config: TitleMatchConfig
): TitleGroup[] {
    // Custom grouping logic
}

// 3. Register in strategy map
const GROUPING_STRATEGIES = {
    [GroupingStrategy.Conservative]: conservativeGrouping,
    [GroupingStrategy.Moderate]: moderateGrouping,
    [GroupingStrategy.Aggressive]: aggressiveGrouping,
    [GroupingStrategy.Custom]: customGroupingStrategy
};
```

### Adding New Metadata Fields
```typescript
// 1. Add to enum
export enum MetadataGroupingField {
    // ... existing fields
    CustomField = 'customField'
}

// 2. Implement extractor
export function extractCustomField(item: BaseItemDto): string | undefined {
    return item.CustomMetadata?.CustomField || item.Tags?.[0];
}

// 3. Register in field map
const METADATA_EXTRACTORS = {
    // ... existing extractors
    [MetadataGroupingField.CustomField]: extractCustomField
};
```

### Custom UI Components
```typescript
// Extend GroupedSearchResults with custom renderers
interface CustomGroupedSearchResultsProps extends GroupedSearchResultsProps {
    customGroupRenderer?: (group: TitleGroup | MetadataGroup) => React.ReactNode;
    customItemRenderer?: (item: BaseItemDto) => React.ReactNode;
}
```

## Configuration

### Default Settings
```typescript
export const DEFAULT_TITLE_MATCH_CONFIG: TitleMatchConfig = {
    threshold: 70,              // 70% similarity required
    ignoreArticles: true,       // Remove "the", "a", "an"
    detectSequels: true,        // Group sequels together
    maxLengthRatio: 3.0        // Max 3:1 length difference
};

export const DEFAULT_GROUPING_OPTIONS: SearchGroupingOptions = {
    enabled: true,
    strategy: GroupingStrategy.Moderate,
    minGroupSize: 2,           // Minimum 2 items per group
    maxGroupSize: 15,          // Maximum 15 items per group
    showUngrouped: true,       // Show ungrouped items
    useRepresentatives: false,  // Show all items, not just representatives
    metadataGrouping: {
        enabled: false,
        primaryField: MetadataGroupingField.Genre,
        strategy: MetadataGroupingStrategy.Single
    }
};
```

### Environment-Specific Configuration
```typescript
// Development vs Production settings
const PERFORMANCE_CONFIG = {
    development: {
        enableDebugLogging: true,
        showPerformanceMetrics: true,
        largeDatasetThreshold: 100,    // Lower threshold for testing
        maxProcessingTime: 5000        // 5s timeout
    },
    production: {
        enableDebugLogging: false,
        showPerformanceMetrics: false,
        largeDatasetThreshold: 1000,   // Higher threshold for performance
        maxProcessingTime: 2000        // 2s timeout
    }
};
```

## Migration Guide

### From Basic Search to Enhanced Search

#### Step 1: Update Imports
```typescript
// Before
import { useSearchItems } from '../api/useSearchItems';

// After
import { useGroupedSearch } from '../hooks/useGroupedSearch';
// Keep useSearchItems if you need non-grouped results
```

#### Step 2: Update Hook Usage
```typescript
// Before
const searchResult = useSearchItems(parentId, collectionType, searchTerm);

// After
const groupedResult = useGroupedSearch(
    parentId, 
    collectionType, 
    searchTerm, 
    { enabled: true }
);
```

#### Step 3: Update Component Props
```typescript
// Before
interface SearchResultsProps {
    sections: Section[];
}

// After
interface SearchResultsProps {
    sections: GroupedSection[];  // Contains optional grouping data
}
```

### Backward Compatibility
The enhanced search maintains full backward compatibility:
- Existing `useSearchItems` hook unchanged
- All existing search components work without modification
- New features are opt-in through configuration
- TypeScript types are additive (extend existing interfaces)

## Troubleshooting

### Common Development Issues

#### TypeScript Compilation Errors
```bash
# Check for missing type imports
npm run build:check

# Common issues:
# 1. Missing BaseItemDto import
# 2. Incorrect enum usage
# 3. Optional property access without null checks
```

#### Performance Issues
```typescript
// Debug performance bottlenecks
const startTime = performance.now();
const result = groupItemsByTitle(items, config);
console.log(`Grouping took ${performance.now() - startTime}ms`);

// Common causes:
# 1. Large datasets without sampling
# 2. Missing memoization in React components
# 3. Inefficient regex patterns in title matching
```

#### Grouping Algorithm Issues
```typescript
// Debug grouping results
const debugConfig = {
    ...config,
    debug: true  // Enable debug logging
};

// Check for:
# 1. Threshold too high (no matches)
# 2. Threshold too low (too many false positives)
# 3. Missing metadata fields
# 4. Incorrect normalization
```

### Testing Utilities
```typescript
// Mock data generators for testing
export function generateMockItems(count: number): BaseItemDto[] {
    return Array.from({ length: count }, (_, i) => ({
        Id: `item-${i}`,
        Name: `Test Movie ${i}`,
        Type: 'Movie',
        // ... other properties
    }));
}

// Test helpers
export function expectGroupsToContain(
    groups: TitleGroup[], 
    expectedTitles: string[]
) {
    const allTitles = groups.flatMap(g => g.items.map(i => i.Name));
    expectedTitles.forEach(title => {
        expect(allTitles).toContain(title);
    });
}
```

## Future Considerations

### Planned Enhancements
- **Machine Learning Integration**: AI-powered grouping suggestions
- **User Learning**: Adapt to user preferences over time
- **Advanced Analytics**: Detailed grouping effectiveness metrics
- **Performance Optimizations**: WebWorkers for background processing

### Scalability Considerations
- **Large Libraries**: Enhanced sampling algorithms for >10,000 items
- **Real-time Updates**: WebSocket integration for live grouping updates
- **Distributed Processing**: Server-side grouping for very large datasets
- **Caching Strategy**: Redis integration for grouping result caching

### Browser Compatibility
- **Modern Features**: ES2018+ features with Babel transpilation
- **Polyfills**: Core-js for older browser support
- **Performance**: Graceful degradation for resource-constrained devices
- **Storage**: IndexedDB for advanced caching (future enhancement)

This developer guide provides comprehensive information for working with and extending the enhanced search functionality. For additional technical questions, refer to the source code comments and unit tests for detailed implementation examples.