/*
 * Which photo each food shows. The photos themselves are listed in data/photos.json.
 *
 * One rule per line, by food category:  photo | pattern of the food name
 * The first rule that matches wins, so narrow rules stand above wide ones.
 * A leading ~ means there is no free photo of exactly this food, so the photo shows the closest one.
 */
const TEXT = `
# Drinks
~acerola | ^Acerola
~almond-milk | ^Almond milk
juice-apple | ^Apple juice
~peach-juice | ^(Apricot|Peach|Pear) nectar
coffee-arabic | ^Arabic coffee
~smoothie-green | ^Avocado milkshake
~pink-shake | ^Banana milkshake
tea-black | ^(Black tea|Tea with sugar|Turkish tea)
~juice-red | ^(Blackberry|Cranberry|Pomegranate|Prune) juice
juice-carrot | ^Carrot juice
tea-chamomile | ^Chamomile
coconut-water | ^Coconut water
coffee-milk | ^(Coffee with milk|Latte)
coffee-black | ^(Coffee, black|Instant coffee)
~chocolate-shake | ^Date milkshake
~mango-lassi | ^Golden milk
~juice-grape | ^(Grape juice|Jallab)
~juice-watermelon | ^Grapefruit juice
smoothie-green | ^Green smoothie
tea-green | ^Green tea
herbal-tea | ^(Herbal|Hibiscus)
hot-chocolate | ^Hot chocolate
iced-coffee | ^Iced coffee
tea-milk | ^(Karak|Masala chai|Milky tea|Teh tarik)
~pink-shake | ^(Kashmiri pink tea|Rose milk)
buttermilk | ^Laban
lassi | ^Lassi
lemonade | ^(Lemonade|Lime water)
mango-lassi | ^Mango lassi
juice-mango | ^Mango nectar
~matcha-latte | ^Matcha
bubble-tea | ^Milk tea
tea-mint | ^Mint tea
~tea-black | ^Oolong
juice-orange | ^(Orange|Tangerine) juice
~juice-mango | ^Passion-fruit juice
~juice-pineapple | ^Pineapple juice
pineapple | ^Pineapple
~almond-milk | ^Rice milk
~coconut-milk | ^Soursop
smoothie-berry | ^Strawberry smoothie
~iced-coffee | ^Tamarind
tangerine | ^Tangerines
juice-tomato | ^Tomato juice
tomato | ^Tomatoes
water | ^Water$
~juice-watermelon | ^Watermelon

# Fruit
~apple-sauce | ^Apple sauce
~dried-apricots | ^(Apples|Peaches|Pears), dried
apple-green | (Granny Smith|golden delicious)
apple | ^Apples
dried-apricots | ^Apricots, dried
apricot | ^Apricots
acerola | ^Acerola
grapes-green | (American type|Muscadine) grapes
asian-pear | ^Asian
avocado | ^Avocado
banana | ^Banana
blackberry | ^(Blackberr|Loganberr)
blueberry | ^Blueberr
breadfruit | ^Breadfruit
cantaloupe | ^(Cantaloupe|Melon balls)
star-fruit | ^Carambola
~plum | ^(Carissa|Java-plum)
honeydew | ^(Casaba|Honeydew)
cherimoya | ^Cherimoya
tangerine | ^(Clementines|Tangerines)
~apple | ^Crabapples
~jam | relish
cranberry | ^Cranberries
custard-apple | ^(Custard-apple|Sugar-apples)
dates | dates$
durian | ^Durian
elderberry | ^Elderberr
blackcurrant | black currants
feijoa | ^Feijoa
fig-dried | ^Figs, dried
fig | ^Figs
~goji | ^Goji
golden-raisins | ^Golden
~black-raisins | ^Zante
raisins | raisins
gooseberry | ^Gooseberr
grapefruit | ^Grapefruit
physalis | ^Groundcherr
~apple-sauce | ^Guava sauce
guava | (G|g)uavas
horned-melon | ^Horned
jackfruit | ^Jackfruit
~jujube | ^Jujube
kiwi | ^Kiwi
kumquat | ^Kumquat
lemon | ^Lemon
lime | ^Limes?\\b
~raisins | ^(Longans|Lychees), dried
~longan | ^Longans
loquat | ^Loquat
lychee | ^Lychees
sapote | ^(Mammy|Sapote)
mango | ^Mango
mulberry | ^Mulberr
~cherry-tomato | ^Nance
olives-black | ^Olives, black
olives | ^Olives
orange | (orange|Orange)s?\\b
papaya | ^Papaya
passion-fruit | ^Passion
peach | ^Peach
pear | ^Pears
~dried-apricots | ^Persimmons.*dried
persimmon | ^Persimmon
pineapple | ^Pineapple
surinam-cherry | ^Pitanga
fried-plantain | ^Plantains, green, fried
plantain-cooked | ^Plantains, cooked
plantain | ^Plantains
plum | ^Plums
pomegranate | ^Pomegranate
pomelo | ^Pomelo
prickly-pear | ^Prickly
prunes | ^Prune
quince | ^Quince
raspberry | ^Raspberr
redcurrant | white currants
grapes | ^Red or green grapes
rhubarb | ^Rhubarb
rose-apple | ^Rose-apples
~cranberry | ^Roselle
sapodilla | ^Sapodilla
cherry | cherries
soursop | ^Soursop
strawberry | ^Strawberr
tamarind | ^Tamarind
watermelon | ^Watermelon

# Vegetables
acorn-squash | ^Acorn squash
alfalfa-sprouts | ^(Alfalfa|Radish) seeds
~leaf-greens-cooked | ^(Amaranth|Borage|Chrysanthemum|Cowpea leaves|Dandelion|Mustard spinach|New Zealand|Pumpkin leaves|Taro leaves|Bitter gourd leaves|Sweet potato leaves|Tree fern|Purslane).*(boiled|steamed|cooked)
~leaf-greens | ^(Amaranth|Bitter gourd leaves|Borage|Chicory greens|Chrysanthemum|Cowpea leaves|Dandelion|Epazote|Mustard spinach|Pumpkin leaves|Sweet potato leaves|Winged bean leaves)
dried-chilli | ^(Ancho|Pasilla|Hot chilli pepper, dried)
~jicama | ^(Arrowhead|Waterchestnuts)
~jerusalem-artichoke | ^Arrowroot
artichoke | ^Artichoke
asparagus | ^Asparagus
aubergine | ^Aubergine
bamboo-shoots | ^Bamboo
~pepper-yellow | ^(Banana pepper|Hungarian)
greens-cooked | ^(Beet greens|Kale|Scotch kale|Turnip greens|Spinach),.*boiled
beet-greens | ^Beet greens
beetroot | ^Beets
bitter-gourd | ^Bitter gourd
black-eyed-peas | ^Black-eyed
bottle-gourd | ^Bottle gourd
broad-beans | ^(Broad|Fava) beans
~broccolini | ^Broccoli raab
greens-braised | ^Water spinach, boiled
~leaf-greens-cooked | ^(Broccoli, Chinese, cooked|Malabar spinach, cooked)
~collards | ^Broccoli, (Chinese|leaves)
broccoli | ^Broccoli
mushroom-brown | ^(Brown|Portabella) mushrooms
brussels-sprouts | ^Brussels
~parsnip | ^(Burdock|Salsify|Chicory roots)
~celery | ^(Butterbur|Cardoon|Celtuce|Taro shoots)
lettuce | ^(Butterhead|Green leaf) lettuce
butternut-squash | ^Butternut
cabbage | ^Cabbage
carrot | ^Carrots
cassava | ^Cassava
cauliflower | ^Cauliflower
celeriac | ^Celeriac
~dried-fenugreek-leaf | ^Celery flakes
celery | ^Celery
chanterelle | ^Chanterelle
chard | ^Chard
chayote | ^Chayote
endive | ^(Chicory, witloof|Endive)
~jalapeno | ^(Chili peppers, green|Serrano|Hot pickled)
napa-cabbage | ^(Chinese leaf|Napa)
chives | ^Chives
coriander-leaf | ^Coriander
~watercress | ^(Cornsalad|Cress)
romaine | ^Cos
courgette | ^Courgette
yardlong-beans | ^(Cowpea pods|Yardlong)
cucumber | ^Cucumber
~drumstick | ^Drumstick
edamame | ^(Edamame|Soybeans, green)
enoki | ^Enoki
fennel | ^Fennel
fiddlehead | ^Fiddlehead
garlic | ^Garlic
ginger | ^Ginger
vine-leaves | ^Grape leaves
green-beans | ^Green beans
peas | ^(Green peas|Peas and)
~green-beans | ^(Hyacinth|Sesbania)
~peas | ^Pigeon peas
~pickles | ^(Hawaiian|Japanese style cabbage)
pickles | ^Pickles
hearts-of-palm | ^Hearts
jalapeno | ^(Jalapeno|Hot chilli pepper, green)
chilli | ^Hot chilli pepper
~butternut-squash | ^Hubbard
iceberg-lettuce | ^Iceberg
jerusalem-artichoke | ^Jerusalem
~soup-molokhia | ^Jute leaves.*boiled
~spinach | ^(Jute leaves|Water spinach)
kale | ^(Kale|Scotch kale)
~kelp | ^Kelp
~seaweed | ^(Nori|Spirulina)
~alfalfa-sprouts | ^(Kidney|Lentils|Navy|Peas|Pinto|Soybeans).*sprouted
~alfalfa-sprouts | sprouted
kohlrabi | ^Kohlrabi
leek | ^Leeks
~lemongrass | ^Lemon grass
lima-beans | ^Lima
lotus-root | ^Lotus
~luffa | ^Luffa
maitake | ^Maitake
~malabar-spinach | ^Malabar
mangetout | ^Mangetout
morel | ^Morel
~yam | ^(Mountain yam|Yam,)
~yam | ^(Winged bean tuber|Yautia)
mushroom-white | ^(Mushrooms|White mushrooms)
~mushroom-white | ^Straw mushrooms
mustard-greens-cooked | ^Mustard greens.*boiled
mustard-greens | ^Mustard greens
nopales | ^Nopales
okra | ^Okra
spring-onion | ^(Spring onion|Welsh)
red-onion | ^Onions, raw
onion | ^(Onions|Sweet onions|Yellow onions)
oyster-mushroom | ^Oyster
pak-choi | ^Pak choi
parsley | ^Parsley
parsnip | ^Parsnip
pattypan | ^Pattypan
pepper-red | ^(Pimento|Sweet pepper, red)
~flour | ^Potato flour
baked-potato | ^(Potatoes|Russet potatoes|White potatoes), baked
potato-boiled | ^Potatoes.*(boiled|canned)
potato-red | ^Red potatoes
potato | ^(Potatoes|Russet|White potatoes)
~pumpkin | ^Pumpkin flowers
pumpkin | ^Pumpkin
purslane | ^Purslane
radicchio | ^Radicchio
radish | ^Radishes
red-cabbage | ^Red cabbage
lettuce-red | ^Red leaf
rocket | ^Rocket
savoy-cabbage | ^Savoy
shallot | ^Shallot
shiitake | ^Shiitake
spaghetti-squash-cooked | ^Spaghetti squash, boiled
spaghetti-squash | ^Spaghetti squash
spinach | ^Spinach
swede | ^Swede
pepper-green | ^Sweet pepper, green
pepper-yellow | ^Sweet pepper, yellow
sweet-potato | ^Sweet potato
sweetcorn | ^Sweetcorn
taro-leaves | ^Taro leaves
taro | ^Taro
tomatillo | ^Tomatillo
ketchup | ^Tomato ketchup
~tomato-paste | ^Tomato (paste|puree)
~soup-tomato | ^(Tomato sauce|Tomatoes, crushed)
green-tomato | ^Tomatoes, green
yellow-tomato | ^Tomatoes, orange
~yellow-tomato | ^Tomatoes, yellow
sun-dried-tomato | ^Tomatoes, sun-dried
tomato | ^Tomatoes
turnip | ^Turnips
~leaf-greens | ^Turnip greens
mixed-vegetables | ^Vegetables, mixed
wakame | ^Wakame
wasabi | ^Wasabi
watercress | ^Watercress
daikon | ^White (icicle|radish)
winged-bean | ^Winged beans
winter-melon | ^Winter melon
~shiitake | ^Wood ear
jicama | ^Yambean
yellow-beans | ^Yellow beans
yellow-squash | ^Yellow squash

# Nuts and seeds
acorns | ^Acorns
~peanut-butter | ^(Almond|Cashew|Sunflower seed) (butter|paste)
almonds | ^Almonds
~hazelnuts | ^Beechnuts
brazil-nuts | ^Brazil
~chestnuts | ^Bread(fruit|nut)
~walnuts | ^(Butternuts|Hickory)
cashews | ^Cashew
chestnuts | ^Chestnuts
chia-seeds | ^Chia
~coconut-milk | ^Coconut (cream|milk)
coconut-water | ^Coconut water
coconut | ^Coconut
flax-seeds | ^Flax
~pistachios | ^Ginkgo
hazelnuts | ^Hazelnut
hemp-seed | ^Hemp
~lotus-seed | ^Lotus seeds, dried
lotus-seed | ^Lotus
macadamia | ^Macadamia
mixed-nuts | ^Mixed
pecans | ^Pecans
~almonds | ^Pilinuts
pine-nuts | ^Pine
pistachios | ^Pistachio
pumpkin-seeds | ^Pumpkin.*whole
pumpkin-seeds-hulled | ^Pumpkin
~sunflower-seeds | ^(Safflower|Watermelon)
~tahini | ^(Sesame butter|Tahini)
sesame | ^Sesame
sunflower-seeds | ^Sunflower
walnuts | ^Walnuts

# Rice dishes
~pilaf | ^(Adas polo|Afghan rice)
~yellow-rice | ^(Bhuna khichuri|Khichdi|Lemon rice|Somali rice|Mandi)
bibimbap | ^Bibimbap
~rice-white | ^(Boiled rice with yogurt|Curd rice|Coconut rice|Lontong)
~pilaf | ^(Chana pulao|Pilau|Vegetable plov|Vegetable pulao|Spinach rice)
~porridge | ^Congee
~dal | ^Dal bhat
~pilaf | biryani$
fried-rice | ^Egg fried rice
~jollof-rice | ^Jollof
nasi-goreng | ^Nasi goreng
nasi-lemak | ^Nasi lemak
onigiri | ^Rice balls
~jollof-rice | ^Vegetable paella

# Beans and lentils
adzuki-beans | ^Adzuki
moth-beans | ^Mothbeans
urad | ^Urad
baked-beans | ^(Baked beans|Gigantes)
rajma | ^(Rajma|Bean chilli)
black-beans | ^Black beans
black-eyed-peas | ^Black-eyed.*(boiled|canned)
white-cowpeas | ^Black-eyed
~red-cowpeas | ^Catjang
~white-cowpeas | ^(Hyacinth|Yardlong)
~stir-fry | ^Braised tofu
broad-beans | ^Broad beans
~cocoa | ^Carob
~baked-beans | ^Chakalaka
chana-masala | ^(Chana masala|Kadala)
chickpea-flour | ^Chickpea flour
~chickpea-flour | ^Soy flour
chickpeas-cooked | ^Chickpeas, (boiled|canned)
chickpeas | ^Chickpeas
~bean-stew | ^(Coconut beans|Fasolada|Ful medames|Githeri|Lobio|Red-red|White bean stew)
cranberry-beans | ^Cranberry
~cranberry-beans | ^Pink
~rajma | ^Dal makhani
dal | ^(Dal tadka|Moong dal|Parippu)
~white-beans | ^(French|Great northern|Navy|Small white|Lupins)
white-beans | ^White beans
kidney-beans | ^Kidney beans.*(boiled|canned)
kidney-beans-dry | ^Kidney beans
koshari | ^Koshari
lima-beans | (lima beans)
red-lentils | ^Lentils, pink
lentils | ^Lentils
~dal | ^(Misir|Shiro|Sambar)
~steamed-bun | ^Moi moi
mujaddara | ^Mujaddara
mung-beans | ^Mung
natto | ^Natto
papadum | ^Papad
peanut-butter | ^Peanut butter
peanuts | ^Peanuts
toor-dal | ^Pigeon
pinto-beans | ^Pinto
~pinto-beans | ^Refried
rice-and-beans | ^Rice and
soybeans | ^Soybeans
split-peas | ^Split peas, boiled
~chana-dal | ^Split
~tofu | ^Tahu
tempeh | ^Tempeh
tofu | ^Tofu
~rice-noodles | ^Vermicelli
~broad-beans | ^Winged
yellow-dry-beans | ^Yellow

# Sweeteners and spreads
~maple-syrup | ^(Agave|Cane)
~jam | ^Apple butter
~marmalade | ^Apricot jam
cocoa | ^Cocoa
jam | ^Fruit jam
~halva | ^Halva
honey | ^Honey
~icing-sugar | ^Icing
~brown-sugar | ^Maple sugar
maple-syrup | ^Maple
molasses | ^Molasses
~molasses | ^Sorghum
marmalade | ^Orange
sesame-brittle | ^Sesame
brown-sugar | ^Sugar, brown
sugar | ^Sugar
dark-chocolate | chocolate$

# Herbs and spices
allspice | ^Allspice
~anise-seed | ^Anise
~vinegar | ^Apple cider
~dried-fenugreek-leaf | dried$
basil | ^Basil
bay-leaf | ^Bay
peppercorns | ^Black pepper
white-pepper | ^White pepper
capers | ^Capers
caraway | ^Caraway
~caraway | ^Celery seed
cardamom | ^Cardamom
chilli-powder | ^(Cayenne|Chilli)
cinnamon | ^Cinnamon
cloves | ^Cloves
coriander-seed | ^Coriander
cumin | ^Cumin
curry-powder | ^Curry
~fennel-seed | ^Dill seed
dill | ^Dill
fennel-seed | ^Fennel
fenugreek | ^Fenugreek
~garlic | ^Garlic powder
~dried-ginger | ^Ginger
~daikon | ^Horseradish
~nutmeg | ^Mace
mustard-seed | ^Mustard seed
~yellow-mustard-seed | ^Mustard, yellow
nutmeg | ^Nutmeg
onion-powder | ^Onion powder
~paprika | ^Paprika
mint | ^(Peppermint|Spearmint)
poppy-seeds | ^Poppy
~ground-spice | ^Pumpkin pie
rosemary | ^Rosemary
saffron | ^Saffron
sage | ^Sage
salt | ^Salt
~dried-fenugreek-leaf | ^Savory
thyme | ^Thyme
turmeric | ^Turmeric
vinegar | ^White vinegar

# Oils and fats
coconut-oil | ^Coconut
salad-dressing | dressing
olive-oil | ^Olive
soybean-oil | ^Soybean
~vegetable-oil | .

# Vegetable dishes
vegetable-curry | ^Aloo gobi
~vegetable-curry | ^(Aloo|Matar|Lauki|Karela|Kerala avial|Olan|Vegetable kurma)
vegetable-curry | ^Mixed vegetable curry
~baba-ghanoush | ^(Baingan|Borani)
okra-dish | ^(Bamia|Bhindi)
~cassava-cooked | ^Batata
~greens-cooked | ^(Callaloo|Gomen|Sukuma|Vegetable thoran)
~ratatouille | ^Caponata
~green-beans | ^(Green beans|Loubia)
stuffed-aubergine | ^Imam
baked-potato | ^Jacket
stuffed-peppers | ^Mahshi
roast-vegetables | ^Oven
palak-paneer | ^Palak
paneer-curry | ^Paneer
~greens-braised | ^Pinangat
ratatouille | ^Ratatouille
~soup-molokhia | ^Sarson
stuffed-vine-leaves | ^Stuffed vine
stir-fry | ^Vegetable stir-fry

# Breads
aloo-paratha | ^Aloo
appam | ^Appam
~pita | ^Arabic
~arepa | ^Arepa
baguette | ^Baguette
~focaccia | ^Barbari
bhatura | ^Bhatura
~bolani | ^Bolani
~baghrir | ^Canjeero
~chickpeas-cooked | ^Chakhchoukha
corn-tortilla | ^(Corn tortilla|Makki)
cornbread | ^Cornbread
flatbread-tomato | ^Flatbread
tortilla | ^Flour
focaccia | ^Focaccia
injera | ^Injera
~roti-canai | ^(Kerala parotta|Malawach|Msemen|Scallion)
~stir-fry | ^Kothu
manakish | ^Manakish
~mandazi | ^Mandazi
round-bread | ^Moroccan
~gozleme | ^Murtabak
naan | ^Naan
~round-bread | ^Non
rolls | ^Pandesal
paratha | ^Paratha
~appam-plain | ^Pathiri
puri | ^Puri
roti-canai | ^Roti canai
chapati | ^Roti
rye-bread | ^Rye
scones | ^Scones
simit | ^Simit
steamed-bun | ^Steamed
~gozleme | ^Vegetable goz
bread-white | ^White
bread-wholemeal | ^Wholemeal

# Snacks
aloo-tikki | ^Aloo
banana-chips | ^(Banana|Plantain) chips
~roti-wrap | ^Bean and rice
tacos | ^Bean tacos
tamales | ^Bean tamales
bhel-puri | ^Bhel
~falafel | ^(Black-eyed|Parippu)
~samosa | ^(Brik|Vegetable sambusa)
bruschetta | ^Bruschetta
~bean-salad | ^Chana chaat
~sandwich | ^Cucumber
~raita | ^Dahi
dates | ^Dates
~bhatura | ^Doubles
egg-sandwich | ^Egg
~roti-wrap | ^Falafel wrap
falafel | ^Falafel
rice-paper-rolls | ^Fresh
fried-plantain | ^(Fried plantain|Pazham|Pisang)
fruit-salad | ^Fruit chaat
sushi-roll | ^(Kimbap|Vegetable sushi)
vada | ^Medu
pakora | ^Pakora
pierogi | ^Pierogi
popcorn | ^Popcorn
potato-pancake | ^Potato
~puffed-rice | ^Rice cakes
samosa | ^Samosa
~pasties | ^Spinach
tuna-sandwich | ^Tuna
dumplings | ^Vegetable dumplings
momo | ^Vegetable momo
roti-wrap | ^Vegetable roti
tempura | ^Vegetable tempura

# Grains and cereals
amaranth-grain | ^(Amaranth grain|Teff)
~flour | ^(Arrowroot|Cornstarch|Rice flour|Vital|Cake|Oat flour)
~semolina-halwa | ^Aseeda
~icing-sugar | ^Baking
~flour-wholemeal | ^(Barley flour|Millet flour|Rye flour|Buckwheat flour|Sorghum flour|Triticale flour|Whole wheat flour)
~wheat-grain | ^(Rye grain|Triticale|Spelt|Oats, whole)
barley | ^Barley
flour | ^(Bread flour|White flour|Wheat flour)
rice-brown | ^Brown rice
buckwheat | ^Buckwheat
~cracked-wheat | ^Bulgur, dry
~bulgur | ^Bulgur
~chickpea-flour | ^Corn(meal| flour).*(yellow|masa$)
~flour | ^Corn(meal| flour)
semolina | ^Farina
~porridge | ^(Corn grits|Jareesh|Oat bran, cooked)
couscous | ^Couscous
couscous-vegetables | ^Vegetable couscous
egg-noodles | ^Egg noodles
fufu | ^(Fufu|Pounded)
soba | ^Japanese noodles, soba
~rice-noodles | ^Japanese noodles, somen
macaroni-dry | ^Macaroni.*dry
macaroni | ^Macaroni
~puffed-rice | ^Millet, puffed
millet | ^Millet
~oats | ^(Oat bran|Wheat germ)
porridge | ^(Oats, cooked|Whole wheat porridge)
oats | ^Oats
spaghetti-dry | ^(Pasta|Spaghetti).*dry
pasta-garlic | ^Pasta, (gluten|homemade)
pasta-cooked | ^(Pasta|Spaghetti)
quinoa | ^Quinoa, cooked
~amaranth-grain | ^Quinoa
rice-noodles | ^Rice noodles
semolina | ^Semolina
tapioca | ^Tapioca
polenta | ^Ugali
wheat-grain | ^Wheat
rice-white | ^White rice.*(cooked)
rice-raw | ^White rice
rice-wild | ^Wild
yeast | ^Yeast

# Fish
~fried-fish | ^(Anchovy.*canned|Sardine)
~fried-fish | ^(Anchovy|Smelt.*raw)
fish-stew | (Asam pedas|Fish tagine|Samak harra)
~white-fish-cooked | ^Baked fish
fried-fish | ^(Smelt|Lahori|Pan-fried)
~fish-pie | ^Causa
smoked-fish | ^(Cisco, smoked|Whitefish, smoked|Sturgeon, smoked)
smoked-kipper | ^Sablefish, smoked
fish-curry | (curry|molee|rendang|sambal)
~white-fish-raw | ^Cod.*dried
fish-fillet-skin | ^Cod.*baked
eel | ^Eel
~pickled-herring | ^Pickled fish
fish-and-chips | ^Fish and chips
ceviche | ^Fish ceviche
~fish-rice | ^(Fish jollof|Sabzi polo|Sayadieh)
fish-rice | ^Salmon rice
fish-pie | ^Fish pie
fish-tacos | ^Fish tacos
~steamed-fish | ^Escovitch
steamed-fish | ^Steamed
mackerel | ^(Mackerel.*(baked|canned)|Herring.*baked)
~mackerel | ^(Ikan bakar|Bluefish, baked|Shad, American, baked)
pickled-herring | ^Herring
roe | ^Roe
smoked-salmon | ^Salmon.*smoked
salmon-raw | ^Salmon.*raw
~salmon-cooked | ^Salmon.*canned
salmon-grilled | ^(Salmon.*wild, baked|Salmon, sockeye)
salmon-cooked | (^Salmon|salmon$)
~salmon-raw | ^Trout.*raw
~salmon-grilled | ^Trout
tuna-canned | ^Tuna.*canned
tuna-raw | ^Tuna.*raw
tuna-cooked | ^Tuna
~fish-fillet-skin | ^Swordfish.*baked
fish-fillet-skin | ^(Sea bass|Bass|Grouper|Snapper|Halibut).*baked
~fish-fillet-skin | ^(Monkfish|Turbot|Flatfish|Tilefish|Sablefish|Sturgeon|Roughy).*baked
white-fish-raw | raw$
white-fish-cooked | .

# Sweets
apple-crumble | ^Apple
~rice-pudding | ^Ashure
baklava | ^Baklava
banana-bread | ^Banana
~basbousa | ^Basbousa
ladoo | ^Besan
cendol | ^Cendol
chocolate-cake | ^Chocolate
burfi | ^Coconut burfi
date-balls | ^Date
~falooda | ^Falooda
fruit-salad | ^Fruit
~semolina-halwa | ^Gajar
gulab-jamun | ^Gulab
~halva | ^Halva
jalebi | ^Jalebi
rice-pudding | ^(Kheer|Rice pudding)
kulfi | ^Kulfi
luqaimat | ^Luqaimat
~maamoul | ^Maamoul
mango-sticky-rice | ^Mango
mochi | ^Mochi
milk-pudding | ^Muhallabia
oat-cookies | ^Oat
~saffron-pudding | ^(Parippu|Semiya)
plain-cake | ^Plain
rasmalai | ^Ras malai
~rasmalai | ^Rasgulla
~semolina-halwa | ^Semolina
saffron-pudding | ^Sholeh
sweet-red-bean-soup | ^Sweet red
~bread-pudding | ^Um Ali

# Soups
~noodle-soup | ^(Ash reshteh|Aush)
soup-beetroot | ^Beetroot
~soup-green | ^Bissara
soup-black-bean | ^Black
~fish-stew | ^Fish sinigang
gazpacho | ^Gazpacho
~harira | ^Harira
~chickpeas-cooked | ^Lablabi
soup-dal | ^(Lentil|Red lentil)
soup-vegetable | ^(Minestrone|Vegetable)
~soup-molokhia | ^Molokhia
~soup-mushroom | ^Mushroom
~okra-dish | ^Okra
soup-potato | ^Potato
soup-pumpkin | ^Pumpkin
~soup-vegetable | ^Sayur
~soup-miso | ^Tofu
~fish-stew | ^Tom yum
soup-tomato | ^Tomato
~soup-mushroom | ^Yogurt

# Breakfast
avocado-toast | ^Avocado
baghrir | ^Baghrir
~vermicelli-pudding | ^Balaleet
beans-on-toast | ^Beans
blini | ^Blini
pancakes | ^(Chebab|Pancakes)
crepes | ^Crepe
dosa | ^Dosa
~shakshuka | ^Foul
puri | ^Halwa puri
idli | ^Idli
~tuna-canned | ^Mas huni
masala-dosa | ^Masala
overnight-oats | ^Overnight
~toast | ^Peanut
poha | ^Poha
~porridge | ^(Porridge, millet|Sorghum)
porridge | ^Porridge
granola | ^Pumpkin
puttu | ^Puttu
~upma | ^Upma
~uttapam | ^Uttapam
yogurt-fruit | ^Yogurt with

# Dips and spreads
baba-ghanoush | ^(Baba|Moutabal)
guacamole | ^Guacamole
hummus | ^Hummus
muhammara | ^Muhammara
salsa | ^Tomato

# Dairy and eggs
buttermilk | ^Buttermilk
butter | ^Butter
condensed-milk | ^(Condensed|Evaporated)
cream | ^Cream
duck-egg | ^(Duck|Goose)
~shakshuka | ^(Egg curry|Mirza)
egg-white | ^Egg white
egg-yolk | ^Egg yolk
boiled-egg | ^Egg, boiled
fried-egg | ^Egg, fried
poached-egg | ^Egg, poached
egg | ^Egg, raw
scrambled-eggs | (scrambled|Scrambled|stir-fry)
paneer | ^Fresh white
ghee | ^Ghee
yogurt | (yogurt|Yogurt)
potato-omelette | ^Spanish
~omelette | ^Kuku
omelette | (omelette$|Omelette|^Egg, omelette)
labneh | ^Labneh
shakshuka | ^(Menemen|Shakshuka)
milk-powder | ^Milk powder
milk | (milk$|^Milk)
quail-eggs | ^Quail
sour-cream | ^Sour

# Salads and sides
raita | ^(Cacik|Mast|Raita)
~raita | ^Coconut chutney
~chilli-flakes | ^Coconut sambol
coleslaw | ^Coleslaw
fattoush | ^Fattoush
gado-gado | ^Gado
greek-salad | ^Greek
green-salad | ^Green
salsa | ^Kachumber
~tabbouleh | ^Kisir
mashed-potato | ^Mashed
~salsa | ^Mechouia
~chutney-green | ^Mint
nicoise-salad | ^Nicoise
papaya-salad | ^Papaya
~bean-salad | ^Peanut
quinoa-salad | ^Quinoa
tabbouleh | ^Tabbouleh
~molasses | ^Tamarind
~baba-ghanoush | ^Zaalouk

# Curries and stews
~soup-molokhia | ^(Egusi|Ghormeh)
~vegetable-curry | ^(Ginataang|Sayur)
~vegetable-curry | ^Green
~vegetable-curry | ^(Kadhi|Pulissery)
~okra-dish | ^Mulah
stew | ^(Peanut|Saloona|Saltah)
~stew | ^Vegetable tagine

# Noodles and pasta
~noodle-soup | ^(Hand|Lagman)
japchae | ^Japchae
laksa | ^Laksa
fried-noodles | ^Mee
pasta-garlic | ^Pasta with garlic
pasta-tomato | ^Pasta with tomato
pasta-vegetables | ^Pasta with
pho | ^Pho
pad-thai | ^Rice noodles
soba | ^Soba
~pasta-vegetables | ^Tuna
lasagne | ^Vegetable lasagne
`;

/** Category → ordered rules. */
const RULES = {};
let here;
for (const line of TEXT.split('\n')) {
  if (!line.trim()) continue;
  if (line.startsWith('# ')) {
    here = RULES[line.slice(2)] = [];
    continue;
  }
  const at = line.indexOf(' | ');
  const key = line.slice(0, at);
  here.push({ photo: key.replace('~', ''), similar: key.startsWith('~'), test: new RegExp(line.slice(at + 3)) });
}

/** The photo for one food: its key, and whether the photo shows a similar food instead. */
export function photoFor(name, category) {
  const rule = RULES[category]?.find((r) => r.test.test(name));
  if (!rule) throw new Error(`No photo rule for "${name}" (${category}) in data/food-photos.mjs`);
  return rule;
}

export const FOOD_PHOTO_RULES = RULES;
