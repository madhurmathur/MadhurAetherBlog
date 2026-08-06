import PDFDocument from 'pdfkit';
import fs from 'fs';

// Initialize document
const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 50, bottom: 50, left: 50, right: 50 }
});

const outputStream = fs.createWriteStream('Project_Report.pdf');
doc.pipe(outputStream);

// Primary Styling Colors
const primaryColor = '#8644ff'; // Violet
const textColor = '#1f2937';    // Dark slate
const secondaryColor = '#4b5563'; // Grey
const dividerColor = '#e5e7eb';  // Light grey

// Helper: Line divider
function addDivider() {
  doc.moveDown(0.5);
  doc.strokeColor(dividerColor).lineWidth(1).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown(0.8);
}

// ─── COVER PAGE / HEADER ───
doc.fontSize(24).fillColor(primaryColor).font('Helvetica-Bold').text('PROJECT REPORT', { align: 'center' });
doc.moveDown(0.5);
doc.fontSize(20).fillColor(textColor).font('Helvetica-Bold').text('Aether — Premium Spatial Blog Platform', { align: 'center' });
doc.moveDown(0.5);
doc.fontSize(12).fillColor(secondaryColor).font('Helvetica').text('A next-generation reading platform with dynamic Apple-style animations', { align: 'center' });
doc.moveDown(1.5);

doc.fontSize(10).fillColor(secondaryColor).font('Helvetica-Bold').text('CREATED BY:', { align: 'center' });
doc.fontSize(12).fillColor(textColor).font('Helvetica-Bold').text('Madhur Mathur', { align: 'center' });
doc.fontSize(10).fillColor(primaryColor).font('Helvetica').text('mathurmadhur8@gmail.com', { align: 'center' });

addDivider();

// ─── SECTION 1: OVERVIEW ───
doc.fontSize(14).fillColor(primaryColor).font('Helvetica-Bold').text('1. Project Overview');
doc.moveDown(0.5);
doc.fontSize(10.5).fillColor(textColor).font('Helvetica').lineGap(4).text(
  'Aether is a high-fidelity, interactive, and performance-oriented web-based editorial reading platform designed with an emphasis on fluid, physics-based user interfaces. Drawing inspiration from Apple\'s signature visual language, the platform integrates screen transitions, proximity-sensitive docks, and user accessibility controls. Instead of heavy framework dependencies, the project uses Vanilla HTML5, CSS3, and JavaScript compiled under Vite to achieve a lightweight, production-ready bundle.'
);
doc.moveDown(1.5);

// ─── SECTION 2: KEY FEATURES ───
doc.fontSize(14).fillColor(primaryColor).font('Helvetica-Bold').text('2. Key Features & Visual Mechanics');
doc.moveDown(0.5);

const features = [
  {
    title: 'FLIP Card-to-Page Expansion',
    desc: 'Clicking a blog card triggers a custom geometric layout transition. The card smoothly morphs, translates, and scales into a full-screen reading pane at 60fps, utilizing hardware-accelerated CSS properties.'
  },
  {
    title: 'macOS Proximity-Hover Category Dock',
    desc: 'A bottom-docked navigation bar replicating the macOS zoom. Using mouse coordinate geometry, it scales menu items dynamically based on cursor speed and proximity.'
  },
  {
    title: 'Scroll-Bound Hero Parallax & Zoom',
    desc: 'The hero banner container binds scroll coordinates to background transforms via a high-performance requestAnimationFrame handler, creating organic physical depth.'
  },
  {
    title: 'Interactive Reviews Section',
    desc: 'Includes an article review column with interactive rating stars (featuring select animations) and client-side database persistence using HTML5 LocalStorage.'
  },
  {
    title: 'Medium-Style Lightbox Image Zoom',
    desc: 'Enables smooth viewport scaling for inline images, applying a styled frosted blur overlay.'
  },
  {
    title: 'Accessibility Text Zoom',
    desc: 'A global typography controller letting users scale text size from 80% to 150% with fluid transitions.'
  }
];

features.forEach(f => {
  doc.fontSize(11).fillColor(textColor).font('Helvetica-Bold').text(`• ${f.title}: `, { continued: true });
  doc.fontSize(10.5).fillColor(textColor).font('Helvetica').text(f.desc);
  doc.moveDown(0.4);
});
doc.moveDown(1.5);

// ─── SECTION 3: TECH STACK ───
doc.fontSize(14).fillColor(primaryColor).font('Helvetica-Bold').text('3. Technical Stack & Tooling');
doc.moveDown(0.5);

doc.fontSize(11).fillColor(textColor).font('Helvetica-Bold').text('Frontend Core: ', { continued: true });
doc.fontSize(10.5).fillColor(textColor).font('Helvetica').text('Semantic HTML5, Vanilla JavaScript (ES6+), Vanilla CSS3.');
doc.moveDown(0.3);

doc.fontSize(11).fillColor(textColor).font('Helvetica-Bold').text('Build System & Server: ', { continued: true });
doc.fontSize(10.5).fillColor(textColor).font('Helvetica').text('Vite Development Server (ESM-based bundler).');
doc.moveDown(0.3);

doc.fontSize(11).fillColor(textColor).font('Helvetica-Bold').text('Deployment CI/CD: ', { continued: true });
doc.fontSize(10.5).fillColor(textColor).font('Helvetica').text('GitHub Actions (automated publishing pipeline to GitHub Pages).');
doc.moveDown(1.5);

// ─── SECTION 4: DESIGN MATHEMATICS ───
doc.fontSize(14).fillColor(primaryColor).font('Helvetica-Bold').text('4. Design Mathematics & Engineering');
doc.moveDown(0.5);

doc.fontSize(11).fillColor(textColor).font('Helvetica-Bold').text('Proximity Hover Calculations:');
doc.fontSize(10.5).fillColor(textColor).font('Helvetica').text(
  'To scale items smoothly, the mouse position is tracked in real-time. By calculating the distance (d) from the cursor to each dock item center, the scale is determined by a sine function:'
);
doc.moveDown(0.4);
doc.fontSize(11).fillColor(textColor).font('Courier-Bold').text('  Scale = 1 + (Max_Scale - 1) * sin(ratio * PI/2)', { align: 'center' });
doc.moveDown(0.4);
doc.fontSize(10.5).fillColor(textColor).font('Helvetica').text(
  'This guarantees smooth easing transitions. Proportional horizontal margins are dynamically adjusted based on the scale to prevent items from overlapping or jumping during zoom events.'
);

doc.end();
console.log('PDF generated successfully!');
