f = r'c:\Antigravity\loop\app\onboarding\profile\page.tsx'
c = open(f, encoding='utf-8').read()

# ── Fix 1: Replace the land size extraction with Marathi word-aware version ──
old_land = '''            // 2. Land & Crops (Step 1)
            if (step === 1) {
                // Extract Land Size: Look for number followed by "acre" or just first number
                // Fix: Remove commas before parsing number
                const landText = cleanedText.replace(/,/g, "");
                const landMatch = landText.match(/(\\d+(\\.\\d+)?)/);
                const landSize = landMatch ? landMatch[0] : "0";'''

new_land = '''            // 2. Land & Crops (Step 1)
            if (step === 1) {
                // Land Size: support digits AND Marathi/Hindi word numbers
                const landWordMap: Record<string, number> = {
                    '\\u090f\\u0915': 1, 'ek': 1, 'one': 1,
                    '\\u0926\\u094b\\u0928': 2, '\\u0926\\u094b': 2, 'don': 2, 'do': 2, 'two': 2,
                    '\\u0924\\u0940\\u0928': 3, 'teen': 3, 'three': 3, 'tin': 3,
                    '\\u091a\\u093e\\u0930': 4, 'char': 4, 'chaar': 4, 'four': 4,
                    '\\u092a\\u093e\\u091a': 5, '\\u092a\\u093e\\u0902\\u091a': 5, 'paach': 5, 'panch': 5, 'five': 5,
                    '\\u0938\\u0939\\u093e': 6, 'saha': 6, 'six': 6,
                    '\\u0938\\u093e\\u0924': 7, 'saat': 7, 'seven': 7,
                    '\\u0906\\u0920': 8, 'aath': 8, 'eight': 8,
                    '\\u0928\\u0935': 9, '\\u0928\\u0909': 9, 'nav': 9, 'nau': 9, 'nine': 9,
                    '\\u0926\\u0939\\u093e': 10, 'daha': 10, 'das': 10, 'ten': 10,
                };
                const landText = cleanedText.replace(/,/g, "");
                let landSize = "0";
                // First try digit match
                const digitLandM = landText.match(/(\\d+(\\.\\d+)?)/);
                if (digitLandM) {
                    landSize = digitLandM[0];
                } else {
                    // Try Marathi/Hindi word match in rawText
                    const rawWords = [...rawText.toLowerCase().split(/\\s+/), ...cleanedText.toLowerCase().split(/\\s+/)];
                    for (const w of rawWords) {
                        // strip trailing punctuation
                        const clean = w.replace(/[^\\u0900-\\u097fa-z0-9.]/g, '');
                        if (landWordMap[clean] !== undefined) {
                            landSize = String(landWordMap[clean]);
                            break;
                        }
                    }
                }'''

if old_land in c:
    c = c.replace(old_land, new_land, 1)
    print("Patch 1 (land word parser) applied")
else:
    print("Patch 1 NOT FOUND")
    idx = c.find('// 2. Land & Crops')
    print(repr(c[idx:idx+300]))

# ── Fix 2: Add द्राक्ष (singular) to the grapes keyword list ──
old_grapes = '"grapes", "angur", "draksha", "\\u0926\\u094d\\u0930\\u093e\\u0915\\u094d\\u0937\\u093e",'
new_grapes = '"grapes", "angur", "draksha", "\\u0926\\u094d\\u0930\\u093e\\u0915\\u094d\\u0937\\u093e", "\\u0926\\u094d\\u0930\\u093e\\u0915\\u094d\\u0937",'

if old_grapes in c:
    c = c.replace(old_grapes, new_grapes, 1)
    print("Patch 2 (grapes singular) applied")
else:
    print("Patch 2 NOT FOUND - searching for alternatives")
    idx = c.find('grapes')
    print(repr(c[idx:idx+120]))

# ── Fix 3: Also map the singular form in the standardName lookup ──
old_map = '                        if (["angur", "draksha", "\\u0926\\u094d\\u0930\\u093e\\u0915\\u094d\\u0937\\u093e"].includes(crop)) standardName = "Grapes";'
new_map = '                        if (["angur", "draksha", "\\u0926\\u094d\\u0930\\u093e\\u0915\\u094d\\u0937\\u093e", "\\u0926\\u094d\\u0930\\u093e\\u0915\\u094d\\u0937"].includes(crop)) standardName = "Grapes";'

if old_map in c:
    c = c.replace(old_map, new_map, 1)
    print("Patch 3 (grapes map) applied")
else:
    print("Patch 3 NOT FOUND")

# ── Fix 4: Also strip Marathi "एकर" from the remaining-crop fallback strip ──
old_strip = '                    const remaining = cleanedText.replace(/(\\d+(\\.\\d+)?)/, "").replace(/acres?/gi, "").replace(/and/gi, "").trim();'
new_strip = '                    const remaining = cleanedText.replace(/(\\d+(\\.\\d+)?)/, "").replace(/acres?/gi, "").replace(/\\u090f\\u0915\\u0930/g, "").replace(/and/gi, "").replace(/\\b(ek|do|don|teen|char|paach|panch|saha|saat|aath|nav|nau|daha|das)\\b/gi, "").trim();'

if old_strip in c:
    c = c.replace(old_strip, new_strip, 1)
    print("Patch 4 (strip Marathi acre word) applied")
else:
    print("Patch 4 NOT FOUND")

open(f, 'w', encoding='utf-8').write(c)
print("Done — file saved")
