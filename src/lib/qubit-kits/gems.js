// Gemstones: what each stone is, what it weighs, and what astrology says about it.
import { rows, trim } from "./make.js";

// name | specific gravity | hardness | refractive index | colours | what to know
export const GEMS = rows(`
Diamond|3.52|10|2.417|Colourless, yellow, brown, pink, blue|The hardest stone, but it can chip along its cleavage.
Ruby|4.00|9|1.762-1.770|Red|Corundum. Almost all rubies on sale are heated.
Blue sapphire|4.00|9|1.762-1.770|Blue|Corundum. Kashmir, Burma and Sri Lanka are the famous sources.
Yellow sapphire|4.00|9|1.762-1.770|Yellow, golden|Worn for Jupiter in Vedic astrology.
Pink sapphire|4.00|9|1.762-1.770|Pink|The line between a pink sapphire and a ruby is a matter of trade opinion.
White sapphire|4.00|9|1.762-1.770|Colourless|A hard and cheaper stand-in for diamond.
Padparadscha sapphire|4.00|9|1.762-1.770|Pink-orange|The rarest sapphire colour; the name means lotus blossom.
Star sapphire|4.00|9|1.762-1.770|Blue, grey|Cut as a dome so the six-rayed star shows.
Star ruby|4.00|9|1.762-1.770|Red|A dome cut shows a six-rayed star.
Emerald|2.72|7.5|1.577-1.583|Green|Beryl. Nearly every emerald has inclusions and is oiled.
Aquamarine|2.72|7.5|1.577-1.583|Light blue, blue-green|Beryl. Usually clean and often heated to remove green.
Morganite|2.80|7.5|1.585-1.594|Peach, pink|Beryl. Very popular for engagement rings.
Heliodor|2.80|7.5|1.577-1.583|Yellow, golden|The yellow beryl.
Goshenite|2.72|7.5|1.577-1.583|Colourless|The colourless beryl.
Red beryl|2.66|7.5|1.564-1.574|Red|Rarer than diamond; nearly all of it comes from Utah.
Alexandrite|3.73|8.5|1.745-1.755|Green in day, red in lamplight|Chrysoberyl that changes colour; a true colour change is costly.
Cat's eye chrysoberyl|3.73|8.5|1.745-1.755|Honey, green|Shows a sharp line of light. Worn for Ketu.
Chrysoberyl|3.73|8.5|1.745-1.755|Yellow, green|Hard and bright but little known.
Tsavorite garnet|3.60|7.25|1.734-1.759|Green|A grossular garnet, never treated.
Demantoid garnet|3.84|6.5|1.880|Green|More fire than diamond; horsetail inclusions prove Russian origin.
Rhodolite garnet|3.84|7.25|1.750-1.760|Purple-red|A mix of pyrope and almandine.
Almandine garnet|4.05|7.25|1.790|Deep red|The common dark red garnet.
Pyrope garnet|3.78|7.25|1.740|Blood red|Bohemian garnet jewellery is made from this.
Spessartite garnet|4.15|7.25|1.800|Orange|Also sold as mandarin garnet.
Hessonite garnet|3.65|7.25|1.740|Honey, cinnamon|Worn for Rahu in Vedic astrology; called gomed.
Amethyst|2.65|7|1.544-1.553|Purple|Quartz. Strong light fades the colour over years.
Citrine|2.65|7|1.544-1.553|Yellow, orange|Quartz. Most of it is heated amethyst.
Ametrine|2.65|7|1.544-1.553|Purple and yellow|One quartz crystal with both colours, from Bolivia.
Rose quartz|2.65|7|1.544-1.553|Pink|Usually cloudy; cut as beads and cabochons.
Smoky quartz|2.65|7|1.544-1.553|Brown, grey|Common and inexpensive.
Rock crystal|2.65|7|1.544-1.553|Colourless|Clear quartz, used for beads and carvings.
Rutilated quartz|2.65|7|1.544-1.553|Colourless with golden needles|The needles are rutile; each stone is different.
Aventurine|2.65|7|1.544-1.553|Green, peach|Quartz with mica flakes that glitter.
Chalcedony|2.60|7|1.530-1.539|Blue, grey, white|A quartz with crystals too small to see.
Carnelian|2.60|7|1.530-1.539|Orange, red|A chalcedony often warmed to deepen the colour.
Chrysoprase|2.60|7|1.530-1.539|Apple green|The green comes from nickel.
Onyx|2.60|7|1.530-1.539|Black, banded|Most black onyx on sale is dyed chalcedony.
Agate|2.60|7|1.530-1.539|Banded, many colours|Often dyed for beads and bowls.
Bloodstone|2.61|7|1.530-1.539|Dark green with red spots|Also called heliotrope.
Jasper|2.61|7|1.530-1.539|Red, brown, green, picture patterns|Opaque and always cut as cabochons.
Tiger's eye|2.64|7|1.544-1.553|Golden brown bands|Quartz after crocidolite; shows a moving light.
Opal (white)|2.15|5.5|1.450|White with colour flashes|Holds water; avoid heat and dry air.
Opal (black)|2.10|5.5|1.450|Dark with colour flashes|Lightning Ridge in Australia is the classic source.
Fire opal|2.10|5.5|1.450|Orange, red|From Mexico; may be clear or cloudy.
Boulder opal|2.40|5.5|1.450|Colour on ironstone|Cut with its host rock left on the back.
Pearl (saltwater)|2.71|2.5|1.530-1.685|White, cream, pink, black|Keep away from perfume; wipe after wearing.
Pearl (freshwater)|2.66|2.5|1.530-1.685|White, pink, peach, lavender|Nearly all of it is farmed in China.
South Sea pearl|2.71|2.5|1.530-1.685|White, silver, gold|The largest cultured pearls, 9 to 20 mm.
Tahitian pearl|2.71|2.5|1.530-1.685|Grey, green, aubergine|Naturally dark, from French Polynesia.
Akoya pearl|2.71|2.5|1.530-1.685|White with rose|The classic round Japanese pearl.
Coral|2.68|3.5|1.486-1.658|Red, pink, white|Worn for Mars; buy only from a legal source.
Amber|1.08|2.5|1.540|Yellow, orange, brown|Fossil resin, warm to touch and very light.
Jet|1.33|3|1.660|Black|Fossil wood, used in Victorian mourning jewellery.
Ivory (fossil)|1.85|2.5|1.540|Cream|Only legal fossil mammoth ivory should be bought.
Jadeite jade|3.34|7|1.666|Green, lavender, white|The costly jade; grades A, B and C say how it was treated.
Nephrite jade|2.95|6.5|1.620|Green, cream|Tougher than jadeite, used for carvings for 5,000 years.
Lapis lazuli|2.80|5.5|1.500|Deep blue with gold flecks|The flecks are pyrite; Afghanistan is the best source.
Turquoise|2.76|6|1.610|Sky blue, green|Often stabilised with resin to make it workable.
Malachite|3.80|3.5|1.850|Green bands|Dust is harmful; wet-grind only.
Azurite|3.77|3.5|1.730|Deep blue|Soft and can turn green over time.
Rhodochrosite|3.60|4|1.600|Pink bands|Soft, best in pendants and earrings.
Rhodonite|3.60|6|1.730|Pink with black veins|Tougher than rhodochrosite.
Sodalite|2.25|5.5|1.483|Blue with white|Looks like lapis but has no pyrite.
Amazonite|2.56|6|1.525|Blue-green|A feldspar with white streaks.
Moonstone|2.58|6|1.520-1.525|White with blue sheen|A feldspar. Worn for the Moon in Vedic astrology.
Labradorite|2.70|6|1.560-1.572|Grey with blue and gold flash|The flash is called labradorescence.
Sunstone|2.65|6|1.537-1.547|Orange with glitter|Oregon sunstone may be red or green.
Spinel (red)|3.60|8|1.718|Red|For centuries it was mistaken for ruby.
Spinel (blue)|3.60|8|1.718|Blue, grey-blue|Cobalt blue spinel is very rare.
Spinel (pink)|3.60|8|1.718|Pink|Hard, bright and never treated.
Tanzanite|3.35|6.5|1.691-1.700|Violet-blue|Found in one place in Tanzania. Nearly all is heated.
Zoisite|3.35|6.5|1.691-1.700|Green, pink|Tanzanite is the blue kind of zoisite.
Iolite|2.61|7|1.542-1.551|Violet-blue|Shows different colours from different sides.
Peridot|3.34|6.5|1.654-1.690|Olive green|Only ever green; some comes from meteorites.
Zircon (blue)|4.70|7.5|1.925-1.984|Blue|A natural stone, not the same as cubic zirconia.
Zircon (white)|4.70|7.5|1.925-1.984|Colourless|Bright and fiery; worn in place of diamond.
Topaz (blue)|3.53|8|1.609-1.643|Sky, Swiss and London blue|Almost all blue topaz is irradiated white topaz.
Topaz (imperial)|3.53|8|1.629-1.637|Orange-pink|The costly natural topaz colour.
Topaz (white)|3.53|8|1.609-1.643|Colourless|Cheap and hard, a stand-in for diamond.
Tourmaline (green)|3.06|7.5|1.624-1.644|Green|Also called verdelite.
Tourmaline (pink)|3.06|7.5|1.624-1.644|Pink, red|Red tourmaline is called rubellite.
Tourmaline (blue)|3.10|7.5|1.624-1.644|Blue|Blue tourmaline is called indicolite.
Paraiba tourmaline|3.06|7.5|1.624-1.644|Neon blue-green|Coloured by copper; among the costliest gems by carat.
Watermelon tourmaline|3.06|7.5|1.624-1.644|Pink centre, green rim|Cut in slices to show both colours.
Kunzite|3.18|7|1.660-1.676|Pink, lilac|Fades in strong light; wear it in the evening.
Hiddenite|3.18|7|1.660-1.676|Green|The green spodumene, rarer than kunzite.
Apatite|3.20|5|1.634-1.638|Neon blue, green|Beautiful but soft; keep for pendants.
Fluorite|3.18|4|1.434|Purple, green, blue|Very soft, mainly for collectors and carvings.
Sphene|3.52|5.5|1.885-2.050|Green, yellow|More fire than diamond but soft.
Benitoite|3.65|6.5|1.757-1.804|Blue|California's state gem; very rare.
Danburite|3.00|7|1.630-1.636|Colourless, pink|Clean, cheap and little known.
Scapolite|2.65|6|1.540-1.579|Yellow, purple|Often shows a cat's eye.
Andalusite|3.17|7.5|1.634-1.643|Green-brown|Shows two colours as you turn it.
Prehnite|2.87|6.5|1.611-1.669|Yellow-green|Cloudy, sold as beads and cabochons.
Larimar|2.80|5|1.625|Sky blue|A pectolite from the Dominican Republic alone.
Charoite|2.60|5.5|1.550|Purple swirls|From Siberia and nowhere else.
Sugilite|2.74|6|1.607|Purple|Mainly from South Africa.
Serpentine|2.60|4|1.560|Green|Often sold as new jade.
Obsidian|2.40|5.5|1.490|Black, snowflake, rainbow|Volcanic glass; it breaks with sharp edges.
Moldavite|2.35|5.5|1.490|Green|Formed by a meteorite strike in Czechia.
Hematite|5.20|6|2.940|Metallic grey|Heavy with a red streak when rubbed.
Pyrite|5.01|6.25|1.810|Brassy gold|Also called fool's gold.
Marcasite (jewellery)|4.90|6|1.810|Silver-grey|The marcasite in jewellery is usually pyrite.
Kyanite|3.68|5.5|1.716-1.731|Blue|Hardness differs along and across the crystal.
Cubic zirconia|5.80|8.5|2.150|Any colour|Man-made, the usual diamond simulant.
Moissanite|3.21|9.25|2.648-2.691|Colourless, green tint|Man-made, more fire than diamond.
Lab-grown diamond|3.52|10|2.417|Colourless, pink, blue|The same material as mined diamond.
Lab-grown ruby|4.00|9|1.762-1.770|Red|Made since 1902; cheap and clean.
Lab-grown emerald|2.68|7.5|1.561-1.564|Green|Cleaner than natural emerald and far cheaper.
Glass (paste)|2.50|5.5|1.520|Any colour|Warm to the touch and often full of bubbles.
`).map(([name, sg, hardness, ri, colours, note]) => ({ name, sg: Number(sg), hardness, ri, colours, note }));

