// Expense Tracker Application
class ExpenseTracker {
    constructor() {
        this.transactions = this.loadTransactions();
        this.initializeEventListeners();
        this.updateDisplay();
        this.handleResponsiveness();
    }

    // Initialize event listeners
    initializeEventListeners() {
        const form = document.getElementById('transaction-form');
        form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Handle window resize for responsive behavior
        window.addEventListener('resize', () => this.handleResponsiveness());

        // Handle delete buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-btn')) {
                const index = e.target.getAttribute('data-index');
                this.deleteTransaction(index);
            }
        });
    }

    // Handle form submission
    handleFormSubmit(e) {
        e.preventDefault();

        const description = document.getElementById('description').value.trim();
        const amount = parseFloat(document.getElementById('amount').value);
        const type = document.getElementById('type').value;

        // Validate inputs
        if (!description || !amount || amount <= 0) {
            alert('Please fill in all fields with valid values');
            return;
        }

        // Create transaction object
        const transaction = {
            id: Date.now(),
            description: description,
            amount: amount,
            type: type,
            date: new Date().toLocaleDateString()
        };

        // Add transaction and update display
        this.transactions.unshift(transaction);
        this.saveTransactions();
        this.updateDisplay();

        // Reset form
        document.getElementById('transaction-form').reset();

        // Show success feedback
        this.showSuccessMessage();
    }

    // Show success message
    showSuccessMessage() {
        const button = document.querySelector('.submit-btn');
        const originalText = button.textContent;
        button.textContent = '✅ Added Successfully!';
        button.style.background = 'linear-gradient(135deg, #059669, #10b981 100%)';

        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = 'linear-gradient(135deg, #2e8b57, #3cb371 100%)';
        }, 2000);
    }

    // Delete transaction
    deleteTransaction(index) {
        if (confirm('Are you sure you want to delete this transaction?')) {
            this.transactions.splice(index, 1);
            this.saveTransactions();
            this.updateDisplay();
        }
    }

    // Calculate balance and amounts
    calculateBalance() {
        let income = 0;
        let expenses = 0;

        this.transactions.forEach(transaction => {
            if (transaction.type === 'income') {
                income += transaction.amount;
            } else {
                expenses += transaction.amount;
            }
        });

        return {
            income: income,
            expenses: expenses,
            balance: income - expenses
        };
    }

    // Format currency
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    // Update display
    updateDisplay() {
        const balance = this.calculateBalance();

        // Update balance display
        document.getElementById('balance').textContent = this.formatCurrency(balance.balance);
        document.getElementById('income-amount').textContent = this.formatCurrency(balance.income);
        document.getElementById('expense-amount').textContent = this.formatCurrency(balance.expenses);

        // Update transactions list
        this.displayTransactions();

        // Update balance color
        this.updateBalanceColor(balance.balance);
    }

    // Update balance color based on positive/negative
    updateBalanceColor(balance) {
        const balanceElement = document.getElementById('balance');
        if (balance >= 0) {
            balanceElement.style.color = '#059669';
        } else {
            balanceElement.style.color = '#dc2626';
        }
    }

    // Display transactions
    displayTransactions() {
        const transactionList = document.getElementById('transaction-list');
        const noTransactions = document.getElementById('no-transactions');

        if (this.transactions.length === 0) {
            transactionList.innerHTML = '';
            noTransactions.classList.add('show');
            return;
        }

        noTransactions.classList.remove('show');
        transactionList.innerHTML = this.transactions.map((transaction, index) => `
            <li class="transaction ${transaction.type}">
                <div class="transaction-info">
                    <div class="transaction-description">${this.escapeHtml(transaction.description)}</div>
                    <small style="color: #718096;">${transaction.date}</small>
                </div>
                <div class="transaction-amount">
                    ${transaction.type === 'income' ? '+' : '-'}${this.formatCurrency(transaction.amount)}
                </div>
                <button class="delete-btn" data-index="${index}" title="Delete transaction">
                    x                </button>
            </li>
        `).join('');
    }

    // Escape HTML special characters for security
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    // Save transactions to localStorage
    saveTransactions() {
        localStorage.setItem('expenses_tracker', JSON.stringify(this.transactions));
    }

    // Load transactions from localStorage
    loadTransactions() {
        const saved = localStorage.getItem('expenses_tracker');
        return saved ? JSON.parse(saved) : [];
    }

    // Handle responsive behavior
    handleResponsiveness() {
        const container = document.querySelector('.container');
        const mainContent = document.querySelector('.main-content');
        const formContainer = document.querySelector('.form-container');

        // Adjust layout based on screen width
        if (window.innerWidth <= 768) {
            mainContent.style.gridTemplateColumns = '1fr';
        } else {
            mainContent.style.gridTemplateColumns = '1fr 1fr';
        }

        // Adjust form height for smaller screens
        if (window.innerWidth <= 480) {
            formContainer.style.height = 'auto';
        } else {
            formContainer.style.height = '100%';
        }

        // Adjust transaction list max-height based on screen
        const transactionList = document.getElementById('transaction-list');
        if (window.innerWidth <= 480) {
            transactionList.style.maxHeight = '200px';
        } else if (window.innerWidth <= 768) {
            transactionList.style.maxHeight = '250px';
        } else if (window.innerWidth <= 900) {
            transactionList.style.maxHeight = '300px';
        } else {
            transactionList.style.maxHeight = '500px';
        }
    }

    // Export transactions as CSV
    exportTransactions() {
        if (this.transactions.length === 0) {
            alert('No transactions to export');
            return;
        }

        let csv = 'Date,Description,Amount,Type\n';
        this.transactions.forEach(transaction => {
            csv += `${transaction.date},"${transaction.description}",${transaction.amount},${transaction.type}\n`;
        });

        const element = document.createElement('a');
        element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
        element.setAttribute('download', 'expenses_' + new Date().getTime() + '.csv');
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    }

    // Clear all transactions
    clearAllTransactions() {
        if (confirm('Are you sure you want to clear all transactions? This cannot be undone.')) {
            this.transactions = [];
            this.saveTransactions();
            this.updateDisplay();
        }
    }

    // Get summary by type
    getSummaryByType() {
        const summary = {
            income: [],
            expense: []
        };

        this.transactions.forEach(transaction => {
            if (transaction.type === 'income') {
                summary.income.push(transaction);
            } else {
                summary.expense.push(transaction);
            }
        });

        return summary;
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new ExpenseTracker();

    // Expose app methods to window for console access if needed
    window.expenseTracker = app;

    // Log initialization
    console.log('💰 Expense Tracker initialized successfully');
    console.log('Commands available:');
    console.log('- expenseTracker.exportTransactions()');
    console.log('- expenseTracker.clearAllTransactions()');
    console.log('- expenseTracker.getSummaryByType()');
});

// Handle service worker for better performance (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to use service worker
        // navigator.serviceWorker.register('sw.js').catch(() => {});
    });
}
