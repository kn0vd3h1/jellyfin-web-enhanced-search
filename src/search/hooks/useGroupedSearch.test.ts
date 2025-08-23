import React from 'react';
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import {
    useGroupedSearch,
    useUngroupedSearch,
    useRepresentativeSearch,
    useMetadataGroupedSearch,
    useAvailableMetadataFields
} from './useGroupedSearch';
import { CollectionType } from '@jellyfin/sdk/lib/generated-client/models/collection-type';
import { GroupingStrategy } from '../../../../../utils/titleGrouping';
import { MetadataGroupingField, MetadataGroupingStrategy } from '../../../../../utils/metadataGrouping';
import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';

// Mock the base search hook
vi.mock('../api/useSearchItems', () => ({
    useSearchItems: vi.fn()
}));

// Mock utility functions
vi.mock('../../../../../utils/titleGrouping', () => ({
    groupItemsByTitle: vi.fn(),
    getRepresentativeItem: vi.fn(),
    GroupingStrategy: {
        Strict: 'strict',
        Moderate: 'moderate',
        Loose: 'loose'
    }
}));

vi.mock('../../../../../utils/metadataGrouping', () => ({
    groupItemsByMetadata: vi.fn(),
    detectAvailableMetadataFields: vi.fn(),
    MetadataGroupingField: {
        Genre: 'Genre',
        ProductionYear: 'ProductionYear',
        Studio: 'Studio',
        Director: 'Director',
        CommunityRating: 'CommunityRating',
        OfficialRating: 'OfficialRating',
        Custom: 'Custom'
    },
    MetadataGroupingStrategy: {
        Single: 'single',
        Hierarchical: 'hierarchical',
        Combined: 'combined'
    }
}));

import { useSearchItems } from '../api/useSearchItems';
import { groupItemsByTitle, getRepresentativeItem } from '../../../../../utils/titleGrouping';
import { groupItemsByMetadata, detectAvailableMetadataFields } from '../../../../../utils/metadataGrouping';

// Test data factory
const createMockItem = (name: string, id?: string): BaseItemDto => ({
    Id: id || `id-${name.replace(/\s+/g, '-').toLowerCase()}`,
    Name: name,
    Type: 'Movie'
});

const createMockSearchSection = (sectionName: string, items: BaseItemDto[]) => ({
    sectionName,
    items
});

// Create test wrapper with QueryClient
const createWrapper = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false
            }
        }
    });

    return ({ children }: { children: ReactNode }) => React.createElement(
        QueryClientProvider,
        { client: queryClient },
        children
    );
};

// Mock variables accessible to all tests
const mockUseSearchItems = useSearchItems as any;
const mockGroupItemsByTitle = groupItemsByTitle as any;
const mockGetRepresentativeItem = getRepresentativeItem as any;
const mockGroupItemsByMetadata = groupItemsByMetadata as any;

