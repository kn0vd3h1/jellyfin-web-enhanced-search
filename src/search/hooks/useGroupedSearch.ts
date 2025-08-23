import { useMemo } from 'react';
import { UseQueryResult } from '@tanstack/react-query';
import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import { CollectionType } from '@jellyfin/sdk/lib/generated-client/models/collection-type';
import { useSearchItems } from '../api/useSearchItems';
import { GroupedSection, SearchGroupingOptions, GroupingMode } from '../types';
import { groupItemsByTitle, GroupingStrategy, getRepresentativeItem } from '../../../../../utils/titleGrouping';
import {
    groupItemsByMetadata,
    MetadataGroupingField,
    MetadataGroupingStrategy,
    detectAvailableMetadataFields
} from '../../../../../utils/metadataGrouping';

/**
 * Default grouping options for search results.
 */
const DEFAULT_GROUPING_OPTIONS: SearchGroupingOptions = {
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

/**
 * Enhanced search hook that provides grouping capabilities on top of existing search functionality.
 * This hook wraps the existing useSearchItems hook and applies title-based grouping to the results.
 *
 * @param parentId Optional parent collection ID
 * @param collectionType Type of collection being searched
 * @param searchTerm Search query string
 * @param groupingOptions Configuration for grouping behavior
 * @returns Query result with grouped search sections
 */
export const useGroupedSearch = (
    parentId?: string,
    collectionType?: CollectionType,
    searchTerm?: string,
    groupingOptions: Partial<SearchGroupingOptions> = {}
): UseQueryResult<GroupedSection[], Error> => {
    // Use the existing search hook for base functionality
    const baseSearchResult = useSearchItems(parentId, collectionType, searchTerm);

    // Merge with default options
    const finalOptions = useMemo(() => ({
        ...DEFAULT_GROUPING_OPTIONS,
        ...groupingOptions
    }), [groupingOptions]);

    // Transform the results to include grouping
    const transformedData = useMemo(() => {
        if (!baseSearchResult.data || !finalOptions.enabled) {
            // Return original data as GroupedSection format when grouping is disabled
            return baseSearchResult.data?.map(section => ({
                ...section,
                groups: undefined,
                metadataGroups: undefined,
                ungrouped: undefined,
                groupingMetadata: undefined,
                metadataGroupingMetadata: undefined
            } as GroupedSection));
        }

        return baseSearchResult.data.map(section => {
            // Filter out null/undefined items
            const validItems = section.items.filter((item): item is BaseItemDto => item !== null);

            // Skip grouping for sections with too few items
            if (validItems.length < (finalOptions.minGroupSize || 2)) {
                return {
                    ...section,
                    groups: [],
                    metadataGroups: [],
                    ungrouped: validItems,
                    groupingMetadata: {
                        strategy: finalOptions.strategy,
                        totalGroups: 0,
                        groupedItemCount: 0,
                        ungroupedItemCount: validItems.length,
                        processingTimeMs: 0
                    }
                } as GroupedSection;
            }

            let titleGroups: any[] = [];
            let metadataGroups: any[] = [];
            let ungrouped: BaseItemDto[] = [];
            let titleGroupingMetadata: any;
            let metadataGroupingMetadata: any;

            // Determine grouping mode
            const isMetadataGroupingEnabled = finalOptions.metadataGrouping?.enabled;
            const isTitleGroupingEnabled = !isMetadataGroupingEnabled;

            if (isMetadataGroupingEnabled && finalOptions.metadataGrouping) {
                // Apply metadata-based grouping
                const metadataOptions = {
                    primaryField: finalOptions.metadataGrouping.primaryField,
                    secondaryField: finalOptions.metadataGrouping.secondaryField,
                    strategy: finalOptions.metadataGrouping.strategy,
                    minGroupSize: finalOptions.minGroupSize || 2,
                    maxGroupSize: finalOptions.maxGroupSize || 15,
                    includeMissingMetadata: true,
                    customFieldName: finalOptions.metadataGrouping.customFieldName
                };

                const metadataResult = groupItemsByMetadata(validItems, metadataOptions);
                metadataGroups = metadataResult.groups;
                ungrouped = metadataResult.ungrouped;
                metadataGroupingMetadata = metadataResult.metadata;

                // If using representatives for metadata groups, extract them
                if (finalOptions.useRepresentatives && metadataGroups.length > 0) {
                    const representatives = metadataGroups
                        .map(group => group.representative)
                        .filter((item): item is BaseItemDto => item !== null);

                    // Update section items to show only representatives + ungrouped
                    validItems.splice(0, validItems.length, ...representatives, ...ungrouped);
                    metadataGroups = []; // Clear groups when using representatives
                }
            } else {
                // Apply title-based grouping (existing logic)
                const titleResult = groupItemsByTitle(
                    validItems,
                    finalOptions.strategy,
                    {
                        minGroupSize: finalOptions.minGroupSize,
                        maxGroupSize: finalOptions.maxGroupSize
                    }
                );

                titleGroups = titleResult.groups;
                ungrouped = titleResult.ungrouped;
                titleGroupingMetadata = {
                    strategy: finalOptions.strategy,
                    totalGroups: titleResult.metrics.totalGroups,
                    groupedItemCount: titleResult.metrics.groupedItems,
                    ungroupedItemCount: titleResult.metrics.ungroupedItems,
                    processingTimeMs: titleResult.metrics.processingTimeMs
                };

                // If using representatives for title groups, extract them
                if (finalOptions.useRepresentatives && titleGroups.length > 0) {
                    const representatives = titleGroups
                        .map(group => getRepresentativeItem(group))
                        .filter((item): item is BaseItemDto => item !== null);

                    // Update section items to show only representatives + ungrouped
                    validItems.splice(0, validItems.length, ...representatives, ...ungrouped);
                    titleGroups = []; // Clear groups when using representatives
                }
            }

            const groupedSection: GroupedSection = {
                ...section,
                items: validItems,
                groups: isTitleGroupingEnabled && !finalOptions.useRepresentatives ? titleGroups : [],
                metadataGroups: isMetadataGroupingEnabled && !finalOptions.useRepresentatives ? metadataGroups : [],
                ungrouped: finalOptions.showUngrouped ? ungrouped : [],
                groupingMetadata: titleGroupingMetadata,
                metadataGroupingMetadata: metadataGroupingMetadata
            };

            return groupedSection;
        });
    }, [baseSearchResult.data, finalOptions]);

    // Return the same structure as the base hook but with transformed data
    return {
        ...baseSearchResult,
        data: transformedData || undefined
    } as UseQueryResult<GroupedSection[], Error>;
};

/**
 * Hook that provides ungrouped search results (backward compatibility).
 * This is identical to the original useSearchItems but typed for consistency.
 *
 * @param parentId Optional parent collection ID
 * @param collectionType Type of collection being searched
 * @param searchTerm Search query string
 * @returns Query result with standard search sections
 */
export const useUngroupedSearch = (
    parentId?: string,
    collectionType?: CollectionType,
    searchTerm?: string
) => {
    return useGroupedSearch(parentId, collectionType, searchTerm, { enabled: false });
};

/**
 * Hook that provides strictly grouped search results with representatives only.
 * Groups similar items and shows only the representative item from each group.
 *
 * @param parentId Optional parent collection ID
 * @param collectionType Type of collection being searched
 * @param searchTerm Search query string
 * @param strategy Grouping strategy to use
 * @returns Query result with representative items only
 */
export const useRepresentativeSearch = (
    parentId?: string,
    collectionType?: CollectionType,
    searchTerm?: string,
    strategy: GroupingStrategy = GroupingStrategy.Moderate
) => {
    return useGroupedSearch(parentId, collectionType, searchTerm, {
        enabled: true,
        strategy,
        useRepresentatives: true,
        showUngrouped: true
    });
};

/**
 * Hook that provides metadata-based search grouping.
 * Groups items by specified metadata fields.
 *
 * @param parentId Optional parent collection ID
 * @param collectionType Type of collection being searched
 * @param searchTerm Search query string
 * @param primaryField Primary metadata field to group by
 * @param secondaryField Optional secondary field for hierarchical grouping
 * @param strategy Metadata grouping strategy
 * @returns Query result with metadata-based groups
 */
export const useMetadataGroupedSearch = (
    parentId?: string,
    collectionType?: CollectionType,
    searchTerm?: string,
    primaryField: MetadataGroupingField = MetadataGroupingField.Genre,
    secondaryField?: MetadataGroupingField,
    strategy: MetadataGroupingStrategy = MetadataGroupingStrategy.Single
) => {
    return useGroupedSearch(parentId, collectionType, searchTerm, {
        enabled: true,
        strategy: GroupingStrategy.Moderate, // Not used for metadata grouping
        showUngrouped: true,
        useRepresentatives: false,
        metadataGrouping: {
            enabled: true,
            primaryField,
            secondaryField,
            strategy
        }
    });
};

/**
 * Hook to detect available metadata fields from search results.
 * Analyzes the search results to determine which metadata fields have sufficient data for grouping.
 *
 * @param parentId Optional parent collection ID
 * @param collectionType Type of collection being searched
 * @param searchTerm Search query string
 * @returns Available metadata fields
 */
export const useAvailableMetadataFields = (
    parentId?: string,
    collectionType?: CollectionType,
    searchTerm?: string
) => {
    const baseSearchResult = useSearchItems(parentId, collectionType, searchTerm);

    return useMemo(() => {
        if (!baseSearchResult.data) return [];

        // Flatten all items from all sections
        const allItems = baseSearchResult.data.flatMap(section =>
            section.items.filter((item): item is BaseItemDto => item !== null)
        );

        return detectAvailableMetadataFields(allItems);
    }, [baseSearchResult.data]);
};
