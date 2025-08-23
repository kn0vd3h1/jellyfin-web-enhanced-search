# Enhanced Search API Reference

## Overview

This document provides comprehensive API reference for the enhanced search functionality in Jellyfin Web. All functions are fully typed with TypeScript and follow modern React patterns.

## Core Hooks

### useGroupedSearch

Enhanced search hook that provides grouping capabilities on top of existing search functionality.

```typescript
function useGroupedSearch(
    parentId?: string,
    collectionType?: CollectionType,
    searchTerm?: string,
    groupingOptions?: Partial<SearchGroupingOptions>
): UseQueryResult<GroupedSection[], Error>
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|--------------|
| `parentId` | `string \| undefined` | Optional parent collection ID to search within |
| `collectionType` | `CollectionType \| undefined` | Type of collection being searched (Movies, TV, Music, etc.) |
| `searchTerm` | `string \| undefined` | Search query string |
| `groupingOptions` | `Partial<SearchGroupingOptions>` | Configuration for grouping behavior |

#### Return Value

Returns a `UseQueryResult<GroupedSection[], Error>` object with the following properties:

```typescript
{
    data: GroupedSection[] | undefined;     // Grouped search results
    isLoading: boolean;                     // Loading state
    isError: boolean;                       // Error state
    error: Error | null;                    // Error details
    refetch: () => void;                    // Refetch function
    // ... other TanStack Query properties
}
```

#### Example Usage

```typescript
import { useGroupedSearch } from '../hooks/useGroupedSearch';
import { GroupingStrategy, MetadataGroupingField } from '../types';

function SearchComponent() {
    const { data, isLoading, error } = useGroupedSearch(
        undefined,
        CollectionType.Movies,
        'matrix',
        {
            enabled: true,
            strategy: GroupingStrategy.Moderate,
            metadataGrouping: {
                enabled: true,
                primaryField: MetadataGroupingField.Genre
            }
        }
    );

    if (isLoading) return <div>Loading...</div>;
    if (error) return <div>Error: {error.message}</div>;
    
    return (
        <div>
            {data?.map(section => (
                <GroupedSearchResults 
                    key={section.title} 
                    sections={[section]} 
                />
            ))}
        </div>
    );
}
```

### useSearchItems (Base Hook)

Original search hook maintained for backward compatibility.

```typescript
function useSearchItems(
    parentId?: string,
    collectionType?: CollectionType,
    searchTerm?: string
): UseQueryResult<Section[], Error>
```

## Title Matching Functions

### calculateSimilarityScore

Calculates similarity score between two titles as a percentage.

```typescript
function calculateSimilarityScore(
    title1: string,
    title2: string,
    config?: Partial<TitleMatchConfig>
): number
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|--------------|
| `title1` | `string` | First title to compare |
| `title2` | `string` | Second title to compare |
| `config` | `Partial<TitleMatchConfig>` | Optional configuration overrides |

#### Returns

Similarity score from 0-100 where:
- `100`: Perfect match
- `70-99`: High similarity (likely match)
- `50-69`: Moderate similarity
- `0-49`: Low similarity (unlikely match)

#### Example

```typescript
import { calculateSimilarityScore } from '../../utils/titleMatching';

// Perfect match
calculateSimilarityScore('The Matrix', 'The Matrix'); // 100

// Article ignored
calculateSimilarityScore('The Matrix', 'Matrix'); // ~95

// Typo tolerance
calculateSimilarityScore('Matrix', 'Matricks'); // ~85

// Different movies
calculateSimilarityScore('Matrix', 'Terminator'); // ~20
```

### compareTitle

Compares two titles and returns detailed matching information.

```typescript
function compareTitle(
    title1: string,
    title2: string,
    config?: Partial<TitleMatchConfig>
): TitleMatchResult
```

#### Returns

```typescript
interface TitleMatchResult {
    score: number;                          // Similarity score 0-100
    normalizedTitles: [string, string];     // Normalized versions
    isMatch: boolean;                       // Whether it's a valid match
    isSequel: boolean;                      // Whether it's a sequel match
}
```

#### Example

