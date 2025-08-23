# Enhanced Search Integration Guide

## Overview

This guide explains how the enhanced search functionality integrates with existing Jellyfin Web architecture and provides guidance for extending or customizing the features.

## Integration Architecture

### Multi-App Structure Integration

The enhanced search is implemented within Jellyfin Web's multi-app architecture:

```
src/apps/stable/features/search/
├── hooks/          # React hooks for search functionality
├── components/     # UI components for search interfaces
├── api/            # API integration layers
├── types.ts        # TypeScript type definitions
└── utils/          # Search-specific utilities
```

**Integration Points**:
- **Stable App**: Primary implementation in `src/apps/stable/`
- **Shared Utilities**: Core algorithms in `src/utils/`
- **Backward Compatibility**: All existing search functionality preserved
- **Future-Ready**: Designed for easy porting to experimental app

### React Context Integration

The enhanced search integrates seamlessly with Jellyfin Web's React context providers:

```typescript
// Integration with existing providers
function SearchPage() {
    return (
        <QueryClientProvider client={queryClient}>
            <ApiProvider>
                <UserSettingsProvider>
                    <EnhancedSearchContainer />
                </UserSettingsProvider>
            </ApiProvider>
        </QueryClientProvider>
    );
}
```

**Context Usage**:
- **QueryClientProvider**: TanStack Query for server state management
- **ApiProvider**: Jellyfin API client for search and collection operations
- **UserSettingsProvider**: Persistent user preferences for grouping
- **WebConfigProvider**: Configuration and feature flags

### Router Integration

The enhanced search integrates with Jellyfin Web's hash-based routing:

```typescript
// Route configuration in search.tsx
export const searchRoutes = {
    path: '/search',
    element: <SearchRoute />,
    children: [
        {
            path: '',
            element: <EnhancedSearchPage />
        },
        {
            path: 'results',
            element: <SearchResults />
        }
    ]
};
```

**URL Parameters**:
- `?q=<term>`: Search query
- `?grouping=enabled`: Enable title grouping
- `?metadata=genre`: Metadata grouping field
- `?strategy=moderate`: Grouping strategy

### Theme System Integration

The enhanced search components follow Jellyfin Web's Material-UI v6 theming:

```typescript
// Theme integration example
const SearchGroupingControls = styled('div')(({ theme }) => ({
    padding: theme.spacing(2),
    backgroundColor: theme.palette.background.paper,
    borderRadius: theme.shape.borderRadius,
    
    // Dark mode support
    [theme.palette.mode === 'dark']: {
        backgroundColor: theme.palette.grey[900]
    }
}));
```

**Theme Features**:
- **Material-UI v6**: Full integration with design system
- **Dark Mode**: Automatic dark mode support
- **Custom Sass**: Integration with existing Sass themes
- **Responsive Design**: Mobile-first approach

## API Integration

### Jellyfin SDK Integration

The enhanced search uses the official Jellyfin SDK for all server communications:

```typescript
import { Api } from '@jellyfin/sdk';
import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import { ItemsApi } from '@jellyfin/sdk/lib/generated-client/api/items-api';
import { CollectionApi } from '@jellyfin/sdk/lib/generated-client/api/collection-api';

// Search API integration
export function useSearchItems(
    parentId?: string,
    collectionType?: CollectionType,
    searchTerm?: string
) {
    const { api } = useApi();
    
    return useQuery({
        queryKey: ['search', parentId, collectionType, searchTerm],
        queryFn: async () => {
            if (!searchTerm) return [];
            
            const response = await api.axiosInstance.get(
                api.basePath + '/Search/Hints',
                {
                    params: {
                        searchTerm,
                        parentId,
                        includeItemTypes: getItemTypesForCollection(collectionType)
                    }
                }
            );
            
            return transformSearchResults(response.data);
        },
        enabled: !!searchTerm
    });
}
```

### Collection Management Integration

```typescript
// Collection creation through Jellyfin API
export async function createCollection(
    api: Api,
    name: string,
    itemIds: string[],
    options?: CollectionCreationOptions
): Promise<BaseItemDto> {
    const collectionApi = new CollectionApi(api.configuration, api.basePath, api.axiosInstance);
    
    const response = await collectionApi.createCollection({
        createCollectionRequest: {
            Name: name,
            ItemIdList: itemIds,
            ParentId: options?.parentId,
            IsLocked: options?.isLocked || false
        }
    });
    
    return response.data;
}
```

