Loan EMI Calculator

I developed this Loan EMI Calculator using React to help users calculate their monthly loan payments easily. Users can enter the loan amount, interest rate and loan tenure to view their EMI, total interest and total repayment amount.

The calculator updates the results whenever the input values are changed.

Features

- Calculate monthly EMI based on loan amount, interest rate and tenure.
- Enter values using number inputs or adjust them using sliders.
- Display monthly EMI, total interest and total repayment.
- Show the principal and interest breakdown.
- Validate inputs and display error messages for invalid values.
- Reset the calculator to its default values.
- Responsive design for desktop, tablet and mobile devices.
- Display amounts in Indian Rupees (₹).

Technologies Used

- React.js
- JavaScript
- HTML
- CSS
- Vite

How EMI Is Calculated

I used the standard reducing-balance EMI formula:

EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)

Where:

- P = Loan amount
- r = Monthly interest rate
- n = Total number of monthly payments

The monthly interest rate is calculated by dividing the annual interest rate by 12 and 100.

For zero interest, the EMI is calculated by dividing the loan amount by the total number of monthly payments.

How to Run the Project

1. Clone the repository

git clone https://github.com/ribaa5719-create/loan-emi-calculator.git

2. Open the project folder

cd loan-emi-calculator

3. Install dependencies

npm install

4. Start the application

npm run dev

Open the local URL displayed in the terminal to use the calculator.

Example Calculation

Here is an example using the calculator:

- Loan Amount: ₹5,00,000
- Interest Rate: 8.5% per annum
- Loan Tenure: 5 years

Calculated Results:

- Monthly EMI: ₹10,258.27
- Total Interest: Approximately ₹1,15,496
- Total Repayment: Approximately ₹6,15,496

Note: The calculated values are estimates. Actual EMI may vary depending on the lender's terms and conditions.

Developed as a Frontend Developer technical assignment.
