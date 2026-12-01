const parts = [
  {
    title: "Basic",
    body: "The fixed part of monthly pay. Provident fund is often worked from this figure, not from the full gross. It is not the amount that reaches the bank.",
  },
  {
    title: "HRA",
    body: "House rent allowance. The slip shows what you paid. Whether any of it is exempt from income tax depends on rent actually paid, the city, and the Income-tax Act. This tool does not decide the exemption.",
  },
  {
    title: "Conveyance",
    body: "A transport allowance, if your pay structure still has one. The old separate tax exemption for conveyance was largely folded into the standard deduction from FY 2018-19. Show the line only if you pay it.",
  },
  {
    title: "Special allowance",
    body: "The balancing figure in many private-sector structures. It is usually fully taxable. Use the name from the appointment letter.",
  },
  {
    title: "Provident fund",
    body: "The employee contribution is generally 12% of PF wages. From 17 September 2026 the statutory wage ceiling is ₹25,000 a month (it was ₹15,000). A contribution on the ceiling is ₹3,000. Wages for PF are not always the same as basic pay, and some establishments contribute on a higher wage. The draft here is a starting figure. Match it to your ECR.",
  },
  {
    title: "ESI",
    body: "Employees' State Insurance. The employee share is 0.75% of wages and the employer share is 3.25%. The slip usually shows only the employee share. Cover generally applies when monthly wages are ₹21,000 or below (₹25,000 for an employee with a disability). A person already in ESI can remain covered in some cases after wages cross that line. Confirm on esic.gov.in.",
  },
  {
    title: "Professional tax",
    body: "A state tax, capped by the Constitution at ₹2,500 a year. Slabs differ. Maharashtra and Karnataka charge a higher amount in February. West Bengal's salary slabs changed from 1 October 2026. Delhi, Haryana, Uttar Pradesh, Rajasthan, Uttarakhand and Himachal Pradesh do not levy it on salaries, and Odisha repealed it from 1 April 2026. The preset is an estimate. The challan is the record.",
  },
  {
    title: "TDS",
    body: "Tax deducted at source under the Income-tax Act. This tool does not estimate income tax. Enter the TDS from your payroll working. It is deductible in the employee's return, subject to the regime they choose.",
  },
  {
    title: "Loss of pay",
    body: "Days in the month that were not paid. The slip shows working days, days paid and loss of pay. It does not change the rupee amounts unless you edit them.",
  },
];

export function ComponentGuide() {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-semibold">What each line means</h2>
      <p className="mt-2 text-sm text-muted">Reviewed December 2026. Check EPFO, ESIC, the state commercial-tax department and incometax.gov.in before you deduct.</p>
      <div className="mt-4 space-y-5">
        {parts.map((part) => (
          <section key={part.title}>
            <h3 className="text-lg font-semibold">{part.title}</h3>
            <p className="mt-1 text-[17px] leading-7">{part.body}</p>
          </section>
        ))}
      </div>
    </section>
  );
}
