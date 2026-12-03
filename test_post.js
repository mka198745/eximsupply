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
    bufferPages: true, // MUST be true for post-processing
    size: 'A4'
  });

  const stream = fs.createWriteStream(path.join(__dirname, 'test_post.pdf'));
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

  // Page 3
  doc.addPage();
  addTitle('2. Klasör Yapısı');
  addParagraph('Klasör hiyerarşisi de son derece düzenlidir...');

  // POST-PROCESSING HEADERS AND FOOTERS
  const range = doc.bufferedPageRange();
  console.log('Original buffered page count:', range.count);

  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(i);
    
    // Save current margins
    const origBottomMargin = doc.page.margins.bottom;
    // Set bottom margin to 0 to prevent automatic page breaks during header/footer drawing
    doc.page.margins.bottom = 0;

    if (i > 0) {
      // Draw Header
      doc.strokeColor(COLORS.border).lineWidth(0.8).moveTo(55, 45).lineTo(540, 45).stroke();
      doc.font('SansBold').fontSize(8).fillColor(COLORS.secondary);
      // Use direct coordinates and NO continued text to avoid layout corruption
      doc.text('EXIMERA TRADE | TEKNİK ANALİZ RAPORU', 55, 32, { align: 'left' });

      // Draw Footer
      doc.strokeColor(COLORS.border).lineWidth(0.8).moveTo(55, 785).lineTo(540, 785).stroke();
      doc.font('Sans').fontSize(7.5).fillColor(COLORS.text);
      doc.text('EXIMERA TRADE INC. © 2026 | TÜM HAKLARI SAKLIDIR.', 55, 793, { align: 'left', width: 280 });
      
      doc.font('SansBold').fillColor(COLORS.secondary);
      doc.text(`SAYFA ${i + 1} / ${range.count}`, 400, 793, { align: 'right', width: 140 });
    }

    // Restore bottom margin
    doc.page.margins.bottom = origBottomMargin;
  }

  doc.end();

  stream.on('finish', async () => {
    console.log('PDF generated with post-processing');
    const parser = new pdf.PDFParse({ data: fs.readFileSync(path.join(__dirname, 'test_post.pdf')) });
    await parser.load();
    const textResult = await parser.getText();
    console.log('Final Page Count:', textResult.total);
    console.log('Final Text Length:', textResult.text.trim().length);
    console.log('Final Text Sample:\n', textResult.text.trim().substring(0, 500));
    parser.destroy();
  });
}

runTest();
