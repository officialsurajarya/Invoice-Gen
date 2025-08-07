let itemCount = 0;
let currencySymbols = {
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'INR': '₹',
    'JPY': '¥'
};

// Initialize with today's date
document.getElementById('invoiceDate').value = new Date().toISOString().split('T')[0];

// Set due date to 30 days from today
let dueDate = new Date();
dueDate.setDate(dueDate.getDate() + 30);
document.getElementById('dueDate').value = dueDate.toISOString().split('T')[0];

// Add initial items
addItem('Product/Service', 1, 100);
addItem('Additional Item', 1, 50);

function addItem(description = '', quantity = 1, rate = 0) {
    itemCount++;
    const itemsContainer = document.getElementById('itemsContainer');

    const itemRow = document.createElement('div');
    itemRow.className = 'item-row';
    itemRow.innerHTML = `
    <input type="text" placeholder="Description" value="${description}" onchange="updatePreview()">
        <input type="number" placeholder="Qty" value="${quantity}" min="1" onchange="updatePreview()">
            <input type="number" placeholder="Rate" value="${rate}" min="0" step="0.01" onchange="updatePreview()">
                <input type="number" placeholder="Amount" readonly>
                    <button class="remove-btn" onclick="removeItem(this)">×</button>
                    `;

    itemsContainer.appendChild(itemRow);

    // Update amount when quantity or rate changes
    const inputs = itemRow.querySelectorAll('input');
    inputs[1].addEventListener('input', () => calculateItemAmount(itemRow));
    inputs[2].addEventListener('input', () => calculateItemAmount(itemRow));

    calculateItemAmount(itemRow);
    updatePreview();
}

function removeItem(button) {
    button.parentElement.remove();
    updatePreview();
}

function calculateItemAmount(itemRow) {
    const inputs = itemRow.querySelectorAll('input');
    const quantity = parseFloat(inputs[1].value) || 0;
    const rate = parseFloat(inputs[2].value) || 0;
    const amount = quantity * rate;
    inputs[3].value = amount.toFixed(2);
}

function updatePreview() {
    // Update company info
    document.getElementById('previewCompanyName').textContent = document.getElementById('companyName').value || 'My Shop';
    document.getElementById('previewEmail').textContent = document.getElementById('email').value;
    document.getElementById('previewPhone').textContent = document.getElementById('phone').value;
    document.getElementById('previewCompanyAddress').textContent = document.getElementById('companyAddress').value;

    // Update invoice details
    document.getElementById('previewInvoiceNumber').textContent = document.getElementById('invoiceNumber').value || 'INV-001';
    document.getElementById('previewInvoiceDate').textContent = formatDate(document.getElementById('invoiceDate').value);
    document.getElementById('previewDueDate').textContent = formatDate(document.getElementById('dueDate').value);

    // Update client info
    document.getElementById('previewClientName').textContent = document.getElementById('clientName').value;
    document.getElementById('previewClientEmail').textContent = document.getElementById('clientEmail').value;
    document.getElementById('previewClientPhone').textContent = document.getElementById('clientPhone').value;
    document.getElementById('previewClientAddress').textContent = document.getElementById('clientAddress').value;

    // Update items table
    updateItemsTable();

    // Update notes
    document.getElementById('previewNotes').textContent = document.getElementById('notes').value;
}

function updateItemsTable() {
    const itemsTable = document.getElementById('previewItemsTable');
    const itemRows = document.querySelectorAll('.item-row');
    const currency = document.getElementById('currency').value;
    const currencySymbol = currencySymbols[currency];

    itemsTable.innerHTML = '';
    let subtotal = 0;

    itemRows.forEach(row => {
        const inputs = row.querySelectorAll('input');
        const description = inputs[0].value;
        const quantity = inputs[1].value;
        const rate = parseFloat(inputs[2].value) || 0;
        const amount = parseFloat(inputs[3].value) || 0;

        if (description) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                    <td>${description}</td>
                    <td>${quantity}</td>
                    <td>${currencySymbol}${rate.toFixed(2)}</td>
                    <td>${currencySymbol}${amount.toFixed(2)}</td>
                    `;
            itemsTable.appendChild(tr);
            subtotal += amount;
        }
    });

    // Calculate totals
    const discountPercent = parseFloat(document.getElementById('discount').value) || 0;
    const taxPercent = parseFloat(document.getElementById('tax').value) || 0;

    const discountAmount = subtotal * (discountPercent / 100);
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = taxableAmount * (taxPercent / 100);
    const total = taxableAmount + taxAmount;

    document.getElementById('previewSubtotal').textContent = `${currencySymbol}${subtotal.toFixed(2)}`;
    document.getElementById('previewDiscount').textContent = `-${currencySymbol}${discountAmount.toFixed(2)}`;
    document.getElementById('previewTax').textContent = `${currencySymbol}${taxAmount.toFixed(2)}`;
    document.getElementById('previewTotal').textContent = `${currencySymbol}${total.toFixed(2)}`;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

function downloadPDF() {
    window.print();
}

// Add event listeners to all form inputs
document.querySelectorAll('input, textarea, select').forEach(input => {
    input.addEventListener('input', updatePreview);
});

// Initial preview update
updatePreview();

// Print styles
const printStyles = `
                    @media print {
                        body * {
                            visibility: hidden;
                        }
                            .invoice - preview, .invoice - preview * {
                                visibility: visible;
                            }
                                .invoice - preview {
                        position: absolute;
                    left: 0;
                    top: 0;
                    width: 100%;
                    background: white !important;
                    box-shadow: none !important;
                    border: none !important;
                }
                    .header, .form-section, .preview-header {
                        display: none !important;
                }
                    .container {
                        display: block;
                }
                    .preview-section {
                        margin: 0;
                    padding: 0;
                    box-shadow: none;
                    background: white;
                }
            }
                    `;

const styleSheet = document.createElement('style');
styleSheet.textContent = printStyles;
document.head.appendChild(styleSheet);