```typescript
const result = compareTitle('The Matrix', 'Matrix 2');
// {
//     score: 78,
//     normalizedTitles: ['matrix', 'matrix 2'],
//     isMatch: true,
//     isSequel: true
// }
```

### findSimilarTitles

Finds all titles similar to a target title from a list of items.

```typescript
function findSimilarTitles(
    targetTitle: string,
    items: BaseItemDto[],
    config?: Partial<TitleMatchConfig>
): Array<{ item: BaseItemDto; result: TitleMatchResult }>
```

#### Example

```typescript
const matrixItems = findSimilarTitles('Matrix', allMovies);
// Returns items like:
// [{ item: {Name: 'The Matrix'}, result: {score: 95, isMatch: true} },
//  { item: {Name: 'Matrix Reloaded'}, result: {score: 80, isMatch: true, isSequel: true} }]
```

### normalizeTitle

Normalizes a title for comparison purposes.

```typescript
function normalizeTitle(
    title: string,
    ignoreArticles?: boolean
): string
```

#### Example

```typescript
normalizeTitle('The Matrix: Reloaded!!!'); // 'matrix reloaded'
normalizeTitle('The Matrix', false);        // 'the matrix'
```

### extractBaseTitle

Extracts the base title by removing sequel indicators.

```typescript
function extractBaseTitle(title: string): string
```

#### Example

```typescript
extractBaseTitle('Matrix 2'); // 'matrix'
extractBaseTitle('Matrix: Reloaded'); // 'matrix'
extractBaseTitle('Matrix III'); // 'matrix'
```

### isSequel

Detects if a title appears to be a sequel or numbered entry.

```typescript
function isSequel(title: string): boolean
```

#### Example

```typescript
isSequel('Matrix 2'); // true
isSequel('Matrix: Reloaded'); // true
isSequel('The Matrix'); // false
```

### levenshteinDistance

Calculates the Levenshtein distance between two strings with optimization.

```typescript
function levenshteinDistance(
    str1: string,
    str2: string,
    maxDistance?: number
): number
```

#### Performance Features
- Early termination when maxDistance exceeded
- Memory-optimized implementation
- Optimized for typical movie title lengths

## Title Grouping Functions

### groupItemsByTitle

Groups items by title similarity using specified strategy.

```typescript
function groupItemsByTitle(
    items: BaseItemDto[],
    options?: Partial<TitleGroupingOptions>
): TitleGroupingResult
```

#### Parameters

```typescript
interface TitleGroupingOptions {
    strategy: GroupingStrategy;
    minGroupSize: number;
    maxGroupSize: number;
    useRepresentatives: boolean;
    config: TitleMatchConfig;
}
```

#### Returns

```typescript
interface TitleGroupingResult {
    groups: TitleGroup[];          // Grouped items
    ungrouped: BaseItemDto[];      // Items that didn't group
    metadata: {
        totalItems: number;
        groupedItems: number;
        totalGroups: number;
        processingTimeMs: number;
        strategy: GroupingStrategy;
    };
}
```

#### Example

```typescript
const result = groupItemsByTitle(movieItems, {
    strategy: GroupingStrategy.Moderate,
    minGroupSize: 2
});

// Access groups
result.groups.forEach(group => {
    console.log(`Group: ${group.metadata.baseTitle}`);
    console.log(`Items: ${group.items.length}`);
    group.items.forEach(item => console.log(`  - ${item.Name}`));
});
```

### getRepresentativeItem

Selects the most representative item from a group.

```typescript
function getRepresentativeItem(
    items: BaseItemDto[],
    strategy?: RepresentativeStrategy
): BaseItemDto
```

#### Strategies
- `RepresentativeStrategy.MostRecent`: Newest by date
- `RepresentativeStrategy.HighestRated`: Best user rating
- `RepresentativeStrategy.MostPopular`: Most played/viewed
- `RepresentativeStrategy.First`: First in original order

## Metadata Grouping Functions

### groupItemsByMetadata

Groups items by metadata fields using hierarchical or flat strategies.

```typescript
function groupItemsByMetadata(
    items: BaseItemDto[],
    options: MetadataGroupingOptions
): MetadataGroupingResult
```

#### Parameters

