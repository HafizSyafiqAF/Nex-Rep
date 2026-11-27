import * as Clipboard from 'expo-clipboard';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as ImagePicker from 'expo-image-picker';
import * as SplashScreen from 'expo-splash-screen';

describe('native modules smoke import', () => {
  it('mengimpor 5 modul native Hari 3 tanpa crash', () => {
    expect(Clipboard).toBeDefined();
    expect(Print).toBeDefined();
    expect(Sharing).toBeDefined();
    expect(ImagePicker).toBeDefined();
    expect(SplashScreen).toBeDefined();
  });
});
