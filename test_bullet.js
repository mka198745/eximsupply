import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import * as pdf from 'pdf-parse';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const COLORS = {
  primary: '#0f172a',
  secondary: '#0284c7',
  accent: '#10b981',
  text: '#334155',
  lightBg: '#f8fafc',
  border: '#e2e8f0',
  white: '#ffffff'
};

function runTest() {
  const doc = new PDFDocument({
    margins: { top: 70, bottom: 80, left: 55, right: 55 },
    size: 'A4'
  });

  const stream = fs.createWriteStream(path.join(__dirname, 'test_bullet.pdf'));
  doc.pipe(stream);

  doc.registerFont('Sans', '/usr/share/fonts/truetype/freefont/FreeSans.ttf');
  doc.registerFont('SansBold', '/usr/share/fonts/truetype/freefont/FreeSansBold.ttf');

  function addBullet(title, desc) {
    doc.font('SansBold').fontSize(9).fillColor(COLORS.primary).text('• ' + title + ': ', { continued: true });
    doc.font('Sans').fillColor(COLORS.text).text(desc, { align: 'justify' });
    doc.moveDown(0.4);
  }

  doc.y = 100;
  addBullet('Arayüz Katmanı', 'React 19 ve Tailwind CSS tabanlı modern görünüm.');
  addBullet('Servis Katmanı', 'Gelişmiş API endpoints ve mikroservis entegrasyonu.');

  doc.end();

  stream.on('finish', async () => {
    console.log('PDF generated');
    const parser = new pdf.PDFParse({ data: fs.readFileSync(path.join(__dirname, 'test_bullet.pdf')) });
    await parser.load();
    const textResult = await parser.getText();
    console.log('Bullet Text Length:', textResult.text.trim().length);
    console.log('Bullet Text Content:', textResult.text.trim());
    parser.destroy();
  });
}

runTest();