```typescript
interface MetadataGroupingOptions {
    primaryField: MetadataGroupingField;
    secondaryField?: MetadataGroupingField;
    strategy: MetadataGroupingStrategy;
    customFieldName?: string;
    minGroupSize?: number;
    maxGroups?: number;
}
```

#### Returns

```typescript
interface MetadataGroupingResult {
    groups: MetadataGroup[];
    ungrouped: BaseItemDto[];
    metadata: MetadataGroupingMetadata;
}
```

#### Example

```typescript
const result = groupItemsByMetadata(movieItems, {
    primaryField: MetadataGroupingField.Genre,
    secondaryField: MetadataGroupingField.Year,
    strategy: MetadataGroupingStrategy.Hierarchical
});

// Access hierarchical groups
result.groups.forEach(genreGroup => {
    console.log(`Genre: ${genreGroup.displayName}`);
    genreGroup.subGroups?.forEach(yearGroup => {
        console.log(`  Year: ${yearGroup.displayName}`);
        console.log(`  Items: ${yearGroup.items.length}`);
    });
});
```

### detectAvailableMetadataFields

Analyzes items to determine which metadata fields are available and well-populated.

```typescript
function detectAvailableMetadataFields(
    items: BaseItemDto[],
    minCoverage?: number
): MetadataGroupingField[]
```

#### Parameters
- `items`: Items to analyze
- `minCoverage`: Minimum percentage of items that must have the field (default: 30%)

#### Example

```typescript
const availableFields = detectAvailableMetadataFields(movieItems, 0.5);
// Returns fields like [MetadataGroupingField.Genre, MetadataGroupingField.Year]
// Only includes fields present in at least 50% of items
```

### extractMetadataValue

Extracts metadata value for a specific field from an item.

```typescript
function extractMetadataValue(
    item: BaseItemDto,
    field: MetadataGroupingField,
    customFieldName?: string
): string | undefined
```

#### Example

```typescript
const genre = extractMetadataValue(movieItem, MetadataGroupingField.Genre);
const year = extractMetadataValue(movieItem, MetadataGroupingField.Year);
const customField = extractMetadataValue(movieItem, MetadataGroupingField.Custom, 'MyCustomField');
```

## Collection Management Functions

### createCollection

Creates a new Jellyfin collection from grouped items.

```typescript
async function createCollection(
    api: Api,
    name: string,
    itemIds: string[],
    options?: CollectionCreationOptions
): Promise<BaseItemDto>
```

#### Parameters

```typescript
interface CollectionCreationOptions {
    parentId?: string;          // Parent folder for the collection
    isLocked?: boolean;         // Whether collection is locked from editing
    tags?: string[];           // Tags to apply to the collection
    overview?: string;         // Collection description
}
```

#### Example

```typescript
import { useApi } from '@jellyfin/sdk/lib/hooks/useApi';
import { createCollection } from '../../utils/collectionManager';

async function handleCreateCollection(group: TitleGroup) {
    const api = useApi();
    const itemIds = group.items.map(item => item.Id!).filter(Boolean);
    
    try {
        const collection = await createCollection(
            api,
            `${group.metadata.baseTitle} Collection`,
            itemIds,
            {
                overview: `Collection of ${group.items.length} items`,
                tags: ['Auto-Generated']
            }
        );
        console.log(`Created collection: ${collection.Name}`);
    } catch (error) {
        console.error('Failed to create collection:', error);
    }
}
```

### generateCollectionName

Generates smart collection names from group data.

```typescript
function generateCollectionName(
    groupData: TitleGroup | MetadataGroup,
    strategy?: CollectionNamingStrategy
): string
```

#### Naming Strategies
- `CollectionNamingStrategy.Simple`: "Matrix Collection"
- `CollectionNamingStrategy.Descriptive`: "Matrix Movie Series (3 items)"
- `CollectionNamingStrategy.Metadata`: "Action Movies from 2023"

#### Example

```typescript
const name = generateCollectionName(matrixGroup, CollectionNamingStrategy.Descriptive);
// "Matrix Collection (3 movies)"

const metadataName = generateCollectionName(actionGroup, CollectionNamingStrategy.Metadata);
// "Action Movies"
```

### validateCollectionData

Validates collection data before creation.

```typescript
function validateCollectionData(
    name: string,
    itemIds: string[]
): CollectionValidationResult
```

