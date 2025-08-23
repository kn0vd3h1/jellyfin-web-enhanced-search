import React from 'react';
import { CollectionType } from '@jellyfin/sdk/lib/generated-client/models/collection-type';
import { GroupingStrategy } from '../../../../../utils/titleGrouping';

// Regular search (backward compatible)
import SearchResults from '../components/SearchResults';

// Enhanced search with grouping
import GroupedSearchResults from '../components/GroupedSearchResults';

// Hook-based usage examples
import { useSearchItems } from '../api/useSearchItems';
import { useGroupedSearch, useRepresentativeSearch } from '../hooks/useGroupedSearch';

/**
 * Example component showing backward-compatible search usage
 */
export const StandardSearchExample: React.FC = () => {
    return (
        <SearchResults
            query='star wars'
            collectionType={CollectionType.Movies}
        />
    );
};

/**
 * Example component showing enhanced search with moderate grouping
 */
export const GroupedSearchExample: React.FC = () => {
    return (
        <GroupedSearchResults
            query='star wars'
            collectionType={CollectionType.Movies}
            groupingOptions={{
                enabled: true,
                strategy: GroupingStrategy.Moderate,
                minGroupSize: 2,
                maxGroupSize: 10,
                showUngrouped: true
            }}
        />
    );
};

/**
 * Example component showing representative-only search (deduplicated results)
 */
export const RepresentativeSearchExample: React.FC = () => {
    return (
        <SearchResults
            query='harry potter'
            collectionType={CollectionType.Movies}
            groupingOptions={{
                enabled: true,
                strategy: GroupingStrategy.Strict,
                useRepresentatives: true,
                showUngrouped: true
            }}
        />
    );
};

/**
 * Example component showing hook-based usage for custom implementations
 */
export const CustomSearchHookExample: React.FC = () => {
    // Standard search hook (unchanged)
    const standardSearch = useSearchItems(
        undefined,
        CollectionType.Movies,
        'marvel'
    );

    // Grouped search hook with full group information
    const groupedSearch = useGroupedSearch(
        undefined,
        CollectionType.Movies,
        'marvel',
        {
            enabled: true,
            strategy: GroupingStrategy.Loose,
            minGroupSize: 2
        }
    );

    // Representative search hook (simplified results)
    const representativeSearch = useRepresentativeSearch(
        undefined,
        CollectionType.Movies,
        'marvel',
        GroupingStrategy.Strict
    );

    if (standardSearch.isPending || groupedSearch.isPending || representativeSearch.isPending) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h3>Standard Search Results</h3>
            <p>Total sections: {standardSearch.data?.length}</p>

            <h3>Grouped Search Results</h3>
            <p>Total sections: {groupedSearch.data?.length}</p>
            {groupedSearch.data?.map(section => (
                <div key={section.title}>
                    <p>{section.title}: {section.groups?.length || 0} groups, {section.ungrouped?.length || 0} ungrouped</p>
                </div>
            ))}

            <h3>Representative Search Results</h3>
            <p>Total sections: {representativeSearch.data?.length}</p>
            {representativeSearch.data?.map(section => (
                <div key={section.title}>
                    <p>{section.title}: {section.items.length} items (deduplicated)</p>
                </div>
            ))}
        </div>
    );
};

/**
 * Example showing different grouping strategies
 */
export const GroupingStrategyExample: React.FC = () => {
    const query = 'lord of the rings';
    const collectionType = CollectionType.Movies;

    return (
        <div>
            <h2>Strict Grouping (High Similarity)</h2>
            <GroupedSearchResults
                query={query}
                collectionType={collectionType}
                groupingOptions={{
                    enabled: true,
                    strategy: GroupingStrategy.Strict,
                    minGroupSize: 2
                }}
            />

            <h2>Moderate Grouping (Balanced)</h2>
            <GroupedSearchResults
                query={query}
                collectionType={collectionType}
                groupingOptions={{
                    enabled: true,
                    strategy: GroupingStrategy.Moderate,
                    minGroupSize: 2
                }}
            />

            <h2>Loose Grouping (Permissive)</h2>
            <GroupedSearchResults
                query={query}
                collectionType={collectionType}
                groupingOptions={{
                    enabled: true,
                    strategy: GroupingStrategy.Loose,
                    minGroupSize: 2
                }}
            />
        </div>
    );
};

/**
 * Example showing performance optimizations for large result sets
 */
export const PerformanceOptimizedSearchExample: React.FC = () => {
    return (
        <GroupedSearchResults
            query='a' // Broad search that returns many results
            groupingOptions={{
                enabled: true,
                strategy: GroupingStrategy.Moderate,
                minGroupSize: 3, // Higher threshold for large datasets
                maxGroupSize: 8, // Smaller groups for better performance
                useRepresentatives: true // Show only representatives to reduce UI load
            }}
        />
    );
};

/**
 * Usage notes and best practices
 */
export const UsageNotes = `
# Search Grouping Usage Examples

## Backward Compatibility
The existing \`useSearchItems\` hook and \`SearchResults\` component work exactly as before.
No breaking changes have been introduced.

## New Grouping Features

### 1. Enhanced Hook (\`useGroupedSearch\`)
- Wraps existing search functionality
- Adds grouping post-processing
- Returns GroupedSection[] with group metadata

### 2. Representative Search (\`useRepresentativeSearch\`)
- Shows only one item per group (deduplication)
- Ideal for cleaner UI when you have many similar items
- Still maintains ungrouped items

### 3. Grouping Strategies
- **Strict**: High similarity threshold (85%), fewer larger groups
- **Moderate**: Balanced approach (70%), good for most cases  
- **Loose**: Lower threshold (60%), more aggressive grouping

### 4. Performance Considerations
- Grouping adds minimal overhead for small result sets
- Uses sampling for large datasets (>500 items)
- Representative mode reduces UI rendering load
- Configurable thresholds for different use cases

### 5. UI Integration
- \`SearchResults\` component maintains backward compatibility
- \`GroupedSearchResults\` provides enhanced grouping visualization
- Both components can switch between grouped/ungrouped views
- Group metadata provides transparency into grouping decisions

## Migration Path
1. Continue using existing components (no changes needed)
2. Optionally add grouping to existing searches with \`groupingOptions\` prop
3. Use new hooks for custom implementations requiring grouping
4. Use \`GroupedSearchResults\` for enhanced grouping visualization
`;

export default {
    StandardSearchExample,
    GroupedSearchExample,
    RepresentativeSearchExample,
    CustomSearchHookExample,
    GroupingStrategyExample,
    PerformanceOptimizedSearchExample,
    UsageNotes
};
