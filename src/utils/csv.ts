

interface ExportData {
    amount: number;
    category: string;
    date: string;
    note: string;
    method?: string;
}

export const convertArrayToCSV = (data: ExportData[]): string => {
    if (data.length === 0) return '';

    const header = ['Date', 'Category', 'Amount', 'Note', 'Method'];
    const csvRows = [header.join(',')];

    for (const row of data) {
        const values = [
            `"${row.date}"`,
            `"${row.category.replace(/"/g, '""')}"`, // Escape quotes
            row.amount,
            `"${row.note.replace(/"/g, '""')}"`,
            `"${(row.method || '').replace(/"/g, '""')}"`
        ];
        csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
};

export const downloadCSV = (csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
