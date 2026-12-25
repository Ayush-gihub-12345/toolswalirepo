// Hair, skin and nails: the numbers behind colouring, care and sizing.
import { rows } from "./make.js";

/* ---------- hair colour ---------- */
// Hair is numbered from 1 (black) to 10 (lightest blonde). level | name | what it looks like
export const LEVELS = rows(`
1|Black|No warmth at all
2|Darkest brown|Almost black in daylight
3|Dark brown|Deep brown with a little red
4|Medium brown|Brown with red underneath
5|Light brown|Red-orange underneath
6|Dark blonde|Orange underneath
7|Medium blonde|Orange-gold underneath
8|Light blonde|Gold underneath
9|Very light blonde|Pale gold underneath
10|Lightest blonde|Pale yellow underneath
`).map(([level, name, under]) => ({ level: Number(level), name, under }));

// The second number of a shade says the tone. code | tone | what it does
export const TONES = rows(`
0|Natural|Keeps the hair looking as it grew
1|Ash (blue)|Takes out orange and makes the colour look cool
2|Violet or matt|Violet takes out yellow; matt takes out red
3|Gold|Adds a warm golden glow
4|Copper|Adds orange and shine
5|Mahogany|Adds a red-purple depth
6|Red|Adds strong red
7|Brown or green|Deepens and dulls warmth
`).map(([code, tone, does]) => ({ code, tone, does }));

// Developer: volume | percent | what it does
export const DEVELOPERS = rows(`
10|3|Deposits colour only, or darkens. No lift.
20|6|Covers grey and lifts one to two levels.
30|9|Lifts two to three levels.
40|12|Lifts three to four levels. Hard on the hair and the scalp.
5|1.5|A gentle toner developer for glosses.
`).map(([volume, percent, does]) => ({ volume: Number(volume), percent: Number(percent), does }));

/** How to mix a colour: most permanent colours are one part colour to one part developer; high lift is one to two. */
export const MIX_RATIOS = rows(`
1:1|Permanent colour|Most tube colours and grey coverage
1:1.5|Demi-permanent|Glosses and toners
1:2|High lift blonde|Lifting several levels at once
1:2|Bleach powder|Powder to developer, by weight
1:1|Toner|Most toners, with 10 or 20 volume
`).map(([ratio, kind, when]) => ({ ratio, kind, when }));

// Mixing two volumes gives one in between: name | about
export const HAIR_TOOLS = rows(`
developer-mix|Developer volume mixer|Mix two developers to get the volume you need.
colour-formula|Hair colour formula calculator|Work out grams of colour and developer for your hair length.
grey-coverage|Grey coverage mix calculator|Work out how much natural shade to add to the mix so grey holds the colour.
lift-levels|Hair lift level calculator|See how many levels a developer will lift and what will be left underneath.
toner-choice|Toner shade chooser|Pick the toner that cancels the brass you can see.
bleach-mix|Bleach and developer mixer|Work out powder and developer by weight for your hair.
henna-mix|Henna paste mixer|Henna, water, lemon and sugar for the length you are covering.
indigo-mix|Indigo and henna mixer|Work out the indigo and henna for the brown or black you want, and how to apply them.
keratin-amount|Keratin treatment amount|How much product your hair length and thickness need.
olaplex-mix|Bond builder mixer|Work out how much bond builder to add to your colour or bleach, and when to use step two.
hair-porosity|Hair porosity test guide|Find out how fast your hair takes in water, and what to use.
hair-growth|Hair growth calculator|How long until your hair reaches the length you want.
hair-days|Hair wash day planner|Work out how often to wash for your hair and scalp.
curl-type|Curl type finder|Find your curl pattern from how your hair dries.
hair-density|Hair density checker|Work out whether your hair is thin, medium or thick.
protein-moisture|Protein and moisture balance|Tell dryness from too much protein and pick the fix.
scalp-oil|Scalp oiling amount|Work out how much oil your hair length needs, and how long to leave it on.
hair-mask-mix|Hair mask recipe mixer|Make a mask for your hair length from the ingredients you have.
extension-weight|Hair extension weight guide|How many grams your length and thickness need.
hair-colour-fade|Hair colour fade timer|How many washes before a semi-permanent colour goes.
`).map(([id, name, about]) => ({ id, name, about }));

