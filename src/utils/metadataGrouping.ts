import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';

/**
 * Metadata fields available for grouping
 */
export enum MetadataGroupingField {
    // Built-in Jellyfin metadata fields
    Genre = 'Genre',
    ProductionYear = 'ProductionYear',
    Year = 'Year', // Alias for ProductionYear
    Studio = 'Studio',
    Series = 'Series',
    Director = 'Director',
    Actor = 'Actor',
    Writer = 'Writer',
    Producer = 'Producer',
    OfficialRating = 'OfficialRating',
    Rating = 'Rating', // Alias for OfficialRating
    CommunityRating = 'CommunityRating',
    Tags = 'Tags',
    MediaType = 'MediaType',
    ContentType = 'ContentType',
    Container = 'Container',
    // Special grouping modes
    TitleSimilarity = 'TitleSimilarity',
    Custom = 'Custom'
}

/**
 * Grouping strategy for metadata-based grouping
 */
export enum MetadataGroupingStrategy {
    /** Group by single metadata field */
    Single = 'single',
    /** Group by primary field, then secondary field */
    Hierarchical = 'hierarchical',
    /** Group by title similarity first, then metadata */
    Mixed = 'mixed'
}

/**
 * Configuration for metadata-based grouping
 */
export interface MetadataGroupingOptions {
    /** Primary grouping field */
    primaryField: MetadataGroupingField;
    /** Secondary grouping field (for hierarchical grouping) */
    secondaryField?: MetadataGroupingField;
    /** Grouping strategy */
    strategy: MetadataGroupingStrategy;
    /** Minimum group size */
    minGroupSize?: number;
    /** Maximum group size */
    maxGroupSize?: number;
    /** Handle missing metadata */
    includeMissingMetadata?: boolean;
    /** Custom field name for custom metadata */
    customFieldName?: string;
}

/**
 * A group of items with shared metadata
 */
export interface MetadataGroup {
    /** Group identifier */
    id: string;
    /** Group display name */
    name: string;
    /** Items in this group */
    items: BaseItemDto[];
    /** Metadata values that define this group */
    metadata: Record<string, unknown>;
    /** The specific value this group represents */
    groupValue: string;
    /** Representative item for the group */
    representative?: BaseItemDto;
    /** Subgroups (for hierarchical grouping) */
    subgroups?: MetadataGroup[];
}

/**
 * Result of metadata grouping operation
 */
export interface MetadataGroupingResult {
    /** Grouped items */
    groups: MetadataGroup[];
    /** Items that couldn't be grouped */
    ungrouped: BaseItemDto[];
    /** Grouping metadata */
    metadata: {
        primaryField: MetadataGroupingField;
        secondaryField?: MetadataGroupingField;
        strategy: MetadataGroupingStrategy;
        totalGroups: number;
        totalItems: number;
        groupedItems: number;
        ungroupedItems: number;
        processingTimeMs: number;
    };
}

/**
 * Extract metadata value from an item for a specific field
 */
export const extractMetadataValue = (
    item: BaseItemDto,
    field: MetadataGroupingField,
    customFieldName?: string
): string | string[] | number | null => {
    switch (field) {
        case MetadataGroupingField.Genre:
            return item.Genres || null;

        case MetadataGroupingField.Year:
            return item.ProductionYear || null;

        case MetadataGroupingField.Studio:
            return item.Studios?.map(s => s.Name).filter((name): name is string => Boolean(name)) || null;

        case MetadataGroupingField.Series:
            return item.SeriesName || item.ParentIndexNumber ? `${item.SeriesName} S${item.ParentIndexNumber}` : item.SeriesName || null;

        case MetadataGroupingField.Director:
            return item.People?.filter(p => p.Type === 'Director').map(p => p.Name).filter((name): name is string => Boolean(name)) || null;

        case MetadataGroupingField.Actor:
            return item.People?.filter(p => p.Type === 'Actor').map(p => p.Name).filter((name): name is string => Boolean(name)) || null;

        case MetadataGroupingField.Writer:
            return item.People?.filter(p => p.Type === 'Writer').map(p => p.Name).filter((name): name is string => Boolean(name)) || null;

        case MetadataGroupingField.Producer:
            return item.People?.filter(p => p.Type === 'Producer').map(p => p.Name).filter((name): name is string => Boolean(name)) || null;

        case MetadataGroupingField.Rating:
            return item.OfficialRating || null;

        case MetadataGroupingField.CommunityRating:
            // Round to nearest half-star for grouping
            return item.CommunityRating ? Math.round(item.CommunityRating * 2) / 2 : null;

        case MetadataGroupingField.Tags:
            return item.Tags || null;

        case MetadataGroupingField.MediaType:
            return item.MediaType || null;

        case MetadataGroupingField.ContentType:
            return item.ChannelType || item.Type || null;

        case MetadataGroupingField.Container:
            return item.Container || null;

        case MetadataGroupingField.Custom: {
            // Handle custom fields from NFO files
            const customItem = item as Record<string, unknown>;
            if (customFieldName && customItem[customFieldName]) {
                return customItem[customFieldName] as string | string[] | number;
            }
            return null;
        }

        default:
            return null;
    }
};

