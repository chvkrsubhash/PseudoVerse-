import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';
import { L, code3, learn } from './helpers';

export const hashTablesTopic: AlgorithmDefinition = {
  id: 'hash-tables',
  name: 'Hash Tables',
  category: 'hashing',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Lookup Key',
  shortDescription: 'Maps keys to bucket indices via `key mod tableSize` for O(1) average lookup.',
  shortDescriptionTe: 'O(1) సగటు శోధన కోసం `key mod tableSize` ద్వారా కీలను బకెట్ సూచికలకు మ్యాప్ చేస్తుంది.',
  complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [14, 27, 8, 35, 19], target: 27 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 10 }),
  code: code3(
    `idx = hash(key) % size\ntable[idx] = key\n// Lookup\nreturn table[hash(target) % size] == target`,
    `table = [None] * 7\nfor k in keys: table[k % 7] = k\nfound = table[target % 7] == target`,
    `const table = Array(7).fill(null);\nfor (const k of keys) table[k % 7] = k;\nconst found = table[target % 7] === target;`
  ),
  learning: learn(
    'A Hash Table converts arbitrary keys into array indices using a deterministic hash function.',
    'An associative array achieving O(1) average insert and lookup via hashing.',
    ['Compute bucket = key % 7.', 'Store key at bucket.', 'Lookup target directly at target % 7.'],
    ['Dictionaries / Maps', 'Database hash indexes', 'Caching'],
    ['collision-handling', 'resizing-rehashing', 'sets-maps']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const size = 7;
    const table = new Array(size).fill(0);
    const labels = new Array(size).fill('');
    const target = input.target ?? input.array[0];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [...table],
      labels: [...labels],
      capacity: size,
      codeLines: L(1),
      variables: { tableSize: size, hashFn: 'key mod 7', target },
      explanation: `Initialized Hash Table with ${size} buckets (0..${size - 1}).`,
    });

    for (const k of input.array) {
      const idx = ((k % size) + size) % size;
      table[idx] = k;
      labels[idx] = String(k);
      builder.addStep({
        operation: 'insert',
        visualMode: 'cells',
        array: [...table],
        labels: [...labels],
        capacity: size,
        modifiedIndices: [idx],
        pointers: { [idx]: [`${k}%7=${idx}`] },
        codeLines: L(2),
        variables: { key: k, bucket: idx },
        explanation: `Inserted ${k} at bucket ${idx} (${k} mod ${size} = ${idx}).`,
        incrementWrite: true,
      });
    }

    const tIdx = ((target % size) + size) % size;
    const hit = table[tIdx] === target;
    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...table],
      labels: [...labels],
      capacity: size,
      foundIndex: hit ? tIdx : -1,
      activeIndices: [tIdx],
      pointers: { [tIdx]: [hit ? `${target}: found` : `${target}: miss`] },
      codeLines: L(4),
      variables: { target, bucket: tIdx, found: hit },
      explanation: hit
        ? `O(1) Lookup: ${target} mod ${size} = ${tIdx} -> FOUND!`
        : `O(1) Lookup: ${target} mod ${size} = ${tIdx} -> NOT FOUND.`,
      incrementCompare: true,
    });
    return builder.build(table, hit ? tIdx : -1);
  },
};

