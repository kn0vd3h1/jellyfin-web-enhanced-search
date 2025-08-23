import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import {
    type TitleMatchConfig,
    type TitleGroup,
    type TitleGroupMetadata,
    DEFAULT_TITLE_MATCH_CONFIG,
    compareTitle,
    extractBaseTitle,
    extractTitle,
    normalizeTitle
} from './titleMatching';

// Re-export TitleGroup and TitleGroupMetadata for external use
export type { TitleGroup, TitleGroupMetadata } from './titleMatching';

/**
 * Strategies for grouping similar titles.
 */
export enum GroupingStrategy {
    /** Strict matching - high similarity required */
    Strict = 'strict',
    /** Moderate matching - balanced approach */
    Moderate = 'moderate',
    /** Loose matching - more permissive grouping */
    Loose = 'loose'
}

/**
 * Configuration for title grouping operations.
 */
export interface TitleGroupingConfig extends TitleMatchConfig {
    /** Grouping strategy to use */
    strategy: GroupingStrategy;
    /** Minimum group size to include in results */
    minGroupSize: number;
    /** Maximum group size before splitting */
    maxGroupSize: number;
    /** Whether to prefer grouping by base titles for sequels */
    preferBaseTitleGrouping: boolean;
}

/**
 * Performance optimization settings for large datasets.
 */
export interface GroupingPerformanceConfig {
    /** Use sampling for datasets larger than this size */
    samplingThreshold: number;
    /** Sample ratio when using sampling (0.1 = 10%) */
    sampleRatio: number;
    /** Maximum number of comparisons before using heuristics */
    maxComparisons: number;
    /** Use clustering algorithms for very large datasets */
    useClusteringThreshold: number;
}

/**
 * Result of a grouping operation with performance metrics.
 */
export interface GroupingResult {
    /** Groups of similar titles */
    groups: TitleGroup[];
    /** Items that couldn't be grouped */
    ungrouped: BaseItemDto[];
    /** Performance metrics */
    metrics: {
        totalItems: number;
        groupedItems: number;
        ungroupedItems: number;
        totalGroups: number;
        processingTimeMs: number;
        comparisons: number;
        usedSampling: boolean;
    };
}

/**
 * Default configuration for different grouping strategies.
 */
const STRATEGY_CONFIGS: Record<GroupingStrategy, Partial<TitleGroupingConfig>> = {
    [GroupingStrategy.Strict]: {
        threshold: 85,
        ignoreArticles: true,
        detectSequels: true,
        maxLengthRatio: 2.0,
        minGroupSize: 2,
        maxGroupSize: 20,
        preferBaseTitleGrouping: true
    },
    [GroupingStrategy.Moderate]: {
        threshold: 70,
        ignoreArticles: true,
        detectSequels: true,
        maxLengthRatio: 3.0,
        minGroupSize: 2,
        maxGroupSize: 15,
        preferBaseTitleGrouping: true
    },
    [GroupingStrategy.Loose]: {
        threshold: 60,
        ignoreArticles: true,
        detectSequels: true,
        maxLengthRatio: 4.0,
        minGroupSize: 2,
        maxGroupSize: 10,
        preferBaseTitleGrouping: false
    }
};

/**
 * Default performance configuration.
 */
const DEFAULT_PERFORMANCE_CONFIG: GroupingPerformanceConfig = {
    samplingThreshold: 500,
    sampleRatio: 0.2,
    maxComparisons: 10000,
    useClusteringThreshold: 1000
};

/**
 * Gets the configuration for a specific grouping strategy.
 * @param strategy The grouping strategy.
 * @param overrides Optional configuration overrides.
 * @returns Complete configuration object.
 */
export function getStrategyConfig(
    strategy: GroupingStrategy,
    overrides: Partial<TitleGroupingConfig> = {}
): TitleGroupingConfig {
    const baseConfig = {
        ...DEFAULT_TITLE_MATCH_CONFIG,
        strategy,
        minGroupSize: 2,
        maxGroupSize: 15,
        preferBaseTitleGrouping: true
    };

    const strategyConfig = STRATEGY_CONFIGS[strategy] || {};

    return { ...baseConfig, ...strategyConfig, ...overrides };
}

/**
 * Creates a representative title for a group based on the most common or shortest title.
 * @param items Items in the group.
 * @returns Representative title for the group.
 */
function createGroupBaseTitle(items: BaseItemDto[]): string {
    if (!items.length) return '';

    const titles = items.map(extractTitle).filter(Boolean);
    if (!titles.length) return '';

    // For single item, return its title
    if (titles.length === 1) return normalizeTitle(titles[0]);

    // Find the shortest non-sequel title as the base
    const nonSequelTitles = titles.map(title => extractBaseTitle(title)).filter(Boolean);
    if (nonSequelTitles.length > 0) {
        // Return the shortest base title
        return nonSequelTitles.reduce((shortest, current) =>
            current.length < shortest.length ? current : shortest, nonSequelTitles[0]
        );
    }

    // Fallback to shortest title
    return normalizeTitle(titles.reduce((shortest, current) =>
        current.length < shortest.length ? current : shortest, titles[0]
    ));
}

