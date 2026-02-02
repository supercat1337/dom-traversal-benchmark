// @ts-check

/** @param {number} ms  */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Create a large DOM tree
/**
 *
 * @param {HTMLElement} container
 * @param {number} depth
 * @param {number} breadth
 * @returns
 */
function createLargeTree(container, depth, breadth) {
    if (depth <= 0) return;

    for (let i = 0; i < breadth; i++) {
        const div = document.createElement('div');
        const span = document.createElement('span');
        const p = document.createElement('p');
        const a = document.createElement('a');

        div.className = `node depth-${depth}`;
        span.textContent = `Span ${depth}.${i}`;
        p.textContent = `Paragraph ${depth}.${i}`;
        a.textContent = `Link ${depth}.${i}`;
        a.href = '#';

        div.appendChild(span);
        div.appendChild(p);
        div.appendChild(a);

        createLargeTree(div, depth - 1, breadth);
        container.appendChild(div);
    }
}

// Helper function to process an element
/**
 *
 * @param {HTMLElement|Element|Node} element
 * @returns {number}
 */
function processElement(element) {
    if (!element || !(element instanceof Element)) return 0;

    // Perform several operations on the element
    const tag = element.tagName;
    const className = element.className;
    const hasChildren = element.children.length > 0;
    const textLength = element.textContent.length;

    // Simulate useful work
    if (element && element instanceof HTMLElement) {
        element.dataset.processed = 'true';
    }
    return tag.length + className.length + textLength;
}

// Method 1: getElementsByTagName("*") with iteration
/** @param {HTMLElement} root */
function traverseGetElementsByTagName(root) {
    const start = performance.now();
    const elements = root.getElementsByTagName('*');

    let total = 0;
    let count = 0;
    // Iterate through all elements
    for (let i = 0; i < elements.length; i++) {
        total += processElement(elements[i]);
        count++;
    }

    const end = performance.now();
    return {
        time: end - start,
        processed: total,
        count: count,
    };
}

// Method 2: TreeWalker with iteration
/** @param {HTMLElement} root */
function traverseTreeWalker(root) {
    const start = performance.now();
    const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_ELEMENT,
        {
            acceptNode: function (node) {
                // Skip the root element to match other methods
                if (node === root) {
                    return NodeFilter.FILTER_SKIP;
                }
                return NodeFilter.FILTER_ACCEPT;
            },
        },
        // @ts-ignore
        false
    );

    let total = 0;
    let count = 0;
    let node;
    while ((node = walker.nextNode())) {
        if (!node) continue;

        total += processElement(node);
        count++;
    }

    const end = performance.now();
    return {
        time: end - start,
        processed: total,
        count: count,
    };
}

// Method 3: Recursive traversal with element.children
/** @param {HTMLElement} root */
function traverseRecursive(root) {
    const start = performance.now();
    let total = 0;
    let count = 0;

    function traverse(/** @type {Element} */ node) {
        // Skip the root element
        if (node !== root) {
            total += processElement(node);
            count++;
        }

        const children = node.children;
        for (let i = 0; i < children.length; i++) {
            traverse(children[i]);
        }
    }

    traverse(root);

    const end = performance.now();
    return {
        time: end - start,
        processed: total,
        count: count,
    };
}

// Method 4: Iterative traversal with firstElementChild/nextElementSibling
/** @param {HTMLElement} root */
function traverseIterative(root) {
    const start = performance.now();
    let total = 0;
    let count = 0;

    // Use a stack for traversal
    /** @type {Array<HTMLElement|Element>} */
    const stack = [root];

    while (stack.length > 0) {
        const node = stack.pop();

        if (!node) continue;

        // Skip the root element
        if (node !== root) {
            total += processElement(node);
            count++;
        }

        // Add children to the stack in reverse order
        // for forward traversal order
        for (let i = node.children.length - 1; i >= 0; i--) {
            stack.push(node.children[i]);
        }
    }

    const end = performance.now();
    return {
        time: end - start,
        processed: total,
        count: count,
    };
}