### Search Result Transformation

```typescript
// Transform Jellyfin search results to enhanced search format
function transformSearchResults(searchHints: SearchHint[]): Section[] {
    const sections: Section[] = [];
    
    // Group by item type
    const typeGroups = groupBy(searchHints, hint => hint.Type);
    
    Object.entries(typeGroups).forEach(([type, hints]) => {
        sections.push({
            title: getDisplayNameForType(type),
            items: hints.map(transformHintToItem),
            cardOptions: getCardOptionsForType(type)
        });
    });
    
    return sections;
}
```

## State Management Integration

### TanStack Query Integration

The enhanced search leverages TanStack Query for efficient server state management:

```typescript
// Query configuration with caching and background updates
const searchQueryOptions = {
    staleTime: 5 * 60 * 1000,        // 5 minutes
    cacheTime: 10 * 60 * 1000,       // 10 minutes
    refetchOnWindowFocus: false,      // Don't refetch on window focus
    retry: 3,                         // Retry failed requests
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000)
};

// Enhanced search query with grouping
export const useGroupedSearch = (
    parentId?: string,
    collectionType?: CollectionType,
    searchTerm?: string,
    groupingOptions: Partial<SearchGroupingOptions> = {}
) => {
    const baseSearchResult = useSearchItems(parentId, collectionType, searchTerm);
    
    // Apply grouping transformations with memoization
    const transformedData = useMemo(() => {
        if (!baseSearchResult.data) return undefined;
        
        return applyEnhancedGrouping(baseSearchResult.data, groupingOptions);
    }, [baseSearchResult.data, groupingOptions]);
    
    return {
        ...baseSearchResult,
        data: transformedData
    };
};
```

### Local State Management

```typescript
// User preferences with localStorage persistence
function useSearchPreferences() {
    const [preferences, setPreferences] = useState<SearchGroupingOptions>(() => {
        try {
            const saved = localStorage.getItem('jellyfin-search-preferences');
            return saved ? JSON.parse(saved) : DEFAULT_GROUPING_OPTIONS;
        } catch {
            return DEFAULT_GROUPING_OPTIONS;
        }
    });
    
    // Persist preferences to localStorage
    useEffect(() => {
        localStorage.setItem('jellyfin-search-preferences', JSON.stringify(preferences));
    }, [preferences]);
    
    return [preferences, setPreferences] as const;
}
```

### Global State Integration

```typescript
// Integration with Jellyfin's global state management
function useEnhancedSearchState() {
    // Access global user settings
    const { userSettings } = useUserSettings();
    
    // Access web configuration
    const { webConfig } = useWebConfig();
    
    // Combine with local search preferences
    const [searchPreferences] = useSearchPreferences();
    
    return useMemo(() => ({
        groupingEnabled: searchPreferences.enabled && webConfig.enabledFeatures.includes('enhanced-search'),
        displaySettings: userSettings.displaySettings,
        performance: {
            useIntelligentSampling: userSettings.performance?.useIntelligentSampling ?? true,
            maxProcessingTime: userSettings.performance?.maxProcessingTime ?? 2000
        }
    }), [searchPreferences, userSettings, webConfig]);
}
```

## Component Integration

### Material-UI Component Integration

```typescript
// SearchGroupingControls with MUI components
import {
    FormControl,
    FormControlLabel,
    Switch,
    Select,
    MenuItem,
    Chip,
    Accordion,
    AccordionSummary,
    AccordionDetails
} from '@mui/material';

export function SearchGroupingControls({ options, onOptionsChange }: Props) {
    return (
        <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Search Grouping Options</Typography>
            </AccordionSummary>
            <AccordionDetails>
                <FormControl fullWidth margin="normal">
                    <FormControlLabel
                        control={
                            <Switch
                                checked={options.enabled}
                                onChange={(e) => onOptionsChange({
                                    ...options,
                                    enabled: e.target.checked
                                })}
                            />
                        }
                        label="Enable Title Grouping"
                    />
                </FormControl>
                
                {options.enabled && (
                    <FormControl fullWidth margin="normal">
                        <Select
                            value={options.strategy}
                            onChange={(e) => onOptionsChange({
                                ...options,
                                strategy: e.target.value as GroupingStrategy
                            })}
                        >
                            <MenuItem value={GroupingStrategy.Conservative}>Conservative</MenuItem>
                            <MenuItem value={GroupingStrategy.Moderate}>Moderate</MenuItem>
                            <MenuItem value={GroupingStrategy.Aggressive}>Aggressive</MenuItem>
                        </Select>
                    </FormControl>
                )}
            </AccordionDetails>
        </Accordion>
    );
}
```