/**
 * Create a display name for a metadata value
 */
export const createMetadataDisplayName = (
    field: MetadataGroupingField,
    value: string | string[] | number,
    customFieldName?: string
): string => {
    if (value === null || value === undefined) {
        return 'Unknown';
    }

    // Handle array values
    if (Array.isArray(value)) {
        if (value.length === 0) return 'Unknown';
        if (value.length === 1) return value[0];
        if (value.length <= 3) return value.join(', ');
        return `${value[0]} & ${value.length - 1} others`;
    }

    switch (field) {
        case MetadataGroupingField.Year:
            return `${value}`;

        case MetadataGroupingField.CommunityRating: {
            const rating = value as number;
            const stars = '★'.repeat(Math.floor(rating)) + (rating % 1 ? '½' : '');
            return `${stars} (${rating})`;
        }

        case MetadataGroupingField.Rating:
            return `Rated ${value}`;

        case MetadataGroupingField.Custom:
            return customFieldName ? `${customFieldName}: ${value}` : String(value);

        default:
            return String(value);
    }
};

/**
 * Generate a unique group ID for metadata values
 */
export const generateGroupId = (
    primaryField: MetadataGroupingField,
    primaryValue: unknown,
    secondaryField?: MetadataGroupingField,
    secondaryValue?: unknown
): string => {
    const normalizeValue = (val: unknown): string => {
        if (Array.isArray(val)) {
            return [...val].sort().join('|');
        }
        return String(val || 'unknown').toLowerCase().replace(/\s+/g, '_');
    };

    const primaryId = `${primaryField}:${normalizeValue(primaryValue)}`;

    if (secondaryField && secondaryValue !== undefined) {
        return `${primaryId}__${secondaryField}:${normalizeValue(secondaryValue)}`;
    }

    return primaryId;
};

/**
 * Get the representative item for a metadata group
 */
export const getRepresentativeItem = (group: MetadataGroup): BaseItemDto | null => {
    if (group.items.length === 0) return null;
    if (group.items.length === 1) return group.items[0];

    // Prefer items with better metadata completeness
    const scoredItems = group.items.map(item => {
        let score = 0;

        // Prefer items with images
        const itemWithImage = item as Record<string, unknown>;
        if (itemWithImage.HasPrimaryImage) score += 10;
        if (item.BackdropImageTags?.length) score += 5;

        // Prefer items with better ratings
        if (item.CommunityRating) score += item.CommunityRating;

        // Prefer items with more complete metadata
        if (item.Overview) score += 3;
        if (item.Genres?.length) score += 2;
        if (item.People?.length) score += 1;

        // Prefer more recent items
        if (item.ProductionYear) {
            score += Math.max(0, (item.ProductionYear - 1900) / 100);
        }

        return { item, score };
    });

    // Sort by score and return the best item
    scoredItems.sort((a, b) => b.score - a.score);
    return scoredItems[0].item;
};

/**
 * Group items by a single metadata field
 */
export const groupByMetadataField = (
    items: BaseItemDto[],
    field: MetadataGroupingField,
    options: Partial<MetadataGroupingOptions> = {}
): Map<string, BaseItemDto[]> => {
    const groups = new Map<string, BaseItemDto[]>();
    const customFieldName = options.customFieldName;

    for (const item of items) {
        const value = extractMetadataValue(item, field, customFieldName);

        if (value === null) {
            if (options.includeMissingMetadata) {
                const unknownKey = 'unknown';
                if (!groups.has(unknownKey)) {
                    groups.set(unknownKey, []);
                }
                groups.get(unknownKey)!.push(item);
            }
            continue;
        }

        // Handle array values (like genres, people)
        if (Array.isArray(value)) {
            for (const val of value) {
                const key = String(val).toLowerCase();
                if (!groups.has(key)) {
                    groups.set(key, []);
                }
                groups.get(key)!.push(item);
            }
        } else {
            const key = String(value).toLowerCase();
            if (!groups.has(key)) {
                groups.set(key, []);
            }
            groups.get(key)!.push(item);
        }
    }

    return groups;
};