```typescript
interface CollectionValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
}
```

## Type Definitions

### Configuration Types

```typescript
interface TitleMatchConfig {
    /** Minimum similarity score (0-100) to consider a match */
    threshold: number;
    /** Whether to ignore articles like "The", "A", "An" */
    ignoreArticles: boolean;
    /** Whether to detect and group sequels/series */
    detectSequels: boolean;
    /** Maximum length difference ratio to consider for matching */
    maxLengthRatio: number;
}

interface SearchGroupingOptions {
    /** Enable grouping of search results */
    enabled: boolean;
    /** Grouping strategy to use */
    strategy: GroupingStrategy;
    /** Minimum group size to include in results */
    minGroupSize?: number;
    /** Maximum group size before splitting */
    maxGroupSize?: number;
    /** Whether to show ungrouped items separately */
    showUngrouped?: boolean;
    /** Whether to use representative items for groups */
    useRepresentatives?: boolean;
    /** Metadata grouping options */
    metadataGrouping?: {
        enabled: boolean;
        primaryField: MetadataGroupingField;
        secondaryField?: MetadataGroupingField;
        strategy: MetadataGroupingStrategy;
        customFieldName?: string;
    };
}
```

### Result Types

```typescript
interface TitleGroup {
    /** Items grouped together by similarity */
    items: BaseItemDto[];
    /** Metadata about the grouping */
    metadata: TitleGroupMetadata;
}

interface TitleGroupMetadata {
    /** The base title used for grouping */
    baseTitle: string;
    /** All similarity scores within the group */
    scores: number[];
    /** Whether this group contains sequels */
    hasSequels: boolean;
    /** Number of items in the group */
    count: number;
}

interface MetadataGroup {
    /** Unique key for the group */
    key: string;
    /** Human-readable display name */
    displayName: string;
    /** Items in this group */
    items: BaseItemDto[];
    /** Metadata about the group */
    metadata: MetadataGroupMetadata;
    /** Sub-groups for hierarchical grouping */
    subGroups?: MetadataGroup[];
}

interface GroupedSection extends Section {
    /** Groups of similar items within this section (title-based) */
    groups?: TitleGroup[];
    /** Metadata-based groups within this section */
    metadataGroups?: MetadataGroup[];
    /** Items that couldn't be grouped */
    ungrouped?: BaseItemDto[];
    /** Grouping metadata */
    groupingMetadata?: GroupingMetadata;
    /** Metadata grouping metadata */
    metadataGroupingMetadata?: MetadataGroupingMetadata;
}
```

### Enum Types

```typescript
enum GroupingStrategy {
    Conservative = 'conservative',  // 85% similarity threshold
    Moderate = 'moderate',         // 70% similarity threshold
    Aggressive = 'aggressive'      // 55% similarity threshold
}

enum MetadataGroupingField {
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

enum MetadataGroupingStrategy {
    Single = 'single',             // Single-level grouping
    Hierarchical = 'hierarchical', // Nested groups
    Combined = 'combined'          // Combined field names
}

enum GroupingMode {
    None = 'none',                 // No grouping
    TitleOnly = 'title',          // Title-based grouping only
    MetadataOnly = 'metadata',    // Metadata-based grouping only
    Mixed = 'mixed'               // Both title and metadata grouping
}
```

## Constants

### Default Configurations

```typescript
export const DEFAULT_TITLE_MATCH_CONFIG: TitleMatchConfig = {
    threshold: 70,
    ignoreArticles: true,
    detectSequels: true,
    maxLengthRatio: 3.0
};

export const DEFAULT_GROUPING_OPTIONS: SearchGroupingOptions = {
    enabled: true,
    strategy: GroupingStrategy.Moderate,
    minGroupSize: 2,
    maxGroupSize: 15,
    showUngrouped: true,
    useRepresentatives: false,
    metadataGrouping: {
        enabled: false,
        primaryField: MetadataGroupingField.Genre,
        strategy: MetadataGroupingStrategy.Single
    }
};
```

### Performance Thresholds

