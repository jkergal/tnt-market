import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import { flattenKeys, missingKeys } from './message-keys';

describe('flattenKeys', () => {
  it('flattens nested messages into dotted keys', () => {
    expect(flattenKeys({ A: { b: 'x', c: { d: 'y' } }, e: 'z' })).toEqual(['A.b', 'A.c.d', 'e']);
  });
});

describe('missingKeys', () => {
  it('lists the keys of the reference that the other catalogue lacks', () => {
    expect(missingKeys({ A: { b: '1', c: '2' } }, { A: { b: '1' } })).toEqual(['A.c']);
  });
});

describe('i18n catalogues', () => {
  it('declares every English key in French', () => {
    expect(missingKeys(en, fr), 'keys missing from messages/fr.json').toEqual([]);
  });

  it('declares every French key in English', () => {
    expect(missingKeys(fr, en), 'keys missing from messages/en.json').toEqual([]);
  });
});