### Card Integration

```typescript
// Integration with existing card components
import { CardOptions } from 'types/cardOptions';
import { ItemCard } from 'components/ItemCard';

export function GroupedSearchResults({ sections }: Props) {
    return (
        <>
            {sections.map(section => (
                <div key={section.title} className="search-section">
                    <Typography variant="h6" gutterBottom>
                        {section.title}
                    </Typography>
                    
                    {section.groups?.map(group => (
                        <GroupDisplay
                            key={group.metadata.baseTitle}
                            group={group}
                            cardOptions={section.cardOptions}
                        />
                    )) || (
                        <div className="items-grid">
                            {section.items.map(item => (
                                <ItemCard
                                    key={item.Id}
                                    item={item}
                                    cardOptions={section.cardOptions}
                                />
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </>
    );
}
```

### Virtualization Integration

```typescript
// Performance optimization for large result sets
import { FixedSizeList as List } from 'react-window';

function VirtualizedGroupDisplay({ group, height = 400 }: Props) {
    const itemHeight = 100; // Height of each item card
    
    const renderItem = ({ index, style }: ListChildComponentProps) => (
        <div style={style}>
            <ItemCard
                item={group.items[index]}
                cardOptions={getCardOptionsForGroup(group)}
            />
        </div>
    );
    
    return (
        <List
            height={height}
            itemCount={group.items.length}
            itemSize={itemHeight}
            itemData={group.items}
        >
            {renderItem}
        </List>
    );
}
```

## Performance Integration

### Bundle Optimization

```typescript
// Lazy loading for search components
const EnhancedSearchPage = lazy(() => import('./features/search/pages/EnhancedSearchPage'));
const SearchGroupingControls = lazy(() => import('./features/search/components/SearchGroupingControls'));

// Code splitting for large utilities
const titleGroupingUtils = lazy(() => import('../../../utils/titleGrouping'));
const metadataGroupingUtils = lazy(() => import('../../../utils/metadataGrouping'));

// Dynamic imports for performance
async function loadGroupingUtils() {
    const [titleUtils, metadataUtils] = await Promise.all([
        import('../../../utils/titleGrouping'),
        import('../../../utils/metadataGrouping')
    ]);
    
    return { titleUtils, metadataUtils };
}
```

### Memoization Strategy

```typescript
// Component-level memoization
const GroupDisplay = React.memo(function GroupDisplay({ group, cardOptions }: Props) {
    // Memoize expensive calculations
    const sortedItems = useMemo(() => 
        group.items.sort((a, b) => (b.CommunityRating || 0) - (a.CommunityRating || 0)),
        [group.items]
    );
    
    const representativeItem = useMemo(() => 
        getRepresentativeItem(group.items),
        [group.items]
    );
    
    return (
        <GroupContainer>
            <GroupHeader group={group} representative={representativeItem} />
            <ItemGrid items={sortedItems} cardOptions={cardOptions} />
        </GroupContainer>
    );
});

// Hook-level memoization
export function useGroupedSearch(
    parentId?: string,
    collectionType?: CollectionType,
    searchTerm?: string,
    groupingOptions: Partial<SearchGroupingOptions> = {}
) {
    // Memoize grouping options to prevent unnecessary recalculations
    const memoizedOptions = useMemo(() => 
        ({ ...DEFAULT_GROUPING_OPTIONS, ...groupingOptions }),
        [groupingOptions]
    );
    
    // Debounce search term to reduce API calls
    const debouncedSearchTerm = useDebounce(searchTerm, 300);
    
    return useQuery({
        queryKey: ['grouped-search', parentId, collectionType, debouncedSearchTerm, memoizedOptions],
        queryFn: () => performGroupedSearch(parentId, collectionType, debouncedSearchTerm, memoizedOptions),
        enabled: !!debouncedSearchTerm
    });
}
```

### Intelligent Sampling Integration

