import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, PageNumber, PageBreak, LevelFormat
} from "docx";
import fs from "fs";

// -- Config --
const DATE = "2026-03-30";
const PROTOCOL_REF = "main";
const OUTPUT = `${DATE}-pay-protocol-security-audit.docx`;

// -- Reusable styles --
const FONT = "Arial";
const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 80, bottom: 80, left: 120, right: 120 };

const headerBg = { fill: "2B5797", type: ShadingType.CLEAR };
const passBg = { fill: "E2EFDA", type: ShadingType.CLEAR };
const failBg = { fill: "FCE4EC", type: ShadingType.CLEAR };
const warnBg = { fill: "FFF3E0", type: ShadingType.CLEAR };
const neutralBg = { fill: "F5F5F5", type: ShadingType.CLEAR };

const PAGE_W = 12240;
const MARGIN = 1440;
const CONTENT_W = PAGE_W - 2 * MARGIN; // 9360

function headerCell(text, width) {
  return new TableCell({
    borders, width: { size: width, type: WidthType.DXA },
    shading: headerBg, margins: cellMargins,
    verticalAlign: "center",
    children: [new Paragraph({ children: [new TextRun({ text, bold: true, color: "FFFFFF", font: FONT, size: 20 })] })]
  });
}

function cell(text, width, shading) {
  return new TableCell({
    borders, width: { size: width, type: WidthType.DXA },
    shading: shading || undefined, margins: cellMargins,
    children: [new Paragraph({ children: [new TextRun({ text, font: FONT, size: 20 })] })]
  });
}

function boldCell(text, width, shading) {
  return new TableCell({
    borders, width: { size: width, type: WidthType.DXA },
    shading: shading || undefined, margins: cellMargins,
    children: [new Paragraph({ children: [new TextRun({ text, bold: true, font: FONT, size: 20 })] })]
  });
}

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 200 }, children: [new TextRun({ text, bold: true, font: FONT, size: 32 })] });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 160 }, children: [new TextRun({ text, bold: true, font: FONT, size: 26 })] });
}
function p(text) {
  return new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text, font: FONT, size: 22 })] });
}
function pBold(text) {
  return new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text, bold: true, font: FONT, size: 22 })] });
}

