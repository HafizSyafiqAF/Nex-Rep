import { Platform, Share } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { buildClientReportHtml, exportClientReportPdf, isSafeImageUri } from '@/services/exportPdf';
import { CLIENTS } from '@/data/seed';

jest.mock('expo-print', () => ({
  printToFileAsync: jest.fn(),
  printAsync: jest.fn(),
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(),
  shareAsync: jest.fn(),
}));

describe('exportPdf HTML template', () => {
  const client = CLIENTS[0];
  const originalOS = Platform.OS;

  beforeEach(() => {
    jest.clearAllMocks();
    Platform.OS = 'ios';
  });

  afterAll(() => {
    Platform.OS = originalOS;
  });

  it('menyertakan nama klien, program, adherence, check-in, dan catatan', () => {
    const html = buildClientReportHtml(client, {
      name: 'Reza Fadillah',
      title: 'S&C Coach',
      logoUri: 'data:image/png;base64,AAAA',
    });
    expect(html).toContain(client.name);
    expect(html).toContain(client.program);
    expect(html).toContain(`${client.adherence}%`);
    expect(html).toContain(`${client.checkIn.weight} kg`);
    expect(html).toContain(client.note);
    expect(html).toContain('<img src="data:image/png;base64,AAAA"');
  });

  it('meng-escape HTML berbahaya dan menolak URI logo tidak aman (termasuk SVG XSS)', () => {
    const dirtyClient = { ...client, name: '<script>alert(1)</script>', note: 'A & B < C' };
    const svgXss = 'data:image/svg+xml;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==';
    const html = buildClientReportHtml(dirtyClient, {
      name: 'Coach',
      title: 'PT',
      logoUri: svgXss,
    });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('A &amp; B &lt; C');
    expect(html).not.toContain('svg+xml');
    expect(isSafeImageUri('javascript:alert(1)')).toBe(false);
    expect(isSafeImageUri(svgXss)).toBe(false);
    expect(isSafeImageUri('https://example.com/a.png" onload="alert(1)')).toBe(false);
    expect(isSafeImageUri('data:image/jpeg;base64,/9j/4AAQ==')).toBe(true);
    expect(isSafeImageUri('https://example.com/logo.png')).toBe(true);
  });

  it('fallback ke Share.share di iOS saat Sharing.shareAsync gagal (mis. FilePermissionException)', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const shareSpy = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    (Print.printToFileAsync as jest.Mock).mockResolvedValue({ uri: 'file:///tmp/report.pdf' });
    (Sharing.isAvailableAsync as jest.Mock).mockResolvedValue(true);
    (Sharing.shareAsync as jest.Mock).mockRejectedValue(new Error("You don't have access to the provided file"));

    const res = await exportClientReportPdf(client, { name: 'Reza', title: 'Coach', logoUri: null });

    expect(res).toEqual({ uri: 'file:///tmp/report.pdf', shared: true });
    expect(shareSpy).toHaveBeenCalledWith({
      url: 'file:///tmp/report.pdf',
      title: `Laporan ${client.name}`,
    });
    shareSpy.mockRestore();
    consoleSpy.mockRestore();
  });

  it('mencoba ulang tanpa logo jika printToFileAsync gagal dengan logo inline', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    (Print.printToFileAsync as jest.Mock)
      .mockRejectedValueOnce(new Error('WKWebView render failed'))
      .mockResolvedValueOnce({ uri: 'file:///tmp/no-logo.pdf' });
    (Sharing.isAvailableAsync as jest.Mock).mockResolvedValue(true);
    (Sharing.shareAsync as jest.Mock).mockResolvedValue(undefined);

    const res = await exportClientReportPdf(client, {
      name: 'Reza',
      title: 'Coach',
      logoUri: 'data:image/png;base64,AAAA',
    });

    expect(res).toEqual({ uri: 'file:///tmp/no-logo.pdf', shared: true });
    expect(Print.printToFileAsync).toHaveBeenCalledTimes(2);
    expect((Print.printToFileAsync as jest.Mock).mock.calls[1][0].html).not.toContain('data:image/png');
    consoleSpy.mockRestore();
  });
});
