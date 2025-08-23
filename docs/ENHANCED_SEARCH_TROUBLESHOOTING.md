# Enhanced Search Troubleshooting Guide

## Overview

This troubleshooting guide helps diagnose and resolve common issues with the enhanced search functionality in Jellyfin Web. Issues are categorized by symptoms and include step-by-step resolution procedures.

## Quick Diagnostic Checklist

Before diving into specific issues, run through this quick checklist:

1. **Browser Console**: Open developer tools (F12) and check for JavaScript errors
2. **Network Tab**: Verify API calls are completing successfully
3. **Feature Flags**: Ensure enhanced search features are enabled
4. **Search Term**: Try different search terms to isolate the issue
5. **Browser**: Test in a different browser or incognito mode
6. **Cache**: Clear browser cache and reload the page

## Search Functionality Issues

### Issue: Search Returns No Results

**Symptoms**:
- Search box appears but no results are shown
- "No items found" message displays for known content
- Loading indicator appears but never completes

**Diagnostic Steps**:

1. **Check Browser Console**:
   ```javascript
   // Open browser developer tools (F12) and look for errors like:
   // "TypeError: Cannot read property 'map' of undefined"
   // "Network Error: Failed to fetch"
   ```

2. **Verify API Connection**:
   ```javascript
   // In browser console, test API connectivity:
   fetch('/Search/Hints?searchTerm=test')
     .then(response => response.json())
     .then(data => console.log('API Response:', data))
     .catch(error => console.error('API Error:', error));
   ```

3. **Check Search Parameters**:
   - Verify search term is not empty
   - Check for special characters that might break the query
   - Try simpler search terms (single words)

**Solutions**:

1. **API Connection Issues**:
   ```typescript
   // Check Jellyfin server connection
   // Verify server is running and accessible
   // Check network firewall settings
   ```

2. **Authentication Problems**:
   ```typescript
   // Re-login to Jellyfin Web
   // Clear authentication tokens and re-authenticate
   ```

3. **Cache Issues**:
   ```bash
   # Clear browser cache and localStorage
   # Chrome: Ctrl+Shift+Delete
   # Firefox: Ctrl+Shift+Delete
   # Or try incognito/private browsing
   ```

### Issue: Search Results Are Incomplete

**Symptoms**:
- Some expected items are missing from results
- Results appear but are limited in number
- Only certain item types are shown

**Diagnostic Steps**:

1. **Check Collection Types**:
   ```typescript
   // Verify collection type filters in search request
   const params = new URLSearchParams(window.location.search);
   console.log('Collection Type:', params.get('collectionType'));
   ```

2. **Verify Item Permissions**:
   - Check user permissions for different content types
   - Verify parental control settings
   - Check library access permissions

3. **Test Different Search Terms**:
   - Try searching for items you know exist
   - Use exact titles vs. partial matches
   - Test with different media types

**Solutions**:

1. **Permission Issues**:
   - Contact Jellyfin administrator to verify user permissions
   - Check library access settings
   - Verify parental controls are not filtering content

2. **Search Configuration**:
   ```typescript
   // Check search configuration in user settings
   // Verify all content types are enabled for search
   ```

### Issue: Search Is Very Slow

**Symptoms**:
- Search takes more than 10 seconds to complete
- Browser becomes unresponsive during search
- Timeout errors in console

**Diagnostic Steps**:

1. **Monitor Performance**:
   ```javascript
   // In browser console, monitor search performance:
   const start = performance.now();
   // Perform search
   const end = performance.now();
   console.log(`Search took ${end - start}ms`);
   ```

2. **Check Library Size**:
   - Note the size of your media library
   - Check if intelligent sampling is enabled
   - Verify performance thresholds

3. **Monitor Network Activity**:
   - Open Network tab in developer tools
   - Check for slow API responses
   - Look for multiple concurrent requests

**Solutions**:

1. **Enable Intelligent Sampling**:
   ```typescript
   // For libraries >1000 items, enable intelligent sampling
   const searchPreferences = {
     ...currentPreferences,
     performance: {
       useIntelligentSampling: true,
       maxProcessingTime: 2000
     }
   };
   ```

2. **Optimize Search Terms**:
   - Use more specific search terms
   - Avoid very short search terms (1-2 characters)
   - Use quotes for exact matches

3. **Browser Optimization**:
   ```javascript
   // Clear browser cache and data
   // Close other tabs to free memory
   // Disable browser extensions that might interfere
   ```

## Grouping Issues

### Issue: Title Grouping Not Working

