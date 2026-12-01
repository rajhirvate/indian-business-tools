export const STANDARD_FORMULAS = [
  { result: "HRA (example: 40% of basic, not a rule)", cell: "B14", formula: "=ROUND(B13*0.4,2)" },
  { result: "Gross earnings", cell: "B19", formula: "=SUM(B13:B18)" },
  {
    result: "Provident fund (example: 12% of basic, capped at the ceiling)",
    cell: "E13",
    formula: "=ROUND(MIN(B13,Instructions!$B$12)*0.12,2)",
  },
  {
    result: "ESI (example: 0.75% of gross, only when gross is within the ceiling)",
    cell: "E14",
    formula: "=IF(B19<=Instructions!$B$13,ROUND(B19*0.0075,2),0)",
  },
  { result: "Total deductions", cell: "E19", formula: "=SUM(E13:E18)" },
  { result: "Net pay", cell: "B20", formula: "=ROUND(B19-E19,2)" },
  { result: "Net pay in words", cell: "B21", formula: "=Calc!B20" },
] as const;

export const SIMPLE_FORMULAS = [
  { result: "Gross earnings", cell: "B16", formula: "=SUM(B13:B15)" },
  { result: "Total deductions", cell: "E16", formula: "=SUM(E13:E15)" },
  { result: "Net pay", cell: "B17", formula: "=ROUND(B16-E16,2)" },
  { result: "Net pay in words", cell: "B18", formula: "=Calc!B20" },
] as const;
