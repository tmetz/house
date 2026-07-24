let yearCount = 0;

function addYear(presetValues = null) {
    yearCount++;
    const container = document.getElementById('yearsContainer');
    
    const yearDiv = document.createElement('div');
    yearDiv.className = 'year-section';
    yearDiv.id = `year-${yearCount}`;
    yearDiv.innerHTML = `
        <button class="remove-year-btn" onclick="removeYear(${yearCount})" title="Remove year">&times;</button>
        <h3>Year ${yearCount}</h3>
        <div class="year-inputs">
            <div class="form-group">
                <label for="payment-${yearCount}">Monthly Mortgage Payment ($)</label>
                <input type="number" id="payment-${yearCount}" placeholder="e.g., 1800" min="0" step="10">
            </div>
            <div class="form-group">
                <label for="rent-${yearCount}">Monthly Rent Alternative ($)</label>
                <input type="number" id="rent-${yearCount}" placeholder="e.g., 1500" min="0" step="10">
            </div>
            <div class="form-group">
                <label for="taxrefund-${yearCount}">Tax Refund from Homeownership ($)</label>
                <input type="number" id="taxrefund-${yearCount}" placeholder="e.g., 2000" min="0" step="100">
            </div>
        </div>
    `;
    
    container.appendChild(yearDiv);

    if (presetValues) {
        const paymentInput = yearDiv.querySelector(`input[id="payment-${yearCount}"]`);
        const rentInput = yearDiv.querySelector(`input[id="rent-${yearCount}"]`);
        const taxRefundInput = yearDiv.querySelector(`input[id="taxrefund-${yearCount}"]`);

        paymentInput.value = presetValues.monthlyPayment;
        rentInput.value = presetValues.monthlyRent;
        taxRefundInput.value = presetValues.taxRefund;
    }

    updateYearLabels();
}

function addYearRange() {
    const yearsInput = document.getElementById('rangeYears');
    const paymentInput = document.getElementById('rangePayment');
    const rentInput = document.getElementById('rangeRent');
    const taxRefundInput = document.getElementById('rangeTaxRefund');
    const years = parseInt(yearsInput.value, 10);
    const monthlyPayment = parseFloat(paymentInput.value);
    const monthlyRent = parseFloat(rentInput.value);
    const taxRefund = parseFloat(taxRefundInput.value);

    if (!Number.isInteger(years) || years <= 0) {
        alert('Please enter a valid number of years greater than 0.');
        return;
    }

    if (years > 100) {
        alert('Please enter 100 years or fewer per range.');
        return;
    }

    const values = {
        monthlyPayment: Number.isFinite(monthlyPayment) ? monthlyPayment : 0,
        monthlyRent: Number.isFinite(monthlyRent) ? monthlyRent : 0,
        taxRefund: Number.isFinite(taxRefund) ? taxRefund : 0
    };

    for (let i = 0; i < years; i++) {
        addYear(values);
    }

    yearsInput.value = '';
    paymentInput.value = '';
    rentInput.value = '';
    taxRefundInput.value = '';
    yearsInput.focus();
}

function removeYear(id) {
    const yearDiv = document.getElementById(`year-${id}`);
    if (yearDiv) {
        yearDiv.remove();
        updateYearLabels();
    }
}