**Symptoms**:
- Items that should be grouped appear separately
- Grouping controls are visible but have no effect
- All items appear in "Ungrouped" section

**Diagnostic Steps**:

1. **Check Grouping Settings**:
   ```javascript
   // In browser console, check grouping options:
   const groupingOptions = JSON.parse(localStorage.getItem('jellyfin-search-preferences'));
   console.log('Grouping Options:', groupingOptions);
   ```

2. **Verify Title Similarity**:
   ```typescript
   // Test title similarity in console:
   import { calculateSimilarityScore } from '../utils/titleMatching';
   
   const score = calculateSimilarityScore('The Matrix', 'Matrix');
   console.log('Similarity Score:', score); // Should be >90
   ```

3. **Check Processing Time**:
   - Monitor grouping processing time in browser console
   - Look for timeout errors during grouping

**Solutions**:

1. **Adjust Grouping Strategy**:
   ```typescript
   // Try different grouping strategies:
   // Conservative (85% threshold)
   // Moderate (70% threshold) - Default
   // Aggressive (55% threshold)
   ```

2. **Check Title Quality**:
   - Ensure titles are properly formatted
   - Look for unusual characters or formatting
   - Verify titles are not empty or null

3. **Reset Grouping Preferences**:
   ```javascript
   // Clear and reset grouping preferences:
   localStorage.removeItem('jellyfin-search-preferences');
   location.reload();
   ```

### Issue: False Positive Grouping

**Symptoms**:
- Unrelated items are grouped together
- Groups contain items that don't belong
- Too many items in single groups

**Diagnostic Steps**:

1. **Check Grouping Thresholds**:
   ```typescript
   // Review similarity scores for grouped items:
   const groupDebugInfo = {
     strategy: 'moderate',
     threshold: 70,
     items: groupItems.map(item => ({
       title: item.Name,
       normalizedTitle: normalizeTitle(item.Name)
     }))
   };
   console.log('Group Debug:', groupDebugInfo);
   ```

2. **Analyze Title Patterns**:
   - Check if titles have common words causing false matches
   - Look for very short titles that match too broadly
   - Verify sequel detection is working correctly

**Solutions**:

1. **Use Conservative Strategy**:
   ```typescript
   // Switch to conservative grouping for stricter matching:
   const options = {
     strategy: GroupingStrategy.Conservative,
     threshold: 85
   };
   ```

2. **Adjust Group Size Limits**:
   ```typescript
   // Set maximum group size to prevent large false groups:
   const options = {
     maxGroupSize: 10,
     minGroupSize: 2
   };
   ```

### Issue: Metadata Grouping Problems

**Symptoms**:
- Metadata grouping controls don't appear
- Metadata groups are empty
- Custom metadata fields not detected

**Diagnostic Steps**:

1. **Check Available Metadata Fields**:
   ```javascript
   // Test metadata field detection:
   const availableFields = detectAvailableMetadataFields(searchResults);
   console.log('Available Metadata Fields:', availableFields);
   ```

2. **Verify Metadata Quality**:
   ```javascript
   // Check metadata coverage:
   const metadataStats = searchResults.reduce((stats, item) => {
     stats.total++;
     if (item.Genres?.length) stats.hasGenre++;
     if (item.ProductionYear) stats.hasYear++;
     if (item.Studios?.length) stats.hasStudio++;
     return stats;
   }, { total: 0, hasGenre: 0, hasYear: 0, hasStudio: 0 });
   console.log('Metadata Coverage:', metadataStats);
   ```

3. **Test Metadata Extraction**:
   ```typescript
   // Test metadata extraction for specific fields:
   searchResults.forEach(item => {
     console.log({
       title: item.Name,
       genre: extractMetadataValue(item, MetadataGroupingField.Genre),
       year: extractMetadataValue(item, MetadataGroupingField.Year),
       studio: extractMetadataValue(item, MetadataGroupingField.Studio)
     });
   });
   ```

**Solutions**:

1. **Improve Metadata Quality**:
   - Use Jellyfin's metadata providers to enrich content
   - Manually add missing metadata for important items
   - Use NFO files for custom metadata

2. **Lower Coverage Threshold**:
   ```typescript
   // Allow fields with lower coverage to appear:
   const options = {
     metadataGrouping: {
       minCoverage: 0.2 // Allow fields present in 20% of items
     }
   };
   ```

3. **Custom Field Configuration**:
   ```typescript
   // Configure custom metadata field extraction:
   const options = {
     metadataGrouping: {
       primaryField: MetadataGroupingField.Custom,
       customFieldName: 'YourCustomField'
     }
   };
   ```