// Method 5: querySelectorAll('*') with iteration
/** @param {HTMLElement} root */
function traverseQuerySelectorAll(root) {
    const start = performance.now();
    const elements = root.querySelectorAll('*');

    let total = 0;
    let count = 0;
    // Iterate using classic for loop
    for (let i = 0; i < elements.length; i++) {
        total += processElement(elements[i]);
        count++;
    }

    const end = performance.now();
    return {
        time: end - start,
        processed: total,
        count: count,
    };
}

// Method 6: NodeIterator (alternative to TreeWalker)
/** @param {HTMLElement} root */
function traverseNodeIterator(root) {
    const start = performance.now();
    const iterator = document.createNodeIterator(
        root,
        NodeFilter.SHOW_ELEMENT,
        {
            acceptNode: function (node) {
                // Skip the root element to match other methods
                if (node === root) {
                    return NodeFilter.FILTER_SKIP;
                }
                return NodeFilter.FILTER_ACCEPT;
            },
        },
        // @ts-ignore
        false
    );

    let total = 0;
    let count = 0;
    let node;
    while ((node = iterator.nextNode())) {
        total += processElement(node);
        count++;
    }

    const end = performance.now();
    return {
        time: end - start,
        processed: total,
        count: count,
    };
}

// Run tests
function runPerformanceTests() {
    console.log('Preparing test environment...');

    const container = document.createElement('div');
    container.id = 'test-container';
    document.body.appendChild(container);

    // Create medium-sized tree for main test
    console.log('Creating test tree...');
    createLargeTree(container, 6, 4);

    const methods = [
        { name: 'getElementsByTagName("*") + for-loop', fn: traverseGetElementsByTagName },
        { name: 'TreeWalker', fn: traverseTreeWalker },
        { name: 'Recursive (children)', fn: traverseRecursive },
        { name: 'Iterative (stack)', fn: traverseIterative },
        { name: 'querySelectorAll("*")', fn: traverseQuerySelectorAll },
        { name: 'NodeIterator', fn: traverseNodeIterator },
    ];

    // First verify that all methods process the same number of elements
    console.log('\nVerifying element count consistency:');
    console.log('=====================================');

    /** @type {Record<string, number>} */
    const verificationResults = {};
    methods.forEach(method => {
        const result = method.fn(container);
        verificationResults[method.name] = result.count;
        console.log(`${method.name}: ${result.count} elements`);
    });

    // Verify that all methods found the same number of elements
    const counts = Object.values(verificationResults);
    const allEqual = counts.every(val => val === counts[0]);

    if (!allEqual) {
        console.warn('⚠️ Warning: Methods processed different number of elements!');
        console.warn('This may distort performance comparison results.');
    } else {
        console.log('✓ All methods processed the same number of elements');
    }

    // Warm-up before testing
    console.log('\nWarming up...');
    for (let i = 0; i < 10; i++) {
        methods.forEach(method => method.fn(container));
    }

    // Main testing
    console.log('\nRunning main performance tests...');
    const iterations = 100;
    console.log(`Number of iterations: ${iterations}`);
    /** @type {Record<string, { times: number[]; totalTime: number; minTime: number; maxTime: number; avgTime: number; processed: number }>} */
    const results = {};

    methods.forEach(method => {
        results[method.name] = {
            times: [],
            totalTime: 0,
            minTime: Infinity,
            maxTime: 0,
            avgTime: 0,
            processed: 0,
        };
    });

    // Run tests in random order to minimize caching effects
    for (let i = 0; i < iterations; i++) {
        // Shuffle method order
        const shuffledMethods = [...methods].sort(() => Math.random() - 0.5);

        shuffledMethods.forEach(method => {
            const start = performance.now();
            const result = method.fn(container);
            const end = performance.now();

            const time = end - start;
            const data = results[method.name];

            data.times.push(time);
            data.totalTime += time;
            data.minTime = Math.min(data.minTime, time);
            data.maxTime = Math.max(data.maxTime, time);
            data.processed = result.processed;
        });
    }

    // Calculate averages
    methods.forEach(method => {
        const data = results[method.name];
        data.avgTime = data.totalTime / iterations;
    });

    // Clean up test DOM
    document.body.removeChild(container);

    return results;
}

