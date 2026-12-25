// The kitchen: what a cup of each ingredient weighs, how long things take to cook, and what to use instead.
import { rows } from "./make.js";

// Weights are grams in one US cup (240 ml), as bakers measure them.
// ingredient | grams in a cup | group | note
export const INGREDIENTS = rows(`
Plain flour|125|Flour|Spoon it in and level it off; scooping packs in up to 20% more
Bread flour|130|Flour|A little heavier than plain flour
Self-raising flour|125|Flour|Already holds its raising agent
Wholemeal flour|120|Flour|Lighter by volume but thirstier
Cake flour|115|Flour|The lightest wheat flour
Semolina|167|Flour|Coarse durum wheat
Cornflour (cornstarch)|120|Flour|Very fine, packs easily
Rice flour|158|Flour|
Almond flour|96|Flour|Ground almonds, very light
Coconut flour|112|Flour|Soaks up far more liquid than wheat flour
Gram flour (besan)|92|Flour|Chickpea flour
Rye flour|102|Flour|
Oat flour|90|Flour|
Caster sugar|200|Sugar|Fine white sugar
Granulated sugar|200|Sugar|
Icing sugar|120|Sugar|Sift it: it clumps
Brown sugar, packed|220|Sugar|Press it into the cup
Demerara sugar|200|Sugar|
Jaggery, grated|190|Sugar|
Honey|340|Sugar|Oil the spoon and it slides off
Maple syrup|322|Sugar|
Golden syrup|340|Sugar|
Molasses|328|Sugar|
Butter|227|Fat|Two US sticks
Margarine|227|Fat|
Ghee|210|Fat|
Lard|205|Fat|
Vegetable oil|218|Fat|
Olive oil|216|Fat|
Coconut oil|218|Fat|Solid below 24°C
Milk|240|Dairy|
Buttermilk|245|Dairy|
Double cream|238|Dairy|
Single cream|240|Dairy|
Yoghurt|245|Dairy|
Curd (dahi)|245|Dairy|
Condensed milk|306|Dairy|
Evaporated milk|252|Dairy|
Sour cream|230|Dairy|
Cream cheese|232|Dairy|
Milk powder|130|Dairy|
Cheddar, grated|113|Cheese|Loosely packed
Parmesan, grated|100|Cheese|Finely grated
Mozzarella, grated|112|Cheese|
Paneer, crumbled|180|Cheese|
Feta, crumbled|150|Cheese|
White rice, raw|185|Grain|Long grain
Basmati rice, raw|180|Grain|
Brown rice, raw|190|Grain|
Arborio rice, raw|200|Grain|
Rolled oats|90|Grain|
Steel-cut oats|160|Grain|
Quinoa, raw|170|Grain|
Couscous, raw|173|Grain|
Pearl barley|200|Grain|
Bulgur wheat|140|Grain|
Poha (flattened rice)|80|Grain|
Breadcrumbs, dry|108|Grain|
Breadcrumbs, fresh|45|Grain|
Panko|50|Grain|
Lentils, red, raw|192|Pulse|Masoor dal
Lentils, green, raw|192|Pulse|
Chickpeas, dried|200|Pulse|
Chickpeas, tinned|164|Pulse|Drained
Kidney beans, dried|184|Pulse|
Black beans, dried|194|Pulse|
Toor dal, raw|200|Pulse|
Moong dal, raw|200|Pulse|
Chana dal, raw|205|Pulse|
Split peas, raw|200|Pulse|
Almonds, whole|143|Nut|
Almonds, ground|96|Nut|
Walnuts, halves|100|Nut|
Cashews, whole|137|Nut|
Pistachios, shelled|123|Nut|
Peanuts|146|Nut|
Pecans, halves|99|Nut|
Hazelnuts|135|Nut|
Pine nuts|135|Nut|
Desiccated coconut|80|Nut|
Coconut, fresh grated|85|Nut|
Sesame seeds|144|Seed|
Sunflower seeds|140|Seed|
Pumpkin seeds|129|Seed|
Chia seeds|170|Seed|
Flaxseeds|168|Seed|
Poppy seeds|145|Seed|
Cocoa powder|85|Baking|Sift it
Chocolate chips|170|Baking|
Dark chocolate, chopped|170|Baking|
Raisins|145|Dried fruit|
Sultanas|145|Dried fruit|
Dates, chopped|147|Dried fruit|
Dried apricots, chopped|130|Dried fruit|
Dried cranberries|120|Dried fruit|
Salt, table|288|Seasoning|Much heavier than flaky salt
Salt, kosher (Diamond)|142|Seasoning|Flakes, so half the weight for the same volume
Salt, sea flakes|120|Seasoning|
Baking powder|230|Seasoning|One teaspoon is 4 g
Bicarbonate of soda|220|Seasoning|One teaspoon is 4.6 g
Yeast, dried|150|Seasoning|One teaspoon is 3 g
Ground cinnamon|132|Spice|
Ground turmeric|145|Spice|
Ground cumin|100|Spice|
Ground coriander|75|Spice|
Garam masala|100|Spice|
Chilli powder|128|Spice|
Black pepper, ground|118|Spice|
Mustard seeds|200|Spice|
Water|240|Liquid|One millilitre is one gram
Stock or broth|240|Liquid|
Tomato passata|245|Liquid|
Coconut milk|240|Liquid|
Soy sauce|255|Liquid|
Vinegar|239|Liquid|
Lemon juice|244|Liquid|
Tomato puree|262|Liquid|
Onion, chopped|160|Vegetable|
Tomato, chopped|180|Vegetable|
Potato, diced|150|Vegetable|
Carrot, grated|110|Vegetable|
Spinach, raw|30|Vegetable|Packs down to almost nothing when cooked
Peas, frozen|145|Vegetable|
Sweetcorn|165|Vegetable|
Cabbage, shredded|70|Vegetable|
Mushrooms, sliced|70|Vegetable|
Bell pepper, chopped|150|Vegetable|
Berries, fresh|150|Fruit|
Banana, mashed|225|Fruit|
Apple, diced|125|Fruit|
Mango, diced|165|Fruit|
`).map(([name, grams, group, note]) => ({ name, grams: Number(grams), group, note }));

