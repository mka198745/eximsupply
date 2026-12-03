import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';
import * as pdf from 'pdf-parse';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runTest() {
  // Test 1: Standard Helvetica (English text)
  const doc1 = new PDFDocument({ size: 'A4' });
  const stream1 = fs.createWriteStream(path.join(__dirname, 'test_helvetica.pdf'));
  doc1.pipe(stream1);
  doc1.font('Helvetica').fontSize(12).text('Hello World from Helvetica!');
  doc1.end();
  
  await new Promise(resolve => stream1.on('finish', resolve));
  console.log('Helvetica PDF generated');

  // Test 2: FreeSans font (Turkish text)
  const doc2 = new PDFDocument({ size: 'A4' });
  const stream2 = fs.createWriteStream(path.join(__dirname, 'test_freesans.pdf'));
  doc2.pipe(stream2);
  doc2.registerFont('Sans', '/usr/share/fonts/truetype/freefont/FreeSans.ttf');
  doc2.font('Sans').fontSize(12).text('Merhaba Dünya! Türkçe karakterler: şğüçöı İŞĞÜÇÖ');
  doc2.end();
  
  await new Promise(resolve => stream2.on('finish', resolve));
  console.log('FreeSans PDF generated');

  // Let's parse both
  const parser1 = new pdf.PDFParse({ data: fs.readFileSync(path.join(__dirname, 'test_helvetica.pdf')) });
  await parser1.load();
  const text1 = await parser1.getText();
  console.log('Helvetica Text Length:', text1.text.trim().length);
  console.log('Helvetica Text Content:', text1.text.trim());
  parser1.destroy();

  const parser2 = new pdf.PDFParse({ data: fs.readFileSync(path.join(__dirname, 'test_freesans.pdf')) });
  await parser2.load();
  const text2 = await parser2.getText();
  console.log('FreeSans Text Length:', text2.text.trim().length);
  console.log('FreeSans Text Content:', text2.text.trim());
  parser2.destroy();
}

runTest().catch(console.error);