## Collection Creation Issues

### Issue: Collection Creation Fails

**Symptoms**:
- "Create Collection" button doesn't respond
- Error messages during collection creation
- Collections are created but appear empty

**Diagnostic Steps**:

1. **Check API Permissions**:
   ```javascript
   // Test collection creation API:
   fetch('/Collections', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({
       Name: 'Test Collection',
       ItemIdList: ['test-item-id']
     })
   })
   .then(response => {
     console.log('Collection API Status:', response.status);
     return response.json();
   })
   .then(data => console.log('Collection API Response:', data))
   .catch(error => console.error('Collection API Error:', error));
   ```

2. **Verify User Permissions**:
   - Check if user has rights to create collections
   - Verify administrative privileges if required
   - Test with different user accounts

3. **Check Item IDs**:
   ```javascript
   // Verify item IDs are valid:
   const itemIds = group.items.map(item => item.Id).filter(Boolean);
   console.log('Item IDs for Collection:', itemIds);
   ```

**Solutions**:

1. **Permission Issues**:
   - Contact Jellyfin administrator to verify collection creation permissions
   - Ensure user account has necessary privileges
   - Check library-specific permissions

2. **API Issues**:
   ```typescript
   // Implement retry logic for API failures:
   async function createCollectionWithRetry(api, name, itemIds, maxRetries = 3) {
     for (let attempt = 1; attempt <= maxRetries; attempt++) {
       try {
         return await createCollection(api, name, itemIds);
       } catch (error) {
         if (attempt === maxRetries) throw error;
         await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
       }
     }
   }
   ```

3. **Data Validation**:
   ```typescript
   // Validate collection data before creation:
   function validateCollectionData(name: string, itemIds: string[]) {
     const errors = [];
     if (!name || name.trim().length === 0) {
       errors.push('Collection name is required');
     }
     if (!itemIds || itemIds.length === 0) {
       errors.push('At least one item is required');
     }
     return errors;
   }
   ```

### Issue: Collection Names Are Incorrect

**Symptoms**:
- Generated collection names don't make sense
- Collection names are too generic or specific
- Names contain unwanted characters or formatting

**Diagnostic Steps**:

1. **Test Name Generation**:
   ```javascript
   // Debug collection name generation:
   const testGroup = {
     metadata: { baseTitle: 'Matrix', hasSequels: true },
     items: matrixMovies
   };
   const generatedName = generateCollectionName(testGroup);
   console.log('Generated Name:', generatedName);
   ```

2. **Check Title Quality**:
   ```javascript
   // Analyze base titles for naming:
   group.items.forEach(item => {
     console.log({
       original: item.Name,
       normalized: normalizeTitle(item.Name),
       baseTitle: extractBaseTitle(item.Name)
     });
   });
   ```

**Solutions**:

1. **Manual Name Override**:
   ```typescript
   // Allow users to edit generated names:
   function CollectionCreationDialog({ group }) {
     const [collectionName, setCollectionName] = useState(
       generateCollectionName(group)
     );
     
     return (
       <TextField
         label="Collection Name"
         value={collectionName}
         onChange={(e) => setCollectionName(e.target.value)}
       />
     );
   }
   ```

2. **Improve Title Extraction**:
   ```typescript
   // Enhanced base title extraction:
   function extractImprovedBaseTitle(title: string): string {
     let baseTitle = normalizeTitle(title);
     
     // Remove year indicators
     baseTitle = baseTitle.replace(/\(\d{4}\)/g, '');
     
     // Remove sequel patterns
     for (const pattern of SEQUEL_PATTERNS) {
       baseTitle = baseTitle.replace(pattern, '');
     }
     
     return baseTitle.trim();
   }
   ```

3. **Custom Naming Strategies**:
   ```typescript
   // Implement custom naming strategies:
   enum CollectionNamingStrategy {
     Simple = 'simple',           // "Matrix Collection"
     Descriptive = 'descriptive', // "Matrix Movie Series (3 items)"
     Metadata = 'metadata'        // "Action Movies from 2023"
   }
   ```

## Performance Issues

### Issue: Page Becomes Unresponsive

**Symptoms**:
- Browser freezes during search operations
- Page takes a long time to render results
- High CPU usage during search

**Diagnostic Steps**:

1. **Monitor Performance Metrics**:
   ```javascript
   // Track performance in browser console:
   performance.mark('search-start');
   // Perform search operation
   performance.mark('search-end');
   performance.measure('search-duration', 'search-start', 'search-end');
   const measures = performance.getEntriesByType('measure');
   console.log('Search Performance:', measures);
   ```

