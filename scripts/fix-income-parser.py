f = r'c:\Antigravity\loop\app\onboarding\profile\page.tsx'
c = open(f, encoding='utf-8').read()

# Find the bounds of the parseSpokenNumber function
start_marker = '// Advanced Spoken Number Parser for Indian Context'
end_marker = '                };\n\n                const parsedIncome'

start_idx = c.find(start_marker)
end_idx = c.find(end_marker)

if start_idx == -1:
    print("ERROR: start marker not found")
    exit(1)
if end_idx == -1:
    print("ERROR: end marker not found")
    exit(1)

# Get the closing }; position
end_full = end_idx + len('                };')

print(f"Replacing chars {start_idx} to {end_full}")

new_func = '''// Advanced Spoken Number Parser for Indian Context — FIXED for compound amounts
                const parseSpokenNumber = (text: string) => {
                    const lower = text.toLowerCase().replace(/,/g, "").trim();

                    // Map Devanagari digits to ASCII
                    const scriptDigits: Record<string, string> = {
                        '\\u0966': '0', '\\u0967': '1', '\\u0968': '2', '\\u0969': '3', '\\u096a': '4',
                        '\\u096b': '5', '\\u096c': '6', '\\u096d': '7', '\\u096e': '8', '\\u096f': '9'
                    };
                    const latinized = lower.replace(/[\\u0966-\\u096f]/g, d => scriptDigits[d] || d);

                    const wordToNum: Record<string, number> = {
                        // English
                        'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
                        'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
                        'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
                        'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
                        // Hindi romanized
                        'ek': 1, 'ik': 1, 'do': 2, 'don': 2, 'teen': 3, 'tin': 3,
                        'char': 4, 'chaar': 4, 'paach': 5, 'pach': 5, 'panch': 5,
                        'che': 6, 'sah': 6, 'saha': 6, 'saat': 7, 'sat': 7,
                        'aath': 8, 'nau': 9, 'nav': 9, 'das': 10, 'daha': 10,
                        'bees': 20, 'vis': 20, 'tis': 30, 'chalis': 40,
                        'pachasa': 50, 'pannas': 50, 'sath': 60, 'sattar': 70,
                        'assi': 80, 'navvad': 90, 'nabbe': 90,
                        'sau': 100, 'shambhar': 100,
                        // Devanagari
                        '\\u090f\\u0915': 1, '\\u0926\\u094b\\u0928': 2, '\\u0926\\u094b': 2,
                        '\\u0924\\u0940\\u0928': 3, '\\u091a\\u093e\\u0930': 4,
                        '\\u092a\\u093e\\u091a': 5, '\\u092a\\u093e\\u0902\\u091a': 5,
                        '\\u0938\\u0939\\u093e': 6, '\\u091b\\u0939': 6,
                        '\\u0938\\u093e\\u0924': 7, '\\u0906\\u0920': 8,
                        '\\u0928\\u0909': 9, '\\u0928\\u0935': 9,
                        '\\u0926\\u0939\\u093e': 10, '\\u0926\\u0938': 10,
                        '\\u0935\\u0940\\u0938': 20, '\\u092c\\u0940\\u0938': 20,
                        '\\u0924\\u093f\\u0938': 30, '\\u0924\\u0940\\u0938': 30,
                        '\\u091a\\u093e\\u0933\\u0940\\u0938': 40, '\\u092a\\u0928\\u094d\\u0928\\u093e\\u0938': 50,
                        '\\u0938\\u093e\\u0920': 60, '\\u0938\\u0924\\u094d\\u0924\\u0930': 70,
                        '\\u0910\\u0902\\u0936\\u0940': 80, '\\u0928\\u092c\\u094d\\u092c\\u0926': 90,
                        '\\u0936\\u0902\\u092d\\u0930': 100, '\\u0936\\u0924': 100,
                    };

                    // Helper: convert a short text segment to a number
                    const segmentToNum = (seg: string): number => {
                        const s = seg.trim();
                        if (!s) return 0;
                        const digitMatch = s.match(/(\\d+(\\.\\d+)?)/);
                        if (digitMatch) return parseFloat(digitMatch[0]);
                        for (const w of s.split(/\\s+/)) {
                            if (wordToNum[w] !== undefined) return wordToNum[w];
                        }
                        return 1; // default coefficient
                    };

                    // Compound parser: "1 lakh 50 hajar" = 1×100000 + 50×1000 = 150000
                    // Split on multiplier keywords in decreasing order, sum each (coefficient × factor)
                    const MULTIPLIERS: [RegExp, number][] = [
                        [/crore|cr\\b|koti|karod|\\u0915\\u0930\\u094b\\u0921/i, 10000000],
                        [/lakh|lac|laakh|lakha|\\u0932\\u093e\\u0916/i, 100000],
                        [/thousand|hajar|hazar|\\u0939\\u091c\\u093e\\u0930/i, 1000],
                    ];

                    const combined = latinized + ' ' + lower;
                    let total = 0;
                    let remaining = combined;

                    for (const [pattern, factor] of MULTIPLIERS) {
                        const match = remaining.match(pattern);
                        if (match && match.index !== undefined) {
                            const coefficientText = remaining.slice(0, match.index);
                            const coefficient = segmentToNum(coefficientText);
                            total += coefficient * factor;
                            remaining = remaining.slice(match.index + match[0].length).trim();
                        }
                    }

                    // Add remaining plain number (units, tens, hundreds)
                    total += segmentToNum(remaining);

                    return total;
                };'''

c = c[:start_idx] + new_func + c[end_full:]
open(f, 'w', encoding='utf-8').write(c)
print("Income parser replaced successfully")
print(f"New file length: {len(c)} chars")