```typescript
export const PERFORMANCE_THRESHOLDS = {
    LARGE_DATASET_THRESHOLD: 1000,     // Use sampling above this size
    MAX_PROCESSING_TIME: 2000,         // Maximum processing time (ms)
    SAMPLE_SIZE_RATIO: 0.1,           // Sample 10% of large datasets
    MIN_SAMPLE_SIZE: 100,             // Minimum sample size
    MAX_SAMPLE_SIZE: 1000             // Maximum sample size
};
```

## Utility Functions

### Performance Helpers

```typescript
// Measure execution time
function measurePerformance<T>(
    operation: () => T,
    label?: string
): { result: T; duration: number } {
    const start = performance.now();
    const result = operation();
    const duration = performance.now() - start;
    
    if (label) {
        console.debug(`${label}: ${duration.toFixed(2)}ms`);
    }
    
    return { result, duration };
}

// Intelligent sampling for large datasets
function intelligentSample<T>(
    items: T[],
    sampleSize: number,
    strategy?: SamplingStrategy
): T[] {
    // Implementation handles various sampling strategies
}
```

### Validation Helpers

```typescript
// Validate grouping configuration
function validateGroupingOptions(
    options: Partial<SearchGroupingOptions>
): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    if (options.minGroupSize && options.minGroupSize < 1) {
        errors.push('minGroupSize must be at least 1');
    }
    
    if (options.maxGroupSize && options.maxGroupSize < (options.minGroupSize || 2)) {
        errors.push('maxGroupSize must be greater than minGroupSize');
    }
    
    return {
        isValid: errors.length === 0,
        errors,
        warnings
    };
}

// Validate title match configuration
function validateTitleMatchConfig(
    config: Partial<TitleMatchConfig>
): ValidationResult {
    // Implementation validates threshold, ratios, etc.
}
```

### Debug Helpers

```typescript
// Debug grouping results
function debugGroupingResult(
    result: TitleGroupingResult | MetadataGroupingResult,
    options?: DebugOptions
): void {
    console.group('Grouping Results');
    console.log(`Total Groups: ${result.metadata.totalGroups}`);
    console.log(`Grouped Items: ${result.metadata.groupedItems}`);
    console.log(`Processing Time: ${result.metadata.processingTimeMs}ms`);
    
    if (options?.detailed) {
        result.groups.forEach((group, index) => {
            console.log(`Group ${index + 1}:`, group.metadata);
        });
    }
    
    console.groupEnd();
}

// Performance profiling
function profileGroupingPerformance(
    items: BaseItemDto[],
    strategies: GroupingStrategy[]
): PerformanceProfile {
    // Benchmarks different strategies and returns performance metrics
}
```

## Error Handling

### Common Error Types

```typescript
class TitleMatchingError extends Error {
    constructor(message: string, public code: string) {
        super(message);
        this.name = 'TitleMatchingError';
    }
}

class GroupingError extends Error {
    constructor(message: string, public details?: any) {
        super(message);
        this.name = 'GroupingError';
    }
}

class CollectionCreationError extends Error {
    constructor(message: string, public statusCode?: number) {
        super(message);
        this.name = 'CollectionCreationError';
    }
}
```

### Error Recovery Patterns

```typescript
// Graceful degradation for grouping failures
function safeGroupItems(
    items: BaseItemDto[],
    options: SearchGroupingOptions
): GroupedSection {
    try {
        return applyGrouping(items, options);
    } catch (error) {
        console.warn('Grouping failed, falling back to ungrouped results:', error);
        return {
            title: 'Search Results',
            items,
            ungrouped: items,
            groupingMetadata: {
                strategy: options.strategy,
                totalGroups: 0,
                groupedItemCount: 0,
                ungroupedItemCount: items.length,
                processingTimeMs: 0
            }
        };
    }
}

// Retry logic for API operations
async function createCollectionWithRetry(
    api: Api,
    name: string,
    itemIds: string[],
    maxRetries = 3
): Promise<BaseItemDto> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await createCollection(api, name, itemIds);
        } catch (error) {
            if (attempt === maxRetries) throw error;
            
            const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
    
    throw new Error('Max retries exceeded');
}
```

This comprehensive API reference provides detailed information about all public functions, types, and patterns used in the enhanced search functionality. For implementation examples, see the Developer Guide and source code documentation.