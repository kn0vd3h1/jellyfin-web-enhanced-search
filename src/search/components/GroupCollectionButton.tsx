import React, { type FC, useState } from 'react';
import {
    IconButton,
    Button,
    Tooltip,
    Menu,
    MenuItem,
    ListItemIcon,
    ListItemText,
    Badge
} from '@mui/material';
import {
    Collections as CollectionsIcon,
    Add as AddIcon,
    PlaylistAdd as PlaylistAddIcon,
    MoreVert as MoreVertIcon
} from '@mui/icons-material';

import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import type { Api } from '@jellyfin/sdk/lib/api';
import CollectionCreationDialog from './CollectionCreationDialog';
import globalize from 'lib/globalize';

interface GroupCollectionButtonProps {
    /** Items in the group to add to collection */
    items: BaseItemDto[];
    /** Group name for context */
    groupName?: string;
    /** Group metadata for smart naming */
    groupMetadata?: Record<string, any>;
    /** Jellyfin API client */
    api: Api;
    /** Button display variant */
    variant?: 'icon' | 'button' | 'menu-item';
    /** Button size */
    size?: 'small' | 'medium' | 'large';
    /** Whether to show item count badge */
    showBadge?: boolean;
    /** Callback when collection is created/updated */
    onCollectionUpdate?: (collectionId: string, isNew: boolean) => void;
    /** Additional CSS classes */
    className?: string;
}

/**
 * Reusable button component for creating collections from groups of items
 */
const GroupCollectionButton: FC<GroupCollectionButtonProps> = ({
    items,
    groupName,
    groupMetadata,
    api,
    variant = 'icon',
    size = 'medium',
    showBadge = true,
    onCollectionUpdate,
    className
}) => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
    const menuOpen = Boolean(menuAnchor);

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        if (variant === 'menu-item') {
            // If it's a menu item, handle the click directly
            setDialogOpen(true);
        } else {
            // For other variants, show action menu
            setMenuAnchor(event.currentTarget);
        }
    };

    const handleMenuClose = () => {
        setMenuAnchor(null);
    };

    const handleCreateNew = () => {
        setDialogOpen(true);
        handleMenuClose();
    };

    const handleDialogClose = () => {
        setDialogOpen(false);
    };

    const handleSuccess = (collectionId: string, isNew: boolean) => {
        onCollectionUpdate?.(collectionId, isNew);
        setDialogOpen(false);
    };

    if (items.length === 0) {
        return null;
    }

    const tooltip = globalize.translate('CreateCollectionFromGroup', groupName || 'group')
                   || `Create collection from ${groupName || 'group'}`;
    const itemCount = items.length;

    // Render based on variant
    switch (variant) {
        case 'button':
            return (
                <>
                    <Button
                        onClick={handleClick}
                        startIcon={
                            showBadge ? (
                                <Badge badgeContent={itemCount} color='primary' max={99}>
                                    <CollectionsIcon />
                                </Badge>
                            ) : (
                                <CollectionsIcon />
                            )
                        }
                        size={size}
                        variant='outlined'
                        className={className}
                        sx={{
                            borderColor: 'rgba(76, 175, 80, 0.5)',
                            color: '#4CAF50',
                            '&:hover': {
                                borderColor: '#4CAF50',
                                backgroundColor: 'rgba(76, 175, 80, 0.1)'
                            }
                        }}
                    >
                        {globalize.translate('CreateCollection')}
                    </Button>

                    {/* Action Menu */}
                    <Menu
                        anchorEl={menuAnchor}
                        open={menuOpen}
                        onClose={handleMenuClose}
                        PaperProps={{
                            sx: {
                                backgroundColor: 'rgba(16, 20, 24, 0.95)',
                                backdropFilter: 'blur(10px)'
                            }
                        }}
                    >
                        <MenuItem onClick={handleCreateNew}>
                            <ListItemIcon>
                                <AddIcon fontSize='small' />
                            </ListItemIcon>
                            <ListItemText primary={globalize.translate('CreateNewCollection')} />
                        </MenuItem>
                        <MenuItem onClick={handleCreateNew}>
                            <ListItemIcon>
                                <PlaylistAddIcon fontSize='small' />
                            </ListItemIcon>
                            <ListItemText primary={globalize.translate('AddToExistingCollection')} />
                        </MenuItem>
                    </Menu>

                    <CollectionCreationDialog
                        open={dialogOpen}
                        onClose={handleDialogClose}
                        items={items}
                        groupName={groupName}
                        groupMetadata={groupMetadata}
                        api={api}
                        onSuccess={handleSuccess}
                    />
                </>
            );

        case 'menu-item':
            return (
                <>
                    <MenuItem onClick={handleClick} className={className}>
                        <ListItemIcon>
                            {showBadge ? (
                                <Badge badgeContent={itemCount} color='primary' max={99}>
                                    <CollectionsIcon fontSize='small' />
                                </Badge>
                            ) : (
                                <CollectionsIcon fontSize='small' />
                            )}
                        </ListItemIcon>
                        <ListItemText primary={globalize.translate('CreateCollection')} />
                    </MenuItem>

                    <CollectionCreationDialog
                        open={dialogOpen}
                        onClose={handleDialogClose}
                        items={items}
                        groupName={groupName}
                        groupMetadata={groupMetadata}
                        api={api}
                        onSuccess={handleSuccess}
                    />
                </>
            );

        case 'icon':
        default:
            return (
                <>
                    <Tooltip title={tooltip}>
                        <IconButton
                            onClick={handleClick}
                            size={size}
                            className={className}
                            sx={{
                                color: '#4CAF50',
                                '&:hover': {
                                    backgroundColor: 'rgba(76, 175, 80, 0.1)'
                                }
                            }}
                        >
                            {showBadge ? (
                                <Badge badgeContent={itemCount} color='primary' max={99}>
                                    <CollectionsIcon />
                                </Badge>
                            ) : (
                                <CollectionsIcon />
                            )}
                        </IconButton>
                    </Tooltip>

                    {/* Action Menu */}
                    <Menu
                        anchorEl={menuAnchor}
                        open={menuOpen}
                        onClose={handleMenuClose}
                        PaperProps={{
                            sx: {
                                backgroundColor: 'rgba(16, 20, 24, 0.95)',
                                backdropFilter: 'blur(10px)'
                            }
                        }}
                    >
                        <MenuItem onClick={handleCreateNew}>
                            <ListItemIcon>
                                <AddIcon fontSize='small' />
                            </ListItemIcon>
                            <ListItemText primary={globalize.translate('CreateNewCollection')} />
                        </MenuItem>
                        <MenuItem onClick={handleCreateNew}>
                            <ListItemIcon>
                                <PlaylistAddIcon fontSize='small' />
                            </ListItemIcon>
                            <ListItemText primary={globalize.translate('AddToExistingCollection')} />
                        </MenuItem>
                    </Menu>

                    <CollectionCreationDialog
                        open={dialogOpen}
                        onClose={handleDialogClose}
                        items={items}
                        groupName={groupName}
                        groupMetadata={groupMetadata}
                        api={api}
                        onSuccess={handleSuccess}
                    />
                </>
            );
    }
};

export default GroupCollectionButton;