// -- Document --
const doc = new Document({
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: FONT }, paragraph: { spacing: { before: 360, after: 200 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: FONT }, paragraph: { spacing: { before: 280, after: 160 }, outlineLevel: 1 } },
    ]
  },
  numbering: {
    config: [{
      reference: "bullets",
      levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } } }]
    }]
  },
  sections: [{
    properties: {
      page: {
        size: { width: PAGE_W, height: 15840 },
        margin: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN }
      }
    },
    headers: {
      default: new Header({ children: [
        new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "2B5797", space: 4 } },
          children: [
            new TextRun({ text: "Pay Protocol Security Audit", font: FONT, size: 18, color: "2B5797", bold: true }),
            new TextRun({ text: `\t${DATE}`, font: FONT, size: 18, color: "888888" }),
          ],
          tabStops: [{ type: "right", position: CONTENT_W }],
        })
      ]})
    },
    footers: {
      default: new Footer({ children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "Page ", font: FONT, size: 16, color: "888888" }),
            new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: "888888" }),
          ]
        })
      ]})
    },
    children: [
      // -- Title Page --
      new Paragraph({ spacing: { before: 2400 }, alignment: AlignmentType.CENTER, children: [
        new TextRun({ text: "Security Audit Report", font: FONT, size: 52, bold: true, color: "2B5797" })
      ]}),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [
        new TextRun({ text: "Pay Protocol", font: FONT, size: 36, color: "444444" })
      ]}),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [
        new TextRun({ text: DATE, font: FONT, size: 24, color: "888888" })
      ]}),

      // Summary box
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [
        new TextRun({ text: "4 tools | 4 contracts | 5 symbolic proofs", font: FONT, size: 22, color: "555555" })
      ]}),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [
        new TextRun({ text: "Base (Chain 8453) | Solidity 0.8.24 | Foundry + Cancun EVM", font: FONT, size: 20, color: "888888" })
      ]}),

      new Paragraph({ children: [new PageBreak()] }),

      // -- Executive Summary --
      h1("Executive Summary"),
      p("This report presents automated security analysis of the Pay protocol smart contracts using four complementary tools: Slither (static analysis), Aderyn (Cyfrin static analysis), Mythril (symbolic execution), and Halmos (symbolic proof verification). The protocol comprises 4 Solidity contracts implementing direct payments, metered tabs, fee calculation with volume discounts, and x402 HTTP payment settlement on USDC (Base)."),
      p("Five symbolic proofs verify core protocol invariants including fee correctness, direct payment conservation, exact tab locking, activation fee formula, and no-double-close safety."),

      // -- Tool Results Overview --
      h1("Tool Results Overview"),
      p("Results will be populated after the first audit run establishes baselines."),

      // -- Contracts Analyzed --
      h1("Contracts Analyzed"),

      new Table({
        width: { size: CONTENT_W, type: WidthType.DXA },
        columnWidths: [3200, 4960, 1200],
        rows: [
          new TableRow({ children: [
            headerCell("Contract", 3200), headerCell("Category", 4960), headerCell("Type", 1200)
          ]}),
          ...([
            ["PayTab.sol", "Fund-holding: pre-funded metered tabs", "Immutable"],
            ["PayDirect.sol", "Fund-holding: one-shot USDC transfers", "Immutable"],
            ["PayRouter.sol", "x402 settlement, relayer management", "UUPS"],
            ["PayFee.sol", "Tiered fee calculation, volume tracking", "UUPS"],
          ]).map(([name, cat, type]) =>
            new TableRow({ children: [boldCell(name, 3200), cell(cat, 4960), cell(type, 1200)] })
          )
        ]
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // -- Halmos Symbolic Proofs --
      h1("Halmos Symbolic Proofs"),
      p("Halmos performs exhaustive symbolic verification: unlike fuzz testing which samples random inputs, Halmos proves properties hold for ALL possible input values. Five proofs verify core protocol invariants."),

      new Table({
        width: { size: CONTENT_W, type: WidthType.DXA },
        columnWidths: [600, 4200, 2400, 1200, 960],
        rows: [
          new TableRow({ children: [
            headerCell("ID", 600), headerCell("Property", 4200), headerCell("Contract", 2400),
            headerCell("Result", 1200), headerCell("Paths", 960)
          ]}),
          new TableRow({ children: [
            boldCell("P1", 600), cell("Fee correctness: fee = floor(amount * bps / 10000), no dust", 4200),
            cell("PayFee", 2400), cell("TBD", 1200), cell("--", 960)
          ]}),
          new TableRow({ children: [
            boldCell("P2", 600), cell("Direct payment conservation: provider + fee = amount", 4200),
            cell("PayDirect", 2400), cell("TBD", 1200), cell("--", 960)
          ]}),
          new TableRow({ children: [
            boldCell("P3", 600), cell("Tab locks exact amount: agent loses exactly amount USDC", 4200),
            cell("PayTab", 2400), cell("TBD", 1200), cell("--", 960)
          ]}),
          new TableRow({ children: [
            boldCell("P4", 600), cell("Activation fee: max(MIN_ACT_FEE, amount/100)", 4200),
            cell("PayTab", 2400), cell("TBD", 1200), cell("--", 960)
          ]}),
          new TableRow({ children: [
            boldCell("P5", 600), cell("No double close: second closeTab always reverts", 4200),
            cell("PayTab", 2400), cell("TBD", 1200), cell("--", 960)
          ]}),
        ]
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // -- Methodology --
      h1("Methodology"),

      new Table({
        width: { size: CONTENT_W, type: WidthType.DXA },
        columnWidths: [1600, 2800, 4960],
        rows: [
          new TableRow({ children: [headerCell("Tool", 1600), headerCell("Type", 2800), headerCell("What It Finds", 4960)] }),
          new TableRow({ children: [boldCell("Slither", 1600), cell("Static analysis (100+ detectors)", 2800), cell("Common vulnerability patterns: reentrancy, access control, integer issues, dangerous operations", 4960)] }),
          new TableRow({ children: [boldCell("Aderyn", 1600), cell("Static analysis (Cyfrin)", 2800), cell("Gas optimization, code quality, security patterns specific to DeFi protocols", 4960)] }),
          new TableRow({ children: [boldCell("Mythril", 1600), cell("Symbolic execution", 2800), cell("Traces all execution paths: overflow, arbitrary writes, selfdestruct, unchecked calls", 4960)] }),
          new TableRow({ children: [boldCell("Halmos", 1600), cell("Symbolic proof verification", 2800), cell("Proves properties hold for ALL inputs, not just random samples. Finds counterexamples if property is violated.", 4960)] }),
        ]
      }),

      p(""),
      h2("CI Configuration"),
      p("All tools run on ubuntu-latest GitHub-hosted runners via manual dispatch workflows in the remit-md/pay-audit repository. The audit repo checks out remit-md/pay-protocol at a specified ref, builds with Foundry, and runs each tool independently. Reports are uploaded as workflow artifacts with 90-day retention."),

      h2("Scope"),

      new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 80 }, children: [
        new TextRun({ text: "Repository: remit-md/pay-protocol", font: FONT, size: 22 })
      ]}),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 80 }, children: [
        new TextRun({ text: `Ref: ${PROTOCOL_REF}`, font: FONT, size: 22 })
      ]}),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 80 }, children: [
        new TextRun({ text: "Solidity: 0.8.24, EVM: cancun, Optimizer: 200 runs, via-IR: enabled", font: FONT, size: 22 })
      ]}),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 80 }, children: [
        new TextRun({ text: "Chain: Base (8453)", font: FONT, size: 22 })
      ]}),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 80 }, children: [
        new TextRun({ text: "4 source contracts + 3 libraries", font: FONT, size: 22 })
      ]}),

      h2("Limitations"),
      p("This is an automated analysis, not a manual code review. Automated tools can miss: business logic errors, economic attacks, governance risks, oracle manipulation, and cross-contract interaction bugs that require understanding of protocol semantics. A manual audit by security researchers is recommended before mainnet deployment."),
    ]
  }]
});

// -- Generate --
const buffer = await Packer.toBuffer(doc);
fs.writeFileSync(OUTPUT, buffer);
console.log(`Generated: ${OUTPUT} (${(buffer.length / 1024).toFixed(0)} KB)`);
