import { buildClientReportHtml } from '@/services/exportPdf';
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

  it('meng-escape HTML berbahaya dan menolak URI logo tidak aman', () => {
    const dirtyClient = { ...client, name: '<script>alert(1)</script>', note: 'A & B < C' };
    const html = buildClientReportHtml(dirtyClient, {
      name: 'Coach',
      title: 'PT',
      logoUri: 'javascript:alert(1)',
    });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('A &amp; B &lt; C');
    expect(html).not.toContain('javascript:alert(1)');
  });
});