// Shapes and the factor used to guess a stone's weight from its size
export const SHAPES = rows(`
Round|0.0018|Measure the diameter twice and average it
Oval|0.0020|Length times width times depth
Cushion|0.0018|Add up to 10% for a chunky cushion
Emerald|0.0025|A step cut with cut corners
Asscher|0.0025|A square emerald cut
Princess|0.0023|A square brilliant
Radiant|0.0023|A rectangle with cut corners
Pear|0.0018|Half an oval and half a round
Marquise|0.0016|Pointed at both ends
Heart|0.0018|Measure the width across the lobes
Trillion|0.0018|A triangle, often with curved sides
Baguette|0.0026|A small rectangle step cut
Tapered baguette|0.0022|A baguette that narrows
Cabochon (round)|0.0028|A dome with a flat back
Cabochon (oval)|0.0029|A dome with a flat back
Briolette|0.0030|A drop cut all over with facets
`).map(([shape, factor, note]) => ({ shape, factor: Number(factor), note }));

/** Carat weight of a stone from its size in millimetres. */
export function gemWeight({ length, width, depth, factor, sg }) {
  const carats = length * width * depth * factor * (sg / 3.52);
  return { carats, grams: carats * 0.2, ratti: carats / 0.90625 };
}
/** The size a round brilliant diamond of this weight usually is. */
export const diamondMm = (ct) => 6.5 * (ct / 1) ** (1 / 3);
export const mmToCarat = (mm) => (mm / 6.5) ** 3;