```typescript
// Performance optimization for large libraries
function useIntelligentSampling<T>(items: T[], threshold = 1000): T[] {
    return useMemo(() => {
        if (items.length <= threshold) {
            return items;
        }
        
        // Use stratified sampling for representative results
        const sampleSize = Math.min(1000, Math.max(100, Math.floor(items.length * 0.1)));
        return stratifiedSample(items, sampleSize);
    }, [items, threshold]);
}

// Integration with search hook
export function useGroupedSearch(/* params */) {
    const baseSearchResult = useSearchItems(parentId, collectionType, searchTerm);
    const sampledItems = useIntelligentSampling(baseSearchResult.data?.flatMap(s => s.items) || []);
    
    const groupingResult = useMemo(() => {
        if (!sampledItems.length) return undefined;
        return applyGrouping(sampledItems, groupingOptions);
    }, [sampledItems, groupingOptions]);
    
    return {
        ...baseSearchResult,
        data: groupingResult
    };
}
```

## Testing Integration

### Jest/Vitest Integration

```typescript
// Test configuration in vitest.config.ts
export default defineConfig({
    test: {
        environment: 'jsdom',
        setupFiles: ['src/test-setup.ts'],
        globals: true
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src')
        }
    }
});

// Test setup file
// src/test-setup.ts
import '@testing-library/jest-dom';
import { server } from './mocks/server';

// Setup MSW for API mocking
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

### Component Testing Integration

```typescript
// Testing with React Testing Library
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import { SearchGroupingControls } from '../SearchGroupingControls';

function renderWithProviders(ui: React.ReactElement) {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false }
        }
    });
    
    return render(
        <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={theme}>
                {ui}
            </ThemeProvider>
        </QueryClientProvider>
    );
}

describe('SearchGroupingControls', () => {
    test('updates grouping options when controls change', async () => {
        const onOptionsChange = jest.fn();
        
        renderWithProviders(
            <SearchGroupingControls
                options={{ enabled: false, strategy: GroupingStrategy.Moderate }}
                onOptionsChange={onOptionsChange}
                availableMetadataFields={[MetadataGroupingField.Genre]}
            />
        );
        
        fireEvent.click(screen.getByLabelText('Enable Title Grouping'));
        
        expect(onOptionsChange).toHaveBeenCalledWith(
            expect.objectContaining({ enabled: true })
        );
    });
});
```

### API Mocking Integration

```typescript
// MSW handlers for API mocking
import { rest } from 'msw';

export const handlers = [
    rest.get('/Search/Hints', (req, res, ctx) => {
        const searchTerm = req.url.searchParams.get('searchTerm');
        
        return res(
            ctx.json({
                SearchHints: mockSearchResults.filter(item => 
                    item.Name?.toLowerCase().includes(searchTerm?.toLowerCase() || '')
                )
            })
        );
    }),
    
    rest.post('/Collections', (req, res, ctx) => {
        return res(
            ctx.json({
                Id: 'new-collection-id',
                Name: 'Test Collection',
                Type: 'BoxSet'
            })
        );
    })
];
```

## Extension Points

### Custom Grouping Strategies

```typescript
// Define custom strategy interface
interface CustomGroupingStrategy {
    name: string;
    threshold: number;
    apply: (items: BaseItemDto[], config: TitleMatchConfig) => TitleGroup[];
}

// Register custom strategy
const customStrategies: Record<string, CustomGroupingStrategy> = {
    'ai-powered': {
        name: 'AI-Powered Grouping',
        threshold: 80,
        apply: aiPoweredGrouping
    }
};

// Integration point
function applyGroupingStrategy(
    items: BaseItemDto[],
    strategy: GroupingStrategy | string,
    config: TitleMatchConfig
): TitleGroup[] {
    // Check for custom strategy first
    if (typeof strategy === 'string' && customStrategies[strategy]) {
        return customStrategies[strategy].apply(items, config);
    }
    
    // Fall back to built-in strategies
    return applyBuiltInStrategy(items, strategy as GroupingStrategy, config);
}
```

### Custom Metadata Fields

```typescript
// Plugin system for custom metadata extractors
interface MetadataExtractor {
    field: string;
    displayName: string;
    extract: (item: BaseItemDto) => string | undefined;
    validate?: (value: string) => boolean;
}

// Registry for custom extractors
const customExtractors: Record<string, MetadataExtractor> = {};

// Registration function
export function registerMetadataExtractor(extractor: MetadataExtractor) {
    customExtractors[extractor.field] = extractor;
}

