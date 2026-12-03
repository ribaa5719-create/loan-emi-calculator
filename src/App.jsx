import { useMemo, useState } from 'react'
import './App.css'

const DEFAULTS = {
  amount: '500000',
  rate: '8.5',
  years: '5',
}

const FIELDS = {
  amount: {
    label: 'Loan amount',
    min: 10000,
    max: 10000000,
    numberStep: 1,
    rangeStep: 1000,
    suffix: '',
    format: (value) => Number(value).toLocaleString('en-IN'),
  },
  rate: {
    label: 'Annual interest rate',
    min: 1,
    max: 25,
    numberStep: 0.01,
    rangeStep: 0.01,
    suffix: '%',
    format: (value) => `${value}%`,
  },
  years: {
    label: 'Loan tenure',
    min: 1,
    max: 30,
    numberStep: 1,
    rangeStep: 1,
    suffix: 'years',
    format: (value) => `${value} years`,
  },
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const preciseCurrencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function formatCurrency(value, precise = false) {
  return (precise ? preciseCurrencyFormatter : currencyFormatter).format(value)
}

function validateValue(rawValue, field) {
  const { label, min, max } = FIELDS[field]
  if (rawValue.trim() === '') return `${label} is required.`

  const value = Number(rawValue)
  if (!Number.isFinite(value)) return 'Enter a valid number.'
  if (value < 0) return 'Value cannot be negative.'
  if (value < min) return `Minimum ${label.toLowerCase()} is ${FIELDS[field].format(min)}.`
  if (value > max) return `Maximum ${label.toLowerCase()} is ${FIELDS[field].format(max)}.`

  return ''
}

function calculateLoan(amount, annualRate, years) {
  const months = years * 12
  const monthlyRate = annualRate / 12 / 100
  const emi =
    monthlyRate === 0
      ? amount / months
      : (amount * monthlyRate * (1 + monthlyRate) ** months) /
        ((1 + monthlyRate) ** months - 1)
  const totalPayment = emi * months

  return {
    emi,
    totalPayment,
    totalInterest: Math.max(0, totalPayment - amount),
    months,
  }
}

function MoneyIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.75v18.5M16.5 6.5h-6.25a3.25 3.25 0 0 0 0 6.5h3.5a3.25 3.25 0 0 1 0 6.5H7" />
    </svg>
  )
}

function CalculatorIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="3" width="14" height="18" rx="2.5" />
      <path d="M8.5 7h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18h7" />
    </svg>
  )
}

function InputField({ field, value, error, onChange }) {
  const config = FIELDS[field]
  const numericValue = Number(value)
  const sliderValue = Number.isFinite(numericValue)
    ? Math.min(config.max, Math.max(config.min, numericValue))
    : config.min
  const sliderProgress = ((sliderValue - config.min) / (config.max - config.min)) * 100
  const inputId = `loan-${field}`
  const errorId = `${inputId}-error`

  return (
    <div className={`input-field${error ? ' has-error' : ''}`}>
      <div className="field-heading">
        <label htmlFor={inputId}>{config.label}</label>
        <span className="field-limit">
          {field === 'amount' ? 'INR' : field === 'rate' ? 'PER ANNUM' : 'DURATION'}
        </span>
      </div>
      <div className="number-input-wrap">
        {field === 'amount' && <span className="input-prefix" aria-hidden="true">₹</span>}
        <input
          id={inputId}
          type="number"
          min={config.min}
          max={config.max}
          step={config.numberStep}
          inputMode="decimal"
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
        {config.suffix && <span className="input-suffix">{config.suffix}</span>}
      </div>
      <input
        className="range-input"
        type="range"
        min={config.min}
        max={config.max}
        step={config.rangeStep}
        value={sliderValue}
        style={{ '--range-progress': `${sliderProgress}%` }}
        aria-label={`${config.label} slider`}
        aria-valuetext={config.format(sliderValue)}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className="range-limits" aria-hidden="true">
        <span>{config.format(config.min)}</span>
        <span>{config.format(config.max)}</span>
      </div>
      <p className="field-error" id={errorId} aria-live="polite">
        {error || '\u00a0'}
      </p>
    </div>
  )
}

function ResultCard({ label, value, detail, featured = false, icon }) {
  return (
    <article className={`result-card${featured ? ' result-card-featured' : ''}`}>
      <div className="result-card-top">
        <span className="result-icon">{icon}</span>
        <span className="result-label">{label}</span>
      </div>
      <p className="result-value">{value}</p>
      <p className="result-detail">{detail}</p>
    </article>
  )
}