export const collisionHandlingTopic: AlgorithmDefinition = {
  id: 'collision-handling',
  name: 'Collision Handling (Linear Probing)',
  category: 'hashing',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Resolves hash collisions by probing `(idx + 1) % size` until an empty slot is found.',
  shortDescriptionTe: 'ఖాళీ స్లాట్ దొరికే వరకు `(idx + 1) % size` ద్వారా హాష్ ఘర్షణలను పరిష్కరిస్తుంది.',
  complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [7, 14, 21, 8, 15] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 7 }),
  code: code3(
    `idx = key % size\nwhile table[idx] != empty:\n  idx = (idx + 1) % size\ntable[idx] = key`,
    `idx = key % size\nwhile table[idx] is not None:\n    idx = (idx + 1) % size\ntable[idx] = key`,
    `let idx = key % size;\nwhile (table[idx] !== null) idx = (idx + 1) % size;\ntable[idx] = key;`
  ),
  learning: learn(
    'When two distinct keys hash to the same bucket, open addressing (linear probing) scans forward for the next open slot.',
    'Collision resolution that places colliding keys into the next available slot modulo table size.',
    ['Compute initial bucket = key % 7.', 'If occupied, probe (idx + 1) % 7.', 'Insert into first open slot.'],
    ['Open-addressed hash maps', 'Python dict / Rust HashMap'],
    ['hash-tables', 'resizing-rehashing']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const size = 7;
    const table = new Array(size).fill(0);
    const occupied = new Array(size).fill(false);
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [...table],
      capacity: size,
      codeLines: L(1),
      variables: { tableSize: size },
      explanation: `Initialized 7-slot table for Linear Probing.`,
    });

    for (const k of input.array) {
      let idx = ((k % size) + size) % size;
      let probes = 0;
      while (occupied[idx] && probes < size) {
        builder.addStep({
          operation: 'compare',
          visualMode: 'cells',
          array: [...table],
          capacity: size,
          comparedIndices: [idx],
          pointers: { [idx]: ['collision!'] },
          codeLines: L(2),
          variables: { key: k, collidedAt: idx, probes: probes + 1 },
          explanation: `Collision at bucket ${idx} for key ${k}! Probing next slot ${(idx + 1) % size}.`,
          incrementCompare: true,
        });
        idx = (idx + 1) % size;
        probes++;
      }
      occupied[idx] = true;
      table[idx] = k;
      builder.addStep({
        operation: 'insert',
        visualMode: 'cells',
        array: [...table],
        capacity: size,
        modifiedIndices: [idx],
        pointers: { [idx]: [`placed (${k})`] },
        codeLines: L(4),
        variables: { key: k, placedAt: idx, probes },
        explanation: `Placed ${k} at bucket ${idx} after ${probes} probe(s).`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...table],
      capacity: size,
      sortedIndices: occupied.map((o, i) => (o ? i : -1)).filter((i) => i !== -1),
      codeLines: L(4),
      variables: { itemsStored: occupied.filter(Boolean).length },
      explanation: 'Linear probing complete.',
    });
    return builder.build(table);
  },
};

export const resizingRehashingTopic: AlgorithmDefinition = {
  id: 'resizing-rehashing',
  name: 'Resizing & Rehashing',
  category: 'hashing',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Doubles table capacity when load factor > 0.7 and re-computes `key mod newSize` for every key.',
  shortDescriptionTe: 'లోడ్ ఫ్యాక్టర్ 0.7 దాటినప్పుడు టేబుల్ పరిమాణాన్ని రెట్టింపు చేసి అన్ని కీలను రీహాష్ చేస్తుంది.',
  complexity: { best: 'O(1)', average: 'O(1) amortized', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [10, 17, 24, 31, 5] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 8 }),
  code: code3(
    `if size / cap > 0.7:\n  newCap = cap * 2\n  rehash every key with key % newCap`,
    `if len(items) / cap > 0.7:\n    cap *= 2\n    new_table = rehash(items, cap)`,
    `if (count / cap > 0.7) {\n  cap *= 2;\n  rehashAll(cap);\n}`
  ),
  learning: learn(
    'As load factor (n / capacity) rises, collisions spike. Resizing and rehashing restores O(1) expected lookup.',
    'Dynamic capacity doubling + recomputing bucket indices when load factor exceeds ~0.7.',
    ['Insert keys into 4-bucket table.', 'Trigger rehash at >70% load factor.', 'Reinsert into 8-bucket table.'],
    ['Java HashMap (0.75 threshold)', 'Go maps'],
    ['hash-tables', 'dynamic-array']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    let cap = 4;
    let table = new Array(cap).fill(0);
    const stored: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [...table],
      capacity: cap,
      codeLines: L(1),
      variables: { capacity: cap, loadFactor: '0.00' },
      explanation: 'Initialized 4-bucket Hash Table (load factor threshold = 0.70).',
    });

    for (const k of input.array) {
      stored.push(k);
      if (stored.length / cap > 0.7) {
        cap *= 2;
        table = new Array(cap).fill(0);
        for (const oldK of stored) {
          let idx = ((oldK % cap) + cap) % cap;
          while (table[idx] !== 0) idx = (idx + 1) % cap;
          table[idx] = oldK;
        }
        builder.addStep({
          operation: 'update',
          visualMode: 'cells',
          array: [...table],
          capacity: cap,
          activeIndices: table.map((v, i) => (v !== 0 ? i : -1)).filter((i) => i !== -1),
          codeLines: L(3),
          variables: { newCapacity: cap, loadFactor: (stored.length / cap).toFixed(2), rehashed: stored.length },
          explanation: `Load factor exceeded 0.70! Resized to ${cap} buckets and rehashed ${stored.length} key(s).`,
          incrementWrite: true,
        });
      } else {
        let idx = ((k % cap) + cap) % cap;
        while (table[idx] !== 0) idx = (idx + 1) % cap;
        table[idx] = k;
        builder.addStep({
          operation: 'insert',
          visualMode: 'cells',
          array: [...table],
          capacity: cap,
          modifiedIndices: [idx],
          codeLines: L(1),
          variables: { key: k, bucket: idx, loadFactor: (stored.length / cap).toFixed(2) },
          explanation: `Inserted ${k} at bucket ${idx} (load = ${(stored.length / cap).toFixed(2)}).`,
          incrementWrite: true,
        });
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...table],
      capacity: cap,
      sortedIndices: table.map((v, i) => (v !== 0 ? i : -1)).filter((i) => i !== -1),
      codeLines: L(3),
      variables: { finalCapacity: cap, items: stored.length },
      explanation: `Resizing & Rehashing complete (capacity = ${cap}).`,
    });
    return builder.build(table);
  },
};