/**
 * Calculates metadata for a title group.
 * @param items Items in the group.
 * @param allScores All similarity scores used in grouping.
 * @returns Group metadata.
 */
function calculateGroupMetadata(items: BaseItemDto[], allScores: number[]): TitleGroupMetadata {
    const baseTitle = createGroupBaseTitle(items);
    const titles = items.map(extractTitle);

    // Check if any titles appear to be sequels
    const hasSequels = titles.some(title => {
        const base = extractBaseTitle(title);
        return base !== normalizeTitle(title);
    });

    return {
        baseTitle,
        scores: allScores,
        hasSequels,
        count: items.length
    };
}

/**
 * Finds similar items for a given item and title.
 */
function findSimilarItemsForClustering(
    currentTitle: string,
    items: BaseItemDto[],
    startIndex: number,
    processed: Set<number>,
    config: TitleGroupingConfig
): { groupItems: BaseItemDto[]; groupScores: number[] } {
    const groupItems: BaseItemDto[] = [];
    const groupScores: number[] = [];

    for (let j = startIndex + 1; j < items.length; j++) {
        if (processed.has(j)) continue;

        const otherItem = items[j];
        const otherTitle = extractTitle(otherItem);
        if (!otherTitle) continue;

        const result = compareTitle(currentTitle, otherTitle, config);

        if (result.isMatch) {
            groupItems.push(otherItem);
            groupScores.push(result.score);
            processed.add(j);

            // Prevent groups from becoming too large
            if (groupItems.length >= config.maxGroupSize - 1) {
                break;
            }
        }
    }

    return { groupItems, groupScores };
}

/**
 * Groups items using a simple clustering approach for better performance.
 * @param items Items to group.
 * @param config Grouping configuration.
 * @returns Array of groups.
 */
function performSimpleClustering(
    items: BaseItemDto[],
    config: TitleGroupingConfig
): TitleGroup[] {
    const groups: TitleGroup[] = [];
    const processed = new Set<number>();

    for (let i = 0; i < items.length; i++) {
        if (processed.has(i)) continue;

        const currentItem = items[i];
        const currentTitle = extractTitle(currentItem);
        if (!currentTitle) continue;

        const { groupItems, groupScores } = findSimilarItemsForClustering(
            currentTitle, items, i, processed, config
        );

        const allGroupItems = [currentItem, ...groupItems];
        processed.add(i);

        // Only create group if it meets minimum size requirement
        if (allGroupItems.length >= config.minGroupSize) {
            const metadata = calculateGroupMetadata(allGroupItems, groupScores);
            groups.push({ items: allGroupItems, metadata });
        }
    }

    return groups;
}

/**
 * Performs optimized grouping using sampling for large datasets.
 * @param items Items to group.
 * @param config Grouping configuration.
 * @param perfConfig Performance configuration.
 * @returns Array of groups.
 */
function performSampledGrouping(
    items: BaseItemDto[],
    config: TitleGroupingConfig,
    perfConfig: GroupingPerformanceConfig
): TitleGroup[] {
    // Create a sample for initial clustering
    const sampleSize = Math.min(
        items.length,
        Math.floor(items.length * perfConfig.sampleRatio)
    );

    // Simple random sampling - fallback for older browsers
    const shuffled = [...items].sort(() => {
        // Use crypto if available, fallback to Math.random for older browsers
        if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
            const array = new Uint32Array(1);
            crypto.getRandomValues(array);
            return (array[0] / 0x100000000) - 0.5;
        }
        return Math.random() - 0.5;
    });
    const sample = shuffled.slice(0, sampleSize);

    // Perform clustering on sample
    const sampleGroups = performSimpleClustering(sample, config);

    // Assign remaining items to existing groups or create new ones
    const remainingItems = shuffled.slice(sampleSize);
    const groups = [...sampleGroups];

    for (const item of remainingItems) {
        const itemTitle = extractTitle(item);
        if (!itemTitle) continue;

        let bestGroup: TitleGroup | null = null;
        let bestScore = 0;

        // Find best matching group
        for (const group of groups) {
            const groupBaseTitle = group.metadata.baseTitle;
            const result = compareTitle(itemTitle, groupBaseTitle, config);

            if (result.isMatch && result.score > bestScore) {
                bestScore = result.score;
                bestGroup = group;
            }
        }

        if (bestGroup && bestGroup.items.length < config.maxGroupSize) {
            bestGroup.items.push(item);
            bestGroup.metadata.count++;
        }
    }

    return groups.filter(group => group.items.length >= config.minGroupSize);
}

/**
 * Groups items by title similarity using the specified strategy and configuration.
 * @param items Array of items to group.
 * @param strategy Grouping strategy to use.
 * @param configOverrides Optional configuration overrides.
 * @param perfConfigOverrides Optional performance configuration overrides.
 * @returns Grouping result with groups and performance metrics.
 */
