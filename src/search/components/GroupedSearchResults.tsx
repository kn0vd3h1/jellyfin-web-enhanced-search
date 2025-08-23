import React, { type FC, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import ExpandAllIcon from '@mui/icons-material/UnfoldMore';
import CollapseAllIcon from '@mui/icons-material/UnfoldLess';
import GroupIcon from '@mui/icons-material/Group';
import ViewListIcon from '@mui/icons-material/ViewList';
import CategoryIcon from '@mui/icons-material/Category';
import TitleIcon from '@mui/icons-material/Title';
import InfoIcon from '@mui/icons-material/Info';

import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import { CollectionType } from '@jellyfin/sdk/lib/generated-client/models/collection-type';
import { useGroupedSearch } from '../hooks/useGroupedSearch';
import { GroupedSection, SearchGroupingOptions } from '../types';
import globalize from 'lib/globalize';
import Loading from 'components/loading/LoadingComponent';
import SearchResultsRow from './SearchResultsRow';
import MetadataGroupDisplay from './MetadataGroupDisplay';
import GroupCollectionButton from './GroupCollectionButton';
import { CardShape } from 'utils/card';
import { Link } from 'react-router-dom';
import { TitleGroup } from '../../../../../utils/titleGrouping';
import { useApi } from 'hooks/useApi';

interface GroupedSearchResultsProps {
    parentId?: string;
    collectionType?: CollectionType;
    query?: string;
    groupingOptions?: Partial<SearchGroupingOptions>;
}

/**
 * Enhanced search results component that supports both title-based and metadata-based grouping
 */
const GroupedSearchResults: FC<GroupedSearchResultsProps> = ({
    parentId,
    collectionType,
    query,
    groupingOptions = {}
}) => {
    const { api } = useApi();
    const { data, isPending } = useGroupedSearch(parentId, collectionType, query?.trim(), groupingOptions);
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
    const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

    const handleCollectionUpdate = (collectionId: string, isNew: boolean) => {
        // Show success message and potentially refresh the view
        console.log(`Collection ${isNew ? 'created' : 'updated'}: ${collectionId}`);
    };

    if (isPending) return <Loading />;

    if (!data?.length) {
        return (
            <div className='noItemsMessage centerMessage'>
                {globalize.translate('SearchResultsEmpty', query)}
                {collectionType && (
                    <div>
                        <Link
                            className='emby-button'
                            to={`/search?query=${encodeURIComponent(query || '')}`}
                        >{globalize.translate('RetryWithGlobalSearch')}</Link>
                    </div>
                )}
            </div>
        );
    }

    // Calculate statistics
    const totalSections = data.length;
    const totalItems = data.reduce((total, section) => total + section.items.length, 0);
    const totalGroups = data.reduce((total, section) => {
        const titleGroups = section.groups?.length || 0;
        const metadataGroups = section.metadataGroups?.length || 0;
        return total + titleGroups + metadataGroups;
    }, 0);
    const totalUngrouped = data.reduce((total, section) => total + (section.ungrouped?.length || 0), 0);

    const isMetadataGrouping = groupingOptions.metadataGrouping?.enabled;
    const hasAnyGroups = totalGroups > 0;

    const toggleSection = (sectionTitle: string) => {
        const newExpanded = new Set(expandedSections);
        if (newExpanded.has(sectionTitle)) {
            newExpanded.delete(sectionTitle);
        } else {
            newExpanded.add(sectionTitle);
        }
        setExpandedSections(newExpanded);
    };

    const toggleGroup = (groupId: string) => {
        const newExpanded = new Set(expandedGroups);
        if (newExpanded.has(groupId)) {
            newExpanded.delete(groupId);
        } else {
            newExpanded.add(groupId);
        }
        setExpandedGroups(newExpanded);
    };

    const expandAllGroups = () => {
        const allGroupIds = new Set<string>();
        data.forEach(section => {
            section.groups?.forEach((group, index) => allGroupIds.add(`title-${section.title}-${index}`));
            section.metadataGroups?.forEach(group => allGroupIds.add(group.id));
        });
        setExpandedGroups(allGroupIds);
    };

    const collapseAllGroups = () => {
        setExpandedGroups(new Set());
    };

    const renderTitleGroup = (group: TitleGroup, sectionTitle: string, index: number) => {
        const groupId = `title-${sectionTitle}-${index}`;
        return (
            <Box key={groupId} sx={{ marginBottom: 2 }}>
                {/* Title Group Header */}
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    padding: '10px 14px',
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    borderRadius: '6px',
                    border: '1px solid rgba(33, 150, 243, 0.3)',
                    marginBottom: 1,
                    cursor: 'pointer'
                }} onClick={() => toggleGroup(groupId)}>
                    <TitleIcon fontSize='small' sx={{ color: '#2196F3' }} />

                    <Typography variant='subtitle1' sx={{
                        fontWeight: 500,
                        flexGrow: 1,
                        color: '#2196F3'
                    }}>
                        {group.metadata.baseTitle || 'Similar Titles'}
                    </Typography>

                    <Chip
                        label={`${group.items.length} variants`}
                        size='small'
                        variant='outlined'
                        sx={{
                            borderColor: '#2196F3',
                            color: '#2196F3',
                            fontSize: '0.75rem'
                        }}
                    />

                    {/* Collection Action Button */}
                    {api && (
                        <GroupCollectionButton
                            items={group.items}
                            groupName={group.metadata.baseTitle || 'Similar Titles'}
                            groupMetadata={group.metadata}
                            api={api}
                            variant='icon'
                            size='small'
                            onCollectionUpdate={handleCollectionUpdate}
                        />
                    )}
                </Box>

                {/* Title Group Content */}
                <Collapse in={expandedGroups.has(groupId)}>
                    <Box sx={{ paddingLeft: 2 }}>
                        <SearchResultsRow
                            title=''
                            items={group.items}
                            cardOptions={{
                                shape: CardShape.AutoOverflow,
                                scalable: true,
                                showTitle: true,
                                overlayText: false,
                                centerText: true,
                                allowBottomPadding: false
                            }}
                        />
                    </Box>
                </Collapse>
            </Box>
        );
    };

    const renderSection = (section: GroupedSection, index: number) => {
        const sectionId = `${section.title}-${index}`;
        const isSectionExpanded = expandedSections.has(sectionId);
        const hasTitleGroups = section.groups && section.groups.length > 0;
        const hasMetadataGroups = section.metadataGroups && section.metadataGroups.length > 0;
        const hasUngrouped = section.ungrouped && section.ungrouped.length > 0;
        const hasGroups = hasTitleGroups || hasMetadataGroups;

        return (
            <Box key={sectionId} sx={{ marginBottom: 4 }}>
                {/* Section Header */}
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    padding: '16px 20px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    marginBottom: 2,
                    cursor: hasGroups ? 'pointer' : 'default'
                }} onClick={hasGroups ? () => toggleSection(sectionId) : undefined}>
                    <Typography variant='h5' sx={{ flexGrow: 1, fontWeight: 600 }}>
                        {globalize.translate(section.title)}
                    </Typography>

                    {/* Section Statistics */}
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        {hasGroups && (
                            <Chip
                                icon={isMetadataGrouping ? <CategoryIcon fontSize='small' /> : <GroupIcon fontSize='small' />}
                                label={`${(section.groups?.length || 0) + (section.metadataGroups?.length || 0)} groups`}
                                size='small'
                                variant='filled'
                                sx={{ backgroundColor: 'rgba(76, 175, 80, 0.2)', color: '#4CAF50' }}
                            />
                        )}

                        {hasUngrouped && (
                            <Chip
                                icon={<ViewListIcon fontSize='small' />}
                                label={`${section.ungrouped?.length || 0} individual`}
                                size='small'
                                variant='outlined'
                                sx={{ borderColor: 'rgba(255, 255, 255, 0.3)' }}
                            />
                        )}

                        <Chip
                            label={`${section.items.length} total`}
                            size='small'
                            variant='outlined'
                            sx={{ borderColor: 'rgba(255, 255, 255, 0.5)' }}
                        />
                    </Box>

                    {hasGroups && (
                        <IconButton size='small' sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                            {isSectionExpanded ? <CollapseAllIcon /> : <ExpandAllIcon />}
                        </IconButton>
                    )}
                </Box>

                {/* Section Content */}
                <Collapse in={!hasGroups || isSectionExpanded}>
                    <Box sx={{ paddingLeft: 1 }}>
                        {/* Metadata Groups */}
                        {hasMetadataGroups && (
                            <Box sx={{ marginBottom: 3 }}>
                                {section.metadataGroups!.map(group => (
                                    <MetadataGroupDisplay
                                        key={group.id}
                                        group={group}
                                        isExpanded={expandedGroups.has(group.id)}
                                        onToggleExpand={() => toggleGroup(group.id)}
                                        showSubgroups={true}
                                        onCollectionUpdate={handleCollectionUpdate}
                                    />
                                ))}
                            </Box>
                        )}

                        {/* Title Groups */}
                        {hasTitleGroups && (
                            <Box sx={{ marginBottom: 3 }}>
                                {section.groups!.map((group, index) => renderTitleGroup(group, section.title, index))}
                            </Box>
                        )}

                        {/* Ungrouped Items */}
                        {hasUngrouped && section.ungrouped && (
                            <Box sx={{ marginBottom: 2 }}>
                                <Typography variant='h6' sx={{
                                    marginBottom: 1,
                                    opacity: 0.7,
                                    fontWeight: 400,
                                    fontSize: '1rem'
                                }}>
                                    {globalize.translate('IndividualItems') || 'Individual Items'}
                                </Typography>
                                <SearchResultsRow
                                    title=''
                                    items={section.ungrouped}
                                    cardOptions={{
                                        shape: CardShape.AutoOverflow,
                                        scalable: true,
                                        showTitle: true,
                                        overlayText: false,
                                        centerText: true,
                                        allowBottomPadding: false
                                    }}
                                />
                            </Box>
                        )}

                        {/* Non-grouped section (fallback) */}
                        {!hasGroups && (
                            <SearchResultsRow
                                title=''
                                items={section.items}
                                cardOptions={{
                                    shape: CardShape.AutoOverflow,
                                    scalable: true,
                                    showTitle: true,
                                    overlayText: false,
                                    centerText: true,
                                    allowBottomPadding: false,
                                    ...section.cardOptions
                                }}
                            />
                        )}
                    </Box>
                </Collapse>
            </Box>
        );
    };

    return (
        <div className='searchResults padded-top padded-bottom-page'>
            {/* Results Summary */}
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 3,
                padding: '12px 16px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                    <Chip
                        icon={isMetadataGrouping ? <CategoryIcon /> : <GroupIcon />}
                        label={`${totalItems} items${hasAnyGroups ? ` in ${totalGroups} groups` : ''}`}
                        variant='outlined'
                        sx={{
                            borderColor: hasAnyGroups ? '#4CAF50' : 'rgba(255, 255, 255, 0.3)',
                            color: hasAnyGroups ? '#4CAF50' : 'inherit'
                        }}
                    />

                    {hasAnyGroups && totalUngrouped > 0 && (
                        <Chip
                            icon={<ViewListIcon />}
                            label={`${totalUngrouped} individual`}
                            variant='outlined'
                            size='small'
                            sx={{ borderColor: 'rgba(255, 255, 255, 0.3)' }}
                        />
                    )}

                    {/* Grouping Performance Info */}
                    {(data[0]?.groupingMetadata || data[0]?.metadataGroupingMetadata) && (
                        <Chip
                            icon={<InfoIcon />}
                            label={`${Math.round(data[0]?.groupingMetadata?.processingTimeMs || data[0]?.metadataGroupingMetadata?.processingTimeMs || 0)}ms`}
                            size='small'
                            variant='outlined'
                            sx={{
                                borderColor: 'rgba(255, 255, 255, 0.2)',
                                fontSize: '0.7rem',
                                opacity: 0.6
                            }}
                        />
                    )}
                </Box>

                {/* Group Controls */}
                {hasAnyGroups && (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                            size='small'
                            startIcon={<ExpandAllIcon />}
                            onClick={expandAllGroups}
                            variant='outlined'
                            sx={{
                                fontSize: '0.75rem',
                                borderColor: 'rgba(255, 255, 255, 0.3)',
                                color: 'rgba(255, 255, 255, 0.8)'
                            }}
                        >
                            Expand All
                        </Button>
                        <Button
                            size='small'
                            startIcon={<CollapseAllIcon />}
                            onClick={collapseAllGroups}
                            variant='outlined'
                            sx={{
                                fontSize: '0.75rem',
                                borderColor: 'rgba(255, 255, 255, 0.3)',
                                color: 'rgba(255, 255, 255, 0.8)'
                            }}
                        >
                            Collapse All
                        </Button>
                    </Box>
                )}
            </Box>

            {/* Sections */}
            {data.map((section, index) => renderSection(section, index))}
        </div>
    );
};

export default GroupedSearchResults;

