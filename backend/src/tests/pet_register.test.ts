import {describe, expect, test} from '@jest/globals';
import {petRegisterCheckName, petRegisterCheckType, petRegisterCheckBreed} from '../validators/pet_validator';

describe('Checks that the pet name is correct', () => {
    test('Name no longer than 15 characters', () => {
        expect(petRegisterCheckName('Maximiliano Jake Alberto')).toBe(false);
    });

    test('Name no shorter than 3 characters', () => {
        expect(petRegisterCheckName('Pi')).toBe(false);
    });

    test('Correct name', () => {
        expect(petRegisterCheckName('Luna')).toBe(true);
    });
});

describe('Checks that the pet type is correct', () => {
    test('Type dog', () => {
        expect(petRegisterCheckType('DOG')).toBe(true);
    });

    test('Type dog incorrect', () => {
        expect(petRegisterCheckType('Dog')).toBe(false);
    });

    test('Type dolphin', () => {
        expect(petRegisterCheckType('DOLPHIN')).toBe(false);
    });

    test('Type dog incorrect', () => {
        expect(petRegisterCheckType('PERRO')).toBe(false);
    });
});

describe('Checks that pet breed is correct', () => {
   test('Breed no longer than 20 characters', () => {
       expect(petRegisterCheckBreed('Carolina Red Box Turtle')).toBe(false);
   });

   test('Breed no shorter than 4 characters', () => {
       expect(petRegisterCheckBreed('Dog')).toBe(false);
   });

   test('Correct breed', () => {
      expect(petRegisterCheckBreed('German shepherd')).toBe(true);
   });
});