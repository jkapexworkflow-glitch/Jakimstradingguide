import json

books = json.load(open('books_parsed.json'))

# --- attach topic tags + tier metadata (edit this map if books are added/moved) ---
TOPIC_MAP = {
    1: ["candlestick-analysis", "price-action"],
    2: ["price-action", "market-structure"],
    3: ["trading-psychology"],
    4: ["price-action", "market-structure", "risk-management"],
    5: ["order-flow", "supply-demand"],
    6: ["trading-psychology", "performance-coaching", "trading-journal"],
    7: ["price-action", "liquidity"],
    8: ["wyckoff", "supply-demand", "order-flow"],
    9: ["wyckoff", "smart-money-concepts"],
    10: ["ict-concepts", "smart-money-concepts", "liquidity", "order-flow"],
    11: ["risk-management"],
    12: ["trading-psychology", "performance-coaching"],
    13: ["price-action"],
}
TIER_LABEL_MAP = {"FOUNDATION":"Foundation", "INTERMEDIATE":"Intermediate", "ADVANCED":"Advanced Institutional", "PROFESSIONAL":"Professional"}
for b in books:
    tier_key = b["tier"].split()[0].upper()
    b["tierKey"] = tier_key
    b["tierLabel"] = TIER_LABEL_MAP.get(tier_key, b["tier"])
    b["optional"] = "Optional" in b["tier"]
    b["topics"] = TOPIC_MAP.get(b["num"], [])

TOPICS = [
    {"slug":"price-action","name":"Price Action","icon":"candle",
     "intro":"Reading raw price movement — candle by candle, swing by swing — without leaning on lagging indicators. This is the vocabulary every later framework in this library assumes you already have."},
    {"slug":"candlestick-analysis","name":"Candlestick Analysis","icon":"candle",
     "intro":"The construction, psychology, and pattern grammar of individual candles. Every 'displacement candle' or 'rejection wick' in modern SMC language borrows directly from this vocabulary."},
    {"slug":"market-structure","name":"Market Structure","icon":"structure",
     "intro":"Higher highs, lower lows, breaks of structure, and the trend/range regimes that determine which setups are even valid to trade in the first place."},
    {"slug":"smart-money-concepts","name":"Smart Money Concepts (SMC)","icon":"smc",
     "intro":"The modern retail-facing synthesis of Wyckoff logic and ICT execution vocabulary — order blocks, fair value gaps, premium/discount, and liquidity — read here as descendants of older, provable ideas rather than as standalone jargon."},
    {"slug":"ict-concepts","name":"ICT Concepts","icon":"ict",
     "intro":"Michael J. Huddleston's institutional order-flow and session-timing framework: kill zones, the Power of Three, and Optimal Trade Entry. The direct primary source for most SMC terminology in circulation today."},
    {"slug":"liquidity","name":"Liquidity","icon":"liquidity",
     "intro":"Where stops rest, how they get engineered, and why price so often runs one way before it goes the way you expected. Liquidity theory explains the 'why' behind inducements, sweeps, and stop hunts."},
    {"slug":"supply-demand","name":"Supply & Demand","icon":"supply",
     "intro":"Institutional footprints left in price and volume — zones where large participants accumulated or distributed inventory before the move that made the chart obvious in hindsight."},
    {"slug":"wyckoff","name":"Wyckoff Method","icon":"wyckoff",
     "intro":"The century-old theoretical bedrock beneath almost all 'smart money' vocabulary in use today: composite operator theory, accumulation/distribution phases, and anticipatory (not reactive) turning-point reading."},
    {"slug":"order-flow","name":"Order Flow","icon":"flow",
     "intro":"How volume and effort-versus-result reveal what's really happening beneath the candles — the footprints of real participation (or its absence) that price alone can hide."},
    {"slug":"risk-management","name":"Risk Management","icon":"risk",
     "intro":"Position sizing, expectancy, and risk of ruin — the formal, quantitative discipline that separates a positive-expectancy system that survives from one that blows up regardless of how good its entries are."},
    {"slug":"trading-psychology","name":"Trading Psychology","icon":"psychology",
     "intro":"Why technically correct traders still lose money, and the mental models — probabilistic thinking, belief restructuring, emotional regulation — required to execute a sound method consistently."},
    {"slug":"performance-coaching","name":"Performance Coaching","icon":"coaching",
     "intro":"Structured self-review, pattern recognition in your own errors, and the self-administered version of the coaching relationship institutional traders get from a desk head."},
    {"slug":"trading-journal","name":"Trading Journal","icon":"journal",
     "intro":"Every per-book journal assignment in this library in one place — a practical, cumulative logging practice that turns scattered study into a real feedback loop on your own trading."},
]

