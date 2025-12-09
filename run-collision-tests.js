// Simple test runner for collision system tests
const fs = require('fs');
const path = require('path');

console.log('🧪 Running Collision System Tests...\n');

// Test files to check
const testFiles = [
    'test-dynamic-collision.html',
    'test-item-box-collision.html'
];

let allTestsExist = true;

testFiles.forEach(file => {
    const exists = fs.existsSync(path.join(__dirname, file));
    if (exists) {
        console.log(`✓ ${file} exists`);
    } else {
        console.log(`✗ ${file} NOT FOUND`);
        allTestsExist = false;
    }
});

console.log('\n📋 Test Summary:');
if (allTestsExist) {
    console.log('✓ All collision test files are present');
    console.log('\n📝 To run the tests:');
    console.log('1. Open test-dynamic-collision.html in a browser');
    console.log('2. Open test-item-box-collision.html in a browser');
    console.log('3. Verify all tests pass');
} else {
    console.log('✗ Some test files are missing');
    process.exit(1);
}
