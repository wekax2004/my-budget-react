import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Transaction, Category } from '../context/DataContext';

export const generateMonthlyReport = (transactions: Transaction[], categories: Category[], monthStr: string) => {
    // 1. Setup Data
    const monthFiltered = transactions.filter(t => t.date.toDate().toISOString().startsWith(monthStr));
    const totalIncome = monthFiltered.reduce((sum, t) => {
        const cat = categories.find(c => c.id === t.catId);
        return cat?.type === 'income' ? sum + t.amount : sum;
    }, 0);
    const totalExpense = monthFiltered.reduce((sum, t) => {
        const cat = categories.find(c => c.id === t.catId);
        return cat?.type !== 'income' ? sum + t.amount : sum;
    }, 0);

    const doc = new jsPDF();

    // 2. Header
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text("Monthly Financial Report", 14, 20);

    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Period: ${monthStr}`, 14, 30);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 36);

    // 3. Summary Cards
    doc.setFillColor(240, 240, 240);
    doc.rect(14, 45, 60, 20, 'F');
    doc.setFontSize(10);
    doc.text("Total Income", 19, 52);
    doc.setFontSize(14);
    doc.setTextColor(0, 128, 0);
    doc.text(`+ ILS ${totalIncome.toLocaleString()}`, 19, 60);

    doc.setFillColor(240, 240, 240);
    doc.rect(80, 45, 60, 20, 'F');
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text("Total Expenses", 85, 52);
    doc.setFontSize(14);
    doc.setTextColor(200, 0, 0);
    doc.text(`- ILS ${totalExpense.toLocaleString()}`, 85, 60);

    // 4. Category Breakdown
    const catStats = categories
        .map(cat => {
            const amount = monthFiltered.filter(t => t.catId === cat.id).reduce((s, t) => s + t.amount, 0);
            return { name: cat.name, amount, type: cat.type };
        })
        .filter(c => c.amount > 0)
        .sort((a, b) => b.amount - a.amount);

    const expenseCats = catStats.filter(c => c.type === 'expense');

    if (expenseCats.length > 0) {
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text("Expense Breakdown", 14, 80);

        autoTable(doc, {
            startY: 85,
            head: [['Category', 'Amount']],
            body: expenseCats.map(c => [c.name, `ILS ${c.amount.toLocaleString()}`]),
            theme: 'striped',
            headStyles: { fillColor: [66, 66, 66] }
        });
    }

    // 5. Save
    doc.save(`budget_report_${monthStr}.pdf`);
};