ROADMAP = [
    {"tier":"FOUNDATION","label":"Foundation Tier","prereq":"No prior trading knowledge required — this tier assumes only basic chart literacy.",
     "gained":"Candlestick literacy, classical TA vocabulary, and the probabilistic mindset required before any live execution begins.",
     "bookNums":[1,2,3]},
    {"tier":"INTERMEDIATE","label":"Intermediate Tier","prereq":"Completion of the Foundation tier, or equivalent existing knowledge of candlesticks, classical TA terms, and basic trading psychology.",
     "gained":"A statistically rigorous approach to setup definition, volume-informed institutional-footprint reading, structured self-coaching practice, and forex-specific session-based execution.",
     "bookNums":[4,5,6,7]},
    {"tier":"ADVANCED","label":"Advanced Institutional Tier","prereq":"Completion of the Intermediate tier — comfort with volume analysis, regime identification, and mechanical rule-based execution.",
     "gained":"The full theoretical and practical grounding in Wyckoff logic and ICT's modern institutional-style execution framework — the direct ancestors and current expression of \u201cSmart Money Concepts.\u201d",
     "bookNums":[8,9,10]},
    {"tier":"PROFESSIONAL","label":"Professional Tier","prereq":"Completion of the Advanced Institutional tier.",
     "gained":"Position-sizing and expectancy discipline, exposure to diverse professional mindsets that guard against overfitting to one style, and (optionally) extremely granular bar-by-bar reading skill.",
     "bookNums":[11,12,13]},
]

VIDEO_ORDER = [
    {"ep":"Ep 0","label":"Origin story"},
    {"ep":"Ep 1","label":"Top 1% overview"},
    {"ep":"Ep 2","label":"How price really moves"},
    {"ep":"Ep 4","label":"Reprogramming your mind"},
    {"ep":"Ep 5","label":"Market structure"},
    {"ep":"Ep 6","label":"Candlestick patterns"},
    {"ep":"Ep 7","label":"Institutional supply & demand"},
    {"ep":"Ep 8","label":"Premium and discount"},
    {"ep":"Ep 9","label":"Fair value gaps / imbalance"},
    {"ep":"Ep 10","label":"Order blocks"},
    {"ep":"Ep 11","label":"Top-down analysis"},
    {"ep":"Ep 13","label":"Liquidity concepts & inducements"},
    {"ep":"Ep 16","label":"Building a trading plan"},
    {"ep":"Ep 21","label":"Risk management"},
    {"ep":"Ep 28","label":"Emotional regulation"},
]