// Function for statistical analysis
/**
 *
 * @param {Record<string, { times: number[]; totalTime: number; minTime: number; maxTime: number; avgTime: number; processed: number }>} results
 * @returns
 */
function analyzeResults(results) {
    console.log('\nSTATISTICAL ANALYSIS OF RESULTS:');
    console.log('================================\n');

    // Find the fastest method
    const methodNames = Object.keys(results);
    let fastestMethod = methodNames[0];
    let fastestTime = results[fastestMethod].avgTime;

    methodNames.forEach(name => {
        if (results[name].avgTime < fastestTime) {
            fastestMethod = name;
            fastestTime = results[name].avgTime;
        }
    });

    // Output results table
    console.log('Results (sorted by speed):');
    console.log('─'.repeat(100));
    console.log(
        'Method'.padEnd(40) +
            'Average (ms)'.padEnd(15) +
            'Minimum (ms)'.padEnd(15) +
            'Maximum (ms)'.padEnd(15) +
            'Relative speed'
    );
    console.log('─'.repeat(100));

    const sortedMethods = methodNames.sort((a, b) => results[a].avgTime - results[b].avgTime);

    sortedMethods.forEach((name, index) => {
        const data = results[name];
        const relativeSpeed =
            fastestTime > 0 ? ((fastestTime / data.avgTime) * 100).toFixed(1) : 'N/A';

        console.log(
            `${index + 1}. ${name.padEnd(38)}` +
                `${data.avgTime.toFixed(3).padEnd(15)}` +
                `${data.minTime.toFixed(3).padEnd(15)}` +
                `${data.maxTime.toFixed(3).padEnd(15)}` +
                `${relativeSpeed}%`
        );
    });

    console.log('─'.repeat(100));

    // Statistical analysis
    console.log('\nANALYSIS:');
    console.log('=========\n');

    // Check statistical significance
    const significanceLevel = 0.05;
    const topMethods = sortedMethods; //.slice(0, 3);

    console.log('Top fastest methods:');
    topMethods.forEach((name, index) => {
        const data = results[name];
        console.log(`${index + 1}. ${name} (${data.avgTime.toFixed(3)} ms)`);
    });

    // Check if there's statistically significant difference between 1st and 2nd place
    if (topMethods.length >= 2) {
        const first = results[topMethods[0]];
        const second = results[topMethods[1]];
        const difference = second.avgTime - first.avgTime;
        const percentDifference = (difference / first.avgTime) * 100;

        console.log(
            `\nDifference between 1st and 2nd place: ${difference.toFixed(
                3
            )} ms (${percentDifference.toFixed(1)}%)`
        );

        if (percentDifference < 5) {
            console.log('✓ Difference less than 5% - methods can be considered equally fast');
        } else if (percentDifference < 15) {
            console.log('⚠️ Noticeable but not critical difference');
        } else {
            console.log('✗ Significant performance difference');
        }
    }

    // Stability analysis (coefficient of variation)
    console.log('\nSTABILITY ANALYSIS (coefficient of variation):');
    sortedMethods.forEach(name => {
        const data = results[name];
        // Standard deviation
        const squaredDiffs = data.times.map(time => Math.pow(time - data.avgTime, 2));
        const variance = squaredDiffs.reduce((a, b) => a + b, 0) / data.times.length;
        const stdDev = Math.sqrt(variance);
        /** @type {string} */
        const cv = ((stdDev / data.avgTime) * 100).toFixed(1);

        console.log(
            `${name}: ${cv}% ${
                parseFloat(cv) < 10
                    ? '✓ stable'
                    : parseFloat(cv) < 20
                      ? '⚠️ moderately stable'
                      : '✗ unstable'
            }`
        );
    });

    return {
        fastestMethod: fastestMethod,
        fastestTime: fastestTime,
        sortedResults: sortedMethods.map(name => ({
            name: name,
            data: results[name],
        })),
    };
}

