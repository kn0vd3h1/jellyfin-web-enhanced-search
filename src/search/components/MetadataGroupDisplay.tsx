import React, { type FC, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CategoryIcon from '@mui/icons-material/Category';
import FolderIcon from '@mui/icons-material/Folder';
import PeopleIcon from '@mui/icons-material/People';
import StarIcon from '@mui/icons-material/Star';
import LocalMoviesIcon from '@mui/icons-material/LocalMovies';
import DateRangeIcon from '@mui/icons-material/DateRange';
import LabelIcon from '@mui/icons-material/Label';

import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import type { Api } from '@jellyfin/sdk/lib/api';
import globalize from 'lib/globalize';
import SearchResultsRow from './SearchResultsRow';
import GroupCollectionButton from './GroupCollectionButton';
import { CardShape } from 'utils/card';
import { MetadataGroup, MetadataGroupingField } from '../../../../../utils/metadataGrouping';
import { useApi } from 'hooks/useApi';

interface MetadataGroupDisplayProps {
    group: MetadataGroup;
    isExpanded?: boolean;
    onToggleExpand?: () => void;
    showSubgroups?: boolean;
    /** Callback when collection is created/updated */
    onCollectionUpdate?: (collectionId: string, isNew: boolean) => void;
}

/**
 * Component to display a metadata-based group of search results
 */
const MetadataGroupDisplay: FC<MetadataGroupDisplayProps> = ({
    group,
    isExpanded = true,
    onToggleExpand,
    showSubgroups = true,
    onCollectionUpdate
}) => {
    const { api } = useApi();
    const [expandedSubgroups, setExpandedSubgroups] = useState<Set<string>>(new Set());

    const handleCollectionUpdate = (collectionId: string, isNew: boolean) => {
        onCollectionUpdate?.(collectionId, isNew);
    };

    // Get icon for metadata field type
    const getGroupIcon = (metadata: Record<string, any>) => {
        if (metadata[MetadataGroupingField.Genre]) return <CategoryIcon fontSize='small' />;
        if (metadata[MetadataGroupingField.Studio]) return <FolderIcon fontSize='small' />;
        if (metadata[MetadataGroupingField.Director] || metadata[MetadataGroupingField.Actor]) return <PeopleIcon fontSize='small' />;
        if (metadata[MetadataGroupingField.Rating] || metadata[MetadataGroupingField.CommunityRating]) return <StarIcon fontSize='small' />;
        if (metadata[MetadataGroupingField.Year]) return <DateRangeIcon fontSize='small' />;
        if (metadata[MetadataGroupingField.Tags]) return <LabelIcon fontSize='small' />;
        return <LocalMoviesIcon fontSize='small' />;
    };

    // Get color scheme for group type
    const getGroupColor = (metadata: Record<string, any>) => {
        if (metadata[MetadataGroupingField.Genre]) return '#4CAF50'; // Green
        if (metadata[MetadataGroupingField.Studio]) return '#FF9800'; // Orange
        if (metadata[MetadataGroupingField.Director] || metadata[MetadataGroupingField.Actor]) return '#2196F3'; // Blue
        if (metadata[MetadataGroupingField.Rating]) return '#9C27B0'; // Purple
        if (metadata[MetadataGroupingField.CommunityRating]) return '#FFD700'; // Gold
        if (metadata[MetadataGroupingField.Year]) return '#607D8B'; // Blue Grey
        if (metadata[MetadataGroupingField.Tags]) return '#E91E63'; // Pink
        return '#757575'; // Grey
    };

    const toggleSubgroup = (subgroupId: string) => {
        const newExpanded = new Set(expandedSubgroups);
        if (newExpanded.has(subgroupId)) {
            newExpanded.delete(subgroupId);
        } else {
            newExpanded.add(subgroupId);
        }
        setExpandedSubgroups(newExpanded);
    };

    const groupColor = getGroupColor(group.metadata);
    const hasSubgroups = group.subgroups && group.subgroups.length > 0;

    return (
        <Box sx={{ marginBottom: 3 }}>
            {/* Group Header */}
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                padding: '12px 16px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '8px',
                border: `1px solid ${groupColor}33`,
                marginBottom: 1,
                cursor: onToggleExpand ? 'pointer' : 'default'
            }} onClick={onToggleExpand}>
                {/* Group Icon and Title */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1 }}>
                    <Badge
                        badgeContent={group.items.length}
                        color='primary'
                        sx={{
                            '& .MuiBadge-badge': {
                                backgroundColor: groupColor,
                                color: 'white'
                            }
                        }}
                    >
                        {getGroupIcon(group.metadata)}
                    </Badge>

                    <Typography variant='h6' sx={{
                        fontWeight: 500,
                        color: groupColor,
                        textShadow: `0 0 8px ${groupColor}33`
                    }}>
                        {group.name}
                    </Typography>

                    <Chip
                        label={`${group.items.length} ${group.items.length === 1 ? 'item' : 'items'}`}
                        size='small'
                        variant='outlined'
                        sx={{
                            borderColor: groupColor,
                            color: groupColor,
                            fontSize: '0.75rem'
                        }}
                    />

                    {/* Subgroup indicator */}
                    {hasSubgroups && showSubgroups && (
                        <Chip
                            label={`${group.subgroups!.length} ${globalize.translate('Subgroups') || 'subgroups'}`}
                            size='small'
                            variant='filled'
                            sx={{
                                backgroundColor: `${groupColor}22`,
                                color: groupColor,
                                fontSize: '0.7rem'
                            }}
                        />
                    )}

                    {/* Collection Action Button */}
                    {api && (
                        <GroupCollectionButton
                            items={group.items}
                            groupName={group.name}
                            groupMetadata={group.metadata}
                            api={api}
                            variant='icon'
                            size='small'
                            onCollectionUpdate={handleCollectionUpdate}
                        />
                    )}
                </Box>

                {/* Expand/Collapse Button */}
                {onToggleExpand && (
                    <IconButton
                        size='small'
                        sx={{ color: groupColor }}
                    >
                        {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                )}
            </Box>

            {/* Group Content */}
            <Collapse in={isExpanded}>
                <Box sx={{ paddingLeft: 2 }}>
                    {/* Subgroups (hierarchical grouping) */}
                    {hasSubgroups && showSubgroups ? (
                        <Box sx={{ marginBottom: 2 }}>
                            {group.subgroups!.map(subgroup => (
                                <Box key={subgroup.id} sx={{ marginBottom: 2 }}>
                                    {/* Subgroup Header */}
                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1.5,
                                        padding: '8px 12px',
                                        backgroundColor: 'rgba(255, 255, 255, 0.02)',
                                        borderRadius: '6px',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        marginBottom: 1,
                                        cursor: 'pointer'
                                    }} onClick={() => toggleSubgroup(subgroup.id)}>
                                        <Typography variant='subtitle2' sx={{
                                            fontWeight: 400,
                                            flexGrow: 1,
                                            opacity: 0.9
                                        }}>
                                            {subgroup.name}
                                        </Typography>

                                        <Chip
                                            label={subgroup.items.length}
                                            size='small'
                                            variant='outlined'
                                            sx={{
                                                height: 20,
                                                fontSize: '0.7rem',
                                                borderColor: 'rgba(255, 255, 255, 0.3)'
                                            }}
                                        />

                                        {/* Subgroup Collection Button */}
                                        {api && (
                                            <GroupCollectionButton
                                                items={subgroup.items}
                                                groupName={subgroup.name}
                                                groupMetadata={subgroup.metadata}
                                                api={api}
                                                variant='icon'
                                                size='small'
                                                showBadge={false}
                                                onCollectionUpdate={handleCollectionUpdate}
                                            />
                                        )}

                                        <IconButton size='small' sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                            {expandedSubgroups.has(subgroup.id) ?
                                                <ExpandLessIcon fontSize='small' /> :
                                                <ExpandMoreIcon fontSize='small' />
                                            }
                                        </IconButton>
                                    </Box>

                                    {/* Subgroup Items */}
                                    <Collapse in={expandedSubgroups.has(subgroup.id)}>
                                        <Box sx={{ paddingLeft: 1 }}>
                                            <SearchResultsRow
                                                title=''
                                                items={subgroup.items}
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
                            ))}
                        </Box>
                    ) : (
                        /* Direct Items Display */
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
                    )}
                </Box>
            </Collapse>
        </Box>
    );
};

export default MetadataGroupDisplay;