// Diamond grades
export const CLARITY = rows(`
FL|Flawless|Nothing at all under ten times magnification
IF|Internally flawless|Only surface marks under ten times magnification
VVS1|Very very slightly included 1|Very hard to see even for a grader
VVS2|Very very slightly included 2|Hard to see under ten times magnification
VS1|Very slightly included 1|Seen with effort under magnification
VS2|Very slightly included 2|Seen under magnification, clean to the eye
SI1|Slightly included 1|Easy to see under magnification, usually clean to the eye
SI2|Slightly included 2|May just be visible to a sharp eye
I1|Included 1|Visible to the eye
I2|Included 2|Clearly visible and may weaken the stone
I3|Included 3|Very visible and likely to chip
`).map(([code, name, means]) => ({ code, name, means }));
export const COLOURS = "D E F G H I J K L M N O P Q R S T U V W X Y Z".split(" ");
export const colourNote = (c) => (["D", "E", "F"].includes(c) ? "Colourless" : ["G", "H", "I", "J"].includes(c) ? "Near colourless" : ["K", "L", "M"].includes(c) ? "Faint yellow" : ["N", "O", "P", "Q", "R"].includes(c) ? "Very light yellow" : "Light yellow");

/* ---------- astrology ---------- */
// planet | main stone | substitutes | metal | finger | day | mantra | who
export const NAVRATNA = rows(`
Sun|Ruby|Red garnet, red spinel, sunstone|Gold or copper|Ring finger|Sunday|Om Ghrini Suryaya Namah|For confidence, standing and a steady father's health
Moon|Natural pearl|Moonstone, white coral|Silver|Little finger|Monday|Om Som Somaya Namah|For a calm mind, sleep and a mother's wellbeing
Mars|Red coral|Carnelian, red jasper|Gold or copper|Ring finger|Tuesday|Om Angarakaya Namah|For courage, energy and land matters
Mercury|Emerald|Green tourmaline, peridot, green onyx|Gold|Little finger|Wednesday|Om Budhaya Namah|For speech, study, trade and nerves
Jupiter|Yellow sapphire|Yellow topaz, citrine|Gold|Index finger|Thursday|Om Gurave Namah|For learning, marriage prospects and good fortune
Venus|Diamond|White sapphire, white zircon, opal|Silver or platinum|Middle finger|Friday|Om Shukraya Namah|For comfort, art, beauty and married life
Saturn|Blue sapphire|Amethyst, blue spinel, lapis lazuli|Iron or silver|Middle finger|Saturday|Om Shanaye Namah|For discipline and relief from long troubles
Rahu|Hessonite (gomed)|Orange zircon, agate|Silver|Middle finger|Saturday|Om Rahave Namah|For confusion, sudden setbacks and foreign matters
Ketu|Cat's eye|Chrysoberyl, turquoise|Silver|Little finger|Tuesday|Om Ketave Namah|For spiritual practice and unexplained delays
`).map(([planet, stone, also, metal, finger, day, mantra, why]) => ({ planet, stone, also, metal, finger, day, mantra, why }));

