import ExcelJS from "exceljs";
import type { SlipView } from "./salary";
import { SIMPLE_FORMULAS, STANDARD_FORMULAS } from "./sheetFormulas";
import { twoDigitWord } from "./words";

export { SIMPLE_FORMULAS, STANDARD_FORMULAS };

const INPUT = "FFD6E6F5";
const NAVY = "FF0B3A82";
const WHITE = "FFFFFFFF";
const TOTAL = "FFE8EEF8";
const LINE = "FFD6D3CD";
const FIXED_DATE = new Date("2026-12-01T00:00:00.000Z");

const thin: ExcelJS.Border = { style: "thin", color: { argb: LINE } };
const borders: Partial<ExcelJS.Borders> = { top: thin, left: thin, bottom: thin, right: thin };

function formulaOf(expression: string): { formula: string } {
  return { formula: expression.startsWith("=") ? expression.slice(1) : expression };
}

function paintInput(cell: ExcelJS.Cell) {
  cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: INPUT } };
  cell.border = borders;
  cell.font = { name: "Calibri", size: 11, color: { argb: "FF1C1917" } };
}

function paintMoney(cell: ExcelJS.Cell) {
  cell.numFmt = '#,##,##0.00';
  cell.alignment = { horizontal: "right" };
}

function addWordsSheet(wb: ExcelJS.Workbook) {
  const ws = wb.addWorksheet("Words");
  ws.getCell("A1").value = "Number";
  ws.getCell("B1").value = "Words";
  ws.getRow(1).font = { name: "Calibri", bold: true };
  for (let n = 0; n <= 99; n += 1) {
    ws.getCell(n + 2, 1).value = n;
    ws.getCell(n + 2, 2).value = twoDigitWord(n);
  }
  ws.getColumn(1).width = 14;
  ws.getColumn(2).width = 22;
  ws.getCell("A104").value =
    "This list is read by the amount-in-words formula on the Calc sheet. Leave it as it is. Zero is blank on purpose.";
}

function addCalcSheet(wb: ExcelJS.Workbook, netRef: string) {
  const ws = wb.addWorksheet("Calc");
  const rows: Array<[string, string]> = [
    ["Net pay", `=${netRef}`],
    ["Rupees", "=IF(B1=\"\",0,INT(B1))"],
    ["Paise", "=IF(B1<0,0,ROUND((B1-INT(B1))*100,0))"],
    ["Crore", "=IF(B1<0,0,INT(B2/10000000))"],
    ["Lakh", "=IF(B1<0,0,INT(MOD(B2,10000000)/100000))"],
    ["Thousand", "=IF(B1<0,0,INT(MOD(B2,100000)/1000))"],
    ["Hundred", "=IF(B1<0,0,INT(MOD(B2,1000)/100))"],
    ["Rest", "=IF(B1<0,0,MOD(B2,100))"],
    ["Crore hundreds", "=IF(B4<=0,0,INT(B4/100))"],
    ["Crore rest", "=IF(B4<=0,0,MOD(B4,100))"],
    [
      "Crore words",
      '=IF(B4<=0,"",TRIM(IF(B9>0,VLOOKUP(B9,Words!$A$2:$B$101,2,FALSE)&" Hundred ","")&IF(B10>0,VLOOKUP(B10,Words!$A$2:$B$101,2,FALSE),""))&" Crore ")',
    ],
    ["Lakh words", '=IF(B5<=0,"",VLOOKUP(B5,Words!$A$2:$B$101,2,FALSE)&" Lakh ")'],
    ["Thousand words", '=IF(B6<=0,"",VLOOKUP(B6,Words!$A$2:$B$101,2,FALSE)&" Thousand ")'],
    ["Hundred words", '=IF(B7<=0,"",VLOOKUP(B7,Words!$A$2:$B$101,2,FALSE)&" Hundred ")'],
    ["Rest words", '=IF(B8<=0,"",VLOOKUP(B8,Words!$A$2:$B$101,2,FALSE)&" ")'],
    ["Rupee words", '=TRIM(IF(B2<=0,"Zero",B11&B12&B13&B14&B15))'],
    ["Paise words", '=IF(B3<=0,"",VLOOKUP(B3,Words!$A$2:$B$101,2,FALSE))'],
    ["", ""],
    ["", ""],
    [
      "Amount in words",
      '=IF(B1<0,"Net pay is negative. Check earnings and deductions.","Rupees "&B16&IF(B3>0," and "&B17&" Paise","")&" Only")',
    ],
  ];
  rows.forEach(([label, expression], index) => {
    const row = index + 1;
    ws.getCell(`A${row}`).value = label;
    ws.getCell(`A${row}`).font = { name: "Calibri", size: 11 };
    if (expression) ws.getCell(`B${row}`).value = formulaOf(expression);
  });
  if (ws.getCell("A20").value !== "Amount in words") {
    throw new Error("Amount-in-words formula must stay on Calc!B20");
  }
  ws.getColumn(1).width = 24;
  ws.getColumn(2).width = 88;
  ws.getCell("A22").value =
    "Supports amounts up to ₹999 crore. Uses lakh and crore. Works in Excel, LibreOffice Calc and Google Sheets.";
}