// Volume measures and how many millilitres they hold.
export const MEASURES = rows(`
US cup|236.588|The cup in American recipes
Metric cup|250|Australia, New Zealand and most of Europe
Imperial cup|284.131|Old British recipes
Japanese cup|200|Japanese recipes and rice cookers
US tablespoon|14.787|Three teaspoons
Metric tablespoon|15|
Australian tablespoon|20|Four teaspoons, not three
US teaspoon|4.929|
Metric teaspoon|5|
US fluid ounce|29.574|
Imperial fluid ounce|28.413|
US pint|473.176|Sixteen fluid ounces
Imperial pint|568.261|Twenty fluid ounces
US quart|946.353|
Litre|1000|
Millilitre|1|
Indian katori|150|A small steel bowl, roughly two thirds of a cup
`).map(([name, ml, note]) => ({ name, ml: Number(ml), note }));

// Cooking by machine. food | air fryer °C | air fryer minutes | oven °C | oven minutes | pressure cooker minutes | note
export const COOK_TIMES = rows(`
Chicken breast, boneless|190|14|200|22|8|Turn halfway. Cook to 74°C in the middle.
Chicken thighs, bone in|190|22|200|35|10|Skin side up for the last third.
Chicken wings|200|20|220|35||Pat dry for crisp skin.
Chicken drumsticks|190|22|200|35|10|
Whole chicken, 1.5 kg|180|50|190|80|25|Rest for 15 minutes before carving.
Chicken nuggets, frozen|200|10|200|18||Shake the basket halfway.
Fish fillet|180|10|200|15|4|Done when it flakes.
Salmon fillet|180|9|200|14|4|Cook to 52°C for medium.
Prawns|200|6|220|8|1|They turn opaque and curl.
Fish fingers, frozen|200|9|220|15||
Beef steak, 2.5 cm|200|10|230|8||Rest for five minutes.
Beef mince|190|10|200|20|8|
Lamb chops|190|12|220|18|12|
Pork chops|190|14|200|25|10|
Sausages|180|12|200|25||Prick them or they burst.
Bacon|180|8|200|15||
Meatballs|180|12|200|22|8|
Burger patty|190|12|220|15||
Potatoes, whole jacket|200|40|220|75|12|Prick and oil the skin.
Potatoes, chips|200|18|220|30||Soak, dry, then oil.
Potatoes, roast|200|25|220|45|6|Parboil first for a fluffy inside.
Potato wedges|200|20|220|35||
Frozen chips|200|15|220|25||
Sweet potato, whole|190|35|200|50|12|
Sweet potato fries|190|16|220|25||
Cauliflower florets|190|14|220|25|2|
Broccoli florets|190|8|220|18|1|
Brussels sprouts|190|14|220|25|2|
Carrots, chunks|190|16|200|30|3|
Courgette slices|190|10|220|20|2|
Aubergine slices|190|14|220|25|4|
Mushrooms|190|10|220|18|2|
Asparagus|190|8|220|14|1|
Green beans|190|10|220|18|2|
Bell peppers|190|12|220|20|2|
Onions, wedges|180|15|200|30|3|
Corn on the cob|190|14|220|25|3|
Paneer cubes|190|10|220|18||Marinate first; it has little flavour of its own.
Tofu cubes|190|14|220|25||Press out the water first.
Halloumi slices|190|8|220|15||
Samosa, frozen|180|12|200|20||
Spring rolls, frozen|190|10|200|18||
Pizza, frozen|180|10|220|14||
Garlic bread|180|6|200|12||
Naan|180|4|250|6||
Bread rolls|160|8|200|12||
Cookies|160|8|180|12||
Brownies|160|20|180|30||
Cupcakes|160|12|180|18||
Eggs, hard boiled|130|15|||5|In the air fryer, cook them in the shell. Under pressure, 5 minutes then cold water.
Eggs, soft boiled|||||3|Three minutes under pressure, then straight into cold water.
Rice, white|||||4|One part rice to one part water under pressure.
Rice, brown|||||22|Three parts water to two of rice.
Pasta|||||half the packet time|Use just enough water to cover the pasta.
Chickpeas, soaked|||||15|
Chickpeas, unsoaked|||||45|
Kidney beans, soaked|||||12|Boil hard for 10 minutes first.
Lentils, red|||||5|
Toor dal|||||12|
Rajma, soaked|||||20|
Beef stew|||||35|
Chicken curry|||||8|
Bone broth|||||120|
Beetroot, whole|190|35|200|60|15|
Pumpkin, chunks|190|20|200|35|5|
`).map(([food, airTemp, airMin, ovenTemp, ovenMin, pressureMin, note]) => ({ food, airTemp, airMin, ovenTemp, ovenMin, pressureMin, note }));