// Test with different tree sizes
function runSizeComparison() {
    console.log('\n\nTEST WITH DIFFERENT TREE SIZES:');
    console.log('================================\n');

    const sizes = [
        { depth: 4, breadth: 3, name: 'Small tree' },
        { depth: 5, breadth: 4, name: 'Medium tree' },
        { depth: 6, breadth: 5, name: 'Large tree' },
    ];

    const methods = [
        { name: 'getElementsByTagName("*") + for-loop', fn: traverseGetElementsByTagName },
        { name: 'TreeWalker', fn: traverseTreeWalker },
        { name: 'Recursive (children)', fn: traverseRecursive },
        { name: 'Iterative (stack)', fn: traverseIterative },
        { name: 'querySelectorAll("*")', fn: traverseQuerySelectorAll },
        { name: 'NodeIterator', fn: traverseNodeIterator },
    ];

    /** @type {Record<string, Record<string, number>>} */
    const resultsBySize = {};
    /** @type {Array<[number, string]>} */
    let compressionResults = [];

    sizes.forEach(size => {
        console.log(`\n${size.name}:`);
        console.log('─'.repeat(50));

        const container = document.createElement('div');
        document.body.appendChild(container);
        createLargeTree(container, size.depth, size.breadth);
        console.log(`${size.name}: ${container.getElementsByTagName('*').length} elements`);

        /** @type {Record<string, number>} */
        const sizeResults = {};

        // Warm-up
        methods.forEach(method => method.fn(container));

        // Test each method
        methods.forEach(method => {
            const times = [];
            const iterations = size.depth <= 6 ? 100 : 50; // Fewer iterations for larger trees

            for (let i = 0; i < iterations; i++) {
                const start = performance.now();
                method.fn(container);
                const end = performance.now();
                times.push(end - start);
            }

            const avg = times.reduce((a, b) => a + b, 0) / times.length;
            sizeResults[method.name] = avg;

            compressionResults.push([avg, `${method.name}: ${avg.toFixed(3)} ms`]);
            console.log(`${method.name}: ${avg.toFixed(3)} ms`);
        });

        resultsBySize[size.name] = sizeResults;

        compressionResults.sort((a, b) => a[0] - b[0]);

        console.log(`\n${size.name} (Sorted list):`);
        console.log('─'.repeat(50));

        for (let i = 0; i < compressionResults.length; i++) {
            console.log(compressionResults[i][1]);
        }

        compressionResults = [];

        // Clean up
        document.body.removeChild(container);
    });

    console.log('─'.repeat(50));

    // Scalability analysis
    console.log('\nSCALABILITY ANALYSIS:');
    console.log('====================\n');

    methods.forEach(method => {
        console.log(`\n${method.name}:`);
        const times = sizes.map(size => resultsBySize[size.name][method.name]);

        // Calculate scaling factor
        for (let i = 1; i < times.length; i++) {
            const scaling = times[i] / times[i - 1];
            console.log(`  ${sizes[i - 1].name} -> ${sizes[i].name}: x${scaling.toFixed(2)}`);
        }
    });
}