function prepare(wb: ExcelJS.Workbook, title: string) {
  wb.creator = "PaySlip Desk";
  wb.lastModifiedBy = "PaySlip Desk";
  wb.created = FIXED_DATE;
  wb.modified = FIXED_DATE;
  wb.calcProperties.fullCalcOnLoad = true;
  wb.title = title;
  wb.subject = "Indian salary slip with live totals and amount in words";
}

function styleHeader(ws: ExcelJS.Worksheet) {
  ws.mergeCells("B1:E1");
  ws.mergeCells("B2:E2");
  ws.getCell("A1").value = "Company";
  ws.getCell("A2").value = "Address";
  ws.getRow(1).font = { name: "Calibri", size: 16, bold: true, color: { argb: NAVY } };
  ws.getRow(1).height = 22;
  ws.getColumn(1).width = 24;
  ws.getColumn(2).width = 28;
  ws.getColumn(3).width = 3;
  ws.getColumn(4).width = 24;
  ws.getColumn(5).width = 22;
  paintInput(ws.getCell("B1"));
  paintInput(ws.getCell("B2"));
  ws.getCell("B1").font = { name: "Calibri", size: 16, bold: true, color: { argb: NAVY } };
}

function identityRows(ws: ExcelJS.Worksheet, slip: SlipView) {
  styleHeader(ws);
  ws.getCell("B1").value = slip.companyName;
  ws.getCell("B2").value = slip.companyAddress;
  paintInput(ws.getCell("B1"));
  paintInput(ws.getCell("B2"));
  ws.getCell("B1").font = { name: "Calibri", size: 16, bold: true, color: { argb: NAVY } };

  ws.getCell("A4").value = "Salary slip";
  ws.getCell("A4").font = { name: "Calibri", size: 14, bold: true, color: { argb: WHITE } };
  ws.getCell("A4").fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
  ws.mergeCells("A4:C4");
  ws.getCell("D4").value = "Pay period";
  ws.getCell("E4").value = slip.periodLabel;
  paintInput(ws.getCell("E4"));

  const pairs: Array<[string, string, string, string]> = [
    ["Employee name", slip.employeeName, "Employee ID", slip.employeeId],
    ["Designation", slip.designation, "Department", slip.department],
    ["PAN", slip.pan, "UAN", slip.uan],
    ["Bank account", slip.bankMasked, "Payment mode", slip.paymentMode],
  ];
  pairs.forEach((pair, index) => {
    const row = 6 + index;
    ws.getCell(`A${row}`).value = pair[0];
    ws.getCell(`B${row}`).value = pair[1];
    ws.getCell(`D${row}`).value = pair[2];
    ws.getCell(`E${row}`).value = pair[3];
    paintInput(ws.getCell(`B${row}`));
    paintInput(ws.getCell(`E${row}`));
  });
  ws.getCell("A10").value = "Working days";
  ws.getCell("B10").value = slip.workingDays;
  ws.getCell("D10").value = "Days paid";
  ws.getCell("E10").value = slip.daysPaid;
  ws.getCell("A11").value = "LOP days";
  ws.getCell("B11").value = slip.lopDays;
  paintInput(ws.getCell("B10"));
  paintInput(ws.getCell("E10"));
  paintInput(ws.getCell("B11"));
}

