import { PF_CEILING_CURRENT } from "./statutory";
import { presentSlip, type SalaryInput, type SlipView } from "./salary";

export function exampleSlip(): SalaryInput {
  return {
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
    bankAccount: "1234564521",
    ifsc: "HDFC0001234",
    paymentMode: "Bank transfer",
    dateOfJoining: "2022-06-01",
    payDate: "2026-03-31",
    payMonth: 3,
    payYear: 2026,
    workingDays: 31,
    daysPaid: 30,
    lopDays: 1,
    earnings: [
      { id: "basic", key: "basic", label: "Basic", amount: 40000, ytd: 120000 },
      { id: "hra", key: "hra", label: "HRA", amount: 16000, ytd: 48000 },
      { id: "conveyance", key: "conveyance", label: "Conveyance", amount: 1600, ytd: 4800 },
      { id: "special", key: "special", label: "Special allowance", amount: 8400, ytd: 25200 },
    ],
    deductions: [
      { id: "pf", key: "pf", label: "Provident fund (PF)", amount: 0, ytd: 5400 },
      { id: "esi", key: "esi", label: "ESI", amount: 0, ytd: 0 },
      { id: "pt", key: "pt", label: "Professional tax", amount: 0, ytd: 400 },
      { id: "tds", key: "tds", label: "TDS", amount: 2500, ytd: 7500 },
    ],
    showYtd: false,
    autoPf: true,
    pfCapEnabled: true,
    pfWageCap: PF_CEILING_CURRENT,
    autoEsi: true,
    ptPreset: "MH-M",
    ptManual: false,
  };
}

export function exampleSlipView(): SlipView {
  return presentSlip(exampleSlip());
}

export function blankSlipView(): SlipView {
  const slip = exampleSlipView();
  return {
    ...slip,
    blank: true,
    companyName: "",
    companyAddress: "",
    logoDataUrl: null,
    signatureDataUrl: null,
    signatoryName: "",
    signatoryTitle: "",
    employeeName: "",
    employeeId: "",
    designation: "",
    department: "",
    pan: "",
    uan: "",
    esic: "",
    bankMasked: "",
    ifsc: "",
    paymentMode: "",
    dateOfJoining: "",
    payDate: "",
    earnings: slip.earnings.map((line) => ({ ...line, amount: 0, ytd: 0 })),
    deductions: slip.deductions.map((line) => ({ ...line, amount: 0, ytd: 0 })),
    gross: 0,
    totalDeductions: 0,
    net: 0,
    words: "",
    grossYtd: 0,
    deductionsYtd: 0,
    netYtd: 0,
    showYtd: false,
  };
}