/**
 * Apply size filtering to groups
 */
export const filterGroupsBySize = (
    groups: Map<string, BaseItemDto[]>,
    minSize: number = 2,
    maxSize: number = 50
): { validGroups: Map<string, BaseItemDto[]>; rejected: BaseItemDto[] } => {
    const validGroups = new Map<string, BaseItemDto[]>();
    const rejected: BaseItemDto[] = [];

    for (const [key, items] of groups) {
        if (items.length >= minSize && items.length <= maxSize) {
            validGroups.set(key, items);
        } else {
            rejected.push(...items);
        }
    }

    return { validGroups, rejected };
};

/**
 * Create metadata groups with proper structure
 */
export const createMetadataGroups = (
    groupedItems: Map<string, BaseItemDto[]>,
    primaryField: MetadataGroupingField,
    customFieldName?: string
): MetadataGroup[] => {
    const groups: MetadataGroup[] = [];

    for (const [, items] of groupedItems) {
        if (items.length === 0) continue;

        const firstItem = items[0];
        const metadataValue = extractMetadataValue(firstItem, primaryField, customFieldName);

        const group: MetadataGroup = {
            id: generateGroupId(primaryField, metadataValue),
            name: createMetadataDisplayName(primaryField, metadataValue || '', customFieldName),
            items,
            metadata: {
                [primaryField]: metadataValue
            },
            groupValue: String(metadataValue || ''),
            representative: getRepresentativeItem({
                id: '',
                name: '',
                items,
                metadata: {},
                groupValue: ''
            }) || undefined
        };

        groups.push(group);
    }

    // Sort groups by name for consistent ordering
    groups.sort((a, b) => a.name.localeCompare(b.name));

    return groups;
};

/**
 * Detect available metadata fields from a set of items
 */
export const detectAvailableMetadataFields = (items: BaseItemDto[]): MetadataGroupingField[] => {
    const fields = new Set<MetadataGroupingField>();

    // Always available
    fields.add(MetadataGroupingField.TitleSimilarity);

    for (const item of items.slice(0, 50)) { // Sample first 50 items for performance
        if (item.Genres?.length) fields.add(MetadataGroupingField.Genre);
        if (item.ProductionYear) fields.add(MetadataGroupingField.Year);
        if (item.Studios?.length) fields.add(MetadataGroupingField.Studio);
        if (item.SeriesName) fields.add(MetadataGroupingField.Series);
        if (item.OfficialRating) fields.add(MetadataGroupingField.Rating);
        if (item.CommunityRating) fields.add(MetadataGroupingField.CommunityRating);
        if (item.Tags?.length) fields.add(MetadataGroupingField.Tags);
        if (item.MediaType) fields.add(MetadataGroupingField.MediaType);
        if (item.Container) fields.add(MetadataGroupingField.Container);

        // Check for people
        if (item.People?.some(p => p.Type === 'Director')) fields.add(MetadataGroupingField.Director);
        if (item.People?.some(p => p.Type === 'Actor')) fields.add(MetadataGroupingField.Actor);
        if (item.People?.some(p => p.Type === 'Writer')) fields.add(MetadataGroupingField.Writer);
        if (item.People?.some(p => p.Type === 'Producer')) fields.add(MetadataGroupingField.Producer);
    }

    return Array.from(fields).sort((a, b) => a.localeCompare(b));
};

/**
 * Main function to group items by metadata
 */