// What to use when you have run out. ingredient | amount | instead use
export const SUBSTITUTES = rows(`
Buttermilk|1 cup|1 cup milk with 1 tablespoon lemon juice or vinegar, left for 10 minutes
Self-raising flour|1 cup|1 cup plain flour with 1½ teaspoons baking powder and ¼ teaspoon salt
Baking powder|1 teaspoon|¼ teaspoon bicarbonate of soda with ½ teaspoon cream of tartar
Bicarbonate of soda|1 teaspoon|3 teaspoons baking powder, and cut the acid in the recipe
Egg (in baking)|1 egg|1 tablespoon ground flaxseed in 3 tablespoons water, left for 10 minutes
Egg (for binding)|1 egg|¼ cup mashed banana, or 3 tablespoons apple sauce
Butter (in baking)|1 cup|1 cup margarine, or ¾ cup oil
Double cream|1 cup|¾ cup milk with ⅓ cup melted butter, for cooking but not whipping
Sour cream|1 cup|1 cup plain yoghurt
Cream cheese|1 cup|1 cup hung curd, drained overnight
Milk|1 cup|½ cup evaporated milk with ½ cup water, or any plant milk
Condensed milk|1 cup|1 cup milk powder with ½ cup sugar and ¼ cup hot water, blended
Caster sugar|1 cup|1 cup granulated sugar blitzed for a few seconds
Brown sugar|1 cup|1 cup white sugar with 1 tablespoon molasses
Icing sugar|1 cup|1 cup granulated sugar with 1 teaspoon cornflour, ground fine
Honey|1 cup|1¼ cup sugar with ¼ cup extra liquid
Golden syrup|1 cup|1 cup honey, or 1 cup sugar dissolved in ¼ cup water
Cornflour (for thickening)|1 tablespoon|2 tablespoons plain flour
Breadcrumbs|1 cup|1 cup crushed cornflakes, oats or crackers
Yeast, fresh|1 cake|1 packet (7 g) dried yeast
Lemon juice|1 tablespoon|1 tablespoon vinegar, or ½ tablespoon citric acid solution
Vinegar|1 tablespoon|1 tablespoon lemon juice
Wine (in cooking)|1 cup|1 cup stock with 1 tablespoon vinegar
Tomato passata|1 cup|½ cup tomato puree with ½ cup water
Tomato puree|1 tablespoon|1 tablespoon ketchup, with less sugar elsewhere
Garam masala|1 teaspoon|½ teaspoon cumin, ¼ teaspoon coriander, ¼ teaspoon mixed cinnamon, clove and cardamom
Garlic, fresh|1 clove|⅛ teaspoon garlic powder
Ginger, fresh|1 teaspoon grated|¼ teaspoon ground ginger
Ghee|1 cup|1 cup clarified butter, or 1 cup oil for frying
Paneer|200 g|200 g firm tofu, pressed
Coconut milk|1 cup|1 cup milk with 2 tablespoons desiccated coconut, warmed and strained
Mascarpone|1 cup|¾ cup cream cheese with ¼ cup double cream
Ricotta|1 cup|1 cup crumbled paneer, blitzed with a little milk
Caster sugar (for caramel)|1 cup|1 cup jaggery, which gives a darker, smokier caramel
Vanilla extract|1 teaspoon|1 teaspoon vanilla essence, or the seeds of ¼ pod
Cream of tartar|1 teaspoon|1 teaspoon lemon juice or white vinegar
Cake flour|1 cup|1 cup plain flour less 2 tablespoons, plus 2 tablespoons cornflour
Bread flour|1 cup|1 cup plain flour with 1 teaspoon vital wheat gluten
Buttermilk powder|1 tablespoon|1 tablespoon milk powder with ⅛ teaspoon cream of tartar
Evaporated milk|1 cup|1 cup milk simmered down to half, then made back up
`).map(([name, amount, instead]) => ({ name, amount, instead }));

export const TIN_SIZES = rows(`
Round 15 cm (6 in)|15|round|Serves 6 to 8
Round 18 cm (7 in)|18|round|Serves 8 to 10
Round 20 cm (8 in)|20|round|Serves 10 to 12
Round 23 cm (9 in)|23|round|Serves 12 to 16
Round 25 cm (10 in)|25|round|Serves 16 to 20
Round 30 cm (12 in)|30|round|Serves 25 to 30
Square 15 cm (6 in)|15|square|
Square 20 cm (8 in)|20|square|
Square 23 cm (9 in)|23|square|
Loaf tin 2 lb|21|loaf|21 × 11 cm
Loaf tin 1 lb|16|loaf|16 × 9 cm
Bundt tin 24 cm|24|bundt|Holds about 10 cups
Swiss roll tin|33|tray|33 × 23 cm
Muffin tin, 12 holes|7|muffin|Each hole holds about 80 ml
`).map(([name, cm, shape, note]) => ({ name, cm: Number(cm), shape, note }));
