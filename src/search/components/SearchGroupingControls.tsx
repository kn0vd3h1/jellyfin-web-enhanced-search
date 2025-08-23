import React, { type FC, useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import SettingsIcon from '@mui/icons-material/Settings';
import GroupIcon from '@mui/icons-material/Group';
import ViewListIcon from '@mui/icons-material/ViewList';
import CategoryIcon from '@mui/icons-material/Category';
import TitleIcon from '@mui/icons-material/Title';
import MovieIcon from '@mui/icons-material/Movie';

import globalize from 'lib/globalize';
import { GroupingStrategy } from 'utils/titleGrouping';
import { SearchGroupingOptions, GroupingMode } from '../types';
import {
    MetadataGroupingField,
    MetadataGroupingStrategy,
    getMetadataFieldLabel,
    getMetadataFieldDescription
} from '../../../../../utils/metadataGrouping';
import './searchGroupingControls.scss';

interface SearchGroupingControlsProps {
    groupingOptions: SearchGroupingOptions;
    onGroupingToggle: (enabled: boolean) => void;
    onStrategyChange: (strategy: GroupingStrategy) => void;
    onAdvancedOptionsChange: (options: Partial<SearchGroupingOptions>) => void;
    availableMetadataFields?: MetadataGroupingField[];
    onMetadataGroupingChange?: (options: Partial<SearchGroupingOptions['metadataGrouping']>) => void;
}

/**
 * Search grouping controls component that provides UI for managing grouped search results.
 * Includes toggle for enabling/disabling grouping, strategy selection, and advanced options.
 */
const SearchGroupingControls: FC<SearchGroupingControlsProps> = ({
    groupingOptions,
    onGroupingToggle,
    onStrategyChange,
    onAdvancedOptionsChange,
    availableMetadataFields = [],
    onMetadataGroupingChange
}) => {
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [groupingMode, setGroupingMode] = useState<GroupingMode>(
        groupingOptions.metadataGrouping?.enabled ? GroupingMode.MetadataOnly : GroupingMode.TitleOnly
    );

    // Update grouping mode when options change
    useEffect(() => {
        if (groupingOptions.metadataGrouping?.enabled) {
            setGroupingMode(GroupingMode.MetadataOnly);
        } else {
            setGroupingMode(GroupingMode.TitleOnly);
        }
    }, [groupingOptions.metadataGrouping?.enabled]);

    const handleGroupingToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
        onGroupingToggle(event.target.checked);
    };

    const handleStrategyChange = (event: { target: { value: string } }) => {
        onStrategyChange(event.target.value as GroupingStrategy);
    };

    const handleGroupingModeChange = (
        _event: React.MouseEvent<HTMLElement>,
        newMode: GroupingMode | null
    ) => {
        if (newMode === null) return;

        setGroupingMode(newMode);

        if (onMetadataGroupingChange) {
            if (newMode === GroupingMode.MetadataOnly) {
                onMetadataGroupingChange({ enabled: true });
            } else {
                onMetadataGroupingChange({ enabled: false });
            }
        }
    };

    const handleMetadataFieldChange = (field: 'primaryField' | 'secondaryField') =>
        (event: { target: { value: string } }) => {
            if (onMetadataGroupingChange) {
                onMetadataGroupingChange({
                    [field]: event.target.value as MetadataGroupingField
                });
            }
        };

    const handleMetadataStrategyChange = (event: { target: { value: string } }) => {
        if (onMetadataGroupingChange) {
            onMetadataGroupingChange({
                strategy: event.target.value as MetadataGroupingStrategy
            });
        }
    };

    const handleCustomFieldChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (onMetadataGroupingChange) {
            onMetadataGroupingChange({
                customFieldName: event.target.value
            });
        }
    };

    const getStrategyLabel = (strategy: GroupingStrategy): string => {
        switch (strategy) {
            case GroupingStrategy.Strict:
                return globalize.translate('GroupingStrategyStrict') || 'Strict';
            case GroupingStrategy.Moderate:
                return globalize.translate('GroupingStrategyModerate') || 'Moderate';
            case GroupingStrategy.Loose:
                return globalize.translate('GroupingStrategyLoose') || 'Loose';
            default:
                return strategy;
        }
    };

    const getStrategyDescription = (strategy: GroupingStrategy): string => {
        switch (strategy) {
            case GroupingStrategy.Strict:
                return globalize.translate('GroupingStrategyStrictDesc') || 'Only groups items with very similar titles';
            case GroupingStrategy.Moderate:
                return globalize.translate('GroupingStrategyModerateDesc') || 'Groups items with reasonably similar titles';
            case GroupingStrategy.Loose:
                return globalize.translate('GroupingStrategyLooseDesc') || 'Groups items with any similar titles';
            default:
                return '';
        }
    };

    return (
        <Box className='search-grouping-controls' sx={{
            padding: '1rem',
            marginBottom: '1rem',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                flexWrap: 'wrap'
            }}>
                {/* Main grouping toggle */}
                <FormControlLabel
                    control={
                        <Switch
                            checked={groupingOptions.enabled}
                            onChange={handleGroupingToggle}
                            color='primary'
                            icon={<ViewListIcon />}
                            checkedIcon={<GroupIcon />}
                        />
                    }
                    label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {groupingOptions.enabled ? <GroupIcon fontSize='small' /> : <ViewListIcon fontSize='small' />}
                            {globalize.translate('GroupSearchResults') || 'Group Search Results'}
                        </Box>
                    }
                    sx={{ margin: 0 }}
                />

                {/* Grouping mode selection */}
                {groupingOptions.enabled && (
                    <ToggleButtonGroup
                        value={groupingMode}
                        exclusive
                        onChange={handleGroupingModeChange}
                        size='small'
                        sx={{ height: 40 }}
                    >
                        <ToggleButton value={GroupingMode.TitleOnly}>
                            <TitleIcon fontSize='small' sx={{ mr: 1 }} />
                            {globalize.translate('TitleGrouping') || 'Title'}
                        </ToggleButton>
                        <ToggleButton value={GroupingMode.MetadataOnly}>
                            <CategoryIcon fontSize='small' sx={{ mr: 1 }} />
                            {globalize.translate('MetadataGrouping') || 'Metadata'}
                        </ToggleButton>
                    </ToggleButtonGroup>
                )}

                {/* Title grouping strategy - only show when title grouping is enabled */}
                {groupingOptions.enabled && groupingMode === GroupingMode.TitleOnly && (
                    <>
                        <FormControl size='small' sx={{ minWidth: 140 }}>
                            <InputLabel id='grouping-strategy-label'>
                                {globalize.translate('GroupingStrategy') || 'Strategy'}
                            </InputLabel>
                            <Select
                                labelId='grouping-strategy-label'
                                value={groupingOptions.strategy}
                                label={globalize.translate('GroupingStrategy') || 'Strategy'}
                                onChange={handleStrategyChange}
                            >
                                <MenuItem value={GroupingStrategy.Strict}>
                                    <Tooltip title={getStrategyDescription(GroupingStrategy.Strict)} placement='right'>
                                        <span>{getStrategyLabel(GroupingStrategy.Strict)}</span>
                                    </Tooltip>
                                </MenuItem>
                                <MenuItem value={GroupingStrategy.Moderate}>
                                    <Tooltip title={getStrategyDescription(GroupingStrategy.Moderate)} placement='right'>
                                        <span>{getStrategyLabel(GroupingStrategy.Moderate)}</span>
                                    </Tooltip>
                                </MenuItem>
                                <MenuItem value={GroupingStrategy.Loose}>
                                    <Tooltip title={getStrategyDescription(GroupingStrategy.Loose)} placement='right'>
                                        <span>{getStrategyLabel(GroupingStrategy.Loose)}</span>
                                    </Tooltip>
                                </MenuItem>
                            </Select>
                        </FormControl>

                        {/* Current strategy info chip */}
                        <Chip
                            label={getStrategyLabel(groupingOptions.strategy)}
                            variant='outlined'
                            size='small'
                            sx={{ opacity: 0.8 }}
                        />
                    </>
                )}

                {/* Metadata grouping controls - only show when metadata grouping is enabled */}
                {groupingOptions.enabled && groupingMode === GroupingMode.MetadataOnly && (
                    <>
                        <FormControl size='small' sx={{ minWidth: 160 }}>
                            <InputLabel id='metadata-field-label'>
                                {globalize.translate('GroupBy') || 'Group By'}
                            </InputLabel>
                            <Select
                                labelId='metadata-field-label'
                                value={groupingOptions.metadataGrouping?.primaryField || MetadataGroupingField.Genre}
                                label={globalize.translate('GroupBy') || 'Group By'}
                                onChange={handleMetadataFieldChange('primaryField')}
                            >
                                {availableMetadataFields.map(field => (
                                    <MenuItem key={field} value={field}>
                                        <Tooltip title={getMetadataFieldDescription(field)} placement='right'>
                                            <span>{getMetadataFieldLabel(field)}</span>
                                        </Tooltip>
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Metadata strategy selection */}
                        <FormControl size='small' sx={{ minWidth: 120 }}>
                            <InputLabel id='metadata-strategy-label'>
                                {globalize.translate('MetadataStrategy') || 'Mode'}
                            </InputLabel>
                            <Select
                                labelId='metadata-strategy-label'
                                value={groupingOptions.metadataGrouping?.strategy || MetadataGroupingStrategy.Single}
                                label={globalize.translate('MetadataStrategy') || 'Mode'}
                                onChange={handleMetadataStrategyChange}
                            >
                                <MenuItem value={MetadataGroupingStrategy.Single}>
                                    <Tooltip title='Group by a single metadata field' placement='right'>
                                        <span>Single</span>
                                    </Tooltip>
                                </MenuItem>
                                <MenuItem value={MetadataGroupingStrategy.Hierarchical}>
                                    <Tooltip title='Group by primary field, then secondary field' placement='right'>
                                        <span>Nested</span>
                                    </Tooltip>
                                </MenuItem>
                            </Select>
                        </FormControl>

                        {/* Current grouping info chip */}
                        <Chip
                            label={getMetadataFieldLabel(groupingOptions.metadataGrouping?.primaryField || MetadataGroupingField.Genre)}
                            variant='outlined'
                            size='small'
                            icon={<CategoryIcon fontSize='small' />}
                            sx={{ opacity: 0.8 }}
                        />
                    </>
                )}

                {/* Advanced options toggle */}
                {groupingOptions.enabled && (
                    <Box sx={{ marginLeft: 'auto' }}>
                        <Tooltip title={globalize.translate('AdvancedGroupingOptions') || 'Advanced Options'}>
                            <IconButton
                                onClick={() => setShowAdvanced(!showAdvanced)}
                                size='small'
                                sx={{
                                    transform: showAdvanced ? 'rotate(180deg)' : 'rotate(0deg)',
                                    transition: 'transform 0.2s ease-in-out'
                                }}
                            >
                                <SettingsIcon fontSize='small' />
                                {showAdvanced ? <ExpandLessIcon fontSize='small' /> : <ExpandMoreIcon fontSize='small' />}
                            </IconButton>
                        </Tooltip>
                    </Box>
                )}
            </Box>

            {/* Advanced options panel */}
            {groupingOptions.enabled && (
                <Collapse in={showAdvanced}>
                    <Box sx={{
                        marginTop: 2,
                        paddingTop: 2,
                        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                        display: 'flex',
                        gap: 2,
                        flexWrap: 'wrap',
                        alignItems: 'center'
                    }}>
                        {/* Show ungrouped items toggle */}
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={groupingOptions.showUngrouped}
                                    onChange={(e) => onAdvancedOptionsChange({ showUngrouped: e.target.checked })}
                                    size='small'
                                />
                            }
                            label={globalize.translate('ShowUngroupedItems') || 'Show Individual Items'}
                            sx={{ margin: 0 }}
                        />

                        {/* Use representatives toggle */}
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={groupingOptions.useRepresentatives}
                                    onChange={(e) => onAdvancedOptionsChange({ useRepresentatives: e.target.checked })}
                                    size='small'
                                />
                            }
                            label={
                                <Tooltip title={globalize.translate('UseRepresentativesDesc') || 'Show only one representative item per group'}>
                                    <span>{globalize.translate('UseRepresentatives') || 'Use Representatives'}</span>
                                </Tooltip>
                            }
                            sx={{ margin: 0 }}
                        />

                        {/* Min group size */}
                        <FormControl size='small' sx={{ minWidth: 100 }}>
                            <InputLabel>{globalize.translate('MinGroupSize') || 'Min Size'}</InputLabel>
                            <Select
                                value={groupingOptions.minGroupSize || 2}
                                label={globalize.translate('MinGroupSize') || 'Min Size'}
                                onChange={(e) => onAdvancedOptionsChange({ minGroupSize: Number(e.target.value) })}
                            >
                                {[2, 3, 4, 5].map(size => (
                                    <MenuItem key={size} value={size}>{size}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Max group size */}
                        <FormControl size='small' sx={{ minWidth: 100 }}>
                            <InputLabel>{globalize.translate('MaxGroupSize') || 'Max Size'}</InputLabel>
                            <Select
                                value={groupingOptions.maxGroupSize || 15}
                                label={globalize.translate('MaxGroupSize') || 'Max Size'}
                                onChange={(e) => onAdvancedOptionsChange({ maxGroupSize: Number(e.target.value) })}
                            >
                                {[10, 15, 20, 25, 30].map(size => (
                                    <MenuItem key={size} value={size}>{size}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Metadata-specific advanced options */}
                        {groupingMode === GroupingMode.MetadataOnly && (
                            <>
                                {/* Secondary grouping field for hierarchical mode */}
                                {groupingOptions.metadataGrouping?.strategy === MetadataGroupingStrategy.Hierarchical && (
                                    <FormControl size='small' sx={{ minWidth: 140 }}>
                                        <InputLabel id='secondary-field-label'>
                                            {globalize.translate('ThenBy') || 'Then By'}
                                        </InputLabel>
                                        <Select
                                            labelId='secondary-field-label'
                                            value={groupingOptions.metadataGrouping?.secondaryField || ''}
                                            label={globalize.translate('ThenBy') || 'Then By'}
                                            onChange={handleMetadataFieldChange('secondaryField')}
                                        >
                                            <MenuItem value=''>
                                                <em>None</em>
                                            </MenuItem>
                                            {availableMetadataFields
                                                .filter(field => field !== groupingOptions.metadataGrouping?.primaryField)
                                                .map(field => (
                                                    <MenuItem key={field} value={field}>
                                                        <Tooltip title={getMetadataFieldDescription(field)} placement='right'>
                                                            <span>{getMetadataFieldLabel(field)}</span>
                                                        </Tooltip>
                                                    </MenuItem>
                                                ))}
                                        </Select>
                                    </FormControl>
                                )}

                                {/* Custom field name for custom metadata */}
                                {groupingOptions.metadataGrouping?.primaryField === MetadataGroupingField.Custom && (
                                    <TextField
                                        size='small'
                                        label={globalize.translate('CustomFieldName') || 'Custom Field'}
                                        value={groupingOptions.metadataGrouping?.customFieldName || ''}
                                        onChange={handleCustomFieldChange}
                                        sx={{ minWidth: 120 }}
                                        placeholder='FieldName'
                                    />
                                )}
                            </>
                        )}
                    </Box>
                </Collapse>
            )}
        </Box>
    );
};

export default SearchGroupingControls;