export const groupItemsByMetadata = (
    items: BaseItemDto[],
    options: MetadataGroupingOptions
): MetadataGroupingResult => {
    const startTime = performance.now();

    // Filter out null/undefined items
    const validItems = items.filter((item): item is BaseItemDto => item != null);

    // Primary grouping
    const primaryGroups = groupByMetadataField(validItems, options.primaryField, options);
    const { validGroups, rejected } = filterGroupsBySize(
        primaryGroups,
        options.minGroupSize,
        options.maxGroupSize
    );

    let finalGroups: MetadataGroup[];
    const ungrouped = rejected;

    if (options.strategy === MetadataGroupingStrategy.Hierarchical && options.secondaryField) {
        // Apply secondary grouping within each primary group
        finalGroups = [];

        for (const [primaryKey, primaryItems] of validGroups) {
            if (primaryItems.length <= (options.maxGroupSize || 50)) {
                // Group is small enough, apply secondary grouping
                const secondaryGroups = groupByMetadataField(primaryItems, options.secondaryField, options);
                const { validGroups: validSecondary } = filterGroupsBySize(
                    secondaryGroups,
                    options.minGroupSize,
                    options.maxGroupSize
                );

                const subgroups = createMetadataGroups(validSecondary, options.secondaryField, options.customFieldName);

                if (subgroups.length > 0) {
                    const primaryValue = extractMetadataValue(primaryItems[0], options.primaryField, options.customFieldName);
                    const primaryGroup: MetadataGroup = {
                        id: generateGroupId(options.primaryField, primaryValue),
                        name: createMetadataDisplayName(options.primaryField, primaryValue || '', options.customFieldName),
                        items: primaryItems,
                        metadata: { [options.primaryField]: primaryValue },
                        groupValue: String(primaryValue || ''),
                        representative: getRepresentativeItem({
                            id: '',
                            name: '',
                            items: primaryItems,
                            metadata: {},
                            groupValue: ''
                        }) || undefined,
                        subgroups
                    };
                    finalGroups.push(primaryGroup);
                } else {
                    // No valid subgroups, treat as regular group
                    finalGroups.push(...createMetadataGroups(new Map([[primaryKey, primaryItems]]), options.primaryField, options.customFieldName));
                }
            } else {
                // Group is too large, keep as is
                finalGroups.push(...createMetadataGroups(new Map([[primaryKey, primaryItems]]), options.primaryField, options.customFieldName));
            }
        }
    } else {
        // Single-level grouping
        finalGroups = createMetadataGroups(validGroups, options.primaryField, options.customFieldName);
    }

    const endTime = performance.now();
    const processingTimeMs = endTime - startTime;

    return {
        groups: finalGroups,
        ungrouped,
        metadata: {
            primaryField: options.primaryField,
            secondaryField: options.secondaryField,
            strategy: options.strategy,
            totalGroups: finalGroups.length,
            totalItems: items.length,
            groupedItems: finalGroups.reduce((sum, group) => sum + group.items.length, 0),
            ungroupedItems: ungrouped.length,
            processingTimeMs
        }
    };
};

/**
 * Get a human-readable label for a metadata field
 */
export const getMetadataFieldLabel = (field: MetadataGroupingField): string => {
    switch (field) {
        case MetadataGroupingField.Genre: return 'Genre';
        case MetadataGroupingField.Year: return 'Year';
        case MetadataGroupingField.Studio: return 'Studio';
        case MetadataGroupingField.Series: return 'Series';
        case MetadataGroupingField.Director: return 'Director';
        case MetadataGroupingField.Actor: return 'Actor';
        case MetadataGroupingField.Writer: return 'Writer';
        case MetadataGroupingField.Producer: return 'Producer';
        case MetadataGroupingField.Rating: return 'Rating';
        case MetadataGroupingField.CommunityRating: return 'User Rating';
        case MetadataGroupingField.Tags: return 'Tags';
        case MetadataGroupingField.MediaType: return 'Media Type';
        case MetadataGroupingField.ContentType: return 'Content Type';
        case MetadataGroupingField.Container: return 'Format';
        case MetadataGroupingField.TitleSimilarity: return 'Title Similarity';
        case MetadataGroupingField.Custom: return 'Custom Field';
        default: return field;
    }
};

/**
 * Get a description for a metadata field
 */
export const getMetadataFieldDescription = (field: MetadataGroupingField): string => {
    switch (field) {
        case MetadataGroupingField.Genre: return 'Group by movie/show genres';
        case MetadataGroupingField.Year: return 'Group by production year';
        case MetadataGroupingField.Studio: return 'Group by production studio';
        case MetadataGroupingField.Series: return 'Group by TV series';
        case MetadataGroupingField.Director: return 'Group by director';
        case MetadataGroupingField.Actor: return 'Group by main actors';
        case MetadataGroupingField.Writer: return 'Group by writers';
        case MetadataGroupingField.Producer: return 'Group by producers';
        case MetadataGroupingField.Rating: return 'Group by content rating (G, PG, R, etc.)';
        case MetadataGroupingField.CommunityRating: return 'Group by user ratings';
        case MetadataGroupingField.Tags: return 'Group by custom tags';
        case MetadataGroupingField.MediaType: return 'Group by media type (Video, Audio, etc.)';
        case MetadataGroupingField.ContentType: return 'Group by content type';
        case MetadataGroupingField.Container: return 'Group by file format (MP4, MKV, etc.)';
        case MetadataGroupingField.TitleSimilarity: return 'Group by similar titles';
        case MetadataGroupingField.Custom: return 'Group by custom metadata field';
        default: return '';
    }
};

