# Enhanced Search Documentation Index

## Overview

This document provides a comprehensive index to all enhanced search functionality documentation for Jellyfin Web. The enhanced search system adds intelligent grouping, metadata organization, and collection creation capabilities to the existing search functionality.

## Documentation Structure

### 📚 Core Documentation

#### [User Guide](ENHANCED_SEARCH_USER_GUIDE.md)
**Target Audience**: End users, content managers  
**Purpose**: How to use the enhanced search features  
**Topics Covered**:
- Smart title matching and sequel detection
- Metadata-based grouping (14+ fields)
- Collection creation from search results
- User controls and preferences
- Troubleshooting common user issues

#### [Developer Guide](ENHANCED_SEARCH_DEVELOPER_GUIDE.md)
**Target Audience**: Developers, contributors, system administrators  
**Purpose**: Technical architecture and development information  
**Topics Covered**:
- System architecture and design patterns
- Core algorithms (Levenshtein distance, fuzzy matching)
- Performance optimization strategies
- Component architecture and integration
- Extension points and customization

#### [API Reference](ENHANCED_SEARCH_API_REFERENCE.md)
**Target Audience**: Developers, API consumers  
**Purpose**: Complete API documentation with examples  
**Topics Covered**:
- Hook APIs (`useGroupedSearch`, `useSearchItems`)
- Utility functions (title matching, grouping)
- TypeScript type definitions
- Function signatures and usage examples
- Error handling patterns

### 🔧 Specialized Guides

#### [Integration Guide](ENHANCED_SEARCH_INTEGRATION_GUIDE.md)
**Target Audience**: System integrators, advanced developers  
**Purpose**: How the features integrate with Jellyfin Web architecture  
**Topics Covered**:
- Multi-app structure integration
- React context and state management
- Theme system integration
- Migration strategies
- Extension and customization patterns

#### [Troubleshooting Guide](ENHANCED_SEARCH_TROUBLESHOOTING.md)
**Target Audience**: Users, developers, support teams  
**Purpose**: Diagnostic and resolution procedures  
**Topics Covered**:
- Common issues and solutions
- Performance troubleshooting
- Browser-specific problems
- Debug utilities and logging
- Error message reference

#### [Performance Guide](ENHANCED_SEARCH_PERFORMANCE_GUIDE.md)
**Target Audience**: Developers, system administrators  
**Purpose**: Optimization for different library sizes and system configurations  
**Topics Covered**:
- Intelligent sampling algorithms
- Memory optimization techniques
- React performance patterns
- Benchmarking and load testing
- Configuration tuning

## Quick Navigation

### By Role

**👤 End Users**:
1. Start with [User Guide](ENHANCED_SEARCH_USER_GUIDE.md)
2. Reference [Troubleshooting Guide](ENHANCED_SEARCH_TROUBLESHOOTING.md) for issues

**👨‍💻 Developers**:
1. Read [Developer Guide](ENHANCED_SEARCH_DEVELOPER_GUIDE.md) for architecture
2. Use [API Reference](ENHANCED_SEARCH_API_REFERENCE.md) for implementation
3. Review [Integration Guide](ENHANCED_SEARCH_INTEGRATION_GUIDE.md) for system integration
4. Consult [Performance Guide](ENHANCED_SEARCH_PERFORMANCE_GUIDE.md) for optimization

**🔧 System Administrators**:
1. Start with [Performance Guide](ENHANCED_SEARCH_PERFORMANCE_GUIDE.md)
2. Reference [Integration Guide](ENHANCED_SEARCH_INTEGRATION_GUIDE.md) for deployment
3. Use [Troubleshooting Guide](ENHANCED_SEARCH_TROUBLESHOOTING.md) for issues

**🆘 Support Teams**:
1. Primary: [Troubleshooting Guide](ENHANCED_SEARCH_TROUBLESHOOTING.md)
2. Background: [User Guide](ENHANCED_SEARCH_USER_GUIDE.md)
3. Technical: [Developer Guide](ENHANCED_SEARCH_DEVELOPER_GUIDE.md)