2. **Check Memory Usage**:
   ```javascript
   // Monitor memory usage:
   if (performance.memory) {
     console.log({
       usedJSHeapSize: performance.memory.usedJSHeapSize,
       totalJSHeapSize: performance.memory.totalJSHeapSize,
       jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
     });
   }
   ```

3. **Analyze Component Rendering**:
   ```typescript
   // Use React DevTools Profiler to identify slow components
   // Check for unnecessary re-renders
   // Look for missing memoization
   ```

**Solutions**:

1. **Enable Performance Optimizations**:
   ```typescript
   // Enable intelligent sampling for large datasets:
   const performanceSettings = {
     useIntelligentSampling: true,
     maxProcessingTime: 1000, // 1 second limit
     largeDatasetThreshold: 500
   };
   ```

2. **Implement Virtualization**:
   ```typescript
   // Use react-window for large lists:
   import { FixedSizeList as List } from 'react-window';
   
   function VirtualizedResults({ items }) {
     return (
       <List
         height={600}
         itemCount={items.length}
         itemSize={100}
         itemData={items}
       >
         {({ index, style, data }) => (
           <div style={style}>
             <ItemCard item={data[index]} />
           </div>
         )}
       </List>
     );
   }
   ```

3. **Optimize Component Memoization**:
   ```typescript
   // Memoize expensive components:
   const MemoizedGroupDisplay = React.memo(GroupDisplay, (prevProps, nextProps) => {
     return (
       prevProps.group.metadata.baseTitle === nextProps.group.metadata.baseTitle &&
       prevProps.group.items.length === nextProps.group.items.length
     );
   });
   ```

### Issue: High Memory Usage

**Symptoms**:
- Browser tab crashes due to memory limits
- System becomes slow while using search
- "Out of memory" errors in console

**Diagnostic Steps**:

1. **Memory Profiling**:
   ```javascript
   // Use Chrome DevTools Memory tab
   // Take heap snapshots before and after search
   // Look for memory leaks in retained objects
   ```

2. **Check Data Structures**:
   ```javascript
   // Monitor data structure sizes:
   console.log({
     searchResultsSize: JSON.stringify(searchResults).length,
     groupedResultsSize: JSON.stringify(groupedResults).length,
     itemCount: searchResults.reduce((sum, section) => sum + section.items.length, 0)
   });
   ```

**Solutions**:

1. **Implement Data Cleanup**:
   ```typescript
   // Clean up unused data:
   useEffect(() => {
     return () => {
       // Cleanup function
       setSearchResults([]);
       setGroupedResults([]);
     };
   }, []);
   ```

2. **Use Pagination**:
   ```typescript
   // Implement pagination for large result sets:
   function usePaginatedResults(items: BaseItemDto[], pageSize = 50) {
     const [currentPage, setCurrentPage] = useState(0);
     
     const paginatedItems = useMemo(() => {
       const start = currentPage * pageSize;
       return items.slice(start, start + pageSize);
     }, [items, currentPage, pageSize]);
     
     return { paginatedItems, currentPage, setCurrentPage };
   }
   ```

3. **Optimize Data Structures**:
   ```typescript
   // Use more efficient data structures:
   const itemMap = useMemo(() => 
     new Map(items.map(item => [item.Id!, item])),
     [items]
   );
   ```

## Browser-Specific Issues

### Chrome/Chromium Issues

**Issue**: Search results flicker during rendering

**Solution**:
```css
/* Add to component styles: */
.search-results {
  transform: translateZ(0); /* Force hardware acceleration */
  will-change: transform;
}
```

**Issue**: Console errors about passive event listeners

**Solution**:
```typescript
// Use passive event listeners:
useEffect(() => {
  const handleScroll = (e: Event) => { /* handler */ };
  element.addEventListener('scroll', handleScroll, { passive: true });
  return () => element.removeEventListener('scroll', handleScroll);
}, []);
```

### Firefox Issues

**Issue**: Slow grouping performance in Firefox

**Solution**:
```typescript
// Use requestIdleCallback for better performance:
function performGroupingWithIdle(items: BaseItemDto[], options: GroupingOptions) {
  return new Promise<GroupingResult>(resolve => {
    const performWork = (deadline: IdleDeadline) => {
      if (deadline.timeRemaining() > 5) {
        const result = groupItemsByTitle(items, options);
        resolve(result);
      } else {
        requestIdleCallback(performWork);
      }
    };
    requestIdleCallback(performWork);
  });
}
```

### Safari Issues

**Issue**: Local storage quota exceeded

