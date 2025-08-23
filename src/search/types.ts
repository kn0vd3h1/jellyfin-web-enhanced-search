import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import { CardOptions } from 'types/cardOptions';
import { TitleGroup, GroupingStrategy } from '../../../../utils/titleGrouping';
import {
    MetadataGroup,
    MetadataGroupingField,
    MetadataGroupingStrategy,
    MetadataGroupingOptions
} from '../../../../utils/metadataGrouping';

export interface Section {
    title: string
    items: BaseItemDto[];
    cardOptions?: CardOptions;
}

export interface GroupedSection extends Section {
    /** Groups of similar items within this section (title-based) */
    groups?: TitleGroup[];
    /** Metadata-based groups within this section */
    metadataGroups?: MetadataGroup[];
    /** Items that couldn't be grouped */
    ungrouped?: BaseItemDto[];
    /** Grouping metadata */
    groupingMetadata?: {
        strategy: GroupingStrategy;
        totalGroups: number;
        groupedItemCount: number;
        ungroupedItemCount: number;
        processingTimeMs: number;
    };
    /** Metadata grouping metadata */
    metadataGroupingMetadata?: {
        primaryField: MetadataGroupingField;
        secondaryField?: MetadataGroupingField;
        strategy: MetadataGroupingStrategy;
        totalGroups: number;
        groupedItems: number;
        ungroupedItems: number;
        processingTimeMs: number;
    };
}

export interface SearchGroupingOptions {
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

/**
 * Grouping mode - determines which type of grouping to use
 */
export enum GroupingMode {
    /** No grouping */
    None = 'none',
    /** Title-based grouping only */
    TitleOnly = 'title',
    /** Metadata-based grouping only */
    MetadataOnly = 'metadata',
    /** Both title and metadata grouping */
    Mixed = 'mixed'
}