function headerBand(ws: ExcelJS.Worksheet, row: number, ytd: boolean) {
  const labels = ytd
    ? ["Earnings", "Amount (₹)", "YTD (₹)", "Deductions", "Amount (₹)", "YTD (₹)"]
    : ["Earnings", "Amount (₹)", "", "Deductions", "Amount (₹)"];
  labels.forEach((label, index) => {
    const cell = ws.getCell(row, index + 1);
    cell.value = label;
    cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: WHITE } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
    cell.border = borders;
  });
}

function newWorkbook(title: string): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  prepare(wb, title);
  return wb;
}

export function buildStandardWorkbook(): ExcelJS.Workbook {
  const wb = newWorkbook("Salary slip format — standard");
  const ws = wb.addWorksheet("SalarySlip", {
    pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 1 },
  });
  const slip: SlipView = {
    companyName: "Northwind Traders Pvt Ltd",
    companyAddress: "12, MG Road, Bengaluru, Karnataka 560001",
    logoDataUrl: null,
    signatureDataUrl: null,
    signatoryName: "Meera Iyer",
    signatoryTitle: "Director",
    employeeName: "Ananya Sharma",
    employeeId: "EMP1024",
    designation: "Senior Accountant",
    department: "Finance",
    pan: "ABCDE1234F",
    uan: "100123456789",
    esic: "",
    bankMasked: "XXXXXX4521",
    ifsc: "HDFC0001234",
    paymentMode: "Bank transfer",
    dateOfJoining: "2022-06-01",
    payDate: "2026-03-31",
    periodLabel: "March 2026",
    workingDays: 31,
    daysPaid: 30,
    lopDays: 1,
    earnings: [],
    deductions: [],
    gross: 0,
    totalDeductions: 0,
    net: 0,
    words: "",
    showYtd: false,
    grossYtd: 0,
    deductionsYtd: 0,
    netYtd: 0,
  };
  identityRows(ws, slip);
  headerBand(ws, 12, false);
  const earnings: Array<[string, number | null]> = [
    ["Basic", 40000],
    ["HRA", null],
    ["Conveyance", 1600],
    ["Special allowance", 8400],
    ["Other allowance", 0],
    ["Other allowance", 0],
  ];
  const deductions: Array<[string, number | null]> = [
    ["Provident fund (PF)", null],
    ["ESI", null],
    ["Professional tax", 200],
    ["TDS", 2500],
    ["Other deduction", 0],
    ["Other deduction", 0],
  ];
  earnings.forEach(([label, amount], index) => {
    const row = 13 + index;
    ws.getCell(`A${row}`).value = label;
    ws.getCell(`A${row}`).border = borders;
    const cell = ws.getCell(`B${row}`);
    cell.border = borders;
    paintMoney(cell);
    if (amount === null) {
      const match = STANDARD_FORMULAS.find((item) => item.cell === `B${row}`);
      if (!match) throw new Error(`Missing formula for B${row}`);
      cell.value = formulaOf(match.formula);
      cell.note = "Example formula. Type a number over it if HRA is not 40% of basic.";
    } else {
      cell.value = amount;
      paintInput(cell);
    }
  });
  deductions.forEach(([label, amount], index) => {
    const row = 13 + index;
    ws.getCell(`D${row}`).value = label;
    ws.getCell(`D${row}`).border = borders;
    const cell = ws.getCell(`E${row}`);
    cell.border = borders;
    paintMoney(cell);
    if (amount === null) {
      const match = STANDARD_FORMULAS.find((item) => item.cell === `E${row}`);
      if (!match) throw new Error(`Missing formula for E${row}`);
      cell.value = formulaOf(match.formula);
    } else {
      cell.value = amount;
      paintInput(cell);
    }
  });
  ws.getCell("A19").value = "Gross earnings";
  ws.getCell("D19").value = "Total deductions";
  ws.getCell("B19").value = formulaOf(STANDARD_FORMULAS[1].formula);
  ws.getCell("E19").value = formulaOf(STANDARD_FORMULAS[4].formula);
  ws.getCell("A20").value = "Net pay";
  ws.getCell("B20").value = formulaOf(STANDARD_FORMULAS[5].formula);
  ws.mergeCells("B21:E21");
  ws.getCell("A21").value = "Net pay in words";
  ws.getCell("B21").value = formulaOf(STANDARD_FORMULAS[6].formula);
  for (const ref of ["A19", "D19", "B19", "E19", "A20", "B20", "A21", "B21"]) {
    ws.getCell(ref).font = { name: "Calibri", size: 11, bold: true };
    ws.getCell(ref).fill = { type: "pattern", pattern: "solid", fgColor: { argb: TOTAL } };
    ws.getCell(ref).border = borders;
  }
  paintMoney(ws.getCell("B19"));
  paintMoney(ws.getCell("E19"));
  paintMoney(ws.getCell("B20"));
  ws.getCell("A23").value = "Authorised signatory";
  ws.getCell("B23").value = slip.signatoryName;
  ws.getCell("E23").value = slip.signatoryTitle;
  paintInput(ws.getCell("B23"));
  ws.getCell("A24").value =
    "Blue cells are inputs. Totals and the amount in words are formulas. Sample month: March 2026.";
  ws.pageSetup.printArea = "A1:E23";
  addInstructions(wb, "standard");
  addCalcSheet(wb, "SalarySlip!B20");
  addWordsSheet(wb);
  return wb;
}

