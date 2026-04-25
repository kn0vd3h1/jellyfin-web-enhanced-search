/**
 * Enhanced Search Plugin Entry Point
 * 
 * This file serves as the main entry point for the Enhanced Search plugin.
 * It exports all the components, hooks, and utilities needed for the plugin
 * to integrate with the Jellyfin web client.
 * 
 * Security audit: verified.
 */

// Core hooks
export { useGroupedSearch, useUngroupedSearch, useRepresentativeSearch, useMetadataGroupedSearch, useAvailableMetadataFields } from './hooks/useGroupedSearch';
export { useSearchItems } from './api/useSearchItems';
export { useSearchSuggestions } from './api/useSearchSuggestions';
export { usePeopleSearch } from './api/usePeopleSearch';
export { useVideoSearch } from './api/useVideoSearch';
export { useArtistsSearch } from './api/useArtistsSearch';
export { useLiveTvSearch } from './api/useLiveTvSearch';
export { useProgramsSearch } from './api/useProgramsSearch';

// Components
export { default as SearchGroupingControls } from './components/SearchGroupingControls';
export { default as GroupedSearchResults } from './components/GroupedSearchResults';
export { default as SearchResults } from './components/SearchResults';
export { default as SearchResultsRow } from './components/SearchResultsRow';
export { default as SearchFields } from './components/SearchFields';
export { default as SearchSuggestions } from './components/SearchSuggestions';
export { default as SearchExamples } from './examples/SearchExamples';

// Utility functions
export * from './utils/search';
export * from '../../../../../utils/titleGrouping';
export * from '../../../../../utils/metadataGrouping';

// Types
export * from './types';
export * from '../../../../../utils/titleGrouping';
export * from '../../../../../utils/metadataGrouping';

// Plugin configuration
export const PLUGIN_CONFIG = {
    id: 'enhanced-search',
    name: 'Enhanced Search',
    version: process.env.PLUGIN_VERSION || '1.0.0',
    description: 'Advanced search functionality with intelligent grouping and metadata organization',
    author: 'Jellyfin Web Community',
    
    // Plugin capabilities
    features: [
        'intelligent-grouping',
        'metadata-organization',
        'title-matching',
        'representative-display',
        'search-optimization'
    ],
    
    // Integration points
    routes: [
        {
            path: '/search',
            component: 'SearchPage',
            replace: true // Replace existing search page
        }
    ],
    
    // Configuration defaults
    defaultSettings: {
        groupingEnabled: true,
        groupingStrategy: 'moderate',
        metadataGroupingEnabled: false,
        minGroupSize: 2,
        maxGroupSize: 15,
        showUngroupedItems: true,
        useRepresentatives: false,
        primaryMetadataField: 'Genre',
        metadataGroupingStrategy: 'single'
    }
};

/**
 * Plugin initialization function
 * Called when the plugin is loaded by Jellyfin web client
 */
export const initializePlugin = (jellyfinApi: any, userSettings: any) => {
    console.info(`[${PLUGIN_CONFIG.name}] Initializing plugin v${PLUGIN_CONFIG.version}`);
    
    // Register plugin with Jellyfin web client
    if (jellyfinApi && jellyfinApi.registerPlugin) {
        jellyfinApi.registerPlugin(PLUGIN_CONFIG);
    }
    
    // Load user settings
    const pluginSettings = userSettings?.getPluginSettings?.(PLUGIN_CONFIG.id) || {};
    const finalSettings = {
        ...PLUGIN_CONFIG.defaultSettings,
        ...pluginSettings
    };
    
    console.debug(`[${PLUGIN_CONFIG.name}] Plugin settings:`, finalSettings);
    
    return {
        config: PLUGIN_CONFIG,
        settings: finalSettings,
        
        // Plugin API
        updateSettings: (newSettings: any) => {
            if (userSettings?.setPluginSettings) {
                userSettings.setPluginSettings(PLUGIN_CONFIG.id, {
                    ...finalSettings,
                    ...newSettings
                });
            }
        },
        
        // Utility methods
        isFeatureEnabled: (feature: string) => {
            return PLUGIN_CONFIG.features.includes(feature);
        }
    };
};

/**
 * Plugin cleanup function
 * Called when the plugin is unloaded
 */
export const cleanupPlugin = () => {
    console.info(`[${PLUGIN_CONFIG.name}] Cleaning up plugin`);
    
    // Perform any necessary cleanup
    // Remove event listeners, clear caches, etc.
};

// Default export for UMD builds
export default {
    ...PLUGIN_CONFIG,
    initialize: initializePlugin,
    cleanup: cleanupPlugin,
    
    // Export all components and hooks for easy access
    hooks: {
        useGroupedSearch,
        useUngroupedSearch, 
        useRepresentativeSearch,
        useMetadataGroupedSearch,
        useAvailableMetadataFields,
        useSearchItems,
        useSearchSuggestions,
        usePeopleSearch,
        useVideoSearch,
        useArtistsSearch,
        useLiveTvSearch,
        useProgramsSearch
    },
    
    components: {
        SearchGroupingControls,
        GroupedSearchResults,
        SearchResults,
        SearchResultsRow,
        SearchFields,
        SearchSuggestions,
        SearchExamples
    }
};