import React, { type FC, useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Box,
    Typography,
    Chip,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    Radio,
    RadioGroup,
    FormControlLabel,
    FormControl,
    FormLabel,
    Divider,
    Alert,
    CircularProgress,
    Autocomplete,
    Collapse,
    IconButton
} from '@mui/material';
import {
    Add as AddIcon,
    Collections as CollectionsIcon,
    Info as InfoIcon,
    ExpandMore as ExpandMoreIcon,
    ExpandLess as ExpandLessIcon,
    Check as CheckIcon,
    Error as ErrorIcon
} from '@mui/icons-material';

import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import type { Api } from '@jellyfin/sdk/lib/api';
import {
    createCollection,
    addToCollection,
    getExistingCollections,
    generateCollectionSuggestions,
    validateCollectionName,
    estimateCollectionImpact,
    type ExistingCollection,
    type CollectionSuggestion,
    type CollectionCreateOptions
} from '../../../../../utils/collectionManager';
import globalize from 'lib/globalize';

interface CollectionCreationDialogProps {
    open: boolean;
    onClose: () => void;
    items: BaseItemDto[];
    groupName?: string;
    groupMetadata?: Record<string, any>;
    api: Api;
    onSuccess?: (collectionId: string, isNew: boolean) => void;
}

type CreationMode = 'new' | 'existing';

