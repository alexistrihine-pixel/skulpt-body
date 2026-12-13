import { describe, expect, it } from '@jest/globals';

import { isGymSpecific } from './exercise-notes';

describe('isGymSpecific', () => {
    it('follows an explicit choice', () => {
        expect(isGymSpecific({ gymSpecific: true, userNotes: null })).toBe(true);
        expect(isGymSpecific({ gymSpecific: false, userNotes: 'Gym A: seat 6' })).toBe(false);
    });

    it('is on by default when the notes have per-gym lines', () => {
        expect(isGymSpecific({ gymSpecific: null, userNotes: 'Gym A: seat 6' })).toBe(true);
        expect(isGymSpecific({ gymSpecific: null, userNotes: 'Seat 7' })).toBe(false);
        expect(isGymSpecific({ gymSpecific: null, userNotes: null })).toBe(false);
        expect(isGymSpecific(undefined)).toBe(false);
    });
});
