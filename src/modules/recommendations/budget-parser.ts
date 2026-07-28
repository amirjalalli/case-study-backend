const persianDigits: Record<string, string> = {
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9"
};

const wordNumbers: Record<string, number> = {
  "یک": 1,
  "دو": 2,
  "سه": 3,
  "چهار": 4,
  "پنج": 5,
  "شش": 6,
  "هفت": 7,
  "هشت": 8,
  "نه": 9,
  "ده": 10
};

const unitMultipliers: Record<string, number> = {
  "میلیارد": 1_000_000_000,
  "میلیون": 1_000_000,
  "تومان": 1
};

const budgetNotFoundMessage = "بودجه را در متن پیدا نکردم؛ مثلاً بنویس: با ۳ میلیارد چه ماشینی بخرم؟";

class BudgetParseError extends Error {
  constructor() {
    super(budgetNotFoundMessage);
    this.name = "BudgetParseError";
  }
}

function parseBudgetFromText(text: string) {
  const normalized = normalizeBudgetText(text);
  const tokenPattern = /(\d+(?:\.\d+)?|یک|دو|سه|چهار|پنج|شش|هفت|هشت|نه|ده)\s*(میلیارد|میلیون|تومان)/g;
  let total = 0;
  let matched = false;

  for (const match of normalized.matchAll(tokenPattern)) {
    const value = parseNumericToken(match[1]);
    const unit = match[2];
    total += value * unitMultipliers[unit];
    matched = true;
  }

  if (!matched || total <= 0) {
    throw new BudgetParseError();
  }

  return Math.round(total);
}

function normalizeBudgetText(text: string) {
  return text
    .replace(/[۰-۹]/g, (digit) => persianDigits[digit] ?? digit)
    .replace(/,/g, "")
    .replace(/٬/g, "")
    .replace(/،/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseNumericToken(token: string) {
  return wordNumbers[token] ?? Number(token);
}

exports.budgetNotFoundMessage = budgetNotFoundMessage;
exports.BudgetParseError = BudgetParseError;
exports.parseBudgetFromText = parseBudgetFromText;
