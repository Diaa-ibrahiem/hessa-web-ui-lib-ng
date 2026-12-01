import { initialsOf } from './avatar';

describe('initialsOf', () => {
  it('uses the first and last name and skips titles', () => {
    expect(initialsOf('Mr. Tarek Abdelaziz')).toBe('TA');
    expect(initialsOf('Ms. Basma Hassan')).toBe('BH');
    expect(initialsOf('Karim Mohamed El-Sayed')).toBe('KE');
  });

  it('handles single names, Arabic and extra spaces', () => {
    expect(initialsOf('  omar ')).toBe('O');
    expect(initialsOf('أحمد مصطفى')).toBe('أم');
    expect(initialsOf('')).toBe('');
  });
});