export function groupItemsByTitle(
    items: BaseItemDto[],
    strategy: GroupingStrategy = GroupingStrategy.Moderate,
    configOverrides: Partial<TitleGroupingConfig> = {},
    perfConfigOverrides: Partial<GroupingPerformanceConfig> = {}
): GroupingResult {
    const startTime = performance.now();

    if (!items?.length) {
        return {
            groups: [],
            ungrouped: [],
            metrics: {
                totalItems: 0,
                groupedItems: 0,
                ungroupedItems: 0,
                totalGroups: 0,
                processingTimeMs: 0,
                comparisons: 0,
                usedSampling: false
            }
        };
    }

    const config = getStrategyConfig(strategy, configOverrides);
    const perfConfig = { ...DEFAULT_PERFORMANCE_CONFIG, ...perfConfigOverrides };

    // Filter items with valid titles
    const validItems = items.filter(item => extractTitle(item));

    let groups: TitleGroup[];
    let usedSampling = false;
    let estimatedComparisons = (validItems.length * (validItems.length - 1)) / 2;

    // Choose grouping method based on dataset size and performance config
    if (validItems.length > perfConfig.useClusteringThreshold
        || estimatedComparisons > perfConfig.maxComparisons) {
        groups = performSampledGrouping(validItems, config, perfConfig);
        usedSampling = true;
        estimatedComparisons = Math.floor(estimatedComparisons * perfConfig.sampleRatio);
    } else {
        groups = performSimpleClustering(validItems, config);
    }

    // Calculate ungrouped items
    const groupedItemIds = new Set(
        groups.flatMap(group => group.items.map(item => item.Id))
    );
    const ungrouped = items.filter(item => !groupedItemIds.has(item.Id));

    const endTime = performance.now();
    const processingTimeMs = endTime - startTime;

    const groupedItems = groups.reduce((sum, group) => sum + group.items.length, 0);

    return {
        groups,
        ungrouped,
        metrics: {
            totalItems: items.length,
            groupedItems,
            ungroupedItems: ungrouped.length,
            totalGroups: groups.length,
            processingTimeMs,
            comparisons: estimatedComparisons,
            usedSampling
        }
    };
}

/**
 * Groups items by base title, useful for grouping sequels and series.
 * @param items Array of items to group.
 * @param config Optional configuration overrides.
 * @returns Grouping result focused on base title similarity.
 */
export function groupItemsByBaseTitle(
    items: BaseItemDto[],
    config: Partial<TitleGroupingConfig> = {}
): GroupingResult {
    const finalConfig = getStrategyConfig(GroupingStrategy.Moderate, {
        preferBaseTitleGrouping: true,
        detectSequels: true,
        ...config
    });

    return groupItemsByTitle(items, GroupingStrategy.Moderate, finalConfig);
}

/**
 * Finds the most representative item in a group (usually the first/main entry).
 * @param group The title group.
 * @returns The most representative item from the group.
 */
export function getRepresentativeItem(group: TitleGroup): BaseItemDto | null {
    if (!group.items.length) return null;

    // If there are sequels, try to find the first one (without numbers)
    if (group.metadata.hasSequels) {
        const titles = group.items.map(item => ({
            item,
            title: extractTitle(item),
            baseTitle: extractBaseTitle(extractTitle(item))
        }));

        // Find item with title closest to base title (likely the first)
        const representative = titles.reduce((best, current) => {
            const currentDiff = Math.abs(current.title.length - current.baseTitle.length);
            const bestDiff = Math.abs(best.title.length - best.baseTitle.length);
            return currentDiff < bestDiff ? current : best;
        }, titles[0]);

        return representative.item;
    }

    // Otherwise, return the first item
    return group.items[0];
}

/**
 * Merges two title groups if they are similar enough.
 * @param group1 First group.
 * @param group2 Second group.
 * @param config Configuration for similarity checking.
 * @returns Merged group if similar enough, null otherwise.
 */
export function mergeGroupsIfSimilar(
    group1: TitleGroup,
    group2: TitleGroup,
    config: Partial<TitleGroupingConfig> = {}
): TitleGroup | null {
    const finalConfig = getStrategyConfig(GroupingStrategy.Moderate, config);

    const result = compareTitle(
        group1.metadata.baseTitle,
        group2.metadata.baseTitle,
        finalConfig
    );

    if (!result.isMatch) return null;

    // Check if merged group would exceed maximum size
    const totalSize = group1.items.length + group2.items.length;
    if (totalSize > finalConfig.maxGroupSize) return null;

    // Merge the groups
    const mergedItems = [...group1.items, ...group2.items];
    const mergedScores = [...group1.metadata.scores, ...group2.metadata.scores, result.score];
    const metadata = calculateGroupMetadata(mergedItems, mergedScores);

    return {
        items: mergedItems,
        metadata
    };
}
