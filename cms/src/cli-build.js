#!/usr/bin/env node
'use strict';
// Usage: node src/cli-build.js [siteFolder]   (default: the folder above cms/)
const path = require('path');
const { loadContent, buildSite, writeSite } = require('./build');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..', '..'));
const C = loadContent(path.join(__dirname, '..', 'content'));
const files = buildSite(C, root);
writeSite(files, root);
console.log(`Built ${Object.keys(files).length} files into ${root}`);
