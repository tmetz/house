let ranges = [];
let rangeIdCounter = 0;
let editingRangeId = null;

function addRange() {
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
        years: years,
        monthlyPayment: Number.isFinite(monthlyPayment) ? monthlyPayment : 0,
        monthlyRent: Number.isFinite(monthlyRent) ? monthlyRent : 0,
        taxRefund: Number.isFinite(taxRefund) ? taxRefund : 0
    };

    if (editingRangeId !== null) {
        const index = ranges.findIndex(r => r.id === editingRangeId);
        if (index !== -1) {
            ranges[index] = { ...ranges[index], ...values };
        }
        editingRangeId = null;
        document.getElementById('addRangeBtn').textContent = '+ Add';
    } else {
        rangeIdCounter++;
        ranges.push({ id: rangeIdCounter, ...values });
    }

    renderRanges();

    yearsInput.value = '';
    paymentInput.value = '';
    rentInput.value = '';
    taxRefundInput.value = '';
    yearsInput.focus();
}

function removeRange(id) {
    ranges = ranges.filter(r => r.id !== id);
    if (editingRangeId === id) {
        cancelEdit();
    }
    renderRanges();
}

function editRange(id) {
    const range = ranges.find(r => r.id === id);
    if (!range) return;

    document.getElementById('rangeYears').value = range.years;
    document.getElementById('rangePayment').value = range.monthlyPayment;
    document.getElementById('rangeRent').value = range.monthlyRent;
    document.getElementById('rangeTaxRefund').value = range.taxRefund;

    editingRangeId = id;
    document.getElementById('addRangeBtn').textContent = 'Save';
    document.getElementById('rangeYears').focus();
}

function cancelEdit() {
    editingRangeId = null;
    document.getElementById('addRangeBtn').textContent = '+ Add';
    document.getElementById('rangeYears').value = '';
    document.getElementById('rangePayment').value = '';
    document.getElementById('rangeRent').value = '';
    document.getElementById('rangeTaxRefund').value = '';
}

function renderRanges() {
    const container = document.getElementById('rangesContainer');
    container.innerHTML = '';

    ranges.forEach(range => {
        const row = document.createElement('div');
        row.className = 'range-row';
        const yearLabel = range.years === 1 ? '1 year' : `${range.years} years`;
        row.innerHTML = `
            <span class="range-summary">
                <strong>${yearLabel}</strong> &mdash;
                $${range.monthlyPayment.toLocaleString()}/mo mortgage,
                $${range.monthlyRent.toLocaleString()}/mo rent,
                $${range.taxRefund.toLocaleString()} tax refund/yr
            </span>
            <div class="range-actions">
                <button class="edit-range-btn" onclick="editRange(${range.id})" title="Edit">✎</button>
                <button class="remove-range-btn" onclick="removeRange(${range.id})" title="Remove">&times;</button>
            </div>
        `;
        container.appendChild(row);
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

    // Calculate yearly totals from ranges
    let totalMortgagePayments = 0;
    let totalRentPayments = 0;
    let totalTaxRefunds = 0;
    let extraHousingCost = 0;
    let lastMonthlyPayment = 0;
    let lastMonthlyRent = 0;
    let lastTaxRefund = 0;
    let yearsOwned = 0;

    ranges.forEach(range => {
        totalMortgagePayments += range.monthlyPayment * 12 * range.years;
        totalRentPayments += range.monthlyRent * 12 * range.years;
        totalTaxRefunds += range.taxRefund * range.years;
        extraHousingCost += ((range.monthlyPayment - range.monthlyRent) * 12 - range.taxRefund) * range.years;
        yearsOwned += range.years;

        // Track last range's values for projection
        lastMonthlyPayment = range.monthlyPayment;
        lastMonthlyRent = range.monthlyRent;
        lastTaxRefund = range.taxRefund;
    });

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