// sign | western birthstone | vedic stone | ruling planet
export const SIGN_GEMS = rows(`
Aries|Diamond|Red coral|Mars
Taurus|Emerald|Diamond|Venus
Gemini|Pearl|Emerald|Mercury
Cancer|Ruby|Pearl|Moon
Leo|Peridot|Ruby|Sun
Virgo|Sapphire|Emerald|Mercury
Libra|Opal|Diamond|Venus
Scorpio|Topaz|Red coral|Mars
Sagittarius|Turquoise|Yellow sapphire|Jupiter
Capricorn|Garnet|Blue sapphire|Saturn
Aquarius|Amethyst|Blue sapphire|Saturn
Pisces|Aquamarine|Yellow sapphire|Jupiter
`).map(([sign, western, vedic, planet]) => ({ sign, western, vedic, planet }));

// The 27 nakshatras in order and the planet that rules each. The cycle of nine repeats three times, so the stone for a
// birth star is the stone of its lord.
export const NAK_LORDS = "Ketu Venus Sun Moon Mars Rahu Jupiter Saturn Mercury".split(" ");
export const NAKSHATRA_NAMES = "Ashwini, Bharani, Krittika, Rohini, Mrigashira, Ardra, Punarvasu, Pushya, Ashlesha, Magha, Purva Phalguni, Uttara Phalguni, Hasta, Chitra, Swati, Vishakha, Anuradha, Jyeshtha, Mula, Purva Ashadha, Uttara Ashadha, Shravana, Dhanishta, Shatabhisha, Purva Bhadrapada, Uttara Bhadrapada, Revati".split(", ");
/** The ruling planet of a nakshatra, by its place in the list. */
export const lordOfNakshatra = (i) => NAK_LORDS[i % 9];