// Memory usage test
async function runMemoryTest() {
    console.log('\n\nMEMORY USAGE TEST:');
    console.log('==================\n');

    // @ts-ignore
    if (!performance.memory) {
        console.log('Memory information not available in this browser');
        return;
    }

    const container = document.createElement('div');
    document.body.appendChild(container);
    createLargeTree(container, 5, 4);

    const methods = [
        { name: 'getElementsByTagName("*") + for-loop', fn: traverseGetElementsByTagName },
        { name: 'TreeWalker', fn: traverseTreeWalker },
        { name: 'Recursive (children)', fn: traverseRecursive },
        { name: 'Iterative (stack)', fn: traverseIterative },
        { name: 'querySelectorAll("*")', fn: traverseQuerySelectorAll },
        { name: 'NodeIterator', fn: traverseNodeIterator },
    ];

    console.log(
        'Memory before tests:',
        // @ts-ignore
        (performance.memory.usedJSHeapSize / 1024 / 1024).toFixed(2),
        'MB'
    );

    /** @type {Array<{0: number, 1: string}>} */
    const results = [];

    for (let i = 0; i < methods.length; i++) {
        const method = methods[i];
        // Force garbage collection (if available)
        // @ts-ignore
        if (window.gc) {
            // @ts-ignore
            window.gc();
        }

        // @ts-ignore
        const before = performance.memory.usedJSHeapSize;

        // Run method 10 times
        for (let i = 0; i < 10; i++) {
            method.fn(container);
        }

        // Allow time for garbage collection
        await sleep(100);
        // @ts-ignore
        const after = performance.memory.usedJSHeapSize;
        const diff = after - before;

        results.push([
            diff,
            `${method.name}: ${diff > 0 ? '+' : ''}${(diff / 1024).toFixed(2)} KB`,
        ]);

        //console.log(`${method.name}: ${diff > 0 ? '+' : ''}${(diff / 1024).toFixed(2)} KB`);
    }

    results.sort((a, b) => b[0] - a[0]);
    for (let i = 0; i < results.length; i++) {
        console.log(`${i + 1}. ${results[i][1]}`);
    }

    document.body.removeChild(container);
}

// Main test runner
async function runAllTests() {
    console.clear();
    console.log('🚀 COMPREHENSIVE DOM TRAVERSAL PERFORMANCE TEST');
    console.log('================================================\n');

    try {
        // Test 1: Main performance comparison
        console.log('TEST 1: Performance comparison of traversal methods');
        console.log('────────────────────────────────────────────────────');
        const results = runPerformanceTests();
        const analysis = analyzeResults(results);

        // Test 2: Tree size impact
        runSizeComparison();

        // Test 3: Memory usage
        await runMemoryTest();

        // Final recommendations based on analysis
        console.log('\n\nFINAL RECOMMENDATIONS:');
        console.log('=======================\n');

        const top3 = analysis.sortedResults; //.slice(0, 3);
        console.log('Based on conducted tests:');
        console.log(`1. Fastest method: ${analysis.fastestMethod}`);
        console.log('2. Top methods (in order of speed):');
        top3.forEach((method, index) => {
            console.log(`   ${index + 1}. ${method.name} - ${method.data.avgTime.toFixed(3)} ms`);
        });
    } catch (error) {
        console.error('Error running tests:', error);
    }
}

function init() {
    const btn = document.createElement('button');
    btn.textContent = 'Run Performance Tests';
    btn.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 24px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-size: 14px;
        font-weight: bold;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000;
        transition: all 0.3s;
    `;

    btn.onmouseover = () => {
        btn.style.transform = 'translateY(-2px)';
        btn.style.boxShadow = '0 6px 12px rgba(0,0,0,0.15)';
    };
    btn.onmouseout = () => {
        btn.style.transform = 'translateY(0)';
        btn.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    };
    btn.onclick = runAllTests;

    document.body.appendChild(btn);

    console.log('✅ Test ready to run. Click the button in the top right corner.');
    console.log(
        'Note: The test will create temporary DOM elements and remove them after completion.'
    );
}

if (document.readyState === 'complete') {
    init();
} else {
    document.addEventListener('DOMContentLoaded', init);
}
