import PDFDocument from 'pdfkit';
import fs from 'fs';

/**
 * Format bytes into human readable KB / MB
 */
const formatBytes = (bytes) => {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Safe fallback helper returning N/A instead of null/undefined/NaN
 */
const safeVal = (val, fallback = 'N/A') => {
  if (val === undefined || val === null || val === '' || Number.isNaN(val)) return fallback;
  return String(val);
};

/**
 * Quality Assessment mapping
 */
const getQualityAssessment = (score) => {
  const num = typeof score === 'number' ? score : 100;
  if (num >= 90) return { label: 'Excellent - High Integrity', comment: 'Dataset exhibits high completeness with minimal duplicate anomalies or null values.' };
  if (num >= 75) return { label: 'Good - Stable Baseline', comment: 'Overall schema is stable with minor missing values or outlier deviations cataloged.' };
  if (num >= 60) return { label: 'Fair - Noticeable Gaps', comment: 'Moderate null distribution or duplicate frequencies detected during automated ingestion.' };
  return { label: 'Remediation Required', comment: 'Significant data quality gaps detected requiring targeted schema cleaning.' };
};

/**
 * Generate Professional Executive PDF Report V2
 * @param {Object} dataset - Mongoose Dataset document
 * @param {Object} aiInsight - Mongoose AIInsight document
 * @param {string} outputPath - Target PDF file path
 * @returns {Promise<{filePath: string, fileSize: number, pageCount: number}>}
 */
export const generatePDFReport = (dataset, aiInsight, outputPath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 45, bottom: 55, left: 45, right: 45 },
        bufferPages: true,
        autoFirstPage: true,
        info: {
          Title: `InsightIQ Executive Report - ${dataset.originalName || 'Dataset'}`,
          Author: 'InsightIQ AI Operations Consultant (Prathmesh & Sakshi)',
          Subject: 'Executive Dataset Analysis & Operations Consulting Report',
          Keywords: 'InsightIQ, Operations, Business Intelligence, Data Quality, AI Insights, Executive Report'
        }
      });

      const writeStream = fs.createWriteStream(outputPath);
      doc.pipe(writeStream);

      // Design System Colors
      const colors = {
        primary: '#0f172a',        // Slate 900
        secondary: '#1e293b',      // Slate 800
        slate700: '#334155',       // Slate 700
        slate600: '#475569',       // Slate 600
        slate500: '#64748b',       // Slate 500
        slate400: '#94a3b8',       // Slate 400
        slate100: '#f1f5f9',       // Slate 100
        cardBg: '#f8fafc',         // Slate 50
        cardBorder: '#e2e8f0',     // Slate 200
        cardBorderDark: '#cbd5e1', // Slate 300
        accent: '#0284c7',         // Sky 600
        accentDark: '#0369a1',     // Sky 700
        accentBg: '#f0f9ff',       // Sky 50
        accentBorder: '#bae6fd',   // Sky 200
        danger: '#dc2626',         // Red 600
        dangerBg: '#fef2f2',       // Red 50
        dangerBorder: '#fecaca',   // Red 200
        warning: '#d97706',        // Amber 600
        warningBg: '#fffbeb',      // Amber 50
        warningBorder: '#fde68a',  // Amber 200
        success: '#16a34a',        // Emerald 600
        successBg: '#f0fdf4',      // Emerald 50
        successBorder: '#bbf7d0',  // Emerald 200
        white: '#ffffff'
      };

      const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right; // 505.28 pt
      const pageLeft = doc.page.margins.left; // 45 pt
      const pageRight = pageLeft + pageWidth; // 550.28 pt
      const contentBottomLimit = doc.page.height - doc.page.margins.bottom; // 786.89 pt

      // ==========================================
      // REUSABLE LAYOUT & FLOW HELPERS
      // ==========================================

      /**
       * Check remaining page height and advance page if needed
       */
      const ensureSpace = (neededHeight) => {
        if (doc.y + neededHeight > contentBottomLimit) {
          doc.addPage();
          doc.y = doc.page.margins.top;
        }
      };

      /**
       * Section Header with number badge and subtitle
       */
      const drawSectionHeader = (sectionNum, title, subtitle = '') => {
        ensureSpace(48);
        doc.moveDown(0.4);

        const curY = doc.y;

        // Section Accent Pill
        doc.rect(pageLeft, curY, 26, 14).fill(colors.secondary);
        doc.fontSize(8).font('Helvetica-Bold').fillColor(colors.white).text(sectionNum, pageLeft, curY + 3, { width: 26, align: 'center', lineBreak: false });

        // Section Title
        doc.fontSize(12).font('Helvetica-Bold').fillColor(colors.primary).text(title, pageLeft + 32, curY, { width: pageWidth - 32 });

        if (subtitle) {
          doc.fontSize(8).font('Helvetica').fillColor(colors.slate500).text(subtitle, pageLeft + 32, curY + 16, { width: pageWidth - 32 });
          doc.y = curY + 28;
        } else {
          doc.y = curY + 18;
        }

        // Underline divider
        doc.rect(pageLeft, doc.y, pageWidth, 1).fill(colors.cardBorder);
        doc.y += 8;
      };

      /**
       * KPI Grid (2, 3, 4, 5, or 6 columns)
       */
      const drawKpiGrid = (items, cols = 4) => {
        const gap = 8;
        const colWidth = (pageWidth - (cols - 1) * gap) / cols;
        const cardHeight = 44;

        const rowsNeeded = Math.ceil(items.length / cols);
        ensureSpace(rowsNeeded * (cardHeight + gap) + 4);

        let startX = pageLeft;
        let startY = doc.y;

        items.forEach((item, index) => {
          const colIdx = index % cols;
          const rowIdx = Math.floor(index / cols);

          const cardX = startX + colIdx * (colWidth + gap);
          const cardY = startY + rowIdx * (cardHeight + gap);

          // Card container
          doc.rect(cardX, cardY, colWidth, cardHeight).fillAndStroke(colors.cardBg, colors.cardBorder);

          // Top Accent mini-bar
          if (item.accentColor) {
            doc.rect(cardX, cardY, colWidth, 2.5).fill(item.accentColor);
          }

          // Label
          doc.fontSize(6.5).font('Helvetica-Bold').fillColor(colors.slate500).text(
            (item.label || '').toUpperCase(),
            cardX + 8,
            cardY + 6,
            { width: colWidth - 16, lineBreak: false, ellipsis: true }
          );

          // Value
          doc.fontSize(11).font('Helvetica-Bold').fillColor(item.color || colors.primary).text(
            safeVal(item.value),
            cardX + 8,
            cardY + 18,
            { width: colWidth - 16, lineBreak: false, ellipsis: true }
          );

          // Subtext
          if (item.subtext) {
            doc.fontSize(6.5).font('Helvetica').fillColor(colors.slate400).text(
              item.subtext,
              cardX + 8,
              cardY + 32,
              { width: colWidth - 16, lineBreak: false }
            );
          }
        });

        doc.y = startY + rowsNeeded * (cardHeight + gap) + 4;
      };

      /**
       * Styled Callout / Briefing Box
       */
      const drawCalloutBox = (title, text, type = 'accent') => {
        const bg = type === 'accent' ? colors.accentBg : colors.cardBg;
        const border = type === 'accent' ? colors.accentBorder : colors.cardBorder;
        const barColor = type === 'accent' ? colors.accent : colors.secondary;

        const padX = 12;
        const padY = 10;
        const textWidth = pageWidth - padX * 2 - 6;

        doc.fontSize(8.5).font('Helvetica');
        const textHeight = doc.heightOfString(text, { width: textWidth, lineGap: 2.5 });
        const boxHeight = textHeight + padY * 2 + (title ? 16 : 0);

        ensureSpace(boxHeight + 6);

        const curY = doc.y;
        doc.rect(pageLeft, curY, pageWidth, boxHeight).fillAndStroke(bg, border);
        doc.rect(pageLeft, curY, 3.5, boxHeight).fill(barColor);

        let contentY = curY + padY;

        if (title) {
          doc.fontSize(9).font('Helvetica-Bold').fillColor(colors.primary).text(title, pageLeft + padX + 4, contentY, { width: textWidth });
          contentY += 14;
        }

        doc.fontSize(8.5).font('Helvetica').fillColor(colors.slate700).text(text, pageLeft + padX + 4, contentY, {
          width: textWidth,
          lineGap: 2.5
        });

        doc.y = curY + boxHeight + 8;
      };

      /**
       * Professional Structured Card (for Insights, Problems, Recommendations)
       * Uses strict block wrapping to prevent PDFKit word-splitting traps.
       */
      const drawStructuredCard = (opts) => {
        const {
          badgeNum,
          title,
          priority = 'Medium',
          bodyLabel,
          bodyText,
          evidenceLabel,
          evidenceText,
          impactText
        } = opts;

        const padX = 12;
        const textWidth = pageWidth - padX * 2;

        // Measure heights safely
        doc.fontSize(8).font('Helvetica');
        const bodyHeight = bodyText ? doc.heightOfString(bodyText, { width: textWidth, lineGap: 2 }) : 0;
        const labelExtra = bodyLabel ? 12 : 0;

        doc.fontSize(7.5).font('Helvetica-Oblique');
        const evidenceHeight = evidenceText ? doc.heightOfString(evidenceText, { width: textWidth - 16, lineGap: 2 }) + 18 : 0;
        const impactHeight = impactText ? 16 : 0;

        const cardHeight = 26 + labelExtra + bodyHeight + evidenceHeight + impactHeight + 12;

        ensureSpace(cardHeight + 6);

        const curY = doc.y;

        // Priority styling
        let priColor = colors.accent;
        let priBg = colors.accentBg;
        let priBorder = colors.accentBorder;
        const priLower = (priority || '').toLowerCase();
        if (priLower === 'high' || priLower === 'critical') {
          priColor = colors.danger;
          priBg = colors.dangerBg;
          priBorder = colors.dangerBorder;
        } else if (priLower === 'medium') {
          priColor = colors.warning;
          priBg = colors.warningBg;
          priBorder = colors.warningBorder;
        } else if (priLower === 'low') {
          priColor = colors.success;
          priBg = colors.successBg;
          priBorder = colors.successBorder;
        }

        // Card container
        doc.rect(pageLeft, curY, pageWidth, cardHeight).fillAndStroke(colors.white, colors.cardBorder);

        // Header: Badge + Title + Priority Pill
        let headerX = pageLeft + padX;
        if (badgeNum) {
          doc.rect(headerX, curY + 7, 16, 12).fill(colors.secondary);
          doc.fontSize(7).font('Helvetica-Bold').fillColor(colors.white).text(String(badgeNum), headerX, curY + 9, { width: 16, align: 'center', lineBreak: false });
          headerX += 22;
        }

        const titleWidth = pageWidth - (headerX - pageLeft) - 85;
        doc.fontSize(8.5).font('Helvetica-Bold').fillColor(colors.primary).text(
          title,
          headerX,
          curY + 8,
          { width: titleWidth, lineBreak: false, ellipsis: true }
        );

        // Priority Pill on Top-Right
        const badgeW = 70;
        const badgeX = pageRight - padX - badgeW;
        doc.rect(badgeX, curY + 7, badgeW, 13).fillAndStroke(priBg, priBorder);
        doc.fontSize(6.5).font('Helvetica-Bold').fillColor(priColor).text(
          `${priority.toUpperCase()} PRIORITY`,
          badgeX,
          curY + 10,
          { width: badgeW, align: 'center', lineBreak: false }
        );

        let contentY = curY + 26;

        // Optional Body Label (e.g. "Probable Root Cause", "Strategic Rationale")
        if (bodyLabel) {
          doc.fontSize(7.5).font('Helvetica-Bold').fillColor(colors.slate600).text(bodyLabel + ':', pageLeft + padX, contentY, { width: textWidth });
          contentY += 11;
        }

        // Body Text
        if (bodyText) {
          doc.fontSize(8).font('Helvetica').fillColor(colors.slate700).text(bodyText, pageLeft + padX, contentY, {
            width: textWidth,
            lineGap: 2
          });
          contentY += bodyHeight + 6;
        }

        // Evidence block if present
        if (evidenceText) {
          const evBoxH = evidenceHeight - 4;
          doc.rect(pageLeft + padX, contentY, textWidth, evBoxH).fillAndStroke(colors.cardBg, colors.cardBorder);
          doc.fontSize(7).font('Helvetica-Bold').fillColor(colors.slate500).text((evidenceLabel || 'DIAGNOSTIC EVIDENCE').toUpperCase() + ':', pageLeft + padX + 8, contentY + 4, { width: textWidth - 16 });
          doc.fontSize(7.5).font('Helvetica-Oblique').fillColor(colors.slate600).text(evidenceText, pageLeft + padX + 8, contentY + 14, {
            width: textWidth - 16,
            lineGap: 2
          });
          contentY += evBoxH + 6;
        }

        // Expected Impact statement if present
        if (impactText) {
          doc.fontSize(7.5).font('Helvetica-Bold').fillColor(colors.success).text(`Expected Impact: ${impactText}`, pageLeft + padX, contentY, {
            width: textWidth
          });
          contentY += 12;
        }

        doc.y = curY + cardHeight + 6;
      };

      /**
       * Professional Paginated Table
       */
      const drawTable = ({ headers, rows, colWidths, alignments = [] }) => {
        const headerHeight = 18;
        const baseRowHeight = 16;

        const renderHeader = () => {
          const startY = doc.y;
          doc.rect(pageLeft, startY, pageWidth, headerHeight).fill(colors.secondary);
          doc.fontSize(7.5).font('Helvetica-Bold').fillColor(colors.white);

          let curX = pageLeft;
          headers.forEach((h, i) => {
            const w = colWidths[i];
            const align = alignments[i] || 'left';
            doc.text(h, curX + 4, startY + 5, { width: w - 8, align, lineBreak: false });
            curX += w;
          });
          doc.y = startY + headerHeight;
        };

        ensureSpace(headerHeight + baseRowHeight * 2);
        renderHeader();

        rows.forEach((row, rowIndex) => {
          if (doc.y + baseRowHeight > contentBottomLimit) {
            doc.addPage();
            doc.y = doc.page.margins.top;
            renderHeader();
          }

          const curY = doc.y;
          const isEven = rowIndex % 2 === 0;

          // Row background & subtle border
          doc.rect(pageLeft, curY, pageWidth, baseRowHeight).fill(isEven ? colors.white : colors.cardBg);
          doc.rect(pageLeft, curY + baseRowHeight - 0.5, pageWidth, 0.5).fill(colors.cardBorder);

          doc.fontSize(7).font('Helvetica').fillColor(colors.slate700);

          let curX = pageLeft;
          row.forEach((cell, i) => {
            const w = colWidths[i];
            const align = alignments[i] || 'left';
            const textStr = safeVal(cell);
            doc.text(textStr, curX + 4, curY + 4, {
              width: w - 8,
              align,
              lineBreak: false,
              ellipsis: true
            });
            curX += w;
          });

          doc.y = curY + baseRowHeight;
        });

        doc.y += 8;
      };

      // ==========================================
      // PAGE 1 — COVER PAGE
      // ==========================================
      // Top Navy Header Banner
      doc.rect(0, 0, doc.page.width, 175).fill(colors.primary);
      doc.rect(0, 170, doc.page.width, 5).fill(colors.accent);

      // InsightIQ Branding
      doc.fontSize(28).font('Helvetica-Bold').fillColor(colors.white).text('InsightIQ', 50, 50);
      doc.fontSize(10).font('Helvetica-Bold').fillColor('#38bdf8').text('AI OPERATIONS CONSULTANT', 50, 85, { characterSpacing: 1.5 });
      doc.fontSize(11).font('Helvetica').fillColor('#cbd5e1').text('Enterprise Diagnostic & Operations Intelligence', 50, 108);

      // Report Main Title Block
      doc.y = 215;
      doc.fontSize(22).font('Helvetica-Bold').fillColor(colors.primary).text('Executive Data Analysis Report', 50, doc.y);
      doc.moveDown(0.3);
      doc.fontSize(9.5).font('Helvetica').fillColor(colors.slate500).text(
        'Comprehensive operational health audit, automated anomaly profiling, and prescriptive business diagnostics.',
        50,
        doc.y,
        { width: pageWidth - 10, lineGap: 3 }
      );

      // Metadata Specification Card (Clean, no model names, no report IDs)
      doc.y = 295;
      const metaBoxY = doc.y;
      const metaBoxHeight = 175;
      doc.rect(50, metaBoxY, pageWidth, metaBoxHeight).fillAndStroke(colors.cardBg, colors.cardBorder);
      doc.rect(50, metaBoxY, 4, metaBoxHeight).fill(colors.accent);

      const genDateStr = new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
      const genTimeStr = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });

      const qScore = dataset.dataQualityScore !== undefined ? Number(dataset.dataQualityScore) : 100;
      const qRating = getQualityAssessment(qScore);

      const coverRows = [
        { label: 'Target Dataset', value: safeVal(dataset.originalName, 'Operational Dataset') },
        { label: 'Domain Classification', value: safeVal(dataset.datasetType?.name, 'General Business Operations') },
        { label: 'Ingested Records', value: `${Number(dataset.totalRows || 0).toLocaleString()} Rows × ${safeVal(dataset.totalColumns, 0)} Columns` },
        { label: 'Data Quality Index', value: `${qScore} / 100 (${qRating.label})` },
        { label: 'Generation Timestamp', value: `${genDateStr} at ${genTimeStr}` },
        { label: 'Analysis Execution', value: safeVal(dataset.analysisStatus, 'Completed').toUpperCase() }
      ];

      let rowY = metaBoxY + 16;
      coverRows.forEach((r) => {
        doc.fontSize(8.5).font('Helvetica-Bold').fillColor(colors.slate500).text(r.label, 68, rowY, { width: 150 });
        doc.fontSize(8.5).font('Helvetica-Bold').fillColor(colors.primary).text(r.value, 225, rowY, { width: pageWidth - 190, lineBreak: false, ellipsis: true });
        rowY += 25;
      });

      // Cover Page Confidentiality Note (Positioned safely inside Page 1 boundary)
      const coverFooterY = metaBoxY + metaBoxHeight + 35;
      doc.fontSize(8).font('Helvetica-Bold').fillColor(colors.accentDark).text('CONFIDENTIAL & PROPRIETARY', 50, coverFooterY, { align: 'center', width: pageWidth });
      doc.fontSize(7.5).font('Helvetica').fillColor(colors.slate500).text('Generated exclusively for internal executive decision-making via InsightIQ.', 50, coverFooterY + 12, { align: 'center', width: pageWidth });

      // ==========================================
      // PAGE 2 — 01: EXECUTIVE OVERVIEW
      // ==========================================
      doc.addPage();
      doc.y = doc.page.margins.top;

      drawSectionHeader('01', 'Executive Overview & Key Signals', 'High-level operational health metrics and AI consulting synthesis.');

      // Overview KPI Cards
      const cs = dataset.cleaningSummary || {};
      const missingCount = cs.missingValues !== undefined ? cs.missingValues : 0;
      const duplicateCount = (cs.removedDuplicates || cs.duplicateRows || 0);

      const overviewKpis = [
        { label: 'Total Rows', value: Number(dataset.totalRows || 0).toLocaleString(), accentColor: colors.accent },
        { label: 'Total Columns', value: safeVal(dataset.totalColumns, 0), accentColor: colors.secondary },
        { label: 'Data Quality', value: `${qScore}%`, color: qScore >= 80 ? colors.success : colors.warning, accentColor: qScore >= 80 ? colors.success : colors.warning },
        { label: 'Missing Values', value: missingCount.toLocaleString(), color: missingCount > 0 ? colors.danger : colors.primary, accentColor: missingCount > 0 ? colors.danger : colors.slate400 },
        { label: 'Duplicates', value: duplicateCount.toLocaleString(), color: duplicateCount > 0 ? colors.warning : colors.primary, accentColor: duplicateCount > 0 ? colors.warning : colors.slate400 }
      ];
      drawKpiGrid(overviewKpis, 5);

      // Executive Briefing Callout
      const execSummary = safeVal(aiInsight.executiveSummary, 'Automated operations analysis completed. No critical exceptions logged.');
      drawCalloutBox('EXECUTIVE BRIEFING', execSummary, 'accent');

      // Key Business Signals (Top AI Insights)
      if (aiInsight.keyInsights && aiInsight.keyInsights.length > 0) {
        doc.fontSize(9.5).font('Helvetica-Bold').fillColor(colors.secondary).text('Key Business Signals & Observations');
        doc.moveDown(0.3);

        aiInsight.keyInsights.slice(0, 3).forEach((item, idx) => {
          drawStructuredCard({
            badgeNum: idx + 1,
            title: safeVal(item.title, 'Operational Observation'),
            priority: safeVal(item.importance, 'Medium'),
            bodyText: safeVal(item.description)
          });
        });
      }

      // ==========================================
      // SECTION 02: DATA QUALITY & CLEANING AUDIT
      // ==========================================
      drawSectionHeader('02', 'Data Quality & Cleaning Audit', 'Systematic schema verification, duplicate purge, and integrity assessment.');

      // Cleaning KPI Grid
      const cleaningKpis = [
        { label: 'Initial Rows', value: Number(cs.totalRows || dataset.totalRows || 0).toLocaleString() },
        { label: 'Active Rows', value: Number(cs.cleanedRows || dataset.totalRows || 0).toLocaleString(), color: colors.success },
        { label: 'Duplicates Purged', value: duplicateCount.toLocaleString(), color: duplicateCount > 0 ? colors.warning : colors.primary },
        { label: 'Missing Values', value: missingCount.toLocaleString(), color: missingCount > 0 ? colors.danger : colors.primary },
        { label: 'Empty Columns', value: safeVal(cs.emptyColumns, 0), color: (cs.emptyColumns || 0) > 0 ? colors.danger : colors.primary },
        { label: 'Quality Score', value: `${qScore} / 100`, color: qScore >= 80 ? colors.success : colors.warning }
      ];
      drawKpiGrid(cleaningKpis, 6);

      // Cleaning Pipeline Audit Table
      doc.fontSize(9.5).font('Helvetica-Bold').fillColor(colors.secondary).text('Cleaning Pipeline Execution Metrics');
      doc.moveDown(0.3);

      const cleaningTableHeaders = ['Audit Metric', 'Pre-Clean Value', 'Post-Clean Value', 'Pipeline Resolution'];
      const cleaningTableRows = [
        ['Row Population', Number(cs.totalRows || dataset.totalRows || 0).toLocaleString(), Number(cs.cleanedRows || dataset.totalRows || 0).toLocaleString(), `${duplicateCount} duplicates purged`],
        ['Missing Data Points', missingCount.toLocaleString(), '0 in critical indices', missingCount > 0 ? 'Imputed / Filtered' : 'Zero nulls detected'],
        ['Completely Empty Columns', safeVal(cs.emptyColumns, 0), '0 active', (cs.emptyColumns || 0) > 0 ? 'Stripped from schema' : 'None detected'],
        ['Column Type Mapping', `${dataset.totalColumns || 0} mapped`, `${dataset.totalColumns || 0} verified`, 'Types normalized to strict schema']
      ];
      drawTable({
        headers: cleaningTableHeaders,
        rows: cleaningTableRows,
        colWidths: [135, 110, 110, 150],
        alignments: ['left', 'center', 'center', 'left']
      });

      // Data Quality Assessment Callout
      drawCalloutBox('DATA QUALITY ASSESSMENT', `${qRating.label}: ${qRating.comment}`, 'neutral');

      // Recommended Visualizations Section (if present)
      if (dataset.recommendedCharts && dataset.recommendedCharts.length > 0) {
        doc.moveDown(0.3);
        doc.fontSize(9.5).font('Helvetica-Bold').fillColor(colors.secondary).text('Recommended Operational Visualizations');
        doc.moveDown(0.3);

        const chartHeaders = ['Chart Type', 'Recommended Title', 'X-Axis', 'Y-Axis', 'Business Purpose'];
        const chartRows = dataset.recommendedCharts.slice(0, 5).map(c => [
          safeVal(c.chartType, 'Bar').toUpperCase(),
          safeVal(c.title),
          safeVal(c.xAxis),
          safeVal(c.yAxis),
          safeVal(c.reason)
        ]);

        drawTable({
          headers: chartHeaders,
          rows: chartRows,
          colWidths: [65, 120, 75, 75, 170],
          alignments: ['center', 'left', 'left', 'left', 'left']
        });
      }

      // ==========================================
      // SECTION 03: DATASET STRUCTURE & COLUMN PROFILE
      // ==========================================
      drawSectionHeader('03', 'Dataset Structure & Column Profile Matrix', 'Statistical profiling, cardinality indices, and numerical distribution boundaries.');

      const profiles = dataset.columnProfiles || [];
      if (profiles.length > 0) {
        const colHeaders = ['Column Name', 'Data Type', 'Missing %', 'Unique Values', 'Min Bound', 'Max Bound', 'Sample Average'];
        const colRows = profiles.map(col => [
          safeVal(col.name, 'Unnamed'),
          safeVal(col.type, 'text').toUpperCase(),
          `${safeVal(col.missingPercentage, 0)}%`,
          Number(col.uniqueCount || 0).toLocaleString(),
          col.min !== undefined && col.min !== null ? String(col.min) : 'N/A',
          col.max !== undefined && col.max !== null ? String(col.max) : 'N/A',
          col.average !== undefined && col.average !== null ? Number(col.average).toFixed(2) : 'N/A'
        ]);

        drawTable({
          headers: colHeaders,
          rows: colRows,
          colWidths: [115, 55, 55, 65, 70, 70, 75],
          alignments: ['left', 'center', 'center', 'center', 'left', 'left', 'left']
        });
      } else {
        doc.fontSize(8.5).font('Helvetica-Oblique').fillColor(colors.slate500).text('No column profiling data recorded.');
      }

      // ==========================================
      // SECTION 04: AI OPERATIONS CONSULTANT DIAGNOSIS
      // ==========================================
      drawSectionHeader('04', 'AI Operations Consultant Diagnosis', 'Deep-dive operational anomaly breakdown, bottlenecks, and root cause analysis.');

      // 1. Key Insights
      if (aiInsight.keyInsights && aiInsight.keyInsights.length > 0) {
        doc.fontSize(9.5).font('Helvetica-Bold').fillColor(colors.secondary).text('Key Operational Observations');
        doc.moveDown(0.3);

        aiInsight.keyInsights.forEach((item, idx) => {
          drawStructuredCard({
            badgeNum: idx + 1,
            title: safeVal(item.title, 'Operational Observation'),
            priority: safeVal(item.importance, 'Medium'),
            bodyText: safeVal(item.description)
          });
        });
      }

      // 2. Detected Operational Problems
      if (aiInsight.detectedProblems && aiInsight.detectedProblems.length > 0) {
        doc.moveDown(0.3);
        doc.fontSize(9.5).font('Helvetica-Bold').fillColor(colors.secondary).text('Detected Operational Friction Points');
        doc.moveDown(0.3);

        aiInsight.detectedProblems.forEach((prob, idx) => {
          drawStructuredCard({
            badgeNum: idx + 1,
            title: safeVal(prob.problem, 'Operational Bottleneck'),
            priority: safeVal(prob.priority, 'High'),
            evidenceLabel: 'Supporting Evidence',
            evidenceText: safeVal(prob.evidence)
          });
        });
      }

      // 3. Root Cause Analysis
      if (aiInsight.rootCauseAnalysis && aiInsight.rootCauseAnalysis.length > 0) {
        doc.moveDown(0.3);
        doc.fontSize(9.5).font('Helvetica-Bold').fillColor(colors.secondary).text('Root Cause Diagnostic Matrix');
        doc.moveDown(0.3);

        aiInsight.rootCauseAnalysis.forEach((rc, idx) => {
          drawStructuredCard({
            badgeNum: idx + 1,
            title: `Issue: ${safeVal(rc.issue)}`,
            priority: 'Medium',
            bodyLabel: 'Probable Root Cause',
            bodyText: safeVal(rc.possibleRootCause),
            evidenceLabel: 'Diagnostic Evidence',
            evidenceText: safeVal(rc.supportingEvidence)
          });
        });
      }

      // ==========================================
      // SECTION 05: STRATEGIC RECOMMENDATIONS
      // ==========================================
      if (aiInsight.recommendations && aiInsight.recommendations.length > 0) {
        drawSectionHeader('05', 'Strategic Recommendations', 'Prioritized corrective actions designed to optimize operations and recover margin.');

        aiInsight.recommendations.forEach((rec, idx) => {
          drawStructuredCard({
            badgeNum: idx + 1,
            title: safeVal(rec.action, 'Action Item'),
            priority: safeVal(rec.priority, 'High'),
            bodyLabel: 'Strategic Rationale',
            bodyText: safeVal(rec.reason),
            impactText: safeVal(rec.expectedImpact)
          });
        });
      }

      // ==========================================
      // SECTION 06: MANAGEMENT ACTION PLAN
      // ==========================================
      drawSectionHeader('06', 'Management Action Plan', 'Structured leadership roadmap and supervisory priorities.');

      // Action Plan Table
      if (aiInsight.recommendations && aiInsight.recommendations.length > 0) {
        doc.fontSize(9.5).font('Helvetica-Bold').fillColor(colors.secondary).text('Priority Execution Roadmap');
        doc.moveDown(0.3);

        const actionHeaders = ['Priority', 'Action Item', 'Rationale', 'Target Impact'];
        const actionRows = aiInsight.recommendations.map(r => [
          safeVal(r.priority, 'High').toUpperCase(),
          safeVal(r.action),
          safeVal(r.reason),
          safeVal(r.expectedImpact)
        ]);

        drawTable({
          headers: actionHeaders,
          rows: actionRows,
          colWidths: [65, 140, 150, 150],
          alignments: ['center', 'left', 'left', 'left']
        });
      }

      // Management Focus Bullets
      if (aiInsight.managementFocus && aiInsight.managementFocus.length > 0) {
        doc.moveDown(0.3);
        doc.fontSize(9.5).font('Helvetica-Bold').fillColor(colors.secondary).text('Supervisory Focus Areas');
        doc.moveDown(0.3);

        aiInsight.managementFocus.forEach((focus) => {
          ensureSpace(20);
          const curY = doc.y;

          doc.rect(pageLeft + 4, curY + 3, 5, 5).fill(colors.accent);
          doc.fontSize(8).font('Helvetica').fillColor(colors.slate700).text(safeVal(focus), pageLeft + 16, curY, {
            width: pageWidth - 20,
            lineGap: 2
          });

          doc.y += 4;
        });
      }

      // ==========================================
      // SECTION 07: LIMITATIONS & METHODOLOGY
      // ==========================================
      drawSectionHeader('07', 'Limitations & Analytical Scope', 'Methodological boundary conditions, scope definitions, and analytical governance.');

      // Analytical Methodology Callout
      const methodologyText = 'InsightIQ utilizes an automated end-to-end data intelligence pipeline comprising deterministic ingestion, heuristic data cleaning, statistical column profiling, and AI-powered operational consulting heuristics to synthesize actionable business intelligence.';
      drawCalloutBox('ANALYTICAL METHODOLOGY', methodologyText, 'neutral');

      // Scope Specifications Grid (No AI Model names exposed)
      const scopeKpis = [
        { label: 'Diagnostic Engine', value: 'InsightIQ AI Engine' },
        { label: 'Scope Boundary', value: `${Number(dataset.totalRows || 0).toLocaleString()} Records` },
        { label: 'Column Dimension', value: `${dataset.totalColumns || 0} Profiled` },
        { label: 'Audit Date', value: genDateStr }
      ];
      drawKpiGrid(scopeKpis, 4);

      // Limitations Bullets
      if (aiInsight.limitations && aiInsight.limitations.length > 0) {
        doc.moveDown(0.3);
        doc.fontSize(9.5).font('Helvetica-Bold').fillColor(colors.secondary).text('Analytical Boundary Conditions & Limitations');
        doc.moveDown(0.3);

        aiInsight.limitations.forEach((lim) => {
          ensureSpace(20);
          const curY = doc.y;

          doc.rect(pageLeft + 4, curY + 3, 5, 5).fill(colors.slate400);
          doc.fontSize(8).font('Helvetica-Oblique').fillColor(colors.slate600).text(safeVal(lim), pageLeft + 16, curY, {
            width: pageWidth - 20,
            lineGap: 2
          });

          doc.y += 4;
        });
      }

      // ==========================================
      // GLOBAL FOOTER & ACCURATE PAGE NUMBERING
      // CRITICAL FIX: Set margins.bottom = 0 during footer rendering
      // to ensure PDFKit NEVER triggers an automatic page break.
      // ==========================================
      const range = doc.bufferedPageRange();
      const totalPages = range.count;

      for (let i = range.start + 1; i < range.start + totalPages; i++) {
        doc.switchToPage(i);

        const savedBottom = doc.page.margins.bottom;
        doc.page.margins.bottom = 0; // Prevent auto page-break in footer

        const footerY = doc.page.height - 35;

        // Subtle divider rule
        doc.rect(pageLeft, footerY - 5, pageWidth, 0.5).fill(colors.cardBorder);

        // Required Footer Text: "InsightIQ • Made by Prathmesh & Sakshi"
        doc.fontSize(7.5).font('Helvetica-Bold').fillColor(colors.slate500).text(
          'InsightIQ • Made by Prathmesh & Sakshi',
          pageLeft,
          footerY,
          { width: pageWidth - 100, lineBreak: false }
        );

        // Accurate Page Numbering: "Page X of Y"
        doc.fontSize(7.5).font('Helvetica').fillColor(colors.slate500).text(
          `Page ${i + 1} of ${totalPages}`,
          pageRight - 100,
          footerY,
          { width: 100, align: 'right', lineBreak: false }
        );

        doc.page.margins.bottom = savedBottom;
      }

      doc.end();

      writeStream.on('finish', () => {
        const stats = fs.statSync(outputPath);
        resolve({
          filePath: outputPath,
          fileSize: stats.size,
          pageCount: totalPages
        });
      });

      writeStream.on('error', (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
};
