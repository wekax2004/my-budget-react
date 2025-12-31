const API_URL = 'https://api.exchangerate-api.com/v4/latest/ILS';
const CACHE_KEY = 'currency_rates';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

interface Rates {
    [key: string]: number;
}

interface CacheData {
    timestamp: number;
    rates: Rates;
}

export const getExchangeRate = async (from: string, to: string = 'ILS'): Promise<number> => {
    if (from === to) return 1;

    try {
        // Try cache first
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
            const data: CacheData = JSON.parse(cached);
            const now = Date.now();
            if (now - data.timestamp < CACHE_DURATION) {
                // Rates are relative to ILS base in this specific API usage plan
                // But usually APIs give base=USD or similar. 
                // Let's assume we fetch base=ILS for simplicity if the URL supports it.
                // The URL above is base=ILS.
                // So rate from USD to ILS is 1 / rates['USD'] if rates are "How much 1 ILS buys".
                // Wait, standard API: base=ILS. rates = { USD: 0.27, EUR: 0.25 }.
                // So 1 ILS = 0.27 USD.
                // To convert USD to ILS: Amount / Rate. e.g. 1 USD / 0.27 = 3.7 ILS.

                const rate = data.rates[from];
                if (rate) return 1 / rate;
            }
        }

        // Fetch new
        const res = await fetch(API_URL);
        const data = await res.json();

        // Save cache
        const cacheData: CacheData = {
            timestamp: Date.now(),
            rates: data.rates
        };
        localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));

        const rate = data.rates[from];
        return rate ? 1 / rate : 1;

    } catch (error) {
        console.error("Currency fetch failed", error);
        // Fallback rates (approximate)
        if (from === 'USD') return 3.7;
        if (from === 'EUR') return 4.0;
        return 1;
    }
};