// Integration in metadata grouping
function extractMetadataValue(
    item: BaseItemDto,
    field: MetadataGroupingField | string,
    customFieldName?: string
): string | undefined {
    // Check custom extractors first
    if (typeof field === 'string' && customExtractors[field]) {
        return customExtractors[field].extract(item);
    }
    
    // Use built-in extractors
    return extractBuiltInMetadata(item, field as MetadataGroupingField, customFieldName);
}
```

### Custom UI Components

```typescript
// Plugin system for custom renderers
interface GroupRenderer {
    type: string;
    component: React.ComponentType<GroupRendererProps>;
    supports: (group: TitleGroup | MetadataGroup) => boolean;
}

interface GroupRendererProps {
    group: TitleGroup | MetadataGroup;
    onCollectionCreate?: (group: TitleGroup | MetadataGroup) => void;
    cardOptions?: CardOptions;
}

// Registry
const customRenderers: GroupRenderer[] = [];

// Registration
export function registerGroupRenderer(renderer: GroupRenderer) {
    customRenderers.push(renderer);
}

// Integration
function SelectGroupRenderer({ group, ...props }: GroupRendererProps) {
    // Find custom renderer
    const customRenderer = customRenderers.find(r => r.supports(group));
    if (customRenderer) {
        const Component = customRenderer.component;
        return <Component group={group} {...props} />;
    }
    
    // Fall back to default renderer
    return <DefaultGroupRenderer group={group} {...props} />;
}
```

## Migration Strategies

### Gradual Feature Rollout

```typescript
// Feature flag integration
function useEnhancedSearchFeatures() {
    const { webConfig } = useWebConfig();
    
    return {
        titleGroupingEnabled: webConfig.features?.enhancedSearch?.titleGrouping ?? true,
        metadataGroupingEnabled: webConfig.features?.enhancedSearch?.metadataGrouping ?? true,
        collectionCreationEnabled: webConfig.features?.enhancedSearch?.collectionCreation ?? true,
        aiGroupingEnabled: webConfig.features?.enhancedSearch?.aiGrouping ?? false
    };
}

// Conditional rendering based on features
export function SearchPage() {
    const features = useEnhancedSearchFeatures();
    
    if (!features.titleGroupingEnabled && !features.metadataGroupingEnabled) {
        // Fall back to legacy search
        return <LegacySearchPage />;
    }
    
    return (
        <EnhancedSearchPage
            titleGrouping={features.titleGroupingEnabled}
            metadataGrouping={features.metadataGroupingEnabled}
            collectionCreation={features.collectionCreationEnabled}
        />
    );
}
```

### Data Migration

```typescript
// Migrate existing user preferences
function migrateSearchPreferences() {
    const legacyPrefs = localStorage.getItem('searchPreferences');
    if (legacyPrefs) {
        try {
            const legacy = JSON.parse(legacyPrefs);
            const enhanced: SearchGroupingOptions = {
                enabled: legacy.groupingEnabled ?? true,
                strategy: legacy.groupingMode === 'strict' 
                    ? GroupingStrategy.Conservative 
                    : GroupingStrategy.Moderate,
                minGroupSize: legacy.minGroupSize ?? 2,
                maxGroupSize: legacy.maxGroupSize ?? 15,
                showUngrouped: legacy.showIndividualItems ?? true,
                useRepresentatives: false,
                metadataGrouping: {
                    enabled: false,
                    primaryField: MetadataGroupingField.Genre,
                    strategy: MetadataGroupingStrategy.Single
                }
            };
            
            localStorage.setItem('jellyfin-search-preferences', JSON.stringify(enhanced));
            localStorage.removeItem('searchPreferences');
        } catch (error) {
            console.warn('Failed to migrate search preferences:', error);
        }
    }
}
```

### Experimental App Preparation

```typescript
// Shared utilities for experimental app
export const sharedSearchUtils = {
    titleMatching: () => import('../../../utils/titleMatching'),
    titleGrouping: () => import('../../../utils/titleGrouping'),
    metadataGrouping: () => import('../../../utils/metadataGrouping'),
    collectionManager: () => import('../../../utils/collectionManager')
};

// Adapter pattern for different app architectures
export function createSearchAdapter(appType: 'stable' | 'experimental') {
    if (appType === 'stable') {
        return new StableSearchAdapter();
    } else {
        return new ExperimentalSearchAdapter();
    }
}

interface SearchAdapter {
    createSearchHook(): typeof useGroupedSearch;
    createGroupingControls(): React.ComponentType<any>;
    createResultsDisplay(): React.ComponentType<any>;
}
```

This integration guide provides comprehensive information for understanding how the enhanced search functionality fits into Jellyfin Web's architecture and how to extend or customize it for specific needs.