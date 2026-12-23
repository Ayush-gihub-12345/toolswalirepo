// The 118 elements. One line each: symbol | group | period | block | family | electrons | electronegativity (Pauling) |
// density in g/cm3 | melting point in K | boiling point in K | covalent radius in pm | first ionization energy in eV |
// year of discovery (empty = known since old times) | usual oxidation states | 1 if radioactive | what it is used for.
// Numbers from the mendeleev project (MIT licence, github.com/lmmentel/mendeleev). Names and atomic weights are in chem.js.
export const ELEMENT_ROWS = `
H|1|1|s|n|1s|2.2|8.2e-05|13.99|20.271|31|13.6|1766|+1,−1||Fuel for stars and rockets, and part of water and every living thing.
He|18|1|s|g|1s2||0.000164||4.222|28|24.59|1868|||Balloons, deep diving gas and cooling the magnets of MRI scanners.
Li|1|2|s|a|[He] 2s|0.98|0.534|453.65|1615.15|128|5.392|1817|+1||Rechargeable batteries, light alloys and medicine for mood.
Be|2|2|s|e|[He] 2s2|1.57|1.85|1560.15|2741.15|96|9.323|1798|+2||Light, stiff parts for satellites and windows for X-rays.
B|13|2|p|m|[He] 2s2 2p|2.04|2.34|2350.15|4273.15|84|8.298|1808|+3||Heat-proof glass, detergents and plant food.
C|14|2|p|n|[He] 2s2 2p2|2.55|2.2||4098.15|73|11.26||+4,−4||Life itself, plus diamonds, pencils, steel and fuels.
N|15|2|p|n|[He] 2s2 2p3|3.04|0.001145|63.15|77.355|71|14.53|1772|+5,+3,−3||Most of the air, fertiliser and keeping food fresh.
O|16|2|p|n|[He] 2s2 2p4|3.44|0.001308|54.36|90.188|66|13.62|1774|−2||Breathing, burning, steel making and hospitals.
F|17|2|p|h|[He] 2s2 2p5|3.98|0.001553|53.48|85.04|57|17.42|1886|−1||Toothpaste, non-stick pans and refrigerants.
Ne|18|2|p|g|[He] 2s2 2p6||0.000825|24.56|27.104|58|21.56|1898|||Bright red-orange signs and lasers.
Na|1|3|s|a|[Ne] 3s|0.93|0.97|370.944|1156.09|166|5.139|1807|+1||Table salt, street lamps and nerve signals.
Mg|2|3|s|e|[Ne] 3s2|1.31|1.74|923.15|1363.15|141|7.646|1755|+2||Light car parts, fireworks and the green of leaves.
Al|13|3|p|p|[Ne] 3s2 3p|1.61|2.7|933.473|2792.15|121|5.986|1825|+3||Cans, foil, aircraft and window frames.
Si|14|3|p|m|[Ne] 3s2 3p2|1.9|2.33|1687.15|3538.15|111|8.152|1824|+4,−4||Computer chips, solar cells, glass and sand.
P|15|3|p|n|[Ne] 3s2 3p3|2.19|1.823|317.3|553.65|107|10.49|1669|+5,+3,−3||Fertiliser, matches, bones and DNA.
S|16|3|p|n|[Ne] 3s2 3p4|2.58|2.07|388.36|717.76|105|10.36||+6,+4,+2,−2||Sulfuric acid, rubber tyres and gunpowder.
Cl|17|3|p|h|[Ne] 3s2 3p5|3.16|0.002898|171.65|239.11|102|12.97|1774|+7,+5,+3,+1,−1||Clean water, bleach and PVC plastic.
Ar|18|3|p|g|[Ne] 3s2 3p6||0.001633|83.81|87.302|106|15.76|1894|||Welding, light bulbs and double glazing.
K|1|4|s|a|[Ar] 4s|0.82|0.89|336.65|1032.15|203|4.341|1807|+1||Plant food, soap and healthy muscles.
Ca|2|4|s|e|[Ar] 4s2|1|1.54|1115.15|1757.15|176|6.113|1808|+2||Bones, teeth, chalk, cement and milk.
Sc|3|4|d|t|[Ar] 3d 4s2|1.36|2.99|1814.15|3109.15|170|6.561|1879|+3||Light, strong alloys for bikes and aircraft.
Ti|4|4|d|t|[Ar] 3d2 4s2|1.54|4.506|1943.15|3560.15|160|6.828|1791|+4||Joint implants, aircraft and white paint.
V|5|4|d|t|[Ar] 3d3 4s2|1.63|6|2183.15|3680.15|153|6.746|1801|+5||Tough steel for tools and springs.
Cr|6|4|d|t|[Ar] 3d5 4s|1.66|7.15|2180.15|2944.15|139|6.767|1797|+6,+3||Shiny plating, stainless steel and pigments.
Mn|7|4|d|t|[Ar] 3d5 4s2|1.55|7.3|1519.15|2334.15|150|7.434|1774|+7,+4,+2||Hard steel, batteries and drink cans.
Fe|8|4|d|t|[Ar] 3d6 4s2|1.83|7.87|1811.15|3134.15|142|7.902||+3,+2||Steel, magnets and the red of blood.
Co|9|4|d|t|[Ar] 3d7 4s2|1.88|8.86|1768.15|3200.15|138|7.881|1735|+3,+2||Battery cathodes, blue glass and strong magnets.
Ni|10|4|d|t|[Ar] 3d8 4s2|1.91|8.9|1728.15|3186.15|124|7.64|1751|+2||Coins, stainless steel and batteries.
Cu|11|4|d|t|[Ar] 3d10 4s|1.9|8.96|1357.77|2833.15|132|7.726||+2,+1||Wires, pipes, coins and motors.
Zn|12|4|d|t|[Ar] 3d10 4s2|1.65|7.134|692.677|1180.15|122|9.394|1746|+2||Rust-proof coatings, brass and sun cream.
Ga|13|4|p|p|[Ar] 3d10 4s2 4p|1.81|5.91|302.915|2502.15|122|5.999|1875|+3||LEDs, fast chips and thermometers. It melts in your hand.
Ge|14|4|p|m|[Ar] 3d10 4s2 4p2|2.01|5.323|1211.4|3106.15|120|7.899|1886|+4,+2,−4||Fibre optics, infrared lenses and chips.
As|15|4|p|m|[Ar] 3d10 4s2 4p3|2.18|5.75||889.15|119|9.789||+5,+3,−3||Wood preservatives in the past, and fast chips. Poisonous.
Se|16|4|p|n|[Ar] 3d10 4s2 4p4|2.55|4.809|494|958|120|9.752|1818|+6,+4,+2,−2||Glass, solar cells and a trace that the body needs.
Br|17|4|p|h|[Ar] 3d10 4s2 4p5|2.96|3.103|265.95|331.95|120|11.81|1826|+5,+3,+1,−1||Flame retardants, and medicines in the past. A brown liquid.
Kr|18|4|p|g|[Ar] 3d10 4s2 4p6||0.003425|115.78|119.735|116|14|1898|+2||Bright flash lamps and window insulation.
Rb|1|5|s|a|[Kr] 5s|0.82|1.53|312.45|961.15|220|4.177|1861|+1||Atomic clocks and purple fireworks.
Sr|2|5|s|e|[Kr] 5s2|0.95|2.64|1050.15|1650.15|195|5.695|1787|+2||Red fireworks and flares.
Y|3|5|d|t|[Kr] 4d 5s2|1.22|4.47|1795.15|3618.15|190|6.217|1794|+3||White LEDs, lasers and superconductors.
Zr|4|5|d|t|[Kr] 4d2 5s2|1.33|6.52|2127.15|4679.15|175|6.634|1789|+4||Nuclear fuel rods and false diamonds.
Nb|5|5|d|t|[Kr] 4d4 5s|1.6|8.57|2750.15|5014.15|164|6.759|1801|+5||Steel for pipelines and magnets for scanners.
Mo|6|5|d|t|[Kr] 4d5 5s|2.16|10.2|2895.15|4912.15|154|7.092|1778|+6,+4||Heat-proof steel and lubricants.
Tc|7|5|d|t|[Kr] 4d5 5s2|2.1|11|2430.15|4535.15|147|7.119|1937|+7,+4|1|Medical scans. The first element made by people.
Ru|8|5|d|t|[Kr] 4d7 5s|2.2|12.1|2606.15|4420.15|146|7.361|1844|+4,+3||Hard contacts and catalysts.
Rh|9|5|d|t|[Kr] 4d8 5s|2.28|12.4|2236.15|3968.15|142|7.459|1804|+3||Catalytic converters and shiny plating.
Pd|10|5|d|t|[Kr] 4d10|2.2|12|1827.95|3236.15|139|8.337|1802|+4,+2||Catalytic converters, jewellery and electronics.
Ag|11|5|d|t|[Kr] 4d10 5s|1.93|10.5|1234.93|2435.15|145|7.576||+1||Jewellery, solar panels, mirrors and coins.
Cd|12|5|d|t|[Kr] 4d10 5s2|1.69|8.69|594.219|1040.15|144|8.994|1817|+2||Older rechargeable batteries and yellow pigments. Poisonous.
In|13|5|p|p|[Kr] 4d10 5s2 5p|1.78|7.31|429.748|2300.15|142|5.786|1863|+3||Touch screens and solders.
Sn|14|5|p|p|[Kr] 4d10 5s2 5p2|1.96|7.287|505.08|2875|139|7.344||+4,+2,−4||Tin cans, solder and bronze.
Sb|15|5|p|m|[Kr] 4d10 5s2 5p3|2.05|6.68|903.778|1860.15|139|8.608||+5,+3,−3||Flame retardants and lead alloys.
Te|16|5|p|m|[Kr] 4d10 5s2 5p4|2.1|6.232|722.66|1261.15|138|9.01|1782|+6,+4,+2,−2||Solar panels and coolers without moving parts.
I|17|5|p|h|[Kr] 4d10 5s2 5p5|2.66|4.933|386.85|457.55|139|10.45|1811|+7,+5,+3,+1,−1||Healthy thyroids, wound cleaning and X-ray dyes.
Xe|18|5|p|g|[Kr] 4d10 5s2 5p6|2.6|0.005366|161.4|165.051|140|12.13|1898|+6,+4,+2||Car headlights, anaesthesia and ion engines.
Cs|1|6|s|a|[Xe] 6s|0.79|1.873|301.65|944.15|244|3.894|1860|+1||The atomic clocks that define the second.
Ba|2|6|s|e|[Xe] 6s2|0.89|3.62|1000.15|2118.15|215|5.212|1808|+2||X-ray meals, green fireworks and drilling mud.
La|3|6|d|l|[Xe] 5d 6s2|1.1|6.15|1193.15|3737.15|207|5.577|1839|+3||Camera lenses and hybrid car batteries.
Ce||6|f|l|[Xe] 4f 5d 6s2|1.12|6.77|1072.15|3716.15|204|5.539|1803|+4,+3||Lighter flints and self-cleaning ovens.
Pr||6|f|l|[Xe] 4f3 6s2|1.13|6.773|1204.15|3793.15|203|5.47|1885|+3||Strong magnets and yellow glass for welders.
Nd||6|f|l|[Xe] 4f4 6s2|1.14|7.01|1289.15|3347.15|201|5.525|1885|+3||The strongest common magnets, in motors and headphones.
Pm||6|f|l|[Xe] 4f5 6s2||7.26|1315.15||199|5.582|1945|+3|1|Glow paint and tiny nuclear batteries.
Sm||6|f|l|[Xe] 4f6 6s2|1.17|7.52|1345.15|2067.15|198|5.644|1879|+3||Magnets that work when hot, and cancer care.
Eu||6|f|l|[Xe] 4f7 6s2||5.24|1095.15|1802.15|198|5.67|1896|+3,+2||Red and blue in screens, and safe banknotes.
Gd||6|f|l|[Xe] 4f7 5d 6s2|1.2|7.9|1586.15|3546.15|196|6.15|1880|+3||Contrast for MRI scans and reactor control.
Tb||6|f|l|[Xe] 4f9 6s2||8.23|1632.15|3503.15|194|5.864|1843|+3||Green light in screens and lamps.
Dy||6|f|l|[Xe] 4f10 6s2|1.22|8.55|1685.15|2840.15|192|5.939|1886|+3||Magnets for wind turbines and electric cars.
Ho||6|f|l|[Xe] 4f11 6s2|1.23|8.8|1745.15|2973.15|192|6.021|1878|+3||Medical lasers and very strong magnets.
Er||6|f|l|[Xe] 4f12 6s2|1.24|9.07|1802.15|3141.15|189|6.108|1843|+3||Pink glass and signal boosters in fibre optics.
Tm||6|f|l|[Xe] 4f13 6s2|1.25|9.321|1818.15|2223.15|190|6.184|1879|+3||Portable X-ray machines and lasers.
Yb||6|f|l|[Xe] 4f14 6s2||6.9|1097.15|1469.15|187|6.254|1878|+3||Lasers, steel and very exact clocks.
Lu||6|f|l|[Xe] 4f14 5d 6s2|1|9.84|1936.15|3675.15|187|5.426|1907|+3||PET scanners and oil refining.
Hf|4|6|d|t|[Xe] 4f14 5d2 6s2|1.3|13.3|2506.15|4873.15|175|6.825|1923|+4||Reactor control rods and chip insulation.
Ta|5|6|d|t|[Xe] 4f14 5d3 6s2|1.5|16.4|3290.15|5728.15|170|7.55|1802|+5||Tiny phone capacitors and implants.
W|6|6|d|t|[Xe] 4f14 5d4 6s2|1.7|19.3|3687.15|5828.15|162|7.864|1783|+6,+4||Bulb filaments, drill tips and heavy weights. The highest melting point of all metals.
Re|7|6|d|t|[Xe] 4f14 5d5 6s2|1.9|20.8|3458.15|5863.15|151|7.834|1925|+4||Jet engine blades and fuel refining.
Os|8|6|d|t|[Xe] 4f14 5d6 6s2|2.2|22.59|3306.15|5281.15|144|8.438|1803|+4||Pen tips and hard contacts. The densest element.
Ir|9|6|d|t|[Xe] 4f14 5d7 6s2|2.2|22.56|2719.15|4701.15|141|8.967|1803|+4,+3||Spark plugs and crucibles. It hardly ever corrodes.
Pt|10|6|d|t|[Xe] 4f14 5d9 6s|2.2|21.5|2041.35|4098.15|136|8.959|1748|+4,+2||Catalytic converters, jewellery and cancer drugs.
Au|11|6|d|t|[Xe] 4f14 5d10 6s|2.4|19.3|1337.33|3109.15|136|9.226||+3,+1||Jewellery, money reserves and electronic contacts.
Hg|12|6|d|t|[Xe] 4f14 5d10 6s2|1.9|13.53|234.321|629.769|132|10.44||+2,+1||Old thermometers and lamps. Liquid at room temperature and poisonous.
Tl|13|6|p|p|[Xe] 4f14 5d10 6s2 6p|1.8|11.8|577.15|1746.15|145|6.108|1861|+3,+1||Infrared lenses and heart scans. Very poisonous.
Pb|14|6|p|p|[Xe] 4f14 5d10 6s2 6p2|1.8|11.3|600.612|2022.15|146|7.417||+4,+2||Car batteries, X-ray shields and weights. Poisonous.
Bi|15|6|p|p|[Xe] 4f14 5d10 6s2 6p3|1.9|9.79|544.552|1837.15|148|7.286|1753|+3||Stomach medicine and solder without lead.
Po|16|6|p|p|[Xe] 4f14 5d10 6s2 6p4|2|9.2|527.15|1235.15|140|8.418|1898|+4,+2,−2|1|Static removers and heat for space probes. Very radioactive.
At|17|6|p|h|[Xe] 4f14 5d10 6s2 6p5|2.2||575.15||150|9.318|1940|+1,−1|1|Tests for cancer treatment. One of the rarest things on Earth.
Rn|18|6|p|g|[Xe] 4f14 5d10 6s2 6p6||0.009074|202.15|211.45|150|10.75|1899||1|Once used against cancer. It gathers in cellars, so homes are tested for it.
Fr|1|7|s|a|[Rn] 7s|0.7|1.87|300||260|4.073|1939|+1|1|Research only. It is gone within minutes.
Ra|2|7|s|e|[Rn] 7s2|0.9|5|969.15||221|5.278|1898|+2|1|Glowing watch dials long ago. Now a few cancer treatments.
Ac|3|7|d|c|[Rn] 6d 7s2|1.1|10|1323.15|3473.15|215|5.38|1899|+3|1|Targeted cancer treatment and neutron sources.
Th||7|f|c|[Rn] 6d2 7s2|1.3|11.7|2023.15|5058.15|206|6.307|1828|+4|1|Gas lamp mantles and possible reactor fuel.
Pa||7|f|c|[Rn] 5f2 6d 7s2|1.5|15.4|1845.15||200|5.89|1913|+5|1|Research only. Rare, poisonous and radioactive.
U||7|f|c|[Rn] 5f3 6d 7s2|1.7|19.1|1408.15|4404.15|196|6.194|1789|+6|1|Fuel for nuclear power plants.
Np||7|f|c|[Rn] 5f4 6d 7s2|1.3|20.2|917.15||190|6.266|1940|+5|1|Making plutonium for space batteries.
Pu||7|f|c|[Rn] 5f6 7s2|1.3|19.7|913.15|3501.15|187|6.026|1940|+4|1|Power for space probes, and nuclear weapons.
Am||7|f|c|[Rn] 5f7 7s2||12|1449.15||180|5.974|1944|+3|1|Smoke detectors.
Cm||7|f|c|[Rn] 5f7 6d 7s2||13.51|1618.15||169|5.992|1944|+3|1|Rock analysers on Mars rovers.
Bk||7|f|c|[Rn] 5f9 7s2||14.78|1259.15|||6.198|1949|+3|1|Making heavier elements.
Cf||7|f|c|[Rn] 5f10 7s2||15.1|1173.15|||6.282|1950|+3|1|Starting up reactors and finding oil and metals.
Es||7|f|c|[Rn] 5f11 7s2||8.84|1133.15|||6.368|1952|+3|1|Research only. First seen in the ash of a bomb test.
Fm||7|f|c|[Rn] 5f12 7s2||||||6.5|1952|+3|1|Research only.
Md||7|f|c|[Rn] 5f13 7s2||||||6.58|1955|+3|1|Research only. Named for the maker of the periodic table.
No||7|f|c|[Rn] 5f14 7s2||||||6.626|1957|+3|1|Research only.
Lr||7|f|c|[Rn] 5f14 7s2 7p||||||4.96|1961|+3|1|Research only.
Rf|4|7|d|t|[Rn] 5f14 6d2 7s2||||||6.02|1964|+4|1|Research only. A few atoms at a time are made, and they soon decay.
Db|5|7|d|t|[Rn] 5f14 6d3 7s2||||||6.8|1968||1|Research only. A few atoms at a time are made, and they soon decay.
Sg|6|7|d|t|[Rn] 5f14 6d4 7s2||||||7.8|1974||1|Research only. A few atoms at a time are made, and they soon decay.
Bh|7|7|d|t|[Rn] 5f14 6d5 7s2||||||7.7|1981||1|Research only. A few atoms at a time are made, and they soon decay.
Hs|8|7|d|t|[Rn] 5f14 6d6 7s2||||||7.6|1984||1|Research only. A few atoms at a time are made, and they soon decay.
Mt|9|7|d|u|[Rn] 5f14 6d7 7s2|||||||1982||1|Research only. A few atoms at a time are made, and they soon decay.
Ds|10|7|d|u|[Rn] 5f14 6d9 7s|||||||1994||1|Research only. A few atoms at a time are made, and they soon decay.
Rg|11|7|d|u|[Rn] 5f14 6d10 7s|||||||1994||1|Research only. A few atoms at a time are made, and they soon decay.
Cn|12|7|d|u|[Rn] 5f14 6d10 7s2|||||||1996||1|Research only. A few atoms at a time are made, and they soon decay.
Nh|13|7|p|u|[Rn] 5f14 6d10 7s2 7p|||||||2004||1|Research only. A few atoms at a time are made, and they soon decay.
Fl|14|7|p|u|[Rn] 5f14 6d10 7s2 7p2|||||||1999||1|Research only. A few atoms at a time are made, and they soon decay.
Mc|15|7|p|u|[Rn] 5f14 6d10 7s2 7p3|||||||2003||1|Research only. A few atoms at a time are made, and they soon decay.
Lv|16|7|p|u|[Rn] 5f14 6d10 7s2 7p4|||||||2000||1|Research only. A few atoms at a time are made, and they soon decay.
Ts|17|7|p|u|[Rn] 5f14 6d10 7s2 7p5|||||||2010||1|Research only. A few atoms at a time are made, and they soon decay.
Og|18|7|p|u|[Rn] 5f14 6d10 7s2 7p6|||||||2002||1|Research only. A few atoms at a time are made, and they soon decay.
`.trim().split("\n");