export const setsAndMapsTopic: AlgorithmDefinition = {
  id: 'sets-maps',
  name: 'Sets & Maps (Deduplication)',
  category: 'hashing',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Uses a Hash Set for O(1) membership checks and deduplicating arrays in O(n).',
  shortDescriptionTe: 'O(1) సభ్యత్వ తనిఖీ మరియు O(n) లో డూప్లికేట్‌లను తొలగించడానికి హాష్ సెట్‌ను ఉపయోగిస్తుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [4, 2, 7, 2, 4, 9, 7, 1] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 15 }),
  code: code3(
    `seen = new Set()\nfor x in arr:\n  if x not in seen: seen.add(x)`,
    `seen = set()\nunique = []\nfor x in arr:\n    if x not in seen:\n        seen.add(x); unique.append(x)`,
    `const seen = new Set();\nfor (const x of arr) seen.add(x);`
  ),
  learning: learn(
    'Hash Sets store unique keys; Hash Maps associate unique keys with values.',
    'O(1) expected-time membership and deduplication structures.',
    ['Check if x is in seen set.', 'Skip duplicates; insert unseen keys.'],
    ['Deduplication', 'Frequency counting', 'Two Sum in O(n)'],
    ['hash-tables', 'bloom-filters']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const seen = new Set<number>();
    const unique: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: arr,
      secondaryArray: [],
      codeLines: L(1),
      variables: { uniqueCount: 0 },
      explanation: `Deduplicating [${arr.join(', ')}] using a Hash Set.`,
    });

    arr.forEach((x, i) => {
      const isDup = seen.has(x);
      if (!isDup) {
        seen.add(x);
        unique.push(x);
      }
      builder.addStep({
        operation: isDup ? 'compare' : 'insert',
        visualMode: 'cells',
        array: arr,
        secondaryArray: [...unique],
        activeIndices: isDup ? [] : [i],
        comparedIndices: isDup ? [i] : [],
        pointers: { [i]: [isDup ? 'dup' : 'add'] },
        codeLines: L(3),
        variables: { x, duplicate: isDup, uniqueCount: unique.length },
        explanation: isDup ? `${x} already in Set -> skipped.` : `${x} not in Set -> added.`,
        incrementCompare: true,
        incrementWrite: !isDup,
      });
    });

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: arr,
      secondaryArray: [...unique],
      sortedIndices: arr.map((_, i) => i),
      codeLines: L(3),
      variables: { unique: `[${unique.join(',')}]` },
      explanation: `Deduplication complete! Unique elements: [${unique.join(', ')}].`,
    });
    return builder.build(unique);
  },
};

