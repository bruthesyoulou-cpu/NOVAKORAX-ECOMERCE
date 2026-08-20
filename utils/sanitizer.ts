/**
 * Sanitizes a string by escaping HTML sensitive characters to prevent XSS.
 * Replaces &, <, >, ", ' with their corresponding HTML entities.
 */
export function sanitizeString(str: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
  };
  return str.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * Recursively traverses any value (object, array, string, etc.) and sanitizes
 * string values to prevent XSS vulnerabilities.
 */
export function sanitize<T>(input: T): T {
  if (typeof input === 'string') {
    return sanitizeString(input) as unknown as T;
  }

  if (Array.isArray(input)) {
    return input.map(item => sanitize(item)) as unknown as T;
  }

  if (input !== null && typeof input === 'object') {
    // Keep specialized objects intact
    if (input instanceof Date || input instanceof RegExp) {
      return input;
    }
    
    const sanitizedObj: Record<string, any> = {};
    for (const key in input) {
      if (Object.prototype.hasOwnProperty.call(input, key)) {
        sanitizedObj[key] = sanitize(input[key]);
      }
    }
    return sanitizedObj as T;
  }

  return input;
}