function App() {
  const [values, setValues] = useState(DEFAULTS)
  const errors = useMemo(
    () => Object.fromEntries(Object.keys(FIELDS).map((field) => [field, validateValue(values[field], field)])),
    [values],
  )
  const hasErrors = Object.values(errors).some(Boolean)
  const loan = useMemo(() => {
    if (hasErrors) return null
    return calculateLoan(Number(values.amount), Number(values.rate), Number(values.years))
  }, [hasErrors, values])

  const updateValue = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }))
  }

  const principalShare = loan
    ? (Number(values.amount) / loan.totalPayment) * 100
    : 0
  const interestShare = loan ? 100 - principalShare : 0

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Finwise home">
          <span className="brand-mark"><MoneyIcon /></span>
          <span>finwise<span className="brand-period">.</span></span>
        </a>
        <div className="header-note">
          <span className="secure-dot" aria-hidden="true" />
          <span>Plan your finances with confidence</span>
        </div>
      </header>

      <main>
        <section className="intro" aria-labelledby="page-title">
          <div className="eyebrow"><span /> SMARTER LOAN PLANNING</div>
          <h1 id="page-title">Loan EMI Calculator</h1>
          <p>Get a clear picture of your monthly payments and plan your next big step with confidence.</p>
        </section>

        <section className="calculator-layout" aria-label="Loan EMI calculator">
          <div className="calculator-card">
            <div className="section-title">
              <span className="section-icon"><CalculatorIcon /></span>
              <div>
                <h2>Loan details</h2>
                <p>Adjust the values to estimate your repayment</p>
              </div>
            </div>

            <div className="input-list">
              {Object.keys(FIELDS).map((field) => (
                <InputField
                  key={field}
                  field={field}
                  value={values[field]}
                  error={errors[field]}
                  onChange={(value) => updateValue(field, value)}
                />
              ))}
            </div>

            <div className="calculator-actions">
              <p><span className="info-mark" aria-hidden="true">i</span> Results update instantly as you adjust the values.</p>
              <button className="reset-button" type="button" onClick={() => setValues(DEFAULTS)}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M3.3 9a6.8 6.8 0 1 1 .8 4.7M3.3 4.2V9h4.8" />
                </svg>
                Reset
              </button>
            </div>
          </div>

          <div className="results-column">
            <div className="results-heading">
              <div>
                <p className="eyebrow">YOUR ESTIMATED REPAYMENT</p>
                <h2>Here&apos;s the breakdown</h2>
              </div>
              <span className="live-badge"><span /> LIVE</span>
            </div>

            <div className="result-cards" aria-live="polite" aria-atomic="true">
              <ResultCard
                label="Monthly EMI"
                value={loan ? formatCurrency(loan.emi, true) : '—'}
                detail={loan ? `For ${loan.months} monthly payments` : 'Enter valid loan details'}
                featured
                icon={<span className="rupee-icon">₹</span>}
              />
              <ResultCard
                label="Total interest"
                value={loan ? formatCurrency(loan.totalInterest) : '—'}
                detail="Interest over the loan tenure"
                icon={<span className="interest-icon">%</span>}
              />
              <ResultCard
                label="Total amount payable"
                value={loan ? formatCurrency(loan.totalPayment) : '—'}
                detail="Principal plus total interest"
                icon={<span className="total-icon"><MoneyIcon /></span>}
              />
            </div>

            <section className="breakdown-card" aria-labelledby="breakdown-title">
              <div className="breakdown-header">
                <div>
                  <h3 id="breakdown-title">Principal vs. interest</h3>
                  <p>How your total repayment is split</p>
                </div>
                <span className="breakdown-total">{loan ? formatCurrency(loan.totalPayment) : '—'}</span>
              </div>
              <div
                className="breakdown-bar"
                role="img"
                aria-label={loan
                  ? `Principal ${principalShare.toFixed(1)} percent, interest ${interestShare.toFixed(1)} percent`
                  : 'Breakdown available when all loan details are valid'}
              >
                <span className="principal-segment" style={{ width: `${principalShare}%` }} />
                <span className="interest-segment" style={{ width: `${interestShare}%` }} />
              </div>
              <div className="breakdown-legend">
                <div className="legend-item">
                  <span className="legend-dot principal-dot" />
                  <span>Principal</span>
                  <strong>{loan ? formatCurrency(Number(values.amount)) : '—'}</strong>
                </div>
                <div className="legend-item">
                  <span className="legend-dot interest-dot" />
                  <span>Interest</span>
                  <strong>{loan ? formatCurrency(loan.totalInterest) : '—'}</strong>
                </div>
              </div>
            </section>

            <section className="summary-card" aria-labelledby="summary-title">
              <div className="summary-heading">
                <span className="summary-symbol" aria-hidden="true">✦</span>
                <h3 id="summary-title">Loan summary</h3>
              </div>
              <dl className="summary-grid">
                <div><dt>Principal amount</dt><dd>{formatCurrency(Number(values.amount) || 0)}</dd></div>
                <div><dt>Interest rate</dt><dd>{values.rate || '—'}% <span>p.a.</span></dd></div>
                <div><dt>Loan tenure</dt><dd>{values.years || '—'} <span>years</span></dd></div>
                <div><dt>Number of payments</dt><dd>{loan ? `${loan.months} months` : '—'}</dd></div>
              </dl>
            </section>

            <p className="disclaimer">
              <span aria-hidden="true">ⓘ</span>
              This calculator provides an estimate for illustration only. Your actual EMI may vary based on lender terms, fees and applicable charges.
            </p>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} Finwise</span>
        <span>Made for smarter financial decisions</span>
      </footer>
    </div>
  )
}

export default App