export function buildSimpleWorkbook(): ExcelJS.Workbook {
  const wb = newWorkbook("Salary slip format — basic");
  const ws = wb.addWorksheet("SalarySlip", {
    pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 1 },
  });
  identityRows(ws, {
    companyName: "Northwind Traders Pvt Ltd",
    companyAddress: "12, MG Road, Bengaluru, Karnataka 560001",
    logoDataUrl: null,
    signatureDataUrl: null,
    signatoryName: "",
    signatoryTitle: "",
    employeeName: "Ravi Menon",
    employeeId: "EMP210",
    designation: "Store supervisor",
    department: "Operations",
    pan: "ABCDE1234F",
    uan: "",
    esic: "",
    bankMasked: "XXXXXX4521",
    ifsc: "",
    paymentMode: "Bank transfer",
    dateOfJoining: "",
    payDate: "",
    periodLabel: "March 2026",
    workingDays: 26,
    daysPaid: 26,
    lopDays: 0,
    earnings: [],
    deductions: [],
    gross: 0,
    totalDeductions: 0,
    net: 0,
    words: "",
    showYtd: false,
    grossYtd: 0,
    deductionsYtd: 0,
    netYtd: 0,
  });
  headerBand(ws, 12, false);
  const earnings: Array<[string, number]> = [
    ["Basic", 18000],
    ["HRA", 7200],
    ["Other allowance", 2000],
  ];
  const deductions: Array<[string, number]> = [
    ["Provident fund (PF)", 1800],
    ["Professional tax", 200],
    ["Other deduction", 0],
  ];
  earnings.forEach(([label, amount], index) => {
    const row = 13 + index;
    ws.getCell(`A${row}`).value = label;
    ws.getCell(`A${row}`).border = borders;
    const cell = ws.getCell(`B${row}`);
    cell.value = amount;
    paintInput(cell);
    paintMoney(cell);
  });
  deductions.forEach(([label, amount], index) => {
    const row = 13 + index;
    ws.getCell(`D${row}`).value = label;
    ws.getCell(`D${row}`).border = borders;
    const cell = ws.getCell(`E${row}`);
    cell.value = amount;
    paintInput(cell);
    paintMoney(cell);
  });
  ws.getCell("A16").value = "Gross earnings";
  ws.getCell("B16").value = formulaOf(SIMPLE_FORMULAS[0].formula);
  ws.getCell("D16").value = "Total deductions";
  ws.getCell("E16").value = formulaOf(SIMPLE_FORMULAS[1].formula);
  ws.getCell("A17").value = "Net pay";
  ws.getCell("B17").value = formulaOf(SIMPLE_FORMULAS[2].formula);
  ws.mergeCells("B18:E18");
  ws.getCell("A18").value = "Net pay in words";
  ws.getCell("B18").value = formulaOf(SIMPLE_FORMULAS[3].formula);
  for (const ref of ["A16", "B16", "D16", "E16", "A17", "B17", "A18", "B18"]) {
    ws.getCell(ref).font = { name: "Calibri", bold: true };
    ws.getCell(ref).fill = { type: "pattern", pattern: "solid", fgColor: { argb: TOTAL } };
    ws.getCell(ref).border = borders;
  }
  paintMoney(ws.getCell("B16"));
  paintMoney(ws.getCell("E16"));
  paintMoney(ws.getCell("B17"));
  ws.getCell("A20").value = "Blue cells are inputs. SUM, net pay and amount in words are formulas. March 2026 sample.";
  ws.pageSetup.printArea = "A1:E18";
  addInstructions(wb, "simple");
  addCalcSheet(wb, "SalarySlip!B17");
  addWordsSheet(wb);
  return wb;
}