const CollectionCreationDialog: FC<CollectionCreationDialogProps> = ({
    open,
    onClose,
    items,
    groupName,
    groupMetadata,
    api,
    onSuccess
}) => {
    const [mode, setMode] = useState<CreationMode>('new');
    const [collectionName, setCollectionName] = useState('');
    const [selectedCollection, setSelectedCollection] = useState<ExistingCollection | null>(null);
    const [existingCollections, setExistingCollections] = useState<ExistingCollection[]>([]);
    const [suggestions, setSuggestions] = useState<CollectionSuggestion[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingCollections, setLoadingCollections] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [isLocked, setIsLocked] = useState(false);
    const [validationResult, setValidationResult] = useState<{
        isValid: boolean;
        errors: string[];
        suggestions: string[];
    }>({ isValid: true, errors: [], suggestions: [] });

    // Load existing collections and generate suggestions when dialog opens
    useEffect(() => {
        if (open) {
            loadExistingCollections();
            generateSuggestions();
        }
    }, [open, items, groupName, groupMetadata]);

    // Validate collection name on change
    useEffect(() => {
        if (mode === 'new' && collectionName) {
            setValidationResult(validateCollectionName(collectionName));
        } else {
            setValidationResult({ isValid: true, errors: [], suggestions: [] });
        }
    }, [collectionName, mode]);

    const loadExistingCollections = async () => {
        setLoadingCollections(true);
        try {
            const collections = await getExistingCollections(api);
            setExistingCollections(collections);
        } catch (error) {
            console.error('Failed to load existing collections:', error);
        } finally {
            setLoadingCollections(false);
        }
    };

    const generateSuggestions = () => {
        const newSuggestions = generateCollectionSuggestions(items, groupMetadata, groupName);
        setSuggestions(newSuggestions);

        // Auto-select the best suggestion as default name
        if (newSuggestions.length > 0 && !collectionName) {
            setCollectionName(newSuggestions[0].name);
        }
    };

    const handleCreate = async () => {
        if (mode === 'new' && !validationResult.isValid) {
            return;
        }

        if (mode === 'existing' && !selectedCollection) {
            return;
        }

        setIsLoading(true);
        try {
            const itemIds = items.map(item => item.Id!).filter(Boolean);

            if (mode === 'new') {
                const options: CollectionCreateOptions = {
                    name: collectionName.trim(),
                    itemIds,
                    isLocked
                };

                const result = await createCollection(api, options);
                onSuccess?.(result.Id!, true);
            } else {
                await addToCollection(api, selectedCollection!.id, itemIds);
                onSuccess?.(selectedCollection!.id, false);
            }

            onClose();
        } catch (error) {
            console.error('Failed to create/update collection:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        // Reset state
        setMode('new');
        setCollectionName('');
        setSelectedCollection(null);
        setIsLocked(false);
        setShowAdvanced(false);
        onClose();
    };

    const impact = estimateCollectionImpact(items);
    const canCreate = mode === 'new' ? validationResult.isValid && collectionName.trim() : selectedCollection !== null;

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth='md'
            fullWidth
            PaperProps={{
                sx: {
                    backgroundColor: 'rgba(16, 20, 24, 0.95)',
                    backdropFilter: 'blur(10px)'
                }
            }}
        >
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CollectionsIcon />
                {globalize.translate('CreateCollection') || 'Create Collection'}
            </DialogTitle>

            <DialogContent dividers>
                {/* Collection Impact Summary */}
                <Box sx={{ mb: 3, p: 2, backgroundColor: 'rgba(255, 255, 255, 0.03)', borderRadius: 2 }}>
                    <Typography variant='subtitle2' sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <InfoIcon fontSize='small' />
                        {globalize.translate('CollectionSummary')}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip
                            size='small'
                            label={`${impact.itemCount} ${impact.itemCount === 1 ? 'item' : 'items'}`}
                            variant='outlined'
                        />
                        {impact.mediaTypes.map(type => (
                            <Chip
                                key={type}
                                size='small'
                                label={type}
                                variant='filled'
                                sx={{ backgroundColor: 'rgba(33, 150, 243, 0.2)' }}
                            />
                        ))}
                        {impact.hasMetadata && (
                            <Chip
                                size='small'
                                label='Rich Metadata'
                                color='success'
                                variant='outlined'
                            />
                        )}
                        {impact.hasArtwork && (
                            <Chip
                                size='small'
                                label='Artwork Available'
                                color='success'
                                variant='outlined'
                            />
                        )}
                    </Box>
                </Box>

                {/* Creation Mode Selection */}
                <FormControl component='fieldset' sx={{ mb: 3 }}>
                    <FormLabel component='legend'>
                        {globalize.translate('CollectionAction')}
                    </FormLabel>
                    <RadioGroup
                        value={mode}
                        onChange={(e) => setMode(e.target.value as CreationMode)}
                        row
                    >
                        <FormControlLabel
                            value='new'
                            control={<Radio />}
                            label={globalize.translate('CreateNewCollection')}
                        />
                        <FormControlLabel
                            value='existing'
                            control={<Radio />}
                            label={globalize.translate('AddToExistingCollection')}
                        />
                    </RadioGroup>
                </FormControl>

                {/* New Collection Mode */}
                {mode === 'new' && (
                    <Box>
                        {/* Collection Name Input */}
                        <TextField
                            fullWidth
                            label={globalize.translate('CollectionName')}
                            value={collectionName}
                            onChange={(e) => setCollectionName(e.target.value)}
                            error={!validationResult.isValid}
                            helperText={validationResult.errors[0] || validationResult.suggestions[0]}
                            sx={{ mb: 2 }}
                        />

                        {/* Smart Suggestions */}
                        {suggestions.length > 0 && (
                            <Box sx={{ mb: 2 }}>
                                <Typography variant='subtitle2' sx={{ mb: 1 }}>
                                    {globalize.translate('SuggestedNames')}
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                    {suggestions.map((suggestion, index) => (
                                        <Chip
                                            key={index}
                                            label={suggestion.name}
                                            onClick={() => setCollectionName(suggestion.name)}
                                            variant={collectionName === suggestion.name ? 'filled' : 'outlined'}
                                            size='small'
                                            sx={{
                                                cursor: 'pointer',
                                                '&:hover': { backgroundColor: 'rgba(33, 150, 243, 0.1)' }
                                            }}
                                        />
                                    ))}
                                </Box>
                            </Box>
                        )}

                        {/* Advanced Options */}
                        <Box>
                            <Button
                                startIcon={showAdvanced ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                onClick={() => setShowAdvanced(!showAdvanced)}
                                size='small'
                                sx={{ mb: 1 }}
                            >
                                {globalize.translate('AdvancedOptions')}
                            </Button>
                            <Collapse in={showAdvanced}>
                                <Box sx={{ pl: 2, borderLeft: '2px solid rgba(255, 255, 255, 0.1)' }}>
                                    <FormControlLabel
                                        control={
                                            <input
                                                type='checkbox'
                                                checked={isLocked}
                                                onChange={(e) => setIsLocked(e.target.checked)}
                                            />
                                        }
                                        label={globalize.translate('LockCollectionMetadata')}
                                        sx={{ mb: 1 }}
                                    />
                                    <Typography variant='caption' color='text.secondary'>
                                        {globalize.translate('LockCollectionMetadataHelp')}
                                    </Typography>
                                </Box>
                            </Collapse>
                        </Box>
                    </Box>
                )}

                {/* Existing Collection Mode */}
                {mode === 'existing' && (
                    <Box>
                        {loadingCollections ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
                                <CircularProgress size={20} />
                                <Typography>{globalize.translate('LoadingCollections')}</Typography>
                            </Box>
                        ) : existingCollections.length === 0 ? (
                            <Alert severity='info'>
                                {globalize.translate('NoExistingCollections')}
                            </Alert>
                        ) : (
                            <Autocomplete
                                options={existingCollections}
                                getOptionLabel={(option) => option.name}
                                value={selectedCollection}
                                onChange={(_, value) => setSelectedCollection(value)}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label={globalize.translate('SelectCollection')}
                                        placeholder={globalize.translate('SearchCollections')}
                                    />
                                )}
                                renderOption={(props, option) => (
                                    <li {...props}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                                            <CollectionsIcon fontSize='small' />
                                            <Box sx={{ flexGrow: 1 }}>
                                                <Typography variant='body2'>{option.name}</Typography>
                                                <Typography variant='caption' color='text.secondary'>
                                                    {option.itemCount} {option.itemCount === 1 ? 'item' : 'items'}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </li>
                                )}
                            />
                        )}
                    </Box>
                )}

                {/* Validation Errors */}
                {!validationResult.isValid && (
                    <Alert severity='error' sx={{ mt: 2 }}>
                        <Typography variant='body2'>
                            {validationResult.errors.join(', ')}
                        </Typography>
                    </Alert>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={handleClose}>
                    {globalize.translate('ButtonCancel')}
                </Button>
                <Button
                    onClick={handleCreate}
                    variant='contained'
                    disabled={!canCreate || isLoading}
                    startIcon={isLoading ? <CircularProgress size={16} /> :
                        mode === 'new' ? <AddIcon /> : <CheckIcon />}
                >
                    {isLoading ?
                        globalize.translate('Creating') :
                        mode === 'new' ?
                            globalize.translate('CreateCollection') :
                            globalize.translate('AddToCollection')
                    }
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CollectionCreationDialog;
