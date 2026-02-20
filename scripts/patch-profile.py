import re

f = r'c:\Antigravity\loop\app\onboarding\profile\page.tsx'
c = open(f, encoding='utf-8').read()

# ---- Patch 1: Insert gender + age UI before the transcript area ----
old_transcript_comment = '                    {/* Transcript Area */}'
if old_transcript_comment not in c:
    print("Already patched or marker not found - checking state")
    print("Has gender UI:", 'currentStep === 4' in c)
    print("Has age UI:", 'currentStep === 5' in c)
else:
    new_prefix = '''                    {/* Gender Step: Tap to Select */}
                    {currentStep === 4 && (
                        <div className="w-full flex flex-col items-center gap-4 mt-2">
                            <div className="flex gap-4 flex-wrap justify-center">
                                {["Male", "Female", "Other"].map(opt => (
                                    <button
                                        key={opt}
                                        onClick={() => {
                                            setFormData(prev => ({ ...prev, gender: opt }));
                                            setTranscript(opt);
                                        }}
                                        className={`w-32 h-20 rounded-2xl border-2 text-lg font-bold transition-all shadow-sm ${
                                            formData.gender === opt
                                                ? "bg-green-600 text-white border-green-600 scale-110 shadow-lg"
                                                : "bg-white text-gray-700 border-gray-200 hover:border-green-400 hover:bg-green-50"
                                        }`}
                                    >
                                        {opt === "Male" ? "\U0001f468 Male" : opt === "Female" ? "\U0001f469 Female" : "\U0001f9d1 Other"}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Age Step: Number Input */}
                    {currentStep === 5 && (
                        <div className="w-full flex flex-col items-center gap-4 mt-2">
                            <div className="flex gap-3 items-center">
                                <input
                                    type="number"
                                    min="18" max="100"
                                    placeholder="e.g. 42"
                                    value={formData.age}
                                    onChange={e => {
                                        const val = e.target.value;
                                        setFormData(prev => ({ ...prev, age: val }));
                                        if (val) setTranscript(val);
                                    }}
                                    className="w-40 h-16 text-4xl font-bold text-center rounded-2xl border-2 border-gray-200 focus:border-green-500 focus:outline-none text-gray-800"
                                />
                                <span className="text-gray-500 font-medium text-lg">years</span>
                            </div>
                            <p className="text-sm text-gray-400">Must be 18+ to apply for schemes</p>
                        </div>
                    )}

                    {/* Transcript Area - voice only for steps 0-3 */}
                    {currentStep <= 3 && ('''

    c = c.replace(old_transcript_comment, new_prefix, 1)
    print("Patch 1 (gender+age UI) applied")

    # Close the conditional block that wraps the transcript div
    # The div ends and is followed by extracted data preview comment
    old_close = '                    </div>\n\n                    {/* Extracted Data Preview (The "Magic") */'
    new_close = '                    </div>\n                    )}\n\n                    {/* Extracted Data Preview (The "Magic") */'
    if old_close in c:
        c = c.replace(old_close, new_close, 1)
        print("Patch 1b (close bracket) applied")
    else:
        print("Patch 1b NOT found - searching...")
        idx = c.find('Extracted Data Preview')
        print(repr(c[max(0, idx-80):idx+40]))

# ---- Patch 2: Add gender+age to preview panel ----
old_p = '{currentStep === 3 && <span className="bg-white px-2 py-1 rounded shadow-sm">'
if old_p in c:
    idx = c.find(old_p)
    # Find end of this line
    end = c.find('\n', idx) + 1
    line = c[idx:end]
    extra = '''                                {currentStep === 4 && <span className="bg-white px-2 py-1 rounded shadow-sm">{formData.gender === "Female" ? "\U0001f469" : formData.gender === "Other" ? "\U0001f9d1" : "\U0001f468"} {formData.gender}</span>}
                                {currentStep === 5 && <span className="bg-white px-2 py-1 rounded shadow-sm">\U0001f382 {formData.age} years old</span>}
'''
    c = c[:end] + extra + c[end:]
    print("Patch 2 (preview) applied")
else:
    print("Patch 2 NOT found")

# ---- Patch 3: Hide mic for steps 4,5 ----
c = c.replace(
    '                    {!isManualMode && (\n                        /* Mic Button */',
    '                    {currentStep <= 3 && !isManualMode && (\n                        /* Mic Button */',
    1
)
print("Patch 3 (mic button) applied")

# ---- Patch 4: Hide "Type manually" for steps 4,5 ----
old4 = '                    {!isManualMode && (\n                        <div className="text-center">'
new4 = '                    {currentStep <= 3 && !isManualMode && (\n                        <div className="text-center">'
if old4 in c:
    c = c.replace(old4, new4, 1)
    print("Patch 4 (manual link) applied")
else:
    print("Patch 4 NOT found - skipping (may already be patched)")

open(f, 'w', encoding='utf-8').write(c)
print("File written successfully")