SCHEDULE = [
    {"month":1,"focus":"Foundation — vocabulary & mindset","books":"Nison; Murphy (reference use); Douglas",
     "milestone":"Can name every major candlestick pattern and articulate the 5 fundamental truths from Douglas"},
    {"month":2,"focus":"Intermediate I — rigor & volume","books":"Grimes; Coulling",
     "milestone":"Can define a personal setup in falsifiable terms and identify effort-vs-result mismatches on live charts"},
    {"month":3,"focus":"Intermediate II — psychology & FX execution","books":"Steenbarger; Volman",
     "milestone":"Has a working pre-market checklist and can identify session-based volatility windows"},
    {"month":4,"focus":"Advanced Institutional I — Wyckoff theory","books":"Weis; Villahermosa",
     "milestone":"Can phase-label (A\u2013E) a live trading range and identify springs/upthrusts"},
    {"month":5,"focus":"Advanced Institutional II — modern execution","books":"ICT mentorship curriculum",
     "milestone":"Can identify kill zones, Power of Three, and OTE zones on a live session"},
    {"month":6,"focus":"Professional — sizing, mindset diversity, optional depth","books":"Tharp; Schwager; (optional) Brooks",
     "milestone":"Has calculated personal system expectancy and completed a full trade-log audit"},
]

SOURCING_DISCLOSURE = {
    "title":"Sourcing Disclosure — Read Before Use",
    "paragraphs":[
        "This platform's video companion is deliberately concentrated on content from The Trading Geek / Brad Goh (the \u201cMarket Mechanics\u201d free mentorship series), per direct instruction, supplemented in most sections by 1\u20132 videos from other independently verified educators or primary sources where genuinely useful.",
        "Due diligence during research surfaced a material point worth knowing: Brad Goh (\u201cThe Trading Geek\u201d) is the subject of a public, ongoing controversy. Multiple independent sources \u2014 including dedicated YouTube exposé videos and unrelated TikTok discourse threads \u2014 allege plagiarism, exaggerated results claims, and \u201cscam\u201d framing, and report that the channel rebranded from \u201cThe Trading Geek\u201d to \u201cBrad Goh\u201d amid that controversy. No regulatory (SEC/CFTC/FCA) enforcement action was identified during research.",
        "This is disclosed factually and without editorializing: these are public allegations and creator disputes, not a proven legal finding. Anyone studying from this platform is encouraged to cross-reference the supplementary educators and primary sources listed throughout before relying on any single creator's specific claims or track record.",
        "Where no reliable, currently stable video link could be verified for a given book \u2014 most often for older or estate-managed authors (Nison, Douglas, Weis, Steenbarger, Brooks) \u2014 this is stated plainly as a \u201cSourcing note\u201d rather than a stretched or loosely related substitute. The written book itself is the primary source in those cases.",
        "All YouTube URLs were located via live search at build time and reflect the titles and channels as found; YouTube content can be renamed, removed, or re-uploaded, so it is good practice to verify a link still resolves before assigning it to a study session."
    ]
}

BIBLIOGRAPHY_VIDEOS = [
    "The Trading Geek / Brad Goh \u2014 \u201cMarket Mechanics\u201d free mentorship series and related uploads (youtube.com/@TheTradingGeek)",
    "ICT / The Inner Circle Trader (Michael J. Huddleston) \u2014 official ongoing lecture series",
    "Anna Coulling \u2014 official channel and Quantum Trading livestream content",
    "Rub\u00e9n Villahermosa \u2014 Trading Wyckoff official channel and independent book-summary/course channels covering his work",
    "Independent educators cited by name in individual book sections: DD (Bob Volman scalping walkthrough), Trader Mayne (ICT/SMC bootcamp), Excess Returns (Schwager interview)."
]

out = {
    "books": books,
    "topics": TOPICS,
    "roadmap": ROADMAP,
    "videoOrder": VIDEO_ORDER,
    "schedule": SCHEDULE,
    "sourcingDisclosure": SOURCING_DISCLOSURE,
    "bibliographyVideos": BIBLIOGRAPHY_VIDEOS,
}

js = "// AUTO-GENERATED from Project_APEX_Institutional_Trading_Library.docx — do not hand-edit; regenerate via /tools/build_data.py\nconst APEX_DATA = " + json.dumps(out, indent=1, ensure_ascii=False) + ";\n"
open('../js/data.js','w').write(js)
print("data.js bytes:", len(js))
