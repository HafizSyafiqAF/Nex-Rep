import {
  estimateTemplateMinutes,
  formatVolume,
  formatWeight,
  fromDisplayWeight,
  parseDecimalInput,
  sanitizeDecimalInput,
  toDisplayWeight,
} from '@/utils/format';

describe('weight unit helpers', () => {
  it('mengembalikan kg apa adanya (dibulatkan 1 desimal) untuk unit kg', () => {
    expect(toDisplayWeight(80, 'kg')).toBe(80);
    expect(toDisplayWeight(82.5, 'kg')).toBe(82.5);
    expect(fromDisplayWeight(82.5, 'kg')).toBe(82.5);
  });

  it('mengonversi kg ke lbs dan kembali tanpa menggeser angka tampilan', () => {
    const samples = [0, 20, 60, 82.5, 100, 140, 225];
    for (const kg of samples) {
      const shownLbs = toDisplayWeight(kg, 'lbs');
      const storedKg = fromDisplayWeight(shownLbs, 'lbs');
      expect(toDisplayWeight(storedKg, 'lbs')).toBe(shownLbs);
      expect(Math.abs(storedKg - kg)).toBeLessThan(0.05);
    }
  });

  it('memformat berat dan volume sesuai unit', () => {
    expect(formatWeight(100, 'kg')).toBe('100 kg');
    expect(formatWeight(100, 'lbs')).toBe('220.5 lbs');
    expect(formatVolume(6400, 'kg')).toBe('6.4t');
    expect(formatVolume(500, 'kg')).toBe('500');
    expect(formatVolume(1000, 'lbs')).toBe('2.2k');
    expect(formatVolume(200, 'lbs')).toBe('441');
  });

  it('menghitung estimasi durasi template berdasarkan jumlah gerakan dan set', () => {
    expect(estimateTemplateMinutes([])).toBe(0);
    expect(estimateTemplateMinutes([{ targetSets: 4 }, { targetSets: 3 }])).toBe(25);
  });

  it('menerima pemisah desimal koma (iOS ID) maupun titik dan 0 kg', () => {
    expect(sanitizeDecimalInput('80,5')).toBe('80,5');
    expect(sanitizeDecimalInput('80,')).toBe('80,');
    expect(sanitizeDecimalInput('80,,5.2')).toBe('80,52');
    expect(sanitizeDecimalInput('abc0')).toBe('0');
    expect(parseDecimalInput('80,5')).toBe(80.5);
    expect(parseDecimalInput('80.5')).toBe(80.5);
    expect(parseDecimalInput('0')).toBe(0);
    expect(parseDecimalInput(',')).toBeNull();
    expect(parseDecimalInput('')).toBeNull();
  });
});
