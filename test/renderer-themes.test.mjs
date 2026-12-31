import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrastRatio, hexToRgb } from '../scripts/lib/oklch.mjs';
import mermaidTheme, { brontoMermaidTheme, mermaid } from '../tokens/mermaid.js';
import d2Vars, { brontoD2Overrides, brontoD2Vars, d2 } from '../tokens/d2.js';
import vegaConfig, {
  brontoVegaAccent,
  brontoVegaConfig,
  brontoVegaNeutral,
  vega,
} from '../tokens/vega.js';

function assertNoVarReferences(value, path = 'value') {
  if (typeof value === 'string') {
    assert.ok(!value.includes('var('), `${path} must be resolved, got ${value}`);
    return;
  }
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    assertNoVarReferences(child, `${path}.${key}`);
  }
}

test('renderer theme default exports point at the public helper functions', () => {
  assert.equal(mermaidTheme, brontoMermaidTheme);
  assert.equal(d2Vars, brontoD2Vars);
  assert.equal(vegaConfig, brontoVegaConfig);
});

test('Mermaid helper selects base theme variables and falls back to light', () => {
  const light = brontoMermaidTheme();
  const dark = brontoMermaidTheme('dark');
  const unknown = brontoMermaidTheme('midnight');

  assert.equal(light.theme, 'base');
  assert.equal(light.themeVariables, mermaid.light);
  assert.equal(light.fontFamily, mermaid.light.fontFamily);
  assert.equal(dark.theme, 'base');
  assert.equal(dark.themeVariables, mermaid.dark);
  assert.equal(unknown.themeVariables, mermaid.light);
  assert.equal(light.themeVariables.darkMode, false);
  assert.equal(dark.themeVariables.darkMode, true);
  assertNoVarReferences(light.themeVariables, 'mermaid.light');
  assertNoVarReferences(dark.themeVariables, 'mermaid.dark');
});

test('Mermaid labels stay readable on every tinted section and Gantt bar', () => {
  for (const [name, vars] of Object.entries(mermaid)) {
    const pairs = [...Array(12).keys()].map((i) => [`cScaleLabel${i}`, `cScale${i}`]);
    for (const bar of ['taskBkgColor', 'activeTaskBkgColor', 'doneTaskBkgColor'])
      pairs.push(['taskTextDarkColor', bar]);
    for (const [text, fill] of pairs) {
      const ratio = contrastRatio(hexToRgb(vars[text]), hexToRgb(vars[fill]));
      assert.ok(ratio >= 4.5, `${name}: ${text} on ${fill} is ${ratio.toFixed(2)}:1`);
    }
  }
});

test('Mermaid trees, cynefin, railroad and event models carry text that can be read', () => {
  for (const [name, vars] of Object.entries(mermaid)) {
    const { background, treeView, railroad, cynefin } = vars;
    const pairs = {
      'a tree name': [treeView.labelColor, background],
      'a highlighted tree name': [treeView.labelColor, treeView.highlightBg],
      'a tree description': [treeView.descriptionColor, background],
      'a railroad terminal': [railroad.terminalTextColor, railroad.terminalFill],
      'a railroad rule': [railroad.nonTerminalTextColor, railroad.nonTerminalFill],
      'a railroad special': [railroad.nonTerminalTextColor, railroad.specialFill],
      'a railroad rule name': [railroad.ruleNameColor, background],
      'an event lane': [vars.emTextColor, vars.emSwimlaneBackgroundOdd],
    };
    for (const domain of ['complex', 'complicated', 'clear', 'chaotic', 'confusion'])
      pairs[`cynefin ${domain}`] = [cynefin.textColor, cynefin[`${domain}Bg`]];
    for (const box of ['Ui', 'Processor', 'ReadModel', 'Command', 'Event'])
      pairs[`an event model's ${box}`] = [vars.emTextColor, vars[`em${box}Fill`]];
    for (const [part, colors] of Object.entries(pairs)) {
      const ratio = contrastRatio(...colors.map(hexToRgb));
      assert.ok(ratio >= 4.5, `${name}: ${part} has ${ratio.toFixed(2)}:1`);
    }
  }
});

test('D2 table and class text stays readable on their rows', () => {
  // The slots D2 writes with: names, types, then keys and member types; rows are filled with N7.
  for (const [name, slots] of Object.entries(d2)) {
    for (const text of ['B2', 'N2', 'AA2']) {
      const ratio = contrastRatio(hexToRgb(slots[text]), hexToRgb(slots.N7));
      assert.ok(ratio >= 4.5, `${name}: ${text} on N7 is ${ratio.toFixed(2)}:1`);
    }
  }
});

test('D2 helpers expose both override maps and a resolved source vars block', () => {
  assert.equal(brontoD2Overrides(), d2.light);
  assert.equal(brontoD2Overrides('dark'), d2.dark);
  assert.equal(brontoD2Overrides('midnight'), d2.light);

  const source = brontoD2Vars();
  assert.equal(d2Vars(), source);
  assert.match(source, /theme-overrides:/);
  assert.match(source, /dark-theme-overrides:/);
  assert.ok(!source.includes('var('), 'D2 vars source must use resolved colors');

  for (const [slot, hex] of Object.entries(d2.light)) {
    assert.ok(source.includes(`${slot}: "${hex}"`), `missing light slot ${slot}`);
  }
  for (const [slot, hex] of Object.entries(d2.dark)) {
    assert.ok(source.includes(`${slot}: "${hex}"`), `missing dark slot ${slot}`);
  }
});

test('Vega helpers select configs, the resolved accent, and the quiet neutral', () => {
  assert.equal(brontoVegaConfig(), vega.light);
  assert.equal(brontoVegaConfig('dark'), vega.dark);
  assert.equal(brontoVegaConfig('midnight'), vega.light);
  assert.equal(vegaConfig('light'), vega.light);

  // The accent is spent explicitly; no categorical slot is the accent.
  assert.equal(brontoVegaAccent(), '#22272c');
  assert.equal(brontoVegaAccent('dark'), '#e5e8ec');
  assert.equal(brontoVegaAccent('midnight'), '#22272c');
  assert.ok(!vega.light.range.category.includes(brontoVegaAccent()));

  assert.equal(brontoVegaNeutral(), '#686863');
  assert.equal(brontoVegaNeutral('dark'), '#a0a0a0');
  assert.equal(brontoVegaNeutral('midnight'), '#686863');
  assertNoVarReferences(vega.light, 'vega.light');
  assertNoVarReferences(vega.dark, 'vega.dark');
});