export function buildFilledWorkbook(slip: SlipView): ExcelJS.Workbook {
  const wb = newWorkbook(`Salary slip ${slip.periodLabel}`);
  const ws = wb.addWorksheet("SalarySlip", {
    pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 1 },
  });
  identityRows(ws, slip);
  const ytd = slip.showYtd;
  if (ytd) {
    ws.getColumn(3).width = 16;
    ws.getColumn(6).width = 16;
  }
  headerBand(ws, 12, ytd);
  const rows = Math.max(slip.earnings.length, slip.deductions.length, 1);
  for (let index = 0; index < rows; index += 1) {
    const row = 13 + index;
    const earning = slip.earnings[index];
    const deduction = slip.deductions[index];
    ws.getCell(`A${row}`).value = earning?.label ?? "";
    ws.getCell(`A${row}`).border = borders;
    const amount = ws.getCell(`B${row}`);
    amount.value = earning?.amount ?? 0;
    paintInput(amount);
    paintMoney(amount);
    ws.getCell(`D${row}`).value = deduction?.label ?? "";
    ws.getCell(`D${row}`).border = borders;
    const deductionAmount = ws.getCell(`E${row}`);
    deductionAmount.value = deduction?.amount ?? 0;
    paintInput(deductionAmount);
    paintMoney(deductionAmount);
    if (ytd) {
      const ey = ws.getCell(`C${row}`);
      ey.value = earning?.ytd ?? 0;
      paintInput(ey);
      paintMoney(ey);
      const dy = ws.getCell(`F${row}`);
      dy.value = deduction?.ytd ?? 0;
      paintInput(dy);
      paintMoney(dy);
    }
  }
  const grossRow = 13 + rows;
  const netRow = grossRow + 1;
  const wordsRow = netRow + 1;
  const last = 12 + rows;
  ws.getCell(`A${grossRow}`).value = "Gross earnings";
  ws.getCell(`B${grossRow}`).value = formulaOf(`=SUM(B13:B${last})`);
  ws.getCell(`D${grossRow}`).value = "Total deductions";
  ws.getCell(`E${grossRow}`).value = formulaOf(`=SUM(E13:E${last})`);
  if (ytd) {
    ws.getCell(`C${grossRow}`).value = formulaOf(`=SUM(C13:C${last})`);
    ws.getCell(`F${grossRow}`).value = formulaOf(`=SUM(F13:F${last})`);
    paintMoney(ws.getCell(`C${grossRow}`));
    paintMoney(ws.getCell(`F${grossRow}`));
  }
  ws.getCell(`A${netRow}`).value = "Net pay";
  ws.getCell(`B${netRow}`).value = formulaOf(`=ROUND(B${grossRow}-E${grossRow},2)`);
  if (ytd) {
    ws.getCell(`C${netRow}`).value = "Net YTD";
    ws.getCell(`E${netRow}`).value = formulaOf(`=ROUND(C${grossRow}-F${grossRow},2)`);
    paintMoney(ws.getCell(`E${netRow}`));
  }
  ws.mergeCells(`B${wordsRow}:E${wordsRow}`);
  ws.getCell(`A${wordsRow}`).value = "Net pay in words";
  ws.getCell(`B${wordsRow}`).value = formulaOf("=Calc!B20");
  for (const ref of [
    `A${grossRow}`,
    `B${grossRow}`,
    `D${grossRow}`,
    `E${grossRow}`,
    `A${netRow}`,
    `B${netRow}`,
    `A${wordsRow}`,
    `B${wordsRow}`,
  ]) {
    ws.getCell(ref).font = { name: "Calibri", bold: true };
    ws.getCell(ref).fill = { type: "pattern", pattern: "solid", fgColor: { argb: TOTAL } };
    ws.getCell(ref).border = borders;
  }
  paintMoney(ws.getCell(`B${grossRow}`));
  paintMoney(ws.getCell(`E${grossRow}`));
  paintMoney(ws.getCell(`B${netRow}`));
  const signRow = wordsRow + 2;
  ws.getCell(`A${signRow}`).value = "Authorised signatory";
  ws.getCell(`B${signRow}`).value = slip.signatoryName;
  ws.getCell(`E${signRow}`).value = slip.signatoryTitle;
  addCalcSheet(wb, `SalarySlip!B${netRow}`);
  addWordsSheet(wb);
  return wb;
}

