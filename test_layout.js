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

  const stream = fs.createWriteStream(path.join(__dirname, 'test_layout.pdf'));
  doc.pipe(stream);

  doc.registerFont('Sans', '/usr/share/fonts/truetype/freefont/FreeSans.ttf');
  doc.registerFont('SansBold', '/usr/share/fonts/truetype/freefont/FreeSansBold.ttf');

  function addTitle(text, level = 1) {
    doc.moveDown(level === 1 ? 1.8 : 1.2);
    if (level === 1) {
      doc.font('SansBold').fontSize(15).fillColor(COLORS.primary);
      doc.text(text);
      doc.strokeColor(COLORS.secondary).lineWidth(1.5).moveTo(55, doc.y + 3).lineTo(150, doc.y + 3).stroke();
      doc.moveDown(0.8);
    } else if (level === 2) {
      doc.font('SansBold').fontSize(11).fillColor(COLORS.secondary);
      doc.text(text);
      doc.moveDown(0.5);
    }
  }

  function addParagraph(text) {
    doc.font('Sans').fontSize(9).fillColor(COLORS.text).lineGap(3.5);
    doc.text(text, { align: 'justify', width: 485 });
    doc.moveDown(0.7);
  }

  // Cover Page
  doc.rect(0, 0, 15, 842).fill(COLORS.primary);
  doc.rect(15, 0, 5, 842).fill(COLORS.secondary);
  doc.y = 150;
  doc.fillColor(COLORS.primary).font('SansBold').fontSize(26).lineGap(6);
  doc.text('EXIMERA TRADE', 55, doc.y);

  // Page 2
  doc.addPage();
  addTitle('1. Giriş ve Sistemin Genel Tanımı');
  addParagraph('EXIMERA TRADE Teknoloji Platformu, uluslararası dış ticaret, tedarik zinciri lojistiği...');

  doc.end();

  stream.on('finish', async () => {
    console.log('PDF generated');
    const parser = new pdf.PDFParse({ data: fs.readFileSync(path.join(__dirname, 'test_layout.pdf')) });
    await parser.load();
    const textResult = await parser.getText();
    console.log('Layout Text Length:', textResult.text.trim().length);
    console.log('Layout Text Content:', textResult.text.trim());
    parser.destroy();
  });
}

runTest();