export const bloomFiltersTopic: AlgorithmDefinition = {
  id: 'bloom-filters',
  name: 'Bloom Filters',
  category: 'hashing',
  difficulty: 'Advanced',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Query Key',
  shortDescription: 'Space-efficient probabilistic bit array using k hash functions to test membership (zero false negatives).',
  shortDescriptionTe: 'సభ్యత్వాన్ని పరీక్షించడానికి k హాష్ ఫంక్షన్లను ఉపయోగించే ప్రాబబిలిస్టిక్ బిట్ శ్రేణి.',
  complexity: { best: 'O(k)', average: 'O(k)', worst: 'O(k)', space: 'O(m bits)' },
  defaultInput: { array: [12, 25, 39], target: 25 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 8 }),
  code: code3(
    `h1(x) = x % 8, h2(x) = (x * 3 + 1) % 8\nadd(x): bits[h1(x)] = 1; bits[h2(x)] = 1\nmayContain(y): return bits[h1(y)] == 1 and bits[h2(y)] == 1`,
    `def add(x): bits[x % 8] = bits[(x*3+1) % 8] = 1\ndef may_contain(y): return bits[y % 8] and bits[(y*3+1) % 8]`,
    `const add = (x) => { bits[x % 8] = 1; bits[(x * 3 + 1) % 8] = 1; };\nconst mayContain = (y) => bits[y % 8] === 1 && bits[(y * 3 + 1) % 8] === 1;`
  ),
  learning: learn(
    'A Bloom Filter uses a compact bit array and multiple hash functions. If any bit is 0, the element is definitely absent; if all are 1, it is probably present.',
    'Probabilistic O(k) set membership structure with zero false negatives and tunable false positives.',
    ['Set bits h1(x) and h2(x) to 1 for each inserted key.', 'Query target by checking if both bit positions are 1.'],
    ['Web crawler URL deduplication', 'LSM-tree SSTable filters (RocksDB/Cassandra)'],
    ['hash-tables', 'sets-maps']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const m = 8;
    const bits = new Array(m).fill(0);
    const target = input.target ?? input.array[0];
    const h1 = (x: number) => ((x % m) + m) % m;
    const h2 = (x: number) => (((x * 3 + 1) % m) + m) % m;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [...bits],
      capacity: m,
      codeLines: L(1),
      variables: { bitArraySize: m, query: target },
      explanation: `Initialized ${m}-bit Bloom Filter (all bits 0).`,
    });

    for (const k of input.array) {
      const b1 = h1(k);
      const b2 = h2(k);
      bits[b1] = 1;
      bits[b2] = 1;
      builder.addStep({
        operation: 'insert',
        visualMode: 'cells',
        array: [...bits],
        capacity: m,
        modifiedIndices: [b1, b2],
        pointers: { [b1]: [`h1(${k})`], [b2]: [`h2(${k})`] },
        codeLines: L(2),
        variables: { inserted: k, h1: b1, h2: b2 },
        explanation: `Inserted ${k}: set bit[${b1}] = 1 and bit[${b2}] = 1.`,
        incrementWrite: true,
      });
    }

    const q1 = h1(target);
    const q2 = h2(target);
    const maybe = bits[q1] === 1 && bits[q2] === 1;
    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...bits],
      capacity: m,
      foundIndex: maybe ? q1 : -1,
      comparedIndices: [q1, q2],
      pointers: { [q1]: ['q1'], [q2]: ['q2'] },
      codeLines: L(3),
      variables: { query: target, q1, q2, result: maybe ? 'PROBABLY IN SET' : 'DEFINITELY NOT IN SET' },
      explanation: maybe
        ? `Query(${target}): bits[${q1}]=1 & bits[${q2}]=1 -> PROBABLY IN SET.`
        : `Query(${target}): bit[${bits[q1] === 0 ? q1 : q2}]=0 -> DEFINITELY NOT IN SET.`,
      incrementCompare: true,
    });
    return builder.build(bits, maybe ? 1 : -1);
  },
};

export const HASHING_ALGORITHMS: AlgorithmDefinition[] = [
  hashTablesTopic,
  collisionHandlingTopic,
  resizingRehashingTopic,
  setsAndMapsTopic,
  bloomFiltersTopic,
];