function writeWrapped(ws: ExcelJS.Worksheet, row: number, text: string) {
  ws.getCell(`A${row}`).value = text;
  ws.getCell(`A${row}`).alignment = { wrapText: true, vertical: "top" };
}

function addInstructions(wb: ExcelJS.Workbook, kind: "standard" | "simple") {
  const ws = wb.addWorksheet("Instructions");
  ws.getColumn(1).width = 110;
  ws.getColumn(2).width = 18;
  ws.pageSetup = {
    paperSize: 9,
    orientation: "portrait",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 1,
  };
  const paragraphs = [
    "How to use this salary slip",
    "Blue cells are inputs. Gross, total deductions, net pay and the amount in words are formulas. Change an input and those cells update.",
    "The words use lakh and crore. They are built on the Calc sheet from the Words sheet (0 to 99). This works in Microsoft Excel, LibreOffice Calc and Google Sheets. There is no macro. The formula covers amounts up to ₹999 crore.",
    "Sample data is for March 2026. Replace the company, the employee and the amounts before you issue a slip. Issue a slip only for a real employee, from payroll records you are allowed to use.",
    kind === "standard"
      ? "HRA is an example: 40% of basic. That is not a legal rule. Type your own figure over the formula if HRA is different."
      : "On this basic slip every earning and deduction is an input. Only the totals, net pay and the words are formulas.",
    kind === "standard"
      ? "PF is an example: 12% of basic, capped at the ceiling in cell B12 of this sheet. The statutory EPF wage ceiling is ₹25,000 from 17 September 2026 (it was ₹15,000 before that). PF wages are not always the same as basic. Check the current EPFO circular. Then edit B12, or type over the PF cell on the slip."
      : "Type PF, professional tax and any other deduction yourself.",
    kind === "standard"
      ? "ESI is an example of the employee share: 0.75% of gross, and only when gross is within the ceiling in cell B13 (₹21,000). The employer share of 3.25% is not on this slip. A person already covered by ESIC can remain covered above the ceiling. Type the amount in that case."
      : "Loss of pay is recorded as days. This file does not prorate pay unless you type a formula yourself.",
    "Professional tax is a typed amount. The slab depends on the state, and in Maharashtra and Karnataka it is higher in February.",
    "To prorate basic by days paid, type this over the basic cell: =ROUND(B13/B10*E10,2). B10 is working days and E10 is days paid. Do that only if that is how you actually pay.",
  ];
  paragraphs.forEach((paragraph, index) => writeWrapped(ws, index + 1, paragraph));
  if (kind === "standard") {
    writeWrapped(ws, 12, "PF wage ceiling used by the PF formula (edit)");
    ws.getCell("B12").value = 25000;
    paintInput(ws.getCell("B12"));
    paintMoney(ws.getCell("B12"));
    writeWrapped(ws, 13, "ESI gross ceiling used by the ESI formula (edit)");
    ws.getCell("B13").value = 21000;
    paintInput(ws.getCell("B13"));
    paintMoney(ws.getCell("B13"));
  }
  const formulaStart = kind === "standard" ? 15 : 11;
  writeWrapped(ws, formulaStart, "Formulas on the SalarySlip sheet");
  const formulas = kind === "standard" ? STANDARD_FORMULAS : SIMPLE_FORMULAS;
  formulas.forEach((item, index) => {
    const row = formulaStart + 1 + index;
    ws.getCell(`A${row}`).value = `${item.cell}  ${item.formula}  — ${item.result}`;
    ws.getCell(`A${row}`).alignment = { wrapText: true };
    ws.getRow(row).height = 28;
  });
}

export async function workbookToBytes(wb: ExcelJS.Workbook): Promise<Uint8Array> {
  const buffer = await wb.xlsx.writeBuffer();
  return new Uint8Array(buffer as ArrayBuffer);
}
