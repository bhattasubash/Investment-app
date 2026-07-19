/**
 * Format a decimal string as USDT currency display.
 * Handles strings directly using BigInt formatting for the integer part
 * and string manipulation for decimals, completely avoiding floating-point precision issues.
 * Example: "1234.56" → "1,234.56 USDT"
 */
export function formatUSDT(amount: string | number): string {
  if (amount === undefined || amount === null || amount === '') return '0.00 USDT';
  let str = typeof amount === 'number' ? amount.toString() : amount.trim();
  
  // Basic validation: strip any non-numeric characters except minus and one dot
  str = str.replace(/[^\d.-]/g, '');
  if (str === '' || str === '-') return '0.00 USDT';

  const parts = str.split('.');
  let integerPart = parts[0];
  let decimalPart = parts[1] || '';

  // Handle minus sign
  let isNegative = false;
  if (integerPart.startsWith('-')) {
    isNegative = true;
    integerPart = integerPart.slice(1);
  }

  // Parse integer part as BigInt to format it safely
  let formattedInteger = '0';
  try {
    const bi = BigInt(integerPart || '0');
    formattedInteger = bi.toLocaleString('en-US');
  } catch (e) {
    // Fallback regex formatting if BigInt fails
    formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // Pad or truncate decimal part to exactly 2 digits
  if (decimalPart.length < 2) {
    decimalPart = decimalPart.padEnd(2, '0');
  } else {
    decimalPart = decimalPart.slice(0, 2);
  }

  return (isNegative ? '-' : '') + formattedInteger + '.' + decimalPart + ' USDT';
}

/**
 * Format a date string for display.
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a date string with time.
 */
export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Mask an email for privacy display.
 * Example: "user@example.com" → "u***@example.com"
 */
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  return local[0] + '***@' + domain;
}

/**
 * Mask a phone number for privacy display.
 * Example: "+1234567890" → "+1***7890"
 */
export function maskPhone(phone: string): string {
  if (phone.length < 6) return phone;
  return phone.slice(0, 3) + '***' + phone.slice(-4);
}
