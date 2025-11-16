
import { GoogleGenAI } from "@google/genai";
import { Transaction, Category, AIInsights } from "../types";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  // A check to ensure the API key is available.
  // In a real application, this might be handled differently.
  console.warn("Gemini API key not found. AI features will be disabled.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });


export async function getCategorySuggestion(description: string, categories: Category[]): Promise<string> {
    if(!API_KEY) return 'Other';
    const model = 'gemini-2.5-flash';
    const categoryNames = categories.map(c => c.name).join(', ');
    const prompt = `Based on this list of categories: [${categoryNames}], what is the best category for the transaction: "${description}"? Respond with only the category name from the list provided. If no category seems to fit, respond with "Other".`;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });
        const text = response.text.trim();
        // Ensure the suggested category exists
        const foundCategory = categories.find(c => c.name.toLowerCase() === text.toLowerCase());
        return foundCategory ? foundCategory.name : "Other";
    } catch (error) {
        console.error("Error getting category suggestion:", error);
        return "Other"; // Fallback
    }
}

async function getSpendingForecast(transactions: Transaction[]): Promise<number> {
    if(!API_KEY) return 0;
    const model = 'gemini-2.5-flash';
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentExpenses = transactions
        .filter(t => t.type === 'expense' && new Date(t.date) > thirtyDaysAgo)
        .map(t => ({ date: t.date.split('T')[0], amount: t.amount, description: t.description }));

    if (recentExpenses.length < 3) return 0;

    const prompt = `I am a college student in India. Here are my expenses from the last 30 days in INR: ${JSON.stringify(recentExpenses)}. Based on this, predict my total spending for the next 7 days. Provide only a single number representing the amount in INR. Do not include currency symbols or text.`;
    
    try {
        const response = await ai.models.generateContent({ model, contents: prompt });
        const forecast = parseFloat(response.text.replace(/[^0-9.]/g, ''));
        return isNaN(forecast) ? 0 : forecast;
    } catch (error) {
        console.error("Error getting spending forecast:", error);
        return 0;
    }
}

async function getBudgetDepletion(transactions: Transaction[], budget: number): Promise<number | null> {
    if(!API_KEY || budget <= 0) return null;
    const model = 'gemini-2.5-flash';

    const now = new Date();
    const thisMonthExpenses = transactions
        .filter(t => {
            const tDate = new Date(t.date);
            return t.type === 'expense' && 
                   tDate.getMonth() === now.getMonth() && 
                   tDate.getFullYear() === now.getFullYear();
        });
    
    if(thisMonthExpenses.length === 0) return null;

    const spentThisMonth = thisMonthExpenses.reduce((sum, t) => sum + t.amount, 0);

    if (spentThisMonth >= budget) return 0;

    const prompt = `A college student has a monthly budget of ₹${budget}. They have spent ₹${spentThisMonth} so far this month. Given their recent spending history: ${JSON.stringify(thisMonthExpenses.map(t => ({ amount: t.amount, date: t.date.split('T')[0] })))}, predict in how many days their remaining budget will be depleted if they continue this spending pattern. Respond with only a number.`;
    
    try {
        const response = await ai.models.generateContent({ model, contents: prompt });
        const days = parseInt(response.text.replace(/[^0-9]/g, ''), 10);
        return isNaN(days) ? null : days;
    } catch (error) {
        console.error("Error getting budget depletion:", error);
        return null;
    }
}


export async function getSpendingPatterns(transactions: Transaction[], budget: number): Promise<AIInsights> {
    if(!API_KEY) return { patterns: [], forecast: 0, depletionDays: null };
    const model = 'gemini-2.5-flash';

    // Run forecast and depletion in parallel
    const forecastPromise = getSpendingForecast(transactions);
    const depletionPromise = getBudgetDepletion(transactions, budget);

    const recentTransactions = transactions.slice(0, 50).map(t => ({
        type: t.type,
        amount: t.amount,
        description: t.description,
        date: t.date.split('T')[0]
    }));

    const prompt = `Act as a helpful financial assistant for a college student. Analyze their recent transactions: ${JSON.stringify(recentTransactions)}. Identify up to 2 interesting patterns, emerging trends, or unusual spending. Phrase each insight as a short, friendly, and actionable message for the student. Separate each insight with "||".`;

    let patterns: string[] = [];
    try {
        const response = await ai.models.generateContent({ model, contents: prompt });
        patterns = response.text.split('||').map(p => p.trim()).filter(Boolean);
    } catch (error) {
        console.error("Error getting spending patterns:", error);
    }

    // Await parallel promises
    const [forecast, depletionDays] = await Promise.all([forecastPromise, depletionPromise]);

    return {
        patterns,
        forecast,
        depletionDays,
    };
}