function updateYearLabels() {
    const yearSections = document.querySelectorAll('#yearsContainer .year-section');
    yearSections.forEach((section, index) => {
        const h3 = section.querySelector('h3');
        h3.textContent = `Year ${index + 1}`;
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

function calculate() {
    // Get main inputs
    const originalMortgage = parseFloat(document.getElementById('originalMortgage').value) || 0;
    const currentMortgage = parseFloat(document.getElementById('currentMortgage').value) || 0;
    const closingCosts = parseFloat(document.getElementById('closingCosts').value) || 0;
    const currentValue = parseFloat(document.getElementById('currentValue').value) || 0;
    const appreciationRate = (parseFloat(document.getElementById('appreciation').value) || 0) / 100;

    // Calculate yearly totals
    const yearSections = document.querySelectorAll('#yearsContainer .year-section');
    let totalMortgagePayments = 0;
    let totalRentPayments = 0;
    let totalTaxRefunds = 0;
    let extraHousingCost = 0;
    let lastMonthlyPayment = 0;
    let lastMonthlyRent = 0;
    let lastTaxRefund = 0;

    yearSections.forEach((section) => {
        const paymentInput = section.querySelector('input[id^="payment-"]');
        const rentInput = section.querySelector('input[id^="rent-"]');
        const taxRefundInput = section.querySelector('input[id^="taxrefund-"]');
        
        const monthlyPayment = parseFloat(paymentInput.value) || 0;
        const monthlyRent = parseFloat(rentInput.value) || 0;
        const taxRefund = parseFloat(taxRefundInput.value) || 0;
        
        totalMortgagePayments += monthlyPayment * 12;
        totalRentPayments += monthlyRent * 12;
        totalTaxRefunds += taxRefund;
        // Extra cost is what you paid above what rent would have been, minus tax benefits
        extraHousingCost += (monthlyPayment - monthlyRent) * 12 - taxRefund;
        
        // Track last year's values for projection
        lastMonthlyPayment = monthlyPayment;
        lastMonthlyRent = monthlyRent;
        lastTaxRefund = taxRefund;
    });
    
    const yearsOwned = yearSections.length;

    // Calculate selling costs (10% of sale price)
    const sellingCosts = currentValue * 0.10;
    const netSaleProceeds = currentValue - sellingCosts;
    
    // Cash you get from sale after paying off mortgage
    const cashFromSale = netSaleProceeds - currentMortgage;

    // Total cost of ownership = closing costs + extra you paid above rent
    const totalOwnershipCost = closingCosts + extraHousingCost;

    // Net position calculation:
    // You paid totalOwnershipCost more than you would have renting
    // But you get cashFromSale back when you sell
    // So your net gain/loss is:
    const netGainLoss = cashFromSale - totalOwnershipCost;

    // Display result
    const resultDiv = document.getElementById('result');
    const resultTitle = document.getElementById('resultTitle');
    const resultAmount = document.getElementById('resultAmount');
    const resultDescription = document.getElementById('resultDescription');

    resultDiv.style.display = 'block';

    if (netGainLoss >= 0) {
        resultDiv.className = 'section profit';
        resultTitle.textContent = '📈 You Would Make Money!';
        resultAmount.textContent = formatCurrency(netGainLoss);
        resultDescription.textContent = 'Compared to renting, selling your house now would leave you better off by this amount.';
    } else {
        resultDiv.className = 'section loss';
        resultTitle.textContent = '📉 You Would Lose Money';
        resultAmount.textContent = formatCurrency(Math.abs(netGainLoss));
        resultDescription.textContent = 'Compared to renting, selling your house now would leave you worse off by this amount.';
    }

    // Update breakdown
    document.getElementById('totalPayments').textContent = formatCurrency(totalMortgagePayments);
    document.getElementById('totalRent').textContent = formatCurrency(totalRentPayments);
    document.getElementById('totalTaxRefunds').textContent = formatCurrency(totalTaxRefunds);
    document.getElementById('extraHousingCost').textContent = formatCurrency(extraHousingCost);
    document.getElementById('closingCostsPaid').textContent = formatCurrency(closingCosts);
    document.getElementById('totalOwnershipCost').textContent = formatCurrency(totalOwnershipCost);
    document.getElementById('salePrice').textContent = formatCurrency(currentValue);
    document.getElementById('sellingCosts').textContent = formatCurrency(sellingCosts);
    document.getElementById('netProceeds').textContent = formatCurrency(netSaleProceeds);
    document.getElementById('mortgagePayoff').textContent = formatCurrency(currentMortgage);
    document.getElementById('cashFromSale').textContent = formatCurrency(cashFromSale);

    // Calculate future projection
    const projectionSection = document.getElementById('projectionSection');
    
    if (yearsOwned > 0 && (appreciationRate !== 0 || netGainLoss < 0)) {
        // Calculate annual principal paydown rate
        const principalPaidDown = originalMortgage - currentMortgage;
        const annualPaydownRate = yearsOwned > 0 ? principalPaidDown / yearsOwned : 0;
        
        // Ongoing extra housing cost per year (using last year's values)
        const ongoingExtraCost = (lastMonthlyPayment - lastMonthlyRent) * 12 - lastTaxRefund;
        
        // Project forward to find break-even
        let yearsToBreakEven = 0;
        let projectedMortgage = currentMortgage;
        let projectedValue = currentValue;
        let projectedTotalCost = totalOwnershipCost;
        let foundBreakEven = false;
        const maxYears = 50; // Cap projection at 50 years
        
        // If already profitable, show that
        if (netGainLoss >= 0) {
            projectionSection.style.display = 'block';
            document.getElementById('projectionText').innerHTML = 
                '<strong>You are already at break-even!</strong> Selling now would be profitable.';
            document.getElementById('annualPaydown').textContent = formatCurrency(annualPaydownRate);
            document.getElementById('annualAppreciation').textContent = (appreciationRate * 100).toFixed(1) + '%';
            document.getElementById('ongoingCost').textContent = formatCurrency(ongoingExtraCost);
            document.getElementById('projectedValue').textContent = formatCurrency(currentValue);
        } else {
            // Project year by year
            for (let year = 1; year <= maxYears; year++) {
                // Update projections for this year
                projectedMortgage = Math.max(0, projectedMortgage - annualPaydownRate);
                projectedValue = projectedValue * (1 + appreciationRate);
                projectedTotalCost += ongoingExtraCost;
                
                // Calculate net position at end of this year
                const projectedSellingCosts = projectedValue * 0.10;
                const projectedNetProceeds = projectedValue - projectedSellingCosts;
                const projectedCashFromSale = projectedNetProceeds - projectedMortgage;
                const projectedNetGainLoss = projectedCashFromSale - projectedTotalCost;
                
                if (projectedNetGainLoss >= 0) {
                    yearsToBreakEven = year;
                    foundBreakEven = true;
                    break;
                }
            }
            
            projectionSection.style.display = 'block';
            document.getElementById('annualPaydown').textContent = formatCurrency(annualPaydownRate);
            document.getElementById('annualAppreciation').textContent = (appreciationRate * 100).toFixed(1) + '%';
            document.getElementById('ongoingCost').textContent = formatCurrency(ongoingExtraCost);
            document.getElementById('projectedValue').textContent = foundBreakEven ? formatCurrency(projectedValue) : 'N/A';
            
            if (foundBreakEven) {
                document.getElementById('projectionText').innerHTML = 
                    `<strong>Break-even in ${yearsToBreakEven} more year${yearsToBreakEven === 1 ? '' : 's'}</strong> ` +
                    `if you continue at the current payment rate and the house appreciates at ${(appreciationRate * 100).toFixed(1)}% per year.`;
            } else {
                document.getElementById('projectionText').innerHTML = 
                    `<strong>Break-even not reached within ${maxYears} years</strong> at current rates. ` +
                    `Consider a higher appreciation rate or the house may not be a good investment.`;
            }
        }
    } else {
        projectionSection.style.display = 'none';
    }

    // Scroll to result
    resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Add first year by default
document.addEventListener('DOMContentLoaded', function() {
    addYear();
});