/* ---------- skin ---------- */
// Active ingredients in skincare: name | usual strength | what it is for | what not to mix with
export const ACTIVES = rows(`
Vitamin C (L-ascorbic acid)|10-20%|Brightening and marks left by spots|Do not use with strong acids or benzoyl peroxide at the same time
Niacinamide|2-10%|Redness, large pores and oil|Fine with nearly everything
Retinol|0.1-1%|Lines and spots, over months|Do not use with acids or benzoyl peroxide on the same night
Retinaldehyde|0.05-0.1%|Works faster than retinol with less sting|As for retinol
Tretinoin|0.025-0.1%|Spots and ageing, needs a prescription|As for retinol, and avoid in pregnancy
Adapalene|0.1-0.3%|Blackheads and spots|Do not layer with other strong actives
Salicylic acid (BHA)|0.5-2%|Blocked pores and blackheads|Do not pile on more acids
Glycolic acid (AHA)|5-10%|Dull, uneven skin|Not with retinol on the same night
Lactic acid (AHA)|5-10%|Gentle brightening for dry skin|As for glycolic acid
Mandelic acid|5-10%|Gentle, good for darker skin|As for glycolic acid
Azelaic acid|10-20%|Redness, spots and dark marks|Fine with most things
Benzoyl peroxide|2.5-5%|Spot-causing bacteria|Not with retinol or vitamin C at the same time; it bleaches towels
Hyaluronic acid|0.1-2%|Holds water in the skin|Fine with everything; put it on damp skin
Ceramides|1-5%|Repairs the skin barrier|Fine with everything
Peptides|2-10%|Firmness, slowly|Not with strong acids in the same layer
Alpha arbutin|1-2%|Dark marks|Fine with vitamin C
Kojic acid|1-2%|Dark marks|Can irritate; patch test
Tranexamic acid|2-5%|Melasma and stubborn marks|Fine with most things
Zinc oxide (sunscreen)|10-25%|Blocks UV, soothes|Last step in the morning
Squalane|Any|Soft, non-greasy oil|Fine with everything
Panthenol|1-5%|Calms and soothes|Fine with everything
Centella (cica)|0.1-5%|Calms redness|Fine with everything
Urea|5-40%|Softens hard, dry skin|High strengths are for feet and elbows
Glycerin|3-10%|Draws water into the skin|Fine with everything
`).map(([name, strength, what, avoid]) => ({ name, strength, what, avoid }));

export const SKIN_TOOLS = rows(`
skin-type|Skin type finder|Answer a few questions to find whether your skin is dry, oily, combination or sensitive
routine-order|Skincare routine order|Put your products in an order that works, morning and night, with the waits between.
spf-time|Sunscreen reapply timer|Work out when to put sunscreen on again, and how much UV the SPF really filters.
spf-amount|Sunscreen amount calculator|Work out how much sunscreen your face and body need, in millilitres and in fingers.
patch-test|Patch test planner|Patch test a new product safely: where to put it, how much, and what to watch for.
acid-mix|Acid layering checker|See which skincare actives can be layered together and which belong in separate routines.
pregnancy-safe|Pregnancy-safe skincare checker|Which ingredients to leave out while pregnant
face-shape|Face shape finder|Work out your face shape from four measurements
undertone|Skin undertone finder|Warm, cool or neutral, and the colours that suit
foundation-shade|Foundation shade matcher|Match a shade across brands from your undertone and depth
colour-season|Colour season analysis|Find your season and the colours that lift your face
product-life|Product shelf life tracker|Work out when an opened product should be thrown away, and the signs it has gone off.
moisturiser-amount|Moisturiser amount guide|Work out how much moisturiser to use, and how long a jar should last you.
water-intake-skin|Water for skin calculator|How much to drink for your weight and the weather
sheet-mask-timer|Sheet mask timer|How long to leave each kind of mask on, and why taking it off in time matters.
double-cleanse|Double cleanse planner|Work out whether you need to cleanse twice, and which cleanser belongs in each step.
`).map(([id, name, about]) => ({ id, name, about }));

/* ---------- nails and the rest ---------- */
export const NAIL_SIZES = rows(`
0|Extra large|Thumb, wide
1|Large|Thumb
2|Large|Index or thumb
3|Medium large|Index
4|Medium|Middle
5|Medium small|Ring
6|Small|Ring or little
7|Small|Little
8|Extra small|Little, narrow
9|Tiny|Child
10|Tiny|Child
`).map(([size, name, finger]) => ({ size, name, finger }));

export const BEAUTY_MORE = rows(`
nail-size|Nail size finder|Measure your nails and find your press-on sizes
nail-polish-amount|Nail polish coverage|Work out how many manicures a bottle of polish gives at your nail length and coats.
gel-cure|Gel curing timer|Curing times for each gel layer under your own lamp, and what to do if it wrinkles.
perfume-strength|Perfume strength guide|Parfum, EDP, EDT and EDC, and how long each lasts
perfume-layer|Perfume layering planner|See which scent families layer well together, in which order and how many sprays.
makeup-expiry|Makeup expiry tracker|When mascara, foundation and lipstick should go
brow-shape|Eyebrow mapping tool|Work out where your brows should start, arch and end from your own measurements.
lash-length|Lash extension length guide|Pick lash lengths, curls and a style that suit your eye shape and the look you want.
lip-shape|Lip shape and liner guide|How to line and fill for your lip shape, and which finishes suit it best.
hair-removal|Hair removal timing planner|Work out how many days before an event to wax, thread or shave, and what to do after.
bridal-timeline|Bridal beauty timeline|What to do in the months, weeks and days before a wedding
mehendi-dry|Mehendi drying and darkness timer|How long to keep the paste on for a deep colour
saree-pleats|Saree pleat calculator|Work out how many pleats your saree length and waist allow, and how wide each should be.
dupatta-length|Dupatta and stole length guide|Work out the dupatta length you need for the way you drape it and for your height.
jewellery-for-neckline|Jewellery for your neckline|Which necklace length and earrings suit each neckline, and which to leave in the box.
heel-height|Heel height comfort guide|What a heel height does to your foot once the platform is taken off, and how long you can wear it.
waist-hip-ratio-shape|Body shape finder|Work out your body shape from your measurements
capsule-wardrobe|Capsule wardrobe planner|Work out how many of each piece a capsule wardrobe needs for your life and climate.
`).map(([id, name, about]) => ({ id, name, about }));
