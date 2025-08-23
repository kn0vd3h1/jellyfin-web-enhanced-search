import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import { CardOptions } from 'types/cardOptions';
import { Section, GroupedSection, SearchGroupingOptions } from '../types';
import { groupItemsByTitle, getRepresentativeItem, GroupingStrategy } from '../../../../../utils/titleGrouping';
import { MetadataGroupingField, MetadataGroupingStrategy } from '../../../../../utils/metadataGrouping';

/**
 * Default grouping options for search sections.
 */
export const DEFAULT_SECTION_GROUPING_OPTIONS: Required<SearchGroupingOptions> = {
    enabled: false,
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

/**
 * Applies grouping to a standard search section and returns a grouped section.
 * @param section The section to apply grouping to
 * @param options Grouping configuration options
 * @returns GroupedSection with grouping applied
 */
export function applyGroupingToSection(
    section: Section,
    options: Partial<SearchGroupingOptions> = {}
): GroupedSection {
    const finalOptions = { ...DEFAULT_SECTION_GROUPING_OPTIONS, ...options };

    // If grouping is disabled, return as ungrouped section
    if (!finalOptions.enabled) {
        return {
            ...section,
            groups: [],
            ungrouped: section.items,
            groupingMetadata: {
                strategy: finalOptions.strategy,
                totalGroups: 0,
                groupedItemCount: 0,
                ungroupedItemCount: section.items.length,
                processingTimeMs: 0
            }
        };
    }

    // Skip grouping for sections with too few items
    if (section.items.length < finalOptions.minGroupSize) {
        return {
            ...section,
            groups: [],
            ungrouped: section.items,
            groupingMetadata: {
                strategy: finalOptions.strategy,
                totalGroups: 0,
                groupedItemCount: 0,
                ungroupedItemCount: section.items.length,
                processingTimeMs: 0
            }
        };
    }

    // Apply grouping
    const groupingResult = groupItemsByTitle(
        section.items,
        finalOptions.strategy,
        {
            minGroupSize: finalOptions.minGroupSize,
            maxGroupSize: finalOptions.maxGroupSize
        }
    );

    let processedItems = section.items;
    let groups = groupingResult.groups;

    // If using representatives, modify the items list
    if (finalOptions.useRepresentatives && groups.length > 0) {
        const representatives = groups
            .map(group => getRepresentativeItem(group))
            .filter((item): item is BaseItemDto => item !== null);

        processedItems = [
            ...representatives,
            ...(finalOptions.showUngrouped ? groupingResult.ungrouped : [])
        ];

        // Clear groups since we're showing representatives in items
        groups = [];
    }

    return {
        ...section,
        items: finalOptions.useRepresentatives ? processedItems : section.items,
        groups: finalOptions.useRepresentatives ? [] : groups,
        ungrouped: finalOptions.showUngrouped ? groupingResult.ungrouped : [],
        groupingMetadata: {
            strategy: finalOptions.strategy,
            totalGroups: groupingResult.metrics.totalGroups,
            groupedItemCount: groupingResult.metrics.groupedItems,
            ungroupedItemCount: groupingResult.metrics.ungroupedItems,
            processingTimeMs: groupingResult.metrics.processingTimeMs
        }
    };
}

/**
 * Creates a grouped section with optional grouping applied.
 * This is a convenience function that combines section creation with grouping.
 * @param title Section title
 * @param items Items for the section
 * @param cardOptions Card display options
 * @param groupingOptions Grouping configuration
 * @returns GroupedSection with optional grouping applied
 */
export function createGroupedSection(
    title: string,
    items: BaseItemDto[],
    cardOptions?: CardOptions,
    groupingOptions?: Partial<SearchGroupingOptions>
): GroupedSection {
    const baseSection: Section = {
        title,
        items,
        cardOptions
    };

    return applyGroupingToSection(baseSection, groupingOptions);
}

/**
 * Applies grouping to an array of sections.
 * @param sections Array of sections to process
 * @param options Grouping configuration options
 * @returns Array of GroupedSections
 */
export function applyGroupingToSections(
    sections: Section[],
    options: Partial<SearchGroupingOptions> = {}
): GroupedSection[] {
    return sections.map(section => applyGroupingToSection(section, options));
}

/**
 * Checks if a section benefits from grouping based on content analysis.
 * @param section The section to analyze
 * @param minGroupSize Minimum group size threshold
 * @returns Whether grouping would be beneficial for this section
 */
export function shouldApplyGrouping(
    section: Section,
    minGroupSize: number = 2
): boolean {
    // Must have enough items to potentially form groups
    if (section.items.length < minGroupSize * 2) {
        return false;
    }

    // Skip grouping for certain section types that don't benefit
    const skipGroupingTypes = ['People', 'Artists', 'Programs', 'Channels'];
    if (skipGroupingTypes.includes(section.title)) {
        return false;
    }

    return true;
}

/**
 * Gets the total count of items in a grouped section (groups + ungrouped).
 * @param section The grouped section
 * @returns Total item count
 */
export function getTotalItemCount(section: GroupedSection): number {
    const groupedCount = section.groups?.reduce((sum, group) => sum + group.items.length, 0) || 0;
    const ungroupedCount = section.ungrouped?.length || 0;
    return groupedCount + ungroupedCount;
}

/**
 * Gets a flat array of all items from a grouped section.
 * @param section The grouped section
 * @returns Flat array of all items
 */
export function getFlatItemsList(section: GroupedSection): BaseItemDto[] {
    const groupedItems = section.groups?.flatMap(group => group.items) || [];
    const ungroupedItems = section.ungrouped || [];
    return [...groupedItems, ...ungroupedItems].filter((item): item is BaseItemDto => item !== null);
}

/**
 * Converts a GroupedSection back to a standard Section for backward compatibility.
 * @param groupedSection The grouped section to convert
 * @returns Standard section with all items flattened
 */
export function flattenGroupedSection(groupedSection: GroupedSection): Section {
    return {
        title: groupedSection.title,
        items: getFlatItemsList(groupedSection),
        cardOptions: groupedSection.cardOptions
    };
}
