#!/usr/bin/env node

/**
 * CSS Variables Validation Script
 *
 * Validates that all CSS custom properties used in components are defined.
 * Token categories:
 * - --context-* : Context variables shared between components (SKIPPED)
 * - --_* : Local variables. Defined within the same component folder, and
 *   named after a component in that folder: --_{tag without nldd-}-*. A custom
 *   property inherits through shadow boundaries, so a generic name reaches the
 *   elements of another component slotted inside.
 *   The check reads the prefix only: it does not know which component defines
 *   a variable. A folder with nldd-menu and nldd-menu-item accepts --_menu-item-*
 *   from either, which the item needs, since it reads the menu's variables. That
 *   those resolve is what src/components/subcomponent-variables.test.ts checks.
 * - --semantics-*, --primitives-* : CSS variables (validated against theme-base.css)
 * - --components-* : tokens of one component that a theme sets, so they live
 *   in theme-base.css rather than in the component's :host. Validated against
 *   theme-base.css, and named after a component in the folder that reads them,
 *   so the layer cannot grow back into overrides shared between components.
 *
 * It fails on a rule that sets the text color from a content color without
 * passing it on as --context-content-color; see lib/content-context.js.
 *
 * It also fails on a px length in an @container or @media condition, or in a
 * matchMedia() string: with page zoom, Safari measures a container in zoomed
 * pixels. What the check catches and what it misses is in lib/query-px.js.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { findContentColorWithoutContext } from './lib/content-context.js';
import { findQueryPx } from './lib/query-px.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Configuration
const STYLES_FILES = [
  path.join(ROOT_DIR, 'src/assets/styles/theme-base.css'),
  path.join(ROOT_DIR, 'src/assets/styles/colors/accent.generated.css'),
];
const COMPONENTS_DIR = path.join(ROOT_DIR, 'src/components');

// Patterns
const VAR_USAGE_PATTERN = /var\(\s*(--[\w-]+)/g;
const VAR_DEFINITION_PATTERN = /(--[\w-]+)\s*:/g;

/**
 * Parse theme-base.css to extract all defined CSS variables
 */