**Solution**:
```typescript
// Implement safe localStorage with quota management:
function safeSetItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      // Clean up old preferences
      const keys = Object.keys(localStorage);
      keys.filter(k => k.startsWith('jellyfin-search-'))
           .slice(0, -5) // Keep last 5 entries
           .forEach(k => localStorage.removeItem(k));
      
      try {
        localStorage.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}
```

## Development and Debugging

### Enable Debug Mode

```typescript
// Add debug configuration to localStorage:
localStorage.setItem('jellyfin-search-debug', JSON.stringify({
  enableLogging: true,
  showPerformanceMetrics: true,
  debugGrouping: true,
  logLevel: 'verbose'
}));

// Reload page to enable debug mode
location.reload();
```

### Debug Utilities

```javascript
// Add these functions to browser console for debugging:

// Analyze search results
function analyzeSearchResults() {
  const results = window.__JELLYFIN_SEARCH_RESULTS__ || [];
  console.table(results.map(section => ({
    section: section.title,
    itemCount: section.items.length,
    hasGroups: !!section.groups,
    groupCount: section.groups?.length || 0
  })));
}

// Test title similarity
function testTitleSimilarity(title1, title2) {
  // This requires the titleMatching module to be available
  console.log({
    titles: [title1, title2],
    normalized: [normalizeTitle(title1), normalizeTitle(title2)],
    score: calculateSimilarityScore(title1, title2),
    isMatch: calculateSimilarityScore(title1, title2) >= 70
  });
}

// Performance benchmark
function benchmarkGrouping(items, iterations = 10) {
  const times = [];
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    groupItemsByTitle(items, { strategy: GroupingStrategy.Moderate });
    times.push(performance.now() - start);
  }
  
  console.log({
    itemCount: items.length,
    averageTime: times.reduce((sum, time) => sum + time, 0) / times.length,
    minTime: Math.min(...times),
    maxTime: Math.max(...times)
  });
}
```

### Common Error Messages and Solutions

| Error Message | Cause | Solution |
|---------------|-------|----------|
| "Cannot read property 'map' of undefined" | Search results are undefined | Check API response and error handling |
| "TypeError: items.filter is not a function" | Items is not an array | Validate data structure before processing |
| "RangeError: Maximum call stack size exceeded" | Infinite recursion in grouping | Check for circular references in data |
| "QuotaExceededError: Failed to execute 'setItem'" | localStorage quota exceeded | Implement safe storage with cleanup |
| "NetworkError: Failed to fetch" | API connectivity issues | Check server status and network connection |
| "SyntaxError: Unexpected token < in JSON" | HTML error page returned as JSON | Check API endpoints and authentication |

### Log Analysis

```javascript
// Enable comprehensive logging:
window.__JELLYFIN_SEARCH_DEBUG__ = {
  logApiCalls: true,
  logGroupingOperations: true,
  logPerformanceMetrics: true,
  logUserInteractions: true
};

// View logs:
console.log('Search Logs:', window.__JELLYFIN_SEARCH_LOGS__);
```

### Performance Monitoring

```typescript
// Add performance monitoring:
function withPerformanceMonitoring<T>(
  operation: () => T,
  operationName: string
): T {
  const start = performance.now();
  try {
    const result = operation();
    const duration = performance.now() - start;
    
    if (duration > 100) { // Log slow operations
      console.warn(`Slow operation: ${operationName} took ${duration.toFixed(2)}ms`);
    }
    
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    console.error(`Failed operation: ${operationName} failed after ${duration.toFixed(2)}ms`, error);
    throw error;
  }
}
```

## Getting Additional Help

If the troubleshooting steps don't resolve your issue:

1. **Check Jellyfin Forums**: Search for similar issues on the Jellyfin community forums
2. **GitHub Issues**: Review and create issues in the jellyfin-web repository
3. **Discord Community**: Join the Jellyfin Discord for real-time assistance
4. **Documentation**: Review the complete enhanced search documentation
5. **Bug Reports**: Include browser console logs, network activity, and reproduction steps

### Information to Include in Bug Reports

- **Browser**: Version and type (Chrome 118, Firefox 119, etc.)
- **Jellyfin Version**: Server and web client versions
- **Library Size**: Approximate number of items in your library
- **Search Terms**: Specific terms that cause issues
- **Console Logs**: JavaScript errors and warnings
- **Network Activity**: Failed API requests or slow responses
- **Reproduction Steps**: Step-by-step instructions to reproduce the issue
- **Expected vs. Actual**: What you expected to happen vs. what actually happened