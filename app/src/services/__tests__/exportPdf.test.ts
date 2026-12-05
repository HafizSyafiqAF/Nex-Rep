import { buildClientReportHtml, isSafeImageUri } from '@/services/exportPdf';
import { CLIENTS } from '@/data/seed';

describe('exportPdf HTML template', () => {
  const client = CLIENTS[0];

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
});
