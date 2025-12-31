import type { Transaction, Category, Recurring } from "../context/DataContext";

export const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
        console.log("This browser does not support desktop notification");
        return false;
    }

    if (Notification.permission === 'granted') {
        return true;
    }

    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }
    return false;
};

export const sendNotification = (title: string, body: string) => {
    if (Notification.permission === 'granted') {
        new Notification(title, {
            body,
            icon: '/pwa-192x192.png', // Use our new PWA icon
            badge: '/pwa-192x192.png'
        });
    }
};

const HAS_ALERTED_KEY = 'budget_alerts_sent_date';

export const checkBudgetAlerts = (categories: Category[], transactions: Transaction[]) => {
    // Prevent spam: Only alert once per day per category ideally, or just simple check
    // For this MVP, let's check if we've alerted TODAY.
    const lastAlertDate = localStorage.getItem(HAS_ALERTED_KEY);
    const today = new Date().toISOString().slice(0, 10);

    if (lastAlertDate === today) return; // Already checked today

    const currentMonth = new Date().toISOString().slice(0, 7);

    let alertCount = 0;

    categories.forEach(cat => {
        if (cat.budget && cat.budget > 0) {
            const spent = transactions
                .filter(t => t.catId === cat.id && t.date.toDate().toISOString().startsWith(currentMonth))
                .reduce((sum, t) => sum + t.amount, 0);

            const pct = (spent / cat.budget) * 100;

            if (pct >= 90 && pct < 100) {
                sendNotification("Budget Warning ⚠️", `You've used ${pct.toFixed(0)}% of your ${cat.name} budget!`);
                alertCount++;
            } else if (pct >= 100) {
                sendNotification("Budget Exceeded 🚨", `You've exceeded your ${cat.name} budget by ₪${(spent - cat.budget).toFixed(0)}`);
                alertCount++;
            }
        }
    });

    if (alertCount > 0) {
        localStorage.setItem(HAS_ALERTED_KEY, today);
    }
};

export const checkBillReminders = (recurring: Recurring[]) => {
    // Similar spam check? Maybe combine keys or use separate
    const CHECK_KEY = 'bills_alert_checked_date';
    const lastCheck = localStorage.getItem(CHECK_KEY);
    const todayStr = new Date().toISOString().slice(0, 10);

    if (lastCheck === todayStr) return;

    const today = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);

    recurring.forEach(bill => {
        const nextDate = new Date(bill.nextDate);
        if (nextDate >= today && nextDate <= threeDaysFromNow) {
            const days = Math.ceil((nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            const when = days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;

            sendNotification("Bill Reminder 📅", `${bill.name} (₪${bill.amount}) is due ${when}.`);
        }
    });

    localStorage.setItem(CHECK_KEY, todayStr);
};