// What each stone looks like: the body colour, and how much light passes through it.
export const GEM_LOOK = {
  Ruby: ["#9b1128", 0.82], "Natural pearl": ["#efe6d8", 0.3], Pearl: ["#efe6d8", 0.3], "Red coral": ["#b8321f", 0.35],
  Emerald: ["#0f7a46", 0.78], "Yellow sapphire": ["#d8a51b", 0.85], Diamond: ["#dfe9f2", 0.95], "Blue sapphire": ["#17388f", 0.8],
  "Hessonite (gomed)": ["#b35a16", 0.78], "Cat's eye": ["#9a8a53", 0.4], Peridot: ["#8aa72b", 0.8], Sapphire: ["#17388f", 0.8],
  Opal: ["#e4dbe8", 0.5], Topaz: ["#c8821f", 0.85], Turquoise: ["#2aa3ab", 0.35], Garnet: ["#7d1220", 0.8],
  Amethyst: ["#6d3fa3", 0.82], Aquamarine: ["#7fc4cf", 0.88], Moonstone: ["#e2e6ea", 0.45], Alexandrite: ["#4b6b4a", 0.8],
  Ruby_: ["#9b1128", 0.82],
};
/** The colour and clarity to draw a stone with; anything unknown is drawn as a pale stone. */
export const lookOf = (name) => GEM_LOOK[name] || GEM_LOOK[String(name).split(/[,(]/)[0].trim()] || ["#c9ccd4", 0.7];

export const MONTH_GEMS = rows(`
January|Garnet|Protection on a journey
February|Amethyst|A clear head
March|Aquamarine|Calm and courage
April|Diamond|Lasting love
May|Emerald|Growth and hope
June|Pearl, moonstone and alexandrite|Purity and change
July|Ruby|Passion and vigour
August|Peridot, spinel and sardonyx|Strength
September|Sapphire|Wisdom and loyalty
October|Opal and tourmaline|Imagination
November|Topaz and citrine|Warmth and plenty
December|Turquoise, tanzanite and zircon|Good luck
`).map(([month, stone, means]) => ({ month, stone, means }));

/** How heavy an astrological gem should be: the usual rule is one ratti for every twelve pounds of body weight. */
export const rattiFor = (kg) => (kg * 2.20462) / 12;
export const RATTI_GRAMS = 0.18125;
export const rattiToCarat = (r) => (r * RATTI_GRAMS) / 0.2;
export const caratToRatti = (c) => (c * 0.2) / RATTI_GRAMS;
export const gemPrice = (carats, perCarat) => trim(carats * perCarat, 2);