describe('useGroupedSearch', () => {

    beforeEach(() => {
        vi.clearAllMocks();

        // Default mock implementations
        mockUseSearchItems.mockReturnValue({
            data: [
                createMockSearchSection('Movies', [
                    createMockItem('The Matrix', 'id1'),
                    createMockItem('Matrix Reloaded', 'id2'),
                    createMockItem('Matrix Revolutions', 'id3'),
                    createMockItem('Inception', 'id4'),
                    createMockItem('Interstellar', 'id5')
                ])
            ],
            isLoading: false,
            error: null,
            isError: false,
            isSuccess: true
        });

        mockGroupItemsByTitle.mockReturnValue({
            groups: [
                {
                    items: [
                        createMockItem('The Matrix', 'id1'),
                        createMockItem('Matrix Reloaded', 'id2'),
                        createMockItem('Matrix Revolutions', 'id3')
                    ],
                    metadata: {
                        baseTitle: 'matrix',
                        scores: [95, 90],
                        hasSequels: true,
                        count: 3
                    }
                }
            ],
            ungrouped: [
                createMockItem('Inception', 'id4'),
                createMockItem('Interstellar', 'id5')
            ],
            metrics: {
                totalGroups: 1,
                groupedItems: 3,
                ungroupedItems: 2,
                processingTimeMs: 10
            }
        });

        mockGetRepresentativeItem.mockReturnValue(
            createMockItem('The Matrix', 'id1')
        );

        mockGroupItemsByMetadata.mockReturnValue({
            groups: [
                {
                    field: 'Genre',
                    groupValue: 'Action',
                    items: [
                        createMockItem('The Matrix', 'id1'),
                        createMockItem('Matrix Reloaded', 'id2')
                    ],
                    count: 2,
                    representative: createMockItem('The Matrix', 'id1')
                }
            ],
            ungrouped: [
                createMockItem('Inception', 'id4')
            ],
            metadata: {
                totalGroups: 1,
                groupedItems: 2,
                ungroupedItems: 1,
                processingTimeMs: 5
            }
        });
    });

    it('should return grouped search results by default', async () => {
        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'matrix'),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        expect(mockUseSearchItems).toHaveBeenCalledWith('parent-id', CollectionType.Movies, 'matrix');
        expect(mockGroupItemsByTitle).toHaveBeenCalled();

        const data = result.current.data;
        expect(data).toBeDefined();
        if (data) {
            expect(data[0].groups).toBeDefined();
            expect(data[0].groups?.length).toBe(1);
            expect(data[0].ungrouped).toBeDefined();
            expect(data[0].ungrouped?.length).toBe(2);
        }
    });

    it('should respect grouping options', async () => {
        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'matrix', {
                strategy: GroupingStrategy.Strict,
                minGroupSize: 3,
                maxGroupSize: 10,
                showUngrouped: false
            }),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        expect(mockGroupItemsByTitle).toHaveBeenCalledWith(
            expect.any(Array),
            GroupingStrategy.Strict,
            expect.objectContaining({
                minGroupSize: 3,
                maxGroupSize: 10
            })
        );

        const data = result.current.data;
        expect(data![0].ungrouped).toEqual([]); // showUngrouped: false
    });

    it('should handle disabled grouping', async () => {
        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'matrix', {
                enabled: false
            }),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        expect(mockGroupItemsByTitle).not.toHaveBeenCalled();

        const data = result.current.data;
        if (data) {
            expect(data[0].groups).toBeUndefined();
            expect(data[0].metadataGroups).toBeUndefined();
            expect(data[0].ungrouped).toBeUndefined();
        }
    });

    it('should handle representative mode', async () => {
        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'matrix', {
                useRepresentatives: true
            }),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        expect(mockGetRepresentativeItem).toHaveBeenCalled();

        const data = result.current.data;
        expect(data![0].groups).toEqual([]); // Groups cleared when using representatives
    });

    it('should skip grouping for sections with insufficient items', async () => {
        mockUseSearchItems.mockReturnValue({
            data: [
                createMockSearchSection('Movies', [
                    createMockItem('Single Movie', 'id1')
                ])
            ],
            isLoading: false,
            error: null,
            isError: false,
            isSuccess: true
        });

        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'single'),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        expect(mockGroupItemsByTitle).not.toHaveBeenCalled();

        const data = result.current.data;
        expect(data![0].groups).toEqual([]);
        expect(data![0].ungrouped).toEqual([createMockItem('Single Movie', 'id1')]);
    });

    it('should filter out null/undefined items', async () => {
        mockUseSearchItems.mockReturnValue({
            data: [
                createMockSearchSection('Movies', [
                    createMockItem('The Matrix', 'id1'),
                    null,
                    undefined,
                    createMockItem('Matrix Reloaded', 'id2')
                ] as any)
            ],
            isLoading: false,
            error: null,
            isError: false,
            isSuccess: true
        });

        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'matrix'),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        // Should only process valid items
        expect(mockGroupItemsByTitle).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({ Name: 'The Matrix' }),
                expect.objectContaining({ Name: 'Matrix Reloaded' })
            ]),
            expect.any(String),
            expect.any(Object)
        );
    });

    it('should handle metadata grouping mode', async () => {
        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'action', {
                metadataGrouping: {
                    enabled: true,
                    primaryField: MetadataGroupingField.Genre,
                    strategy: MetadataGroupingStrategy.Single
                }
            }),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        expect(mockGroupItemsByMetadata).toHaveBeenCalledWith(
            expect.any(Array),
            expect.objectContaining({
                primaryField: MetadataGroupingField.Genre,
                strategy: MetadataGroupingStrategy.Single
            })
        );

        expect(mockGroupItemsByTitle).not.toHaveBeenCalled(); // Should use metadata grouping instead

        const data = result.current.data;
        if (data) {
            expect(data[0].metadataGroups).toBeDefined();
            expect(data[0].metadataGroups?.length).toBe(1);
        }
    });

    it('should handle loading state', () => {
        mockUseSearchItems.mockReturnValue({
            data: undefined,
            isLoading: true,
            error: null,
            isError: false,
            isSuccess: false
        });

        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'matrix'),
            { wrapper: createWrapper() }
        );

        expect(result.current.isLoading).toBe(true);
        expect(result.current.data).toBeUndefined();
    });

    it('should handle error state', () => {
        const error = new Error('Search failed');
        mockUseSearchItems.mockReturnValue({
            data: undefined,
            isLoading: false,
            error,
            isError: true,
            isSuccess: false
        });

        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'matrix'),
            { wrapper: createWrapper() }
        );

        expect(result.current.isError).toBe(true);
        expect(result.current.error).toBe(error);
    });

    it('should handle empty search results', async () => {
        mockUseSearchItems.mockReturnValue({
            data: [],
            isLoading: false,
            error: null,
            isError: false,
            isSuccess: true
        });

        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'nonexistent'),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        expect(result.current.data).toEqual([]);
        expect(mockGroupItemsByTitle).not.toHaveBeenCalled();
    });

    it('should memoize results correctly', async () => {
        const { result, rerender } = renderHook(
            ({ searchTerm }) => useGroupedSearch('parent-id', CollectionType.Movies, searchTerm),
            {
                wrapper: createWrapper(),
                initialProps: { searchTerm: 'matrix' }
            }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        const firstResult = result.current.data;

        // Rerender with same props - should use memoized result
        rerender({ searchTerm: 'matrix' });

        expect(result.current.data).toBe(firstResult);
        expect(mockGroupItemsByTitle).toHaveBeenCalledTimes(1); // Should not be called again
    });
});

