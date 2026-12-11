'use strict';

// Reviewed entry point beside (never inside) the immutable upstream npm source.
const { admitArguments, createPublisherTar } = require('./archive-compat.cjs');
admitArguments(process.argv.slice(2));
// Resolve only the audited runtime's own tar; never fall back to a parent install.
const tarPath = require.resolve('./node_modules/tar');
const tar = require(tarPath);
require.cache[tarPath].exports = createPublisherTar(tar);
require('./source/bin/npm-cli.js');
