import fs from 'fs';
import path from 'path';
import * as pdf from 'pdf-parse';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pdfPath = path.join(__dirname, 'Sistem_Calisma_Mantigi.pdf');
if (fs.existsSync(pdfPath)) {
  const dataBuffer = fs.readFileSync(pdfPath);
  
  // Pass option 'data' with the buffer
  const parser = new pdf.PDFParse({ data: dataBuffer });
  parser.load().then(async () => {
    console.log('PDF loaded successfully!');
    const info = await parser.getInfo();
    console.log('Metadata Info:', info);
    
    const textResult = await parser.getText();
    console.log('--- Text Extracted (Length: ' + textResult.text.length + ') ---');
    console.log(textResult.text.trim() ? textResult.text.trim().substring(0, 1500) : 'NO TEXT AT ALL!');
    
    parser.destroy();
  }).catch(err => {
    console.error('Error during loading or parsing:', err);
  });
} else {
  console.log('PDF file does not exist');
}