describe('useUngroupedSearch', () => {
    it('should return ungrouped search results', async () => {
        const { result } = renderHook(
            () => useUngroupedSearch('parent-id', CollectionType.Movies, 'matrix'),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        // Should call useGroupedSearch with grouping disabled
        expect(mockGroupItemsByTitle).not.toHaveBeenCalled();

        const data = result.current.data;
        expect(data![0].groups).toBeUndefined();
        expect(data![0].ungrouped).toBeUndefined();
    });
});

describe('useRepresentativeSearch', () => {
    it('should return representative items only', async () => {
        const { result } = renderHook(
            () => useRepresentativeSearch('parent-id', CollectionType.Movies, 'matrix', GroupingStrategy.Strict),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        expect(mockGroupItemsByTitle).toHaveBeenCalledWith(
            expect.any(Array),
            GroupingStrategy.Strict,
            expect.objectContaining({
                minGroupSize: expect.any(Number),
                maxGroupSize: expect.any(Number)
            })
        );

        expect(mockGetRepresentativeItem).toHaveBeenCalled();

        const data = result.current.data;
        expect(data![0].groups).toEqual([]); // Groups cleared when using representatives
    });
});

describe('useMetadataGroupedSearch', () => {
    it('should use metadata-based grouping', async () => {
        const { result } = renderHook(
            () => useMetadataGroupedSearch(
                'parent-id',
                CollectionType.Movies,
                'action',
                MetadataGroupingField.Genre,
                MetadataGroupingField.ProductionYear,
                MetadataGroupingStrategy.Hierarchical
            ),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        expect(mockGroupItemsByMetadata).toHaveBeenCalledWith(
            expect.any(Array),
            expect.objectContaining({
                primaryField: MetadataGroupingField.Genre,
                secondaryField: MetadataGroupingField.ProductionYear,
                strategy: MetadataGroupingStrategy.Hierarchical
            })
        );

        const data = result.current.data;
        expect(data![0].metadataGroups).toBeDefined();
        expect(data![0].groups).toEqual([]); // Title groups should be empty
    });
});

describe('useAvailableMetadataFields', () => {
    const mockDetectAvailableMetadataFields = detectAvailableMetadataFields as any;

    beforeEach(() => {
        mockDetectAvailableMetadataFields.mockReturnValue([
            MetadataGroupingField.Genre,
            MetadataGroupingField.ProductionYear,
            MetadataGroupingField.Studio
        ]);
    });

    it('should detect available metadata fields', async () => {
        const { result } = renderHook(
            () => useAvailableMetadataFields('parent-id', CollectionType.Movies, 'matrix'),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current).toEqual([
                MetadataGroupingField.Genre,
                MetadataGroupingField.ProductionYear,
                MetadataGroupingField.Studio
            ]);
        });

        expect(mockDetectAvailableMetadataFields).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({ Name: 'The Matrix' }),
                expect.objectContaining({ Name: 'Matrix Reloaded' })
            ])
        );
    });

    it('should return empty array when no search data', () => {
        mockUseSearchItems.mockReturnValue({
            data: undefined,
            isLoading: false,
            error: null,
            isError: false,
            isSuccess: true
        });

        const { result } = renderHook(
            () => useAvailableMetadataFields('parent-id', CollectionType.Movies, 'matrix'),
            { wrapper: createWrapper() }
        );

        expect(result.current).toEqual([]);
        expect(mockDetectAvailableMetadataFields).not.toHaveBeenCalled();
    });

    it('should flatten items from multiple sections', async () => {
        mockUseSearchItems.mockReturnValue({
            data: [
                createMockSearchSection('Movies', [
                    createMockItem('Movie 1', 'id1'),
                    createMockItem('Movie 2', 'id2')
                ]),
                createMockSearchSection('TV Shows', [
                    createMockItem('Show 1', 'id3'),
                    createMockItem('Show 2', 'id4')
                ])
            ],
            isLoading: false,
            error: null,
            isError: false,
            isSuccess: true
        });

        const { result } = renderHook(
            () => useAvailableMetadataFields('parent-id', CollectionType.Movies, 'search'),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current).toBeDefined();
        });

        expect(mockDetectAvailableMetadataFields).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({ Name: 'Movie 1' }),
                expect.objectContaining({ Name: 'Movie 2' }),
                expect.objectContaining({ Name: 'Show 1' }),
                expect.objectContaining({ Name: 'Show 2' })
            ])
        );
    });

    it('should filter out null/undefined items before detection', async () => {
        mockUseSearchItems.mockReturnValue({
            data: [
                createMockSearchSection('Movies', [
                    createMockItem('Movie 1', 'id1'),
                    null,
                    undefined,
                    createMockItem('Movie 2', 'id2')
                ] as any)
            ],
            isLoading: false,
            error: null,
            isError: false,
            isSuccess: true
        });

        const { result } = renderHook(
            () => useAvailableMetadataFields('parent-id', CollectionType.Movies, 'search'),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current).toBeDefined();
        });

        expect(mockDetectAvailableMetadataFields).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({ Name: 'Movie 1' }),
                expect.objectContaining({ Name: 'Movie 2' })
            ])
        );

        // Should not include null/undefined items
        const calledWith = mockDetectAvailableMetadataFields.mock.calls[0][0];
        expect(calledWith.length).toBe(2);
        expect(calledWith.every((item: any) => item !== null && item !== undefined)).toBe(true);
    });
});