### By Topic

**🔍 Search Functionality**:
- User controls: [User Guide § Using Enhanced Search](ENHANCED_SEARCH_USER_GUIDE.md#using-enhanced-search)
- API integration: [API Reference § Core Hooks](ENHANCED_SEARCH_API_REFERENCE.md#core-hooks)
- Troubleshooting: [Troubleshooting Guide § Search Functionality Issues](ENHANCED_SEARCH_TROUBLESHOOTING.md#search-functionality-issues)

**📊 Grouping Algorithms**:
- User features: [User Guide § Smart Title Matching](ENHANCED_SEARCH_USER_GUIDE.md#smart-title-matching)
- Technical details: [Developer Guide § Core Algorithms](ENHANCED_SEARCH_DEVELOPER_GUIDE.md#core-algorithms)
- API reference: [API Reference § Title Matching Functions](ENHANCED_SEARCH_API_REFERENCE.md#title-matching-functions)
- Performance: [Performance Guide § Title Matching Optimizations](ENHANCED_SEARCH_PERFORMANCE_GUIDE.md#title-matching-optimizations)

**🗂️ Metadata Organization**:
- User features: [User Guide § Metadata-Based Grouping](ENHANCED_SEARCH_USER_GUIDE.md#metadata-based-grouping)
- Technical implementation: [Developer Guide § Metadata Grouping Engine](ENHANCED_SEARCH_DEVELOPER_GUIDE.md#metadata-grouping-engine)
- API reference: [API Reference § Metadata Grouping Functions](ENHANCED_SEARCH_API_REFERENCE.md#metadata-grouping-functions)

**📚 Collection Creation**:
- User workflow: [User Guide § Creating Collections](ENHANCED_SEARCH_USER_GUIDE.md#creating-collections)
- API integration: [API Reference § Collection Management Functions](ENHANCED_SEARCH_API_REFERENCE.md#collection-management-functions)
- Troubleshooting: [Troubleshooting Guide § Collection Creation Issues](ENHANCED_SEARCH_TROUBLESHOOTING.md#collection-creation-issues)

**⚡ Performance Optimization**:
- User settings: [User Guide § Performance Optimization](ENHANCED_SEARCH_USER_GUIDE.md#performance-optimization)
- Technical details: [Performance Guide](ENHANCED_SEARCH_PERFORMANCE_GUIDE.md)
- Integration patterns: [Integration Guide § Performance Integration](ENHANCED_SEARCH_INTEGRATION_GUIDE.md#performance-integration)

## Implementation Overview

### Key Features Implemented

✅ **Smart Title Matching**
- Fuzzy string matching with Levenshtein distance
- Article handling in multiple languages
- Sequel and series detection
- Configurable similarity thresholds

✅ **Metadata-Based Grouping**
- 14+ supported metadata fields
- Hierarchical and flat grouping strategies
- Custom NFO field support
- Dynamic field detection

✅ **Collection Integration**
- One-click collection creation
- Intelligent naming suggestions
- Batch operations support
- Full Jellyfin API integration

✅ **Performance Optimization**
- Intelligent sampling for large libraries (>1000 items)
- <100ms target processing time
- Memory-conscious algorithms
- React virtualization support

✅ **User Experience**
- Persistent user preferences
- Backward compatibility maintained
- Material-UI v6 integration
- Responsive design

### Technical Specifications

**Architecture**: React hooks-based with TypeScript  
**Compatibility**: Chrome 27+, last 2 versions of major browsers  
**Performance**: <100ms grouping for 1000+ items  
**Memory**: Optimized for <100MB usage  
**Testing**: 51 passing core algorithm tests  
**Coverage**: Comprehensive error handling and edge cases  

### File Structure

```
src/apps/stable/features/search/
├── hooks/
│   ├── useGroupedSearch.ts      # Main search hook with grouping
│   └── useSearchItems.ts        # Base search API integration
├── components/
│   ├── SearchGroupingControls.tsx    # User controls
│   ├── GroupedSearchResults.tsx      # Results display
│   ├── MetadataGroupDisplay.tsx      # Metadata groups
│   └── CollectionCreationDialog.tsx  # Collection UI
├── routes/
│   └── search.tsx               # Main search route
└── types.ts                     # TypeScript definitions

src/utils/
├── titleMatching.ts             # Fuzzy matching algorithms
├── titleGrouping.ts             # Title-based grouping
├── metadataGrouping.ts          # Metadata-based grouping
└── collectionManager.ts         # Collection operations
```

## Getting Started

### For Users
1. **Quick Start**: Navigate to Search in Jellyfin Web
2. **Enable Grouping**: Use the grouping controls to enable features
3. **Explore**: Try different grouping strategies and metadata fields
4. **Create Collections**: Convert search groups into collections
5. **Get Help**: Reference the [User Guide](ENHANCED_SEARCH_USER_GUIDE.md) for detailed instructions

### For Developers
1. **Understand Architecture**: Read the [Developer Guide](ENHANCED_SEARCH_DEVELOPER_GUIDE.md)
2. **Explore APIs**: Review the [API Reference](ENHANCED_SEARCH_API_REFERENCE.md)
3. **Set Up Development**: Follow the main project setup instructions
4. **Run Tests**: Execute `npm test` to run the test suite
5. **Optimize Performance**: Use the [Performance Guide](ENHANCED_SEARCH_PERFORMANCE_GUIDE.md)

### For System Administrators
1. **Performance Planning**: Review [Performance Guide](ENHANCED_SEARCH_PERFORMANCE_GUIDE.md)
2. **Integration Planning**: Read [Integration Guide](ENHANCED_SEARCH_INTEGRATION_GUIDE.md)
3. **Deployment**: Follow standard Jellyfin Web deployment procedures
4. **Monitoring**: Set up performance monitoring as described
5. **Support**: Use [Troubleshooting Guide](ENHANCED_SEARCH_TROUBLESHOOTING.md) for issues

## Version History

### Phase 1: Core Title Matching (Completed)
- Fuzzy string matching with Levenshtein distance
- Title normalization and article handling
- Sequel detection patterns
- Performance optimization with early termination

### Phase 2: Enhanced Search Hooks (Completed)
- `useGroupedSearch` hook implementation
- Backward compatibility with `useSearchItems`
- TypeScript type system
- Comprehensive error handling

### Phase 3: UI Components (Completed)
- Material-UI v6 integration
- Search grouping controls
- Grouped results display
- Persistent user preferences

### Phase 4: Metadata Grouping (Completed)
- 14+ metadata field support
- Hierarchical and flat strategies
- Custom field detection
- Dynamic field availability

### Phase 5: Collection Integration (Completed)
- Collection creation from groups
- Smart naming suggestions
- Jellyfin API integration
- Batch operations support

### Phase 6: Testing & Polish (Completed)
- Comprehensive test suite (51 tests)
- Performance benchmarking
- TypeScript compliance
- Production readiness

## Support and Community

### Getting Help
- **Documentation Issues**: Create issues in the jellyfin-web repository
- **Feature Requests**: Use Jellyfin's feature request system
- **Community Support**: Join Jellyfin Discord and forums
- **Bug Reports**: Include browser console logs and reproduction steps

### Contributing
- **Code Contributions**: Follow Jellyfin's contribution guidelines
- **Documentation**: Help improve these guides
- **Testing**: Report issues and test new features
- **Translations**: Use Jellyfin's Weblate instance

### Feedback
We value your feedback on the enhanced search functionality:
- **User Experience**: How can we improve the interface?
- **Performance**: Are you experiencing any slowdowns?
- **Features**: What additional grouping or search features would be helpful?
- **Integration**: How well does it work with your existing workflow?

For technical support, please include:
- Browser version and type
- Library size and content types
- Search terms and expected behavior
- Console error messages if any
- Performance characteristics (slow, fast, etc.)

---

**Last Updated**: 2025-01-22  
**Version**: 1.0.0  
**Status**: Production Ready ✅