function parseStylesFile(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Styles file not found: ${filePath}`);
    console.error('   Run "npm run build:styles" first.');
    process.exit(1);
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const variables = new Set();

  let match;
  while ((match = VAR_DEFINITION_PATTERN.exec(content)) !== null) {
    variables.add(match[1]);
  }

  return variables;
}

/**
 * Find all component files (.ts and .js)
 */
function findComponentFiles(dir) {
  const files = [];

  function walk(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (
        (entry.name.endsWith('.ts') || entry.name.endsWith('.js') || entry.name.endsWith('.css')) &&
        !entry.name.endsWith('.stories.js') &&
        !entry.name.endsWith('.stories.ts') &&
        !entry.name.endsWith('.test.ts') &&
        !entry.name.endsWith('.test.js')
      ) {
        files.push(fullPath);
      }
    }
  }

  walk(dir);
  return files;
}

/**
 * Parse a component file for CSS variable usages and definitions
 */
function parseComponentFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');

  // Find all variable usages
  const usages = new Set();
  let match;
  while ((match = VAR_USAGE_PATTERN.exec(content)) !== null) {
    // Skip dynamic interpolations like `var(--primitives-space-${size})`:
    // the captured name stops at the `$`, leaving an incomplete prefix
    // that can't be validated statically. The runtime suffix is
    // constrained by the component's own TypeScript types.
    if (content[match.index + match[0].length] === '$') continue;
    usages.add(match[1]);
  }

  // Find all variable definitions (internal --_* variables)
  const definitions = new Set();
  VAR_DEFINITION_PATTERN.lastIndex = 0;
  while ((match = VAR_DEFINITION_PATTERN.exec(content)) !== null) {
    definitions.add(match[1]);
  }

  // Also detect dynamically set variables via styleMap or direct assignment
  // Pattern: styles['--_var-name'] = ... or styles["--_var-name"] = ...
  const dynamicVarPattern = /styles\[['"](-{2}_[\w-]+)['"]\]\s*=/g;
  while ((match = dynamicVarPattern.exec(content)) !== null) {
    definitions.add(match[1]);
  }

  return { usages, definitions };
}

/**
 * Categorize a CSS variable by its prefix
 */
function categorizeVariable(varName) {
  if (varName.startsWith('--context-')) return 'context';
  if (varName.startsWith('--_')) return 'internal';
  if (varName.startsWith('--components-')) return 'components';
  if (varName.startsWith('--semantics-')) return 'style';
  if (varName.startsWith('--primitives-')) return 'style';
  return 'unknown';
}

/**
 * Main validation function
 */
function validate() {
  console.log('🔍 Validating CSS variables...\n');

  // Parse styles
  const variables = new Set();
  for (const file of STYLES_FILES) {
    for (const v of parseStylesFile(file)) variables.add(v);
  }
  console.log(`📦 Found ${variables.size} variables across ${STYLES_FILES.length} style files\n`);

  // Find component files
  const componentFiles = findComponentFiles(COMPONENTS_DIR);
  console.log(`📁 Found ${componentFiles.length} component files\n`);

  const errors = [];
  const warnings = [];
  const stats = {
    totalUsages: 0,
    contextVars: 0,
    internalVars: 0,
    styleVars: 0,
    unknownVars: 0,
  };

  // First pass: collect internal definitions per component folder so a var
  // can be defined in styles.ts and used in template.ts within the same component.
  const internalDefsByFolder = new Map();
  for (const filePath of componentFiles) {
    const folder = path.dirname(filePath);
    const { definitions } = parseComponentFile(filePath);
    if (!internalDefsByFolder.has(folder)) {
      internalDefsByFolder.set(folder, new Set());
    }
    const folderDefs = internalDefsByFolder.get(folder);
    for (const def of definitions) folderDefs.add(def);
  }

  // The prefixes a local may carry in a folder: the tags its components register.
  const prefixesByFolder = new Map();
  for (const filePath of componentFiles) {
    const folder = path.dirname(filePath);
    const content = fs.readFileSync(filePath, 'utf-8');
    const tags = [...content.matchAll(/(?:@customElement\(|customElements\.define\()\s*['"]nldd-([a-z0-9-]+)['"]/g)].map((m) => m[1]);
    if (!prefixesByFolder.has(folder)) prefixesByFolder.set(folder, new Set());
    for (const tag of tags) prefixesByFolder.get(folder).add(tag);
  }
  const hasOwnPrefix = (varName, folder) => {
    const prefixes = prefixesByFolder.get(folder) ?? new Set();
    return [...prefixes].some((prefix) => varName.startsWith(`--_${prefix}-`));
  };
  // The component a --components-* token is named after: the longest name that
  // matches, so --components-button-group-* belongs to button-group, not button.
  const allComponentPrefixes = [...new Set([...prefixesByFolder.values()].flatMap((prefixes) => [...prefixes]))]
    .sort((a, b) => b.length - a.length);
  const componentOf = (varName) => allComponentPrefixes.find((prefix) => varName.startsWith(`--components-${prefix}-`));
  const namesAComponent = (varName) => componentOf(varName) !== undefined;
  const hasOwnComponentPrefix = (varName, folder) => (prefixesByFolder.get(folder) ?? new Set()).has(componentOf(varName));
  const prefixError = (file, varName) => ({
    file,
    variable: varName,
    message: `Local variable "${varName}" does not start with the name of a component in this folder (--_{tag without nldd-}-…)`,
  });

  // Process each component file
  for (const filePath of componentFiles) {
    const relativePath = path.relative(ROOT_DIR, filePath);
    const folder = path.dirname(filePath);
    const folderDefs = internalDefsByFolder.get(folder) ?? new Set();
    const { usages, definitions } = parseComponentFile(filePath);

    for (const varName of definitions) {
      if (varName.startsWith('--_') && !hasOwnPrefix(varName, folder)) {
        errors.push(prefixError(relativePath, varName));
      }
    }

    for (const varName of usages) {
      stats.totalUsages++;
      const category = categorizeVariable(varName);

      switch (category) {
        case 'context':
          // --context-* variables are shared across components, skip validation
          stats.contextVars++;
          break;

        case 'internal':
          // --_* variables must be defined somewhere in the component folder
          stats.internalVars++;
          if (!hasOwnPrefix(varName, folder)) {
            errors.push(prefixError(relativePath, varName));
          } else if (!folderDefs.has(varName)) {
            errors.push({
              file: relativePath,
              variable: varName,
              message: `Internal variable "${varName}" is used but not defined in this component`,
            });
          }
          break;

        case 'style':
          // CSS variables must exist in theme-base.css
          stats.styleVars++;
          if (!variables.has(varName)) {
            errors.push({
              file: relativePath,
              variable: varName,
              message: `Variable "${varName}" is not defined in theme-base.css`,
            });
          }
          break;

        case 'components':
          stats.styleVars++;
          if (!namesAComponent(varName)) {
            errors.push({
              file: relativePath,
              variable: varName,
              message: `"${varName}" does not start with the name of a component (--components-{tag without nldd-}-…)`,
            });
          } else if (!hasOwnComponentPrefix(varName, folder)) {
            errors.push({
              file: relativePath,
              variable: varName,
              message: `"${varName}" is the token of another component. A --components-* token is read only by the component it is named after; share a value through a semantics token`,
            });
          } else if (!variables.has(varName)) {
            errors.push({
              file: relativePath,
              variable: varName,
              message: `Variable "${varName}" is not defined in theme-base.css`,
            });
          }
          break;

        case 'unknown':
          // Unknown prefix - warn but don't fail
          stats.unknownVars++;
          warnings.push({
            file: relativePath,
            variable: varName,
            message: `Variable "${varName}" has unknown prefix`,
          });
          break;
      }
    }
  }

  // A px length in a query condition or matchMedia(); see lib/query-px.js.
  const queryFiles = [];
  const walkQueries = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) walkQueries(fullPath);
      else if (/\.(ts|js|css)$/.test(entry.name) && !/\.(stories|test)\.[tj]s$/.test(entry.name)) queryFiles.push(fullPath);
    }
  };
  walkQueries(path.join(ROOT_DIR, 'src'));
  for (const filePath of queryFiles) {
    const source = fs.readFileSync(filePath, 'utf8');
    for (const { line, text } of findQueryPx(source)) {
      errors.push({
        file: `${path.relative(ROOT_DIR, filePath)}:${line}`,
        variable: text,
        message: `"${text}" has a px length. Write the condition in rem (40rem, not 640px): with page zoom, Safari measures a container in zoomed pixels`,
      });
    }
  }

  // A text color without its context; see lib/content-context.js.
  for (const filePath of componentFiles.filter((file) => file.endsWith('.styles.ts') || file.endsWith('.css'))) {
    for (const { line, text } of findContentColorWithoutContext(fs.readFileSync(filePath, 'utf8'))) {
      errors.push({
        file: `${path.relative(ROOT_DIR, filePath)}:${line}`,
        variable: text,
        message: 'Set --context-content-color in the same rule, so text, icons and spinners inside take this color',
      });
    }
  }

  // A token that reads one that is gone: the browser drops the declaration
  // without a word, also in every component that reads the first one.
  const stylesheets = [];
  const walkStylesheets = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) walkStylesheets(fullPath);
      else if (entry.name.endsWith('.css')) stylesheets.push(fullPath);
    }
  };
  walkStylesheets(path.join(ROOT_DIR, 'src/assets/styles'));
  const defined = new Set(stylesheets.flatMap((file) => [...parseStylesFile(file)]));
  for (const file of stylesheets) {
    for (const varName of parseComponentFile(file).usages) {
      if (defined.has(varName)) continue;
      errors.push({
        file: path.relative(ROOT_DIR, file),
        variable: varName,
        message: `Variable "${varName}" is not defined in any stylesheet of the package`,
      });
    }
  }

  // Print statistics
  console.log('📊 Statistics:');
  console.log(`   Total variable usages: ${stats.totalUsages}`);
  console.log(`   Context variables (--context-*): ${stats.contextVars} (skipped)`);
  console.log(`   Internal variables (--_*): ${stats.internalVars}`);
  console.log(`   CSS variables: ${stats.styleVars}`);
  if (stats.unknownVars > 0) {
    console.log(`   Unknown prefix: ${stats.unknownVars}`);
  }
  console.log('');

  // Print warnings
  if (warnings.length > 0) {
    console.log(`⚠️  ${warnings.length} warning(s):\n`);
    for (const warning of warnings) {
      console.log(`   ${warning.file}`);
      console.log(`   └─ ${warning.message}\n`);
    }
  }

  // Print errors
  if (errors.length > 0) {
    console.log(`❌ ${errors.length} error(s):\n`);
    for (const error of errors) {
      console.log(`   ${error.file}`);
      console.log(`   └─ ${error.message}\n`);
    }
    console.log('Validation failed!');
    process.exit(1);
  }

  console.log('✅ All CSS variables validated successfully!\n');
}

// Run validation
validate();