describe('Hook Error Handling', () => {
    it('should handle grouping function errors gracefully', async () => {
        mockGroupItemsByTitle.mockImplementation(() => {
            throw new Error('Grouping failed');
        });

        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'matrix'),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        // Should handle error gracefully and return ungrouped results
        const data = result.current.data;
        expect(data![0].groups).toEqual([]);
        expect(data![0].ungrouped).toBeDefined();
    });

    it('should handle metadata grouping errors gracefully', async () => {
        mockGroupItemsByMetadata.mockImplementation(() => {
            throw new Error('Metadata grouping failed');
        });

        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'action', {
                metadataGrouping: {
                    enabled: true,
                    primaryField: MetadataGroupingField.Genre,
                    strategy: MetadataGroupingStrategy.Single
                }
            }),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        // Should handle error gracefully
        const data = result.current.data;
        expect(data![0].metadataGroups).toEqual([]);
        expect(data![0].ungrouped).toBeDefined();
    });

    it('should handle representative item selection errors', async () => {
        mockGetRepresentativeItem.mockImplementation(() => {
            throw new Error('Representative selection failed');
        });

        const { result } = renderHook(
            () => useGroupedSearch('parent-id', CollectionType.Movies, 'matrix', {
                useRepresentatives: true
            }),
            { wrapper: createWrapper() }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        // Should handle error gracefully
        const data = result.current.data;
        expect(data).toBeDefined();
    });
});

describe('Performance and Optimization', () => {
    it('should not recompute when search data has not changed', async () => {
        const { result, rerender } = renderHook(
            ({ options }) => useGroupedSearch('parent-id', CollectionType.Movies, 'matrix', options),
            {
                wrapper: createWrapper(),
                initialProps: {
                    options: {
                        strategy: GroupingStrategy.Moderate,
                        minGroupSize: 2
                    }
                }
            }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        const callCount = mockGroupItemsByTitle.mock.calls.length;

        // Rerender with equivalent options object (different reference)
        rerender({
            options: {
                strategy: GroupingStrategy.Moderate,
                minGroupSize: 2
            }
        });

        // Should use memoized result
        expect(mockGroupItemsByTitle.mock.calls.length).toBe(callCount);
    });

    it('should recompute when grouping options change', async () => {
        const { result, rerender } = renderHook(
            ({ strategy }) => useGroupedSearch('parent-id', CollectionType.Movies, 'matrix', { strategy }),
            {
                wrapper: createWrapper(),
                initialProps: { strategy: GroupingStrategy.Moderate }
            }
        );

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true);
        });

        const callCount = mockGroupItemsByTitle.mock.calls.length;

        // Change strategy
        rerender({ strategy: GroupingStrategy.Strict });

        await waitFor(() => {
            expect(mockGroupItemsByTitle.mock.calls.length).toBeGreaterThan(callCount);
        });
    });
});
