# DOM Traversal Benchmark

A comprehensive JavaScript benchmarking tool for comparing different DOM tree traversal methods. This tool helps developers understand the performance characteristics of various approaches to navigating and processing DOM elements.

## 🚀 Features

- **Six different traversal methods** for comprehensive comparison:
    - `getElementsByTagName("*")` with for-loop
    - `TreeWalker`
    - Recursive traversal using `element.children`
    - Iterative traversal using a stack
    - `querySelectorAll("*")`
    - `NodeIterator`

- **Multiple test scenarios**:
    - Main performance comparison with statistical analysis
    - Different tree sizes (small, medium, large)
    - Memory usage analysis
    - Stability testing (coefficient of variation)

- **Detailed reporting**:
    - Execution times (average, minimum, maximum)
    - Relative speed comparison
    - Statistical significance analysis
    - Scalability analysis
    - Memory consumption metrics

## 📊 Tested Methods

| Method                      | Description                                   | Use Case                                    |
| --------------------------- | --------------------------------------------- | ------------------------------------------- |
| `getElementsByTagName("*")` | Returns live HTMLCollection of all elements   | Fastest for simple collections              |
| `TreeWalker`                | Provides methods to traverse DOM tree         | Efficient for complex traversals            |
| Recursive (children)        | Uses recursive function with element.children | Clean code, but may hit call stack limits   |
| Iterative (stack)           | Uses explicit stack for traversal             | Avoids recursion limits, predictable memory |
| `querySelectorAll("*")`     | Returns static NodeList of all elements       | Flexible but generally slower               |
| `NodeIterator`              | Alternative to TreeWalker                     | Similar to TreeWalker with different API    |

## 🛠️ Installation & Usage

### Quick Start (Browser Console)

1. Open any webpage in Chrome/Firefox/Safari
2. Open Developer Tools (F12)
3. Navigate to Console tab
4. Copy the entire script and paste it into console
5. Press Enter
6. Click the "Run Performance Tests" button that appears

### Manual Integration

```javascript
// Include the script in your project
<script src="dom-traversal-benchmark.js"></script>;

// Or load it dynamically
const script = document.createElement('script');
script.src = 'dom-traversal-benchmark.js';
document.head.appendChild(script);
```

## 📈 Understanding Results

### Key Metrics

- **Average Time**: Mean execution time across 100 iterations
- **Minimum/Maximum**: Best and worst case performance
- **Relative Speed**: Percentage compared to fastest method
- **Coefficient of Variation**: Stability indicator (<10% = stable)

### Statistical Analysis

The benchmark performs:

- **Warm-up iterations** to minimize JIT compilation effects
- **Randomized execution order** to prevent caching bias
- **Element count verification** to ensure consistency
- **Significance testing** between top performers

## 🏆 Typical Results

Based on extensive testing, methods generally rank as follows (fastest to slowest):

1. **TreeWalker** / **NodeIterator** - Most efficient for deep traversal
2. **getElementsByTagName** - Fast for simple cases
3. **Iterative (stack)** - Consistent performance
4. **Recursive (children)** - Clean but slower with deep trees
5. **querySelectorAll** - Most flexible but slowest

**Note**: Results vary by browser, DOM size, and tree structure.

## 📝 Recommendations

### When to use each method:

| Scenario                      | Recommended Method             |
| ----------------------------- | ------------------------------ |
| Simple element collection     | `getElementsByTagName`         |
| Complex tree traversal        | `TreeWalker`                   |
| Avoid recursion limits        | Iterative (stack)              |
| CSS selector flexibility      | `querySelectorAll`             |
| Memory-sensitive applications | `TreeWalker` or `NodeIterator` |

### Best Practices:

- **Small trees (<1000 nodes)**: Any method works, choose for readability
- **Large trees (>5000 nodes)**: Prefer `TreeWalker` or iterative approaches
- **Frequent updates**: Consider memory implications
- **Cross-browser**: Test all major browsers as performance varies

## ⚙️ Technical Details

### Tree Generation

The benchmark creates test trees with configurable:

- **Depth**: How many levels deep (default: 6)
- **Breadth**: How many children per node (default: 4)
- **Element types**: Mix of `div`, `span`, `p`, `a` elements

### Test Configuration

- **Iterations**: 100 runs per method
- **Tree sizes**: Small (depth:4, breadth:3), Medium (5,4), Large (6,5)
- **Memory testing**: 10 runs with GC considerations
- **Warm-up**: 10 iterations before timing

## 🌐 Browser Compatibility

| Browser     | Status          | Notes                       |
| ----------- | --------------- | --------------------------- |
| Chrome 60+  | ✅ Full support | Best performance            |
| Firefox 55+ | ✅ Full support | Slightly different rankings |
| Safari 11+  | ✅ Full support | Good overall                |
| Edge 79+    | ✅ Full support | Chromium-based              |
| IE 11       | ⚠️ Limited      | No `performance.memory`     |

## ⚠️ Limitations & Considerations

1. **Synthetic DOM**: Tests use generated trees, not real websites
2. **CPU Throttling**: Browser extensions/background processes may affect results
3. **Memory Measurement**: `performance.memory` is Chrome-only
4. **Garbage Collection**: May introduce variance in memory tests
5. **Real-world vs Synthetic**: Actual website performance may differ

## 🔬 Advanced Usage

### Custom Tree Configuration

```javascript
// Modify these values in the script:
createLargeTree(container, depth, breadth); // Line ~33
```

### Adding Custom Methods

Extend the `methods` array in `runPerformanceTests()` function with your own traversal implementation.

### Integration with Testing Frameworks

The benchmark can be adapted for use with Jest, Mocha, or other testing frameworks by exposing the test functions.

## 📚 Further Reading

- [MDN: TreeWalker](https://developer.mozilla.org/en-US/docs/Web/API/TreeWalker)
- [MDN: NodeIterator](https://developer.mozilla.org/en-US/docs/Web/API/NodeIterator)
- [Web Performance APIs](https://developer.mozilla.org/en-US/docs/Web/API/Performance)
- [DOM Living Standard](https://dom.spec.whatwg.org/)

## 🤝 Contributing

Found an issue or have an improvement?

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License
