/*
 * Home-cooked dishes from many countries, written for this app. Every dish is made only from the
 * ingredients in data/ingredients.mjs: no meat, no alcohol, no gelatine, and no stock or processed
 * products. Nutrition is CALCULATED from the ingredients, so the app always labels it "Estimate".
 *
 * Name | where it is cooked | category | picture | serving = grams | part of the weight left after
 * cooking | ingredient grams for the whole recipe | other search words
 */
const TEXT = `
# South Asia
Dal tadka | Pakistan, India | Lentils and beans | curry-rice | bowl=250 | .9 | redlentil 200, water 850, onion 100, tomato 120, ghee 30, garlic 10, ginger 8, spice 5, salt 7 | daal lentil curry masoor
Dal makhani | India, Pakistan | Lentils and beans | pot-of-food | bowl=250 | .85 | urad 200, kidney 100, water 900, butter 40, cream 60, onion 120, tomatopaste 40, garlic 12, ginger 10, spice 6, salt 8 | daal black lentil creamy
Chana masala | Pakistan, India | Lentils and beans | pot-of-food | bowl=250 | .85 | chickpea 500, onion 180, tomato 250, oil 35, garlic 12, ginger 12, spice 10, salt 8, water 250 | chole chickpea curry cholay
Rajma | India, Pakistan | Lentils and beans | pot-of-food | bowl=250 | .85 | kidney 500, onion 180, tomato 250, oil 30, garlic 12, ginger 12, spice 8, salt 8, water 300 | kidney bean curry lobia
Moong dal | Pakistan, India, Bangladesh | Lentils and beans | curry-rice | bowl=250 | .9 | mung 200, water 900, oil 20, onion 80, garlic 8, cumin 3, turmeric 2, salt 7 | daal mung lentil
Sambar | India, Sri Lanka | Lentils and beans | pot-of-food | bowl=250 | .92 | toor 150, water 900, drumstick 100, aubergine 100, carrot 80, tomato 120, onion 80, tamarind 15, oil 15, spice 10, salt 8 | kerala tamil lentil vegetable
Parippu curry | India, Sri Lanka | Lentils and beans | curry-rice | bowl=250 | .9 | mung 180, water 700, coconut 80, garlic 8, chili 6, cumin 3, turmeric 2, ghee 15, salt 7 | kerala lentil coconut
Kadala curry | India | Lentils and beans | pot-of-food | bowl=250 | .85 | chickpea 450, coconut 100, onion 150, tomato 100, coconutoil 20, spice 10, ginger 8, garlic 8, salt 8, water 300 | kerala black chickpea
Kerala avial | India | Vegetable dishes | pot-of-food | bowl=200 | .85 | plantain 150, carrot 100, drumstick 100, greenbean 100, pumpkin 100, coconut 120, yogurt 80, coconutoil 20, chili 6, salt 6, water 150 | malayali mixed vegetable coconut
Vegetable thoran | India | Vegetable dishes | leafy-green | cup=120 | .8 | cabbage 300, carrot 80, coconut 80, onion 50, coconutoil 18, chili 6, turmeric 2, salt 5 | kerala stir fry coconut cabbage
Olan | India | Vegetable dishes | bowl-with-spoon | bowl=200 | .9 | pumpkin 200, bottlegourd 200, blackeyecooked 150, cocomilk 200, coconutoil 10, chili 5, salt 5, water 150 | kerala pumpkin coconut milk
Pulissery | India | Curries and stews | bowl-with-spoon | cup=200 | .95 | yogurt 400, coconut 80, mango 150, cumin 3, turmeric 2, coconutoil 12, chili 5, salt 6, water 200 | kerala yogurt curry moru
Kerala fish curry | India | Fish dishes | pot-of-food | bowl=250 | .88 | kingfish 500, coconut 100, tamarind 20, onion 80, tomato 80, coconutoil 25, chili 8, ginger 8, garlic 10, spice 8, salt 9, water 400 | meen curry malayali
Fish molee | India | Fish dishes | pot-of-food | bowl=250 | .88 | whitefish 500, cocomilk 400, onion 120, tomato 100, coconutoil 25, ginger 10, garlic 10, chili 6, turmeric 2, salt 8, water 100 | kerala coconut milk fish stew
Pan-fried spiced fish | Pakistan, India, Bangladesh | Fish dishes | fish | piece=110 | .8 | kingfish 500, oil 30, spice 10, lemon 20, garlic 10, salt 8 | masala fish fry pollichathu
Lahori fried fish | Pakistan | Fish dishes | fish | piece=110 | .88 | tilapia 500, besan 90, oil 60, spice 10, lemon 20, garlic 10, salt 9, water 60 | machli besan
Fish curry, tomato and onion | Pakistan, India, Bangladesh | Fish dishes | pot-of-food | bowl=250 | .85 | tilapia 500, onion 180, tomato 250, oil 35, yogurt 80, garlic 12, ginger 10, spice 10, salt 9, water 200 | machli salan
Mustard fish curry | Bangladesh, India | Fish dishes | pot-of-food | bowl=230 | .88 | shad 500, mustardoil 35, mustard 30, chili 10, turmeric 3, salt 8, water 300 | shorshe ilish hilsa bengali
Palak paneer | India, Pakistan | Vegetable dishes | pot-of-food | bowl=230 | .8 | spinach 500, paneer 220, onion 120, tomato 80, cream 30, oil 25, garlic 10, ginger 8, spice 6, salt 6, water 100 | spinach cheese curry saag
Paneer curry | India, Pakistan | Vegetable dishes | pot-of-food | bowl=230 | .85 | paneer 250, tomato 300, onion 150, butter 25, cream 50, cashew 30, oil 15, garlic 10, ginger 8, spice 8, salt 7, water 150 | paneer butter masala makhani shahi
Matar paneer | India, Pakistan | Vegetable dishes | pot-of-food | bowl=230 | .85 | paneer 200, peas 250, tomato 250, onion 150, oil 30, garlic 10, ginger 8, spice 8, salt 7, water 250 | peas cheese curry
Aloo gobi | Pakistan, India | Vegetable dishes | shallow-pan-of-food | bowl=200 | .8 | potato 350, cauliflower 450, onion 100, tomato 120, oil 35, ginger 8, spice 8, salt 7 | potato cauliflower
Aloo palak | Pakistan, India | Vegetable dishes | shallow-pan-of-food | bowl=200 | .78 | potato 350, spinach 450, onion 100, oil 30, garlic 10, spice 6, salt 6 | potato spinach saag
Aloo matar | Pakistan, India | Vegetable dishes | pot-of-food | bowl=230 | .88 | potato 350, peas 250, tomato 200, onion 100, oil 30, spice 8, ginger 8, salt 7, water 300 | potato peas curry
Bhindi masala | Pakistan, India | Vegetable dishes | shallow-pan-of-food | bowl=180 | .75 | okra 500, onion 200, tomato 120, oil 40, spice 8, salt 6 | okra ladies finger
Baingan bharta | Pakistan, India, Bangladesh | Vegetable dishes | eggplant | bowl=180 | .72 | aubergine 700, onion 120, tomato 180, oil 35, garlic 12, chili 8, spice 5, salt 6 | eggplant aubergine smoky mashed
Karela masala | Pakistan, India | Vegetable dishes | shallow-pan-of-food | bowl=160 | .7 | bittergourd 450, onion 250, tomato 100, oil 45, spice 8, salt 7 | bitter gourd melon
Lauki curry | Pakistan, India | Vegetable dishes | pot-of-food | bowl=230 | .85 | bottlegourd 600, tomato 150, onion 100, oil 25, spice 6, salt 6, water 150 | bottle gourd kaddu doodhi
Sarson ka saag | Pakistan, India | Vegetable dishes | leafy-green | bowl=230 | .75 | mustardgreen 600, spinach 250, onion 80, ghee 40, cornmeal 25, garlic 12, ginger 10, chili 8, salt 7, water 200 | mustard greens punjabi
Mixed vegetable curry | Pakistan, India | Vegetable dishes | curry-rice | bowl=230 | .85 | potato 200, carrot 150, peas 120, cauliflower 200, tomato 150, onion 100, oil 35, spice 8, salt 7, water 200 | sabzi sabji korma
Vegetable kurma | India, Sri Lanka, Malaysia | Vegetable dishes | curry-rice | bowl=230 | .88 | potato 200, carrot 120, peas 100, greenbean 100, coconut 80, cashew 25, onion 100, coconutoil 25, spice 8, salt 7, water 350 | korma coconut
Egg curry | Pakistan, India | Egg dishes | egg | bowl with 2 eggs=250 | .85 | egg 400, onion 180, tomato 220, oil 35, garlic 10, ginger 8, spice 8, salt 7, water 250 | anda curry roast
Kadhi pakora | Pakistan, India | Curries and stews | pot-of-food | bowl=250 | .88 | yogurt 400, besan 130, onion 120, oil 45, chili 6, turmeric 3, cumin 3, salt 9, water 900 | karhi yogurt curry
Vegetable biryani | Pakistan, India | Rice dishes | curry-rice | plate=300 | .92 | rice 300, water 550, potato 150, carrot 100, peas 100, onion 200, yogurt 100, oil 50, spice 12, salt 10, mint 8, coriander 8 | biriyani rice
Fish biryani | Pakistan, India | Rice dishes | curry-rice | plate=320 | .92 | rice 300, water 520, kingfish 350, onion 220, tomato 120, yogurt 80, oil 50, spice 12, salt 11, mint 8, coriander 8 | biriyani kerala meen
Egg biryani | Pakistan, India | Rice dishes | curry-rice | plate=320 | .92 | rice 300, water 550, egg 300, onion 200, tomato 120, yogurt 80, oil 45, spice 12, salt 10, mint 8 | biriyani anda
Vegetable pulao | Pakistan, India | Rice dishes | cooked-rice | plate=250 | .92 | rice 300, water 600, peas 150, carrot 100, onion 120, oil 40, cumin 4, spice 4, salt 9 | matar pilaf pilau
Chana pulao | Pakistan | Rice dishes | cooked-rice | plate=250 | .92 | rice 300, water 600, chickpea 250, onion 150, oil 45, spice 6, garlic 8, ginger 8, salt 10 | chickpea rice pilaf
Khichdi | Pakistan, India, Bangladesh | Rice dishes | bowl-with-spoon | bowl=280 | .92 | rice 150, mung 120, water 1200, ghee 25, onion 60, cumin 4, turmeric 2, salt 8 | khichri rice lentil soft
Curd rice | India | Rice dishes | rice-ball | bowl=250 | .96 | rice 150, water 420, yogurt 400, coconutoil 8, chili 5, ginger 5, salt 6 | yogurt rice thayir sadam
Lemon rice | India | Rice dishes | cooked-rice | bowl=200 | .95 | rice 250, water 500, lemon 45, peanut 40, oil 25, turmeric 2, chili 5, salt 7 | south indian
Coconut rice | India, Sri Lanka, Malaysia | Rice dishes | cooked-rice | bowl=200 | .95 | rice 250, water 300, cocomilk 250, salt 6 | nasi thengai
Raita | Pakistan, India | Salads and sides | bowl-with-spoon | small bowl=120 | 1 | yogurt 400, cucumber 150, mint 6, cumin 2, salt 4 | yogurt cucumber dip
Kachumber salad | Pakistan, India | Salads and sides | green-salad | bowl=130 | 1 | cucumber 150, tomato 180, onion 80, lemon 15, coriander 6, salt 3 | onion tomato
Roti | Pakistan, India, Bangladesh | Breads | flatbread | medium=40 | .82 | atta 200, water 125, salt 2 | chapati chapatti phulka whole wheat
Paratha, plain | Pakistan, India | Breads | flatbread | piece=75 | .82 | atta 200, water 120, ghee 45, salt 3 | flaky
Aloo paratha | Pakistan, India | Breads | flatbread | piece=130 | .85 | atta 200, water 120, potato 250, ghee 40, onion 30, spice 4, salt 5 | potato stuffed
Kerala parotta | India | Breads | flatbread | piece=80 | .82 | flour 250, water 130, oil 50, egg 25, sugar 5, salt 4 | porotta barotta malabar layered
Naan, homemade | Pakistan, India, Afghanistan | Breads | flatbread | piece=90 | .85 | flour 300, water 130, yogurt 60, oil 15, yeast 4, sugar 6, salt 5 | tandoor flat bread
Puri | Pakistan, India, Bangladesh | Breads | flatbread | piece=25 | .85 | atta 200, water 110, oil 45, salt 3 | poori fried bread
Bhatura | India, Pakistan | Breads | flatbread | piece=70 | .85 | flour 250, yogurt 70, water 80, oil 50, sugar 5, salt 4, bakingpowder 4 | bhature fried bread
Makki roti | Pakistan, India | Breads | flatbread | piece=75 | .82 | cornmeal 200, water 170, ghee 15, salt 2 | corn flour bread
Pathiri | India | Breads | flatbread | piece=40 | .8 | riceflour 200, water 260, coconut 25, salt 3 | kerala malabar rice bread
Appam | India, Sri Lanka | Breads | flatbread | piece=65 | .85 | rice 200, coconut 80, water 260, sugar 12, yeast 2, salt 3 | palappam hoppers kerala
Dosa, plain | India, Sri Lanka | Breakfast | pancakes | piece=85 | .8 | rice 220, urad 70, water 380, oil 22, salt 5 | crepe south indian
Masala dosa | India | Breakfast | pancakes | piece with filling=190 | .82 | rice 220, urad 70, water 420, potato 400, onion 100, oil 40, turmeric 2, salt 9 | potato south indian
Idli | India, Sri Lanka | Breakfast | rice-cracker | piece=40 | .95 | rice 220, urad 100, water 430, salt 5 | steamed rice cake
Uttapam | India | Breakfast | pancakes | piece=130 | .82 | rice 220, urad 70, water 380, onion 100, tomato 100, oil 22, chili 5, salt 6 | south indian pancake
Puttu | India, Sri Lanka | Breakfast | cooked-rice | cup=140 | .95 | riceflour 200, water 170, coconut 90, salt 3 | kerala steamed rice coconut
Upma | India | Breakfast | bowl-with-spoon | bowl=220 | .9 | semolina 180, water 600, onion 80, carrot 50, peas 50, ghee 25, cashew 15, salt 7 | semolina suji savoury
Poha | India | Breakfast | bowl-with-spoon | bowl=180 | .92 | rice 180, water 300, onion 100, potato 100, peanut 30, oil 22, turmeric 2, lemon 12, salt 6 | flattened rice aval
Halwa puri plate, chickpeas and semolina | Pakistan | Breakfast | shallow-pan-of-food | plate=350 | .88 | flour 160, water 420, oil 70, chickpea 280, semolina 60, ghee 25, sugar 60, onion 60, spice 6, salt 8 | nashta breakfast
Samosa, vegetable | Pakistan, India, Bangladesh | Snacks | dumpling | piece=70 | .85 | flour 200, water 80, potato 350, peas 80, oil 85, spice 6, salt 7 | samusa potato fried pastry
Pakora, vegetable | Pakistan, India, Bangladesh | Snacks | falafel | piece=25 | .82 | besan 150, water 120, onion 150, potato 100, spinach 60, oil 60, spice 5, salt 6 | bhaji bhajia fritter
Aloo tikki | Pakistan, India | Snacks | falafel | piece=70 | .85 | potato 450, cornstarch 25, oil 35, peas 50, spice 5, salt 6 | potato cutlet patty
Medu vada | India, Sri Lanka | Snacks | doughnut | piece=45 | .85 | urad 200, water 180, oil 50, onion 40, ginger 6, chili 6, salt 5 | uzhunnu vada lentil doughnut
Parippu vada | India, Sri Lanka | Snacks | falafel | piece=40 | .82 | chana 200, water 170, onion 80, oil 45, chili 8, ginger 6, salt 5 | kerala lentil fritter masala vada
Pazham pori | India | Snacks | banana | piece=65 | .85 | plantain 350, flour 90, water 110, oil 45, sugar 20, turmeric 1 | kerala banana fritter ethakka appam
Chana chaat | Pakistan, India | Snacks | bowl-with-spoon | bowl=200 | 1 | chickpea 300, potato 120, onion 70, tomato 100, yogurt 100, tamarind 12, coriander 8, spice 5, salt 5 | chickpea chat
Dahi bhalla | Pakistan, India | Snacks | bowl-with-spoon | bowl=200 | .95 | urad 120, water 180, yogurt 450, oil 30, tamarind 15, sugar 12, cumin 3, salt 7 | dahi vada baray
Bhel puri style rice snack | India, Bangladesh | Snacks | bowl-with-spoon | bowl=150 | .9 | rice 100, water 40, potato 120, onion 60, tomato 80, chickpea 80, tamarind 20, coriander 8, salt 4 | jhal muri
Fruit chaat | Pakistan, India | Snacks | melon | bowl=200 | 1 | apple 150, banana 150, orange 120, guava 100, pomegranate 60, lemon 15, sugar 10, salt 1 | fruit salad ramadan
Semolina halwa | Pakistan, India | Sweets | custard | small bowl=100 | .88 | semolina 150, water 450, ghee 90, sugar 170, almond 15, raisins 15, cardamom 1 | suji halwa sheera
Gajar halwa | Pakistan, India | Sweets | carrot | small bowl=110 | .5 | carrot 1000, milk 800, sugar 160, ghee 60, almond 25, raisins 20, cardamom 1 | gajrela carrot pudding
Kheer | Pakistan, India, Bangladesh | Sweets | custard | bowl=150 | .75 | rice 90, milk 1200, sugar 120, almond 15, pistachio 10, cardamom 1 | rice pudding firni payesh
Semiya payasam | India, Pakistan | Sweets | custard | bowl=150 | .85 | pasta 90, milk 1000, sugar 110, ghee 15, cashew 15, raisins 15, cardamom 1 | vermicelli pudding sheer khurma seviyan
Parippu payasam | India | Sweets | custard | bowl=150 | .88 | mung 150, water 500, cocomilk 400, brownsugar 200, ghee 20, cashew 20, cardamom 1 | kerala lentil pudding
Gulab jamun | Pakistan, India, Bangladesh | Sweets | dango | piece with syrup=50 | .9 | milkpowder 150, flour 40, milk 70, ghee 40, sugar 250, water 160, cardamom 1 | milk balls syrup
Rasgulla | Bangladesh, India | Sweets | dango | piece with syrup=50 | .95 | paneer 200, sugar 220, water 280 | roshogolla cheese balls syrup
Ras malai | Pakistan, India, Bangladesh | Sweets | custard | bowl=130 | .75 | paneer 200, milk 900, sugar 130, pistachio 15, cardamom 1, saffron 0.2 | milk cheese dessert
Jalebi | Pakistan, India | Sweets | pretzel | piece=45 | .85 | flour 150, yogurt 50, water 130, oil 45, sugar 220 | syrup spiral
Besan ladoo | India, Pakistan | Sweets | cookie | piece=35 | .95 | besan 200, ghee 110, sugar 130, cardamom 1 | laddu chickpea
Coconut burfi | India, Pakistan, Bangladesh | Sweets | coconut | piece=35 | .82 | drycoconut 180, condensed 300, milk 60, ghee 10 | barfi
Kulfi | Pakistan, India | Sweets | ice-cream | piece=80 | .6 | milk 1000, condensed 120, pistachio 20, sugar 30, cardamom 1 | ice cream milk
Falooda | Pakistan, India | Sweets | cup-with-straw | glass=300 | 1 | milk 800, ricenoodle 40, water 80, sugar 80, chia 10, strawberry 60 | faluda drink dessert
Masala chai with milk and sugar | Pakistan, India, Bangladesh | Drinks | hot-beverage | cup=200 | .95 | tea 300, milk 200, sugar 16, ginger 3, cardamom 0.5 | tea karak doodh patti
Milky tea, no sugar | Pakistan, India, United Kingdom | Drinks | hot-beverage | cup=200 | 1 | tea 160, milk 40 | chai
Karak tea | Pakistan, Gulf countries, India | Drinks | hot-beverage | cup=150 | .9 | tea 300, milk 150, condensed 35, sugar 10, cardamom 0.5 | chai strong
Kashmiri pink tea | Pakistan, India | Drinks | hot-beverage | cup=200 | .9 | greentea 300, milk 250, sugar 15, pistachio 6, cardamom 0.5, salt 0.5 | noon chai gulabi
Lassi, sweet | Pakistan, India | Drinks | glass-of-milk | glass=250 | 1 | yogurt 400, water 150, sugar 35 | yogurt drink
Lassi, salty | Pakistan, India | Drinks | glass-of-milk | glass=250 | 1 | yogurt 350, water 250, cumin 1, salt 2.5 | chaas buttermilk moru sambharam
Mango lassi | Pakistan, India | Drinks | mango | glass=250 | 1 | yogurt 300, mango 250, water 80, sugar 20 | yogurt drink
Lime water with sugar | Pakistan, India | Drinks | lime | glass=250 | 1 | water 450, lime 30, sugar 35, salt 0.5 | nimbu pani shikanji lemonade
Rose milk style drink | Pakistan, India | Drinks | glass-of-milk | glass=250 | 1 | milk 450, sugar 35 | sharbat milk
Mint coriander chutney | Pakistan, India | Salads and sides | herb | tablespoon=15 | 1 | mint 40, coriander 60, chili 15, lemon 25, garlic 5, salt 3, water 30 | hari chutney green sauce
Tamarind chutney | Pakistan, India | Salads and sides | bowl-with-spoon | tablespoon=18 | .8 | tamarind 100, brownsugar 130, water 250, cumin 2, salt 3 | imli sauce
Coconut chutney | India, Sri Lanka | Salads and sides | coconut | tablespoon=18 | 1 | coconut 150, water 100, chili 8, ginger 5, coconutoil 6, salt 3 | kerala south indian
Kothu roti, vegetable and egg | Sri Lanka | Bread dishes | shallow-pan-of-food | plate=300 | .85 | flour 250, water 130, egg 150, cabbage 150, carrot 100, onion 100, leek 60, oil 55, spice 6, salt 8 | kottu
Coconut sambol | Sri Lanka, Maldives | Salads and sides | coconut | tablespoon=15 | 1 | coconut 200, redchili 20, onion 40, lime 20, salt 4 | pol
Mas huni | Maldives | Breakfast | fish | bowl=130 | 1 | tunacan 160, coconut 120, onion 60, lime 20, chili 5, salt 2 | tuna coconut
Bhuna khichuri | Bangladesh | Rice dishes | cooked-rice | plate=280 | .92 | rice 200, mung 120, water 750, onion 100, ghee 30, ginger 10, spice 6, salt 9 | hotchpotch
Vegetable momo | Nepal, India | Snacks | dumpling | piece=30 | .95 | flour 200, water 110, cabbage 250, carrot 80, onion 60, oil 15, garlic 6, ginger 6, salt 6 | dumpling steamed
Dal bhat | Nepal | Rice dishes | curry-rice | plate=450 | .93 | rice 160, water 1000, lentil 110, ghee 15, onion 60, tomato 80, spinach 150, garlic 6, spice 4, salt 7 | lentil rice

# Arab countries
Hummus | Lebanon, Syria, Palestine, Jordan | Dips and spreads | bowl-with-spoon | 4 tablespoons=60 | 1 | chickpea 400, tahini 90, lemon 45, garlic 6, olive 25, water 70, salt 5 | houmous chickpea dip
Moutabal | Lebanon, Syria, Palestine, Jordan | Dips and spreads | eggplant | 4 tablespoons=60 | .8 | aubergine 600, tahini 70, yogurt 50, lemon 30, garlic 6, olive 12, salt 5 | baba ghanoush ganoush aubergine
Baba ghanoush | Lebanon, Syria, Egypt | Dips and spreads | eggplant | 4 tablespoons=60 | .82 | aubergine 600, tomato 100, onion 40, parsley 20, lemon 30, olive 25, garlic 5, salt 4 | aubergine salad
Muhammara | Syria, Turkey | Dips and spreads | bell-pepper | 3 tablespoons=50 | .88 | redpepper 400, walnut 100, olive 35, tomatopaste 25, molasses 15, lemon 15, garlic 5, salt 4 | red pepper walnut
Falafel | Egypt, Lebanon, Palestine, Jordan | Snacks | falafel | piece=20 | .82 | chana 250, water 230, onion 80, parsley 30, coriander 20, garlic 10, oil 65, cumin 4, salt 7 | taamia chickpea fritter
Falafel wrap | Lebanon, Palestine, Syria, Jordan | Snacks | stuffed-flatbread | wrap=230 | .92 | chana 120, water 180, flour 160, onion 60, parsley 15, tomato 120, cucumber 80, lettuce 50, tahini 40, lemon 15, oil 40, yeast 2, salt 8 | sandwich
Ful medames | Egypt, Sudan, Saudi Arabia, Yemen | Lentils and beans | beans | bowl=220 | .95 | fava 500, tomato 100, onion 50, olive 30, lemon 25, garlic 6, cumin 4, salt 6, water 150 | foul fava beans
Tabbouleh | Lebanon, Syria | Salads and sides | green-salad | bowl=130 | 1 | parsley 150, tomato 250, bulgur 45, onion 40, mint 15, olive 45, lemon 40, salt 4 | tabouli parsley salad
Fattoush | Lebanon, Syria | Salads and sides | green-salad | bowl=180 | 1 | lettuce 200, cucumber 150, tomato 200, radish 50, parsley 15, flour 50, olive 40, lemon 25, salt 4 | bread salad
Mujaddara | Lebanon, Syria, Palestine | Lentils and beans | cooked-rice | plate=250 | .88 | lentil 200, rice 150, water 800, onion 350, olive 55, cumin 4, salt 9 | lentils rice onions
Koshari | Egypt | Lentils and beans | bowl-with-spoon | plate=350 | .9 | rice 120, lentil 100, pasta 120, water 900, chickpea 100, crushedtomato 300, onion 200, oil 45, vinegar 15, garlic 10, cumin 3, salt 10 | kushari
Molokhia | Egypt, Jordan, Lebanon | Soups | leafy-green | bowl=250 | .95 | jute 400, water 600, garlic 15, oil 20, lemon 15, coriander 5, salt 7 | mulukhiyah jute leaves
Lentil soup, Arabic style | Lebanon, Syria, Egypt, Gulf countries | Soups | steaming-bowl | bowl=280 | .93 | redlentil 200, water 1100, onion 100, carrot 100, olive 25, cumin 5, lemon 15, salt 8 | shorbat adas
Shakshuka | Tunisia, Morocco, Libya, Egypt | Egg dishes | shallow-pan-of-food | plate with 2 eggs=300 | .82 | egg 400, crushedtomato 500, onion 120, redpepper 150, olive 30, garlic 8, paprika 4, cumin 3, salt 7 | eggs tomato
Foul and egg | Egypt, Sudan | Breakfast | beans | bowl=230 | .92 | fava 350, egg 150, tomato 80, olive 25, cumin 3, salt 5 | ful
Labneh, homemade | Lebanon, Syria, Palestine, Jordan | Dairy | bowl-with-spoon | 2 tablespoons=40 | .45 | yogurt 1000, salt 4 | strained yogurt laban
Manakish with zaatar | Lebanon, Syria, Palestine, Jordan | Breads | flatbread | piece=120 | .85 | flour 300, water 170, olive 60, thyme 12, sesame 20, yeast 4, sugar 5, salt 6 | manaeesh thyme bread
Arabic flatbread, homemade | Lebanon, Syria, Jordan, Gulf countries | Breads | flatbread | medium=60 | .82 | flour 300, water 185, yeast 4, sugar 4, salt 5 | pita khubz
Spinach fatayer | Lebanon, Syria, Palestine | Snacks | dumpling | piece=55 | .82 | flour 250, water 130, spinach 350, onion 120, olive 45, lemon 20, yeast 3, salt 7 | spinach pie pastry
Mahshi, stuffed vegetables with rice | Egypt, Iraq, Syria, Jordan | Vegetable dishes | bell-pepper | 3 pieces=200 | .88 | courgette 500, greenpepper 250, rice 180, crushedtomato 300, onion 100, parsley 30, oil 35, salt 9, water 250 | dolma kousa
Stuffed vine leaves with rice | Lebanon, Turkey, Greece, Syria | Vegetable dishes | leafy-green | piece=20 | .92 | grapeleaf 200, rice 200, onion 150, tomato 120, parsley 40, olive 60, lemon 40, water 400, salt 8 | warak enab dolma sarma yaprak
Batata harra | Lebanon, Syria | Vegetable dishes | potato | plate=170 | .72 | potato 700, olive 50, garlic 10, coriander 15, paprika 4, lemon 12, salt 6 | spicy potatoes
Loubia bil zeit | Lebanon, Syria, Palestine | Vegetable dishes | pea-pod | bowl=220 | .82 | greenbean 500, crushedtomato 350, onion 120, olive 45, garlic 10, salt 6, water 100 | green beans olive oil fasolia
Bamia, okra in tomato | Egypt, Iraq, Saudi Arabia, Lebanon | Vegetable dishes | pot-of-food | bowl=230 | .85 | okra 500, crushedtomato 400, onion 120, olive 35, garlic 12, lemon 15, salt 7, water 150 | okra stew
Mandi-style rice, plain | Yemen, Saudi Arabia | Rice dishes | cooked-rice | plate=250 | .92 | rice 300, water 600, onion 100, ghee 35, raisins 20, spice 6, salt 9 | kabsa bukhari
Sayadieh, fish with rice | Lebanon, Syria, Egypt | Fish dishes | fish | plate=330 | .88 | whitefish 450, rice 250, water 550, onion 300, olive 55, pinenut 15, cumin 4, salt 10 | fisherman rice
Grilled fish with lemon | Gulf countries, Egypt, Turkey | Fish dishes | fish | piece=130 | .8 | snapper 600, olive 25, lemon 30, garlic 8, cumin 3, salt 7 | samak mashwi
Samak harra | Lebanon, Syria | Fish dishes | fish | piece with sauce=200 | .85 | snapper 500, tahini 80, lemon 50, walnut 40, coriander 20, garlic 12, olive 25, chili 8, salt 7, water 80 | spicy fish tahini
Balaleet | United Arab Emirates, Kuwait, Bahrain | Breakfast | spaghetti | bowl=220 | .92 | pasta 200, water 300, egg 200, sugar 60, ghee 35, cardamom 1, saffron 0.2, salt 3 | sweet vermicelli egg
Luqaimat | United Arab Emirates, Kuwait, Saudi Arabia | Sweets | dango | piece=18 | .82 | flour 250, water 230, oil 55, molasses 80, yeast 4, sugar 10, sesame 8, salt 2 | awameh date syrup dumplings
Chebab pancakes | United Arab Emirates | Breakfast | pancakes | piece=60 | .85 | flour 250, water 330, egg 50, sugar 20, yeast 3, cardamom 1, saffron 0.2, ghee 20, salt 2 | emirati
Jareesh, plain | Saudi Arabia | Grain dishes | bowl-with-spoon | bowl=250 | .85 | wheatgrain 200, water 900, yogurt 250, onion 120, ghee 35, cumin 3, salt 8 | crushed wheat
Saloona, vegetable | Gulf countries | Curries and stews | pot-of-food | bowl=250 | .9 | potato 250, carrot 150, courgette 200, aubergine 150, crushedtomato 300, onion 120, oil 30, spice 8, salt 8, water 450 | salona stew
Saltah-style vegetable stew | Yemen | Curries and stews | pot-of-food | bowl=250 | .88 | potato 250, tomato 200, okra 150, onion 120, egg 100, oil 30, spice 6, garlic 8, salt 8, water 400 | yemeni
Malawach | Yemen | Breads | flatbread | piece=110 | .85 | flour 300, water 170, butter 90, sugar 8, salt 6 | flaky fried
Aseeda | Sudan, Yemen, Libya | Grain dishes | bowl-with-spoon | bowl=250 | .92 | atta 200, water 750, ghee 30, salt 4 | asida porridge
Mulah bamia, plain | Sudan | Curries and stews | pot-of-food | bowl=230 | .88 | okra 350, crushedtomato 200, onion 200, oil 35, peanut 40, garlic 8, salt 7, water 400 | sudanese okra stew
Peanut salad with tomato | Sudan | Salads and sides | green-salad | bowl=150 | 1 | tomato 250, cucumber 120, onion 60, peanut 60, lime 20, oil 10, salt 4 | salata dakwa
Basbousa | Egypt, Syria, Palestine | Sweets | custard | piece=75 | .88 | semolina 250, yogurt 200, sugar 250, butter 100, drycoconut 50, water 150, almond 20, bakingpowder 6 | namoura revani semolina cake
Maamoul with dates | Lebanon, Syria, Gulf countries | Sweets | cookie | piece=35 | .92 | semolina 250, flour 80, butter 150, dates 250, sugar 40, water 60, cinnamon 1 | date cookies eid
Um Ali | Egypt | Sweets | custard | bowl=180 | .85 | flour 130, butter 60, milk 700, sugar 90, cream 80, raisins 30, almond 25, pistachio 15, drycoconut 15 | bread pudding
Rice pudding, Arabic style | Egypt, Lebanon | Sweets | custard | bowl=150 | .85 | shortrice 100, milk 1000, sugar 100, cornstarch 12, pistachio 10 | roz bel laban
Muhallabia | Lebanon, Egypt, Gulf countries | Sweets | custard | bowl=140 | .92 | milk 800, cornstarch 55, sugar 85, pistachio 12 | milk pudding muhalabia
Halva, sesame | Lebanon, Syria, Turkey, Egypt | Sweets | honey-pot | piece=30 | .95 | tahini 300, sugar 280, water 60, pistachio 30 | halawa tahini
Date balls with nuts | Saudi Arabia, United Arab Emirates | Sweets | dango | piece=20 | 1 | dates 300, walnut 80, almond 40, sesame 20, butter 15 | energy balls
Dates with milk | Gulf countries | Snacks | glass-of-milk | 3 dates and 1 cup=270 | 1 | dates 25, milk 245 | iftar
Arabic coffee | Saudi Arabia, United Arab Emirates | Drinks | teacup-without-handle | small cup=60 | 1 | coffee 500, cardamom 3, saffron 0.1 | gahwa qahwa
Mint tea with sugar | Morocco, Tunisia, Algeria | Drinks | teacup-without-handle | small glass=120 | 1 | greentea 600, mint 15, sugar 50 | moroccan atay
Hibiscus drink with sugar | Egypt, Sudan, Senegal, Nigeria | Drinks | cup-with-straw | glass=250 | 1 | hibiscus 900, sugar 80 | karkade bissap zobo
Laban ayran | Lebanon, Syria, Turkey, Gulf countries | Drinks | glass-of-milk | glass=250 | 1 | yogurt 450, water 300, salt 4 | ayran buttermilk yogurt drink
Jallab style date drink | Lebanon, Syria | Drinks | cup-with-straw | glass=250 | 1 | dates 80, water 420, raisins 20, pinenut 5 | date syrup

# North Africa
Vegetable couscous | Morocco, Algeria, Tunisia | Grain dishes | pot-of-food | plate=350 | .9 | couscous 250, water 850, carrot 200, courgette 200, chickpea 200, pumpkin 200, onion 120, tomato 150, olive 40, spice 6, salt 10 | kuskus
Harira | Morocco, Algeria | Soups | steaming-bowl | bowl=300 | .92 | lentil 100, chickpea 200, crushedtomato 350, celery 80, onion 100, flour 35, olive 25, coriander 20, water 1000, spice 4, salt 9 | ramadan soup
Vegetable tagine | Morocco | Curries and stews | pot-of-food | plate=280 | .85 | potato 250, carrot 200, courgette 200, chickpea 200, onion 150, olives 50, olive 40, apricots 40, spice 6, salt 8, water 250 | tajine
Fish tagine | Morocco | Fish dishes | pot-of-food | plate=300 | .85 | whitefish 500, potato 250, tomato 200, greenpepper 100, olives 50, olive 40, lemon 25, garlic 10, coriander 15, spice 5, salt 9, water 120 | tajine chermoula
Zaalouk | Morocco | Salads and sides | eggplant | bowl=130 | .7 | aubergine 600, tomato 350, olive 40, garlic 10, coriander 10, paprika 4, cumin 3, salt 6 | aubergine tomato
Bissara | Morocco, Egypt | Soups | beans | bowl=280 | .93 | favadry 220, water 1100, garlic 12, olive 35, cumin 4, paprika 2, salt 8 | fava soup
Msemen | Morocco, Algeria | Breads | flatbread | piece=85 | .84 | flour 200, semolina 120, water 200, oil 40, butter 25, sugar 4, salt 5 | square pancake rghaif
Baghrir | Morocco, Algeria | Breakfast | pancakes | piece=45 | .85 | semolina 200, flour 60, water 420, yeast 4, sugar 6, bakingpowder 5, salt 3 | thousand hole pancake
Moroccan round bread | Morocco | Breads | bread | quarter=100 | .85 | flour 300, semolina 100, water 250, yeast 5, sugar 5, salt 7 | khobz
Mechouia salad | Tunisia | Salads and sides | bell-pepper | bowl=130 | .75 | greenpepper 350, tomato 300, onion 100, garlic 10, olive 35, tunacan 60, egg 50, salt 5 | grilled pepper
Lablabi | Tunisia | Soups | steaming-bowl | bowl=320 | .93 | chana 200, water 1100, flour 90, olive 40, garlic 12, lemon 20, cumin 5, egg 100, salt 9 | chickpea soup
Brik with egg and tuna | Tunisia | Snacks | dumpling | piece=130 | .88 | flour 80, water 35, egg 200, tunacan 80, potato 80, parsley 12, oil 45, capers 8, salt 3 | pastry
Chakhchoukha-style bread and chickpeas | Algeria | Bread dishes | pot-of-food | plate=320 | .9 | flour 250, chickpea 250, crushedtomato 300, onion 120, courgette 150, olive 40, spice 6, water 500, salt 10 | algerian

# Turkey, Iran, Central Asia, Caucasus
Red lentil soup | Turkey | Soups | steaming-bowl | bowl=280 | .93 | redlentil 180, water 1100, onion 100, carrot 80, potato 100, butter 25, tomatopaste 20, paprika 3, mint 3, salt 8 | mercimek corbasi
Menemen | Turkey | Egg dishes | shallow-pan-of-food | plate=230 | .82 | egg 250, tomato 350, greenpepper 150, onion 60, olive 25, paprika 2, salt 5 | scrambled eggs tomato
Imam bayildi | Turkey | Vegetable dishes | eggplant | half aubergine=200 | .75 | aubergine 700, onion 250, tomato 300, olive 70, garlic 15, parsley 15, sugar 5, salt 7 | stuffed aubergine
Bulgur pilaf | Turkey, Syria | Grain dishes | cooked-rice | plate=220 | .92 | bulgur 250, water 550, tomato 150, onion 100, greenpepper 60, butter 35, tomatopaste 20, salt 8 | pilavi
Kisir | Turkey | Salads and sides | green-salad | bowl=180 | .97 | bulgur 200, water 300, tomatopaste 40, springonion 60, parsley 50, cucumber 100, olive 45, lemon 35, salt 6 | bulgur salad
Green beans in olive oil | Turkey | Vegetable dishes | pea-pod | plate=200 | .82 | greenbean 500, tomato 250, onion 120, olive 50, sugar 5, salt 6, water 120 | zeytinyagli fasulye
White bean stew | Turkey, Greece | Lentils and beans | beans | bowl=250 | .88 | whitebean 500, onion 130, crushedtomato 200, butter 30, tomatopaste 25, greenpepper 60, salt 8, water 350 | kuru fasulye
Simit | Turkey | Breads | bagel | piece=110 | .85 | flour 400, water 220, sesame 70, molasses 35, oil 15, yeast 6, sugar 6, salt 7 | sesame bread ring
Vegetable gozleme | Turkey | Breads | stuffed-flatbread | piece=180 | .82 | flour 250, water 150, spinach 300, onion 80, potato 150, olive 35, salt 7 | flatbread spinach potato
Yogurt soup | Turkey, Iran, Azerbaijan | Soups | steaming-bowl | bowl=250 | .93 | yogurt 450, water 650, rice 60, flour 20, egg 50, butter 20, mint 3, salt 7 | yayla corbasi dovga
Cacik | Turkey, Greece | Salads and sides | bowl-with-spoon | bowl=150 | 1 | yogurt 450, cucumber 250, garlic 5, olive 12, mint 5, water 60, salt 4 | tzatziki yogurt cucumber
Baklava | Turkey, Syria, Lebanon, Greece | Sweets | honey-pot | piece=50 | .9 | flour 200, water 170, butter 180, walnut 150, pistachio 100, sugar 260, lemon 6 | baklawa pastry nuts
Ashure | Turkey | Sweets | bowl-with-spoon | bowl=200 | .85 | wheatgrain 120, chickpea 100, whitebean 100, sugar 170, apricots 60, figs 50, raisins 40, walnut 30, pomegranate 40, water 1100 | noah's pudding
Turkish tea with sugar | Turkey, Azerbaijan | Drinks | teacup-without-handle | small glass=110 | 1 | tea 210, sugar 8 | cay
Ghormeh sabzi, no meat | Iran | Curries and stews | pot-of-food | bowl=250 | .82 | spinach 250, parsley 150, coriander 80, leek 120, kidney 250, onion 120, lime 25, oil 50, turmeric 3, salt 8, water 450 | herb stew persian khoresh
Kuku sabzi | Iran | Egg dishes | herb | slice=100 | .8 | egg 300, parsley 90, coriander 60, dill 30, springonion 80, walnut 30, oil 35, turmeric 2, salt 5 | herb omelette persian
Mirza ghasemi | Iran | Egg dishes | eggplant | bowl=180 | .72 | aubergine 600, tomato 250, egg 150, garlic 25, olive 40, turmeric 2, salt 6 | smoky aubergine egg persian
Adas polo | Iran | Rice dishes | cooked-rice | plate=280 | .9 | rice 300, lentil 120, water 800, raisins 60, dates 40, onion 120, butter 45, cinnamon 2, saffron 0.2, salt 9 | persian lentil rice
Sabzi polo with fish | Iran | Fish dishes | fish | plate=330 | .88 | whitefish 400, rice 280, water 600, dill 40, parsley 60, coriander 40, butter 50, garlic 8, salt 10 | herb rice fish persian nowruz
Ash reshteh | Iran | Soups | steaming-bowl | bowl=320 | .9 | pasta 120, chickpea 150, kidney 150, lentil 60, spinach 200, parsley 80, onion 150, yogurt 100, oil 35, mint 5, water 1100, salt 10 | noodle bean soup persian
Mast o khiar | Iran | Salads and sides | bowl-with-spoon | bowl=140 | 1 | yogurt 450, cucumber 200, walnut 25, raisins 20, mint 5, salt 3 | yogurt cucumber persian
Sholeh zard | Iran | Sweets | custard | bowl=150 | .88 | shortrice 130, water 1000, sugar 230, butter 35, almond 20, saffron 0.3, cinnamon 1 | saffron rice pudding persian
Barbari-style bread | Iran | Breads | baguette-bread | piece=100 | .85 | flour 400, water 260, yeast 6, oil 10, sesame 8, sugar 5, salt 7 | persian flatbread nan
Bolani | Afghanistan | Breads | stuffed-flatbread | piece=150 | .84 | flour 250, water 150, potato 300, leek 100, coriander 20, oil 50, salt 8 | potato leek flatbread
Afghan rice with carrots and raisins | Afghanistan | Rice dishes | cooked-rice | plate=280 | .9 | rice 300, water 600, carrot 200, raisins 70, almond 30, onion 120, oil 55, sugar 12, spice 6, salt 9 | kabuli pulao no meat
Aush | Afghanistan | Soups | steaming-bowl | bowl=320 | .92 | pasta 150, kidney 150, chickpea 100, spinach 120, crushedtomato 150, yogurt 150, onion 80, oil 25, mint 3, water 1000, salt 9 | noodle soup
Borani banjan | Afghanistan | Vegetable dishes | eggplant | plate=220 | .78 | aubergine 600, tomato 250, yogurt 180, onion 80, oil 60, garlic 10, turmeric 2, salt 6 | aubergine yogurt
Vegetable plov | Uzbekistan, Kazakhstan, Tajikistan | Rice dishes | cooked-rice | plate=280 | .9 | rice 300, carrot 300, chickpea 150, onion 150, water 600, oil 60, cumin 5, garlic 15, salt 10 | pilaf osh
Non, round bread | Uzbekistan, Tajikistan | Breads | bread | quarter=90 | .86 | flour 400, water 240, yeast 5, milk 40, oil 10, sesame 4, sugar 5, salt 7 | tandir
Lagman, vegetable | Uzbekistan, Kyrgyzstan, China | Noodles and pasta | steaming-bowl | bowl=350 | .9 | flour 250, water 900, greenpepper 150, aubergine 150, tomato 200, radish 100, celery 60, onion 100, oil 40, garlic 10, cumin 3, salt 10 | noodles uyghur
Lobio | Georgia | Lentils and beans | beans | bowl=230 | .88 | kidney 500, onion 150, walnut 60, coriander 20, garlic 10, vinegar 15, oil 25, water 250, salt 7 | bean stew

# Southeast Asia
Nasi lemak rice | Malaysia, Singapore, Indonesia, Brunei | Rice dishes | cooked-rice | plate=200 | .95 | rice 300, cocomilk 300, water 300, ginger 8, salt 7 | coconut rice
Nasi lemak with egg and peanuts | Malaysia, Singapore, Brunei | Rice dishes | curry-rice | plate=330 | .92 | rice 200, cocomilk 200, water 220, egg 100, cucumber 100, peanut 40, redchili 25, onion 60, tamarind 8, sugar 12, oil 25, salt 7 | sambal
Nasi goreng, egg and vegetable | Indonesia, Malaysia, Singapore | Rice dishes | shallow-pan-of-food | plate=300 | .9 | rice 220, water 420, egg 150, onion 80, carrot 80, cabbage 80, redchili 15, garlic 10, oil 40, brownsugar 8, salt 7 | fried rice
Egg fried rice | China, Singapore, Malaysia | Rice dishes | cooked-rice | plate=280 | .92 | rice 220, water 440, egg 180, peas 80, springonion 50, oil 40, garlic 6, salt 6 | chinese
Mee goreng, vegetable and egg | Malaysia, Indonesia, Singapore | Noodles and pasta | spaghetti | plate=300 | .92 | eggnoodle 200, water 320, egg 100, tofu 120, beansprout 100, cabbage 100, tomato 80, redchili 15, oil 40, sugar 8, salt 8 | fried noodles mie
Gado-gado | Indonesia | Salads and sides | green-salad | plate=300 | .93 | cabbage 150, greenbean 120, beansprout 100, potato 200, tempeh 100, egg 100, peanut 90, brownsugar 15, tamarind 8, garlic 5, redchili 8, water 130, oil 20, salt 5 | peanut sauce salad
Tempeh, pan-fried | Indonesia, Malaysia | Lentils and beans | tamale | piece=40 | .9 | tempeh 300, oil 30, garlic 5, salt 3 | tempe goreng
Tempeh orek, sweet | Indonesia | Lentils and beans | peanuts | cup=130 | .85 | tempeh 350, brownsugar 40, onion 60, redchili 12, garlic 8, oil 35, tamarind 6, water 60, salt 5 | tempe kering
Tahu goreng | Indonesia, Malaysia | Lentils and beans | custard | piece=60 | .82 | tofu 400, oil 35, garlic 4, salt 4 | fried tofu bean curd
Sayur lodeh | Indonesia, Malaysia | Curries and stews | pot-of-food | bowl=280 | .92 | cocomilk 300, water 500, cabbage 150, greenbean 120, aubergine 120, carrot 80, tempeh 100, tofu 100, onion 60, garlic 8, turmeric 2, oil 15, salt 8 | vegetable coconut
Sayur asem | Indonesia | Soups | steaming-bowl | bowl=280 | .95 | corn 200, greenbean 120, peanut 40, water 900, tamarind 20, onion 40, redchili 10, brownsugar 12, salt 7 | tamarind vegetable soup
Laksa, vegetable and egg | Malaysia, Singapore | Noodles and pasta | steaming-bowl | bowl=450 | .94 | ricenoodle 180, cocomilk 400, water 900, tofu 200, egg 150, beansprout 120, onion 80, redchili 15, garlic 10, ginger 8, turmeric 3, oil 25, salt 11 | coconut noodle soup curry
Ikan bakar | Indonesia, Malaysia | Fish dishes | fish | piece=130 | .8 | mackerel 600, tamarind 15, redchili 20, garlic 10, turmeric 3, oil 20, brownsugar 8, salt 8 | grilled fish
Fish in sambal | Malaysia, Indonesia | Fish dishes | fish | piece with sauce=160 | .84 | mackerel 500, redchili 60, onion 120, tomato 100, tamarind 12, oil 45, brownsugar 10, garlic 10, salt 8 | ikan sambal
Fish rendang | Malaysia, Indonesia | Fish dishes | pot-of-food | bowl=220 | .75 | kingfish 500, cocomilk 400, drycoconut 40, onion 120, redchili 25, ginger 12, garlic 12, turmeric 3, oil 20, salt 9 | coconut curry
Asam pedas fish | Malaysia, Indonesia | Fish dishes | pot-of-food | bowl=250 | .9 | mackerel 450, water 500, tamarind 30, redchili 30, okra 100, tomato 120, onion 80, oil 25, turmeric 2, salt 9 | sour spicy tamarind
Roti canai | Malaysia, Singapore, Thailand | Breads | flatbread | piece=95 | .84 | flour 300, water 160, ghee 60, egg 30, condensed 12, salt 5 | prata
Murtabak, vegetable and egg | Malaysia, Singapore, Indonesia, Yemen | Breads | stuffed-flatbread | piece=220 | .85 | flour 250, water 140, egg 250, onion 200, cabbage 100, ghee 50, spice 5, salt 8 | mutabbaq
Lontong, rice cake | Indonesia, Malaysia | Rice dishes | rice-ball | piece=100 | 1 | rice 200, water 420 | ketupat compressed rice
Pandesal-style rolls, homemade | Philippines | Breads | bread | roll=40 | .87 | breadflour 400, water 190, milk 60, sugar 45, oil 25, yeast 6, salt 6 | bread rolls
Ginataang vegetables | Philippines | Curries and stews | pot-of-food | bowl=230 | .88 | pumpkin 350, greenbean 200, cocomilk 350, onion 80, garlic 10, ginger 8, oil 15, water 150, salt 7 | coconut squash ginataan
Pinangat-style taro leaves | Philippines | Vegetable dishes | leafy-green | bowl=200 | .8 | taroleaf 350, cocomilk 400, chili 20, ginger 10, garlic 8, salt 6, water 100 | laing coconut
Fish sinigang | Philippines | Soups | steaming-bowl | bowl=350 | .95 | tilapia 400, water 1000, tamarind 35, radish 120, tomato 120, okra 80, spinach 80, onion 60, salt 9 | sour soup
Tom yum style fish soup | Thailand | Soups | steaming-bowl | bowl=320 | .95 | whitefish 300, water 900, mushroom 150, tomato 120, lime 40, redchili 10, ginger 10, coriander 8, salt 8 | hot sour
Green vegetable curry with coconut | Thailand | Curries and stews | pot-of-food | bowl=280 | .9 | cocomilk 400, aubergine 200, greenbean 120, tofu 200, chili 20, basil 10, garlic 10, ginger 8, oil 15, sugar 8, water 250, salt 8 | thai curry
Rice noodles, stir-fried with egg and peanuts | Thailand | Noodles and pasta | spaghetti | plate=300 | .9 | ricenoodle 200, water 350, egg 150, tofu 120, beansprout 120, peanut 40, tamarind 20, brownsugar 25, oil 40, springonion 30, salt 8 | pad thai style
Mango with sticky rice | Thailand, Laos | Sweets | mango | plate=250 | .95 | stickyrice 200, water 220, cocomilk 220, sugar 70, mango 350, salt 2 | khao niao mamuang
Papaya salad, no fish sauce | Thailand, Laos | Salads and sides | green-salad | bowl=180 | 1 | papaya 300, tomato 100, greenbean 60, peanut 25, lime 35, brownsugar 15, redchili 8, garlic 4, salt 4 | som tam
Pho-style noodle soup, vegetable | Vietnam | Noodles and pasta | steaming-bowl | bowl=500 | .96 | ricenoodle 180, water 1500, tofu 200, beansprout 120, mushroom 120, springonion 40, basil 10, lime 20, ginger 12, onion 80, salt 11 | vietnamese
Fresh rice paper rolls with tofu | Vietnam | Snacks | tamale | roll=80 | 1 | riceflour 60, water 60, ricenoodle 50, tofu 150, lettuce 80, carrot 80, cucumber 80, mint 10, basil 8 | summer rolls spring
Cendol | Malaysia, Indonesia, Singapore | Sweets | shaved-ice | bowl=250 | 1 | riceflour 50, water 500, cocomilk 200, brownsugar 80, adzuki 20 | chendol
Pisang goreng | Indonesia, Malaysia, Singapore | Snacks | banana | piece=65 | .85 | banana 400, flour 90, riceflour 30, water 130, oil 45, sugar 10, salt 1 | banana fritter
Teh tarik | Malaysia, Singapore, Brunei | Drinks | hot-beverage | cup=220 | 1 | tea 360, condensed 60, milk 40 | pulled tea

# East Asia
Vegetable stir-fry | China | Vegetable dishes | shallow-pan-of-food | plate=220 | .82 | broccoli 200, carrot 120, redpepper 120, mushroom 120, greenbean 100, oil 28, garlic 8, ginger 6, cornstarch 6, water 50, salt 5 | chinese wok
Tomato and egg stir-fry | China | Egg dishes | tomato | plate=220 | .86 | egg 250, tomato 400, oil 30, springonion 20, sugar 6, salt 5 | scrambled
Congee | China, Hong Kong | Rice dishes | bowl-with-spoon | bowl=350 | .9 | rice 120, water 1500, ginger 8, springonion 15, salt 6 | rice porridge jook bubur
Braised tofu with vegetables | China | Lentils and beans | pot-of-food | bowl=230 | .85 | tofu 400, mushroom 120, carrot 80, napa 150, oil 28, garlic 8, ginger 6, cornstarch 8, water 180, salt 6 | bean curd
Vegetable dumplings, steamed | China | Snacks | dumpling | piece=28 | .95 | flour 220, water 120, napa 250, carrot 80, mushroom 80, tofu 100, sesameoil 12, ginger 6, salt 7 | jiaozi
Steamed bun, plain | China | Breads | bread | bun=60 | .98 | flour 300, water 150, yeast 4, sugar 20 | mantou
Scallion pancake | China, Taiwan | Breads | pancakes | piece=90 | .85 | flour 250, water 150, springonion 80, oil 45, sesameoil 8, salt 5 | cong you bing
Hand-pulled noodle soup, vegetable | China | Noodles and pasta | steaming-bowl | bowl=450 | .95 | flour 250, water 1300, radish 150, napa 150, coriander 15, chili 10, oil 18, garlic 8, salt 11 | lanzhou halal lamian
Steamed fish with ginger | China | Fish dishes | fish | piece=130 | .87 | snapper 500, ginger 20, springonion 30, oil 20, salt 5 | cantonese
Rice balls, plain | Japan | Rice dishes | rice-ball | piece=100 | 1 | shortrice 200, water 270, salt 3 | onigiri
Salmon rice bowl | Japan | Fish dishes | rice-ball | bowl=350 | .92 | shortrice 200, water 270, salmon 300, cucumber 120, avocado 100, sesame 8, lemon 12, salt 5 | donburi
Vegetable sushi roll, homemade | Japan | Snacks | sushi | piece=28 | 1 | shortrice 200, water 260, cucumber 120, avocado 120, carrot 60, sugar 10, vinegar 20, salt 3 | maki
Soba noodle bowl | Japan | Noodles and pasta | steaming-bowl | bowl=350 | .95 | soba 200, water 900, mushroom 100, spinach 120, springonion 30, ginger 6, sesame 8, salt 7 | buckwheat noodles
Vegetable tempura | Japan | Snacks | french-fries | plate=150 | .85 | flour 130, water 180, egg 50, sweetpotato 150, aubergine 120, greenbean 80, oil 65, salt 4 | fried battered
Bibimbap, vegetable and egg | South Korea | Rice dishes | curry-rice | bowl=400 | .9 | shortrice 220, water 300, spinach 150, carrot 100, beansprout 120, mushroom 100, courgette 100, egg 150, sesameoil 20, oil 20, redchili 10, garlic 6, salt 8 | korean mixed rice
Japchae, vegetable | South Korea | Noodles and pasta | spaghetti | plate=230 | .88 | ricenoodle 200, water 350, spinach 120, carrot 100, mushroom 120, onion 80, sesameoil 22, oil 15, sugar 12, sesame 6, salt 6 | glass noodles korean
Kimbap, vegetable and egg | South Korea | Snacks | sushi | piece=25 | 1 | shortrice 200, water 260, egg 100, carrot 80, spinach 80, cucumber 80, sesameoil 12, sesame 5, salt 5 | korean rice roll gimbap
Tofu and mushroom soup | South Korea, Japan | Soups | steaming-bowl | bowl=300 | .97 | softtofu 250, water 800, mushroom 100, springonion 25, garlic 6, sesameoil 8, salt 7 | tofu soup
Sweet red bean soup | China, Japan, South Korea | Sweets | beans | bowl=220 | .85 | adzuki 200, water 1200, sugar 130 | adzuki shiruko
Mochi with red bean | Japan | Sweets | dango | piece=50 | .95 | stickyrice 180, water 230, adzuki 70, sugar 100, cornstarch 15 | daifuku rice cake
Milk tea with tapioca | Taiwan | Drinks | bubble-tea | glass=400 | 1 | tea 450, milk 180, tapioca 45, water 90, brownsugar 45 | bubble boba
Matcha-style green tea with milk | Japan | Drinks | hot-beverage | cup=250 | 1 | greentea 180, milk 220, sugar 10 | latte

# Africa south of the Sahara
Jollof rice, vegetable | Nigeria, Ghana, Senegal | Rice dishes | cooked-rice | plate=280 | .88 | rice 300, water 500, crushedtomato 350, redpepper 150, onion 150, tomatopaste 40, oil 55, redchili 10, thyme 1, spice 4, salt 10 | west african
Fish jollof | Nigeria, Ghana, Senegal | Fish dishes | curry-rice | plate=330 | .88 | rice 280, water 480, mackerel 300, crushedtomato 300, redpepper 120, onion 150, tomatopaste 40, oil 40, redchili 10, salt 11 | thieboudienne
Fufu, cassava | Ghana, Nigeria, Congo | Grain dishes | potato | ball=250 | .95 | cassava 600, water 450 | swallow
Pounded yam | Nigeria, Ghana | Grain dishes | potato | ball=250 | .95 | yam 700, water 250 | iyan swallow
Ugali | Kenya, Tanzania, Uganda | Grain dishes | rice-cracker | piece=250 | .9 | cornmeal 250, water 700 | sadza nshima pap posho
Egusi-style greens stew | Nigeria | Curries and stews | pot-of-food | bowl=250 | .85 | pumpkinseed 150, spinach 400, redpepper 150, onion 120, palmoil 60, redchili 15, water 400, salt 8 | pumpkin melon seed soup
Okra soup | Nigeria, Ghana, Mali | Soups | pot-of-food | bowl=250 | .9 | okra 400, tomato 150, onion 100, palmoil 40, redchili 12, water 500, whitefish 150, salt 8 | fish
Peanut stew, vegetable | Senegal, Mali, Ghana, Gambia | Curries and stews | pot-of-food | bowl=280 | .88 | peanut 130, sweetpotato 300, spinach 150, crushedtomato 300, onion 120, oil 25, redchili 8, ginger 8, garlic 8, water 500, salt 9 | maafe groundnut
Black-eyed pea fritters | Nigeria, Senegal, Mali | Snacks | falafel | piece=35 | .85 | blackeye 250, water 260, onion 80, redchili 10, oil 60, salt 6 | akara koose accara
Moi moi | Nigeria | Lentils and beans | tamale | piece=150 | .97 | blackeye 250, water 380, redpepper 120, onion 100, oil 50, egg 100, redchili 8, salt 8 | steamed bean pudding
Red-red | Ghana | Lentils and beans | beans | plate=280 | .85 | blackeyecooked 450, crushedtomato 250, onion 120, palmoil 55, plantain 300, ginger 8, redchili 8, salt 8, water 100 | beans plantain
Fried plantain | Nigeria, Ghana, Cameroon, Caribbean | Snacks | banana | 5 slices=100 | .8 | plantain 500, oil 50, salt 2 | dodo kelewele maduros
Injera, teff | Ethiopia, Eritrea | Breads | pancakes | piece=120 | .75 | teffgrain 300, water 650, salt 4 | sourdough flatbread
Misir wot | Ethiopia, Eritrea | Lentils and beans | pot-of-food | bowl=230 | .88 | redlentil 220, water 750, onion 250, tomatopaste 25, oil 50, paprika 10, garlic 12, ginger 8, spice 6, salt 8 | red lentil stew berbere
Shiro wot | Ethiopia, Eritrea | Lentils and beans | pot-of-food | bowl=230 | .9 | besan 140, water 750, onion 200, tomato 100, oil 45, garlic 12, paprika 8, salt 8 | chickpea flour stew
Gomen | Ethiopia, Eritrea | Vegetable dishes | leafy-green | bowl=180 | .78 | kale 500, onion 150, oil 35, garlic 12, ginger 10, chili 8, water 120, salt 6 | collard greens
Githeri | Kenya | Lentils and beans | beans | bowl=280 | .9 | corn 350, kidney 350, potato 200, tomato 150, onion 100, oil 25, water 300, salt 8 | maize beans
Sukuma wiki | Kenya, Tanzania, Uganda | Vegetable dishes | leafy-green | bowl=160 | .78 | kale 500, tomato 150, onion 120, oil 28, salt 5 | kale greens
Coconut beans | Kenya, Tanzania | Lentils and beans | beans | bowl=250 | .88 | kidney 500, cocomilk 300, onion 100, tomato 150, oil 15, garlic 8, water 150, salt 7 | maharage ya nazi
Coconut fish curry, Swahili style | Kenya, Tanzania, Comoros | Fish dishes | pot-of-food | bowl=260 | .88 | snapper 500, cocomilk 350, tomato 200, onion 120, oil 20, lime 20, garlic 10, ginger 8, spice 7, salt 9, water 100 | samaki wa kupaka
Pilau rice, vegetable | Kenya, Tanzania, Somalia | Rice dishes | cooked-rice | plate=260 | .9 | rice 300, water 600, potato 200, onion 150, oil 45, garlic 10, ginger 8, spice 6, cumin 4, salt 9 | swahili
Mandazi | Kenya, Tanzania, Uganda | Breads | doughnut | piece=45 | .87 | flour 300, cocomilk 120, water 60, sugar 45, yeast 5, oil 50, cardamom 1, salt 2 | mahamri fried dough
Vegetable sambusa | Somalia, Kenya, Ethiopia | Snacks | dumpling | piece=55 | .85 | flour 180, water 85, lentil 120, onion 120, oil 65, chili 10, coriander 10, spice 4, salt 7 | lentil samosa
Canjeero | Somalia, Djibouti | Breads | pancakes | piece=60 | .82 | flour 180, cornmeal 60, water 400, yeast 3, sugar 6, oil 15, salt 4 | anjero lahoh
Somali rice, plain | Somalia | Rice dishes | cooked-rice | plate=250 | .92 | rice 300, water 600, onion 120, raisins 25, oil 45, spice 6, cardamom 1, salt 9 | bariis
Porridge, millet | Niger, Mali, Senegal, Nigeria | Breakfast | bowl-with-spoon | bowl=280 | .95 | milletflour 100, water 750, sugar 35, yogurt 150 | fura koko lakh
Sorghum porridge | Sudan, South Africa, Ethiopia | Breakfast | bowl-with-spoon | bowl=280 | .94 | sorghumflour 100, water 800, sugar 25, milk 100 | mabele
Chakalaka | South Africa | Lentils and beans | pot-of-food | bowl=200 | .82 | carrot 200, greenpepper 150, crushedtomato 300, onion 150, whitebean 250, oil 30, spice 8, redchili 8, salt 7 | relish
Pickled fish, Cape style | South Africa | Fish dishes | fish | piece with onions=170 | .88 | whitefish 500, onion 250, vinegar 120, water 80, sugar 40, oil 35, spice 8, salt 8 | cape malay

# Europe
Vegetable soup | Many countries | Soups | steaming-bowl | bowl=300 | .92 | carrot 150, potato 200, celery 80, leek 100, onion 80, greenbean 80, tomato 150, olive 20, water 1000, salt 8 | homemade
Tomato soup, homemade | Many countries | Soups | tomato | bowl=300 | .88 | crushedtomato 800, onion 120, carrot 80, olive 30, garlic 8, water 450, basil 5, sugar 6, salt 7 | cream free
Pumpkin soup | Many countries | Soups | steaming-bowl | bowl=300 | .92 | pumpkin 800, onion 120, potato 150, butter 25, cream 60, water 600, salt 7 | squash
Mushroom soup, homemade | Many countries | Soups | brown-mushroom | bowl=280 | .88 | mushroom 500, onion 100, butter 30, flour 25, milk 400, water 400, garlic 6, salt 7 | cream
Minestrone | Italy | Soups | steaming-bowl | bowl=320 | .92 | pasta 80, whitebean 200, carrot 100, celery 80, courgette 120, crushedtomato 300, onion 100, olive 30, spinach 60, water 900, salt 9 | vegetable
Pasta with tomato sauce | Italy | Noodles and pasta | spaghetti | plate=300 | .92 | pasta 320, water 420, crushedtomato 500, onion 80, olive 35, garlic 10, basil 6, salt 8 | spaghetti pomodoro marinara
Pasta with garlic and olive oil | Italy | Noodles and pasta | spaghetti | plate=230 | .95 | pasta 320, water 420, olive 60, garlic 20, parsley 10, redchili 5, salt 6 | aglio e olio
Pasta with vegetables | Italy | Noodles and pasta | spaghetti | plate=300 | .9 | pasta 280, water 370, courgette 200, redpepper 150, aubergine 150, crushedtomato 300, olive 45, garlic 10, salt 8 | primavera
Tuna pasta | Italy | Noodles and pasta | spaghetti | plate=300 | .92 | pasta 300, water 400, tunacan 220, crushedtomato 400, onion 80, olives 40, olive 30, garlic 8, salt 7 | fish
Vegetable lasagne, no cheese | Italy | Noodles and pasta | shallow-pan-of-food | piece=300 | .85 | pasta 200, crushedtomato 500, courgette 250, spinach 250, milk 500, flour 40, butter 45, onion 100, olive 20, garlic 8, salt 9 | white sauce
Flatbread with tomato and olives | Italy | Breads | flatbread | slice=110 | .85 | breadflour 350, water 230, crushedtomato 150, olives 50, olive 35, yeast 5, sugar 5, salt 8 | pizza marinara focaccia no cheese
Focaccia | Italy | Breads | bread | piece=80 | .87 | breadflour 400, water 280, olive 55, yeast 5, salt 8 | olive oil bread
Caponata | Italy | Vegetable dishes | eggplant | bowl=180 | .78 | aubergine 600, tomato 250, celery 120, onion 120, olives 50, capers 15, olive 60, vinegar 20, sugar 15, salt 5 | aubergine sicily
Bruschetta with tomato | Italy | Snacks | bread | piece=60 | .92 | breadflour 180, water 120, tomato 250, olive 25, garlic 6, basil 5, yeast 2, salt 5 | toast
Spanish potato omelette | Spain | Egg dishes | potato | slice=130 | .82 | potato 500, egg 350, onion 150, olive 60, salt 7 | tortilla espanola
Gazpacho | Spain | Soups | tomato | bowl=280 | 1 | tomato 800, cucumber 150, greenpepper 100, onion 40, olive 40, vinegar 20, garlic 5, water 100, salt 7 | cold soup
Vegetable paella | Spain | Rice dishes | shallow-pan-of-food | plate=320 | .85 | shortrice 300, water 800, redpepper 150, greenbean 150, peas 80, tomato 200, onion 100, olive 50, garlic 10, paprika 4, saffron 0.2, salt 10 | rice
Baked fish with potatoes | Spain, Portugal, Italy, Greece | Fish dishes | fish | plate=300 | .82 | whitefish 500, potato 500, tomato 200, onion 120, olive 45, lemon 20, garlic 8, parsley 8, salt 9 | mediterranean
Ratatouille | France | Vegetable dishes | eggplant | bowl=230 | .78 | aubergine 300, courgette 300, redpepper 200, tomato 400, onion 150, olive 45, garlic 12, thyme 1, salt 7 | vegetable stew
Crepe, plain | France | Breakfast | pancakes | piece=50 | .85 | flour 200, milk 450, egg 150, butter 30, sugar 10, salt 2 | pancake thin
Baguette, homemade | France | Breads | baguette-bread | quarter=65 | .84 | breadflour 400, water 270, yeast 4, salt 8 | french bread
Nicoise-style tuna salad | France | Salads and sides | green-salad | plate=300 | .97 | tunacan 160, potato 250, egg 100, greenbean 150, tomato 150, lettuce 80, olives 40, olive 30, vinegar 10, salt 4 | fish
Greek salad, no cheese | Greece | Salads and sides | green-salad | bowl=220 | 1 | tomato 300, cucumber 250, onion 60, greenpepper 80, olives 60, olive 35, vinegar 8, salt 3 | horiatiki
Fasolada | Greece | Lentils and beans | beans | bowl=300 | .92 | whitebean 500, carrot 120, celery 100, onion 120, crushedtomato 200, olive 50, water 600, salt 9 | bean soup
Gigantes, baked beans | Greece | Lentils and beans | beans | bowl=230 | .85 | whitebean 550, crushedtomato 400, onion 120, olive 50, garlic 8, parsley 12, salt 8, water 100 | giant beans
Spinach rice | Greece, Turkey | Rice dishes | leafy-green | bowl=230 | .82 | spinach 500, rice 130, water 350, onion 100, springonion 50, olive 45, dill 12, lemon 20, salt 7 | spanakorizo
Baked beans, homemade | United Kingdom, United States | Lentils and beans | beans | half cup=130 | .85 | whitebean 500, crushedtomato 250, tomatopaste 25, onion 60, brownsugar 25, vinegar 8, salt 6, water 100 | tomato
Beans on toast | United Kingdom | Breakfast | beans | 1 slice=170 | .9 | whitebean 250, crushedtomato 130, breadflour 130, water 130, brownsugar 10, butter 12, yeast 2, salt 5 | breakfast
Jacket potato with butter | United Kingdom, Ireland | Vegetable dishes | potato | potato=220 | .8 | potato 800, butter 30, salt 3 | baked potato
Mashed potatoes | United Kingdom, United States | Salads and sides | potato | cup=210 | .95 | potato 800, milk 100, butter 45, salt 6 | mash
Fish and chips, homemade | United Kingdom | Fish dishes | french-fries | plate=350 | .78 | whitefish 450, potato 700, flour 110, water 130, oil 100, bakingpowder 3, salt 8 | fried fish
Fish pie, homemade | United Kingdom | Fish dishes | pie | portion=300 | .88 | whitefish 400, salmon 150, potato 700, milk 400, butter 60, flour 35, peas 120, leek 100, salt 10 | potato topped
Poached or baked salmon | Many countries | Fish dishes | fish | fillet=130 | .84 | salmon 500, olive 10, lemon 20, salt 4 | plain
Cucumber sandwich | United Kingdom | Snacks | sandwich | sandwich=130 | .92 | breadflour 170, water 105, cucumber 180, butter 25, yeast 2, salt 4 | tea
Egg sandwich, no mayonnaise | United Kingdom, United States | Snacks | sandwich | sandwich=160 | .92 | breadflour 170, water 105, egg 200, yogurt 40, lettuce 30, butter 10, yeast 2, mustard 4, salt 5 | boiled egg
Tuna sandwich, no mayonnaise | United Kingdom, United States | Snacks | sandwich | sandwich=170 | .92 | breadflour 170, water 105, tunacan 160, yogurt 50, cucumber 80, lemon 8, yeast 2, salt 4 | fish
Scones, plain | United Kingdom, Ireland | Breads | bread | scone=60 | .87 | flour 300, butter 70, milk 170, sugar 35, bakingpowder 12, salt 2 | tea
Apple crumble | United Kingdom | Sweets | pie | bowl=150 | .85 | apple 700, flour 150, butter 90, sugar 100, oats 40, cinnamon 2 | crisp dessert
Potato soup | Germany, Poland, Ireland | Soups | steaming-bowl | bowl=300 | .92 | potato 600, leek 150, carrot 100, celery 60, onion 80, butter 25, water 900, salt 8 | kartoffelsuppe
Rye bread, homemade | Germany, Denmark, Finland, Russia | Breads | bread | slice=40 | .87 | ryeflour 350, breadflour 150, water 380, yeast 4, molasses 12, salt 9 | sourdough dark
White bread, homemade | Many countries | Breads | bread | slice=35 | .87 | breadflour 500, water 310, oil 15, sugar 8, yeast 6, salt 9 | loaf
Wholemeal bread, homemade | Many countries | Breads | bread | slice=38 | .87 | atta 500, water 350, oil 15, honey 10, yeast 6, salt 9 | whole wheat loaf
Potato pancakes | Germany, Poland, Ukraine | Snacks | pancakes | piece=60 | .78 | potato 700, onion 80, egg 60, flour 40, oil 60, salt 7 | latke reibekuchen
Pierogi with potato | Poland, Ukraine | Snacks | dumpling | piece=35 | 1 | flour 300, water 200, potato 400, onion 120, butter 35, egg 50, salt 8 | varenyky dumpling
Beetroot soup | Ukraine, Russia, Poland | Soups | steaming-bowl | bowl=320 | .92 | beet 350, cabbage 200, potato 200, carrot 100, onion 100, tomatopaste 30, oil 25, vinegar 10, dill 5, water 1000, salt 9 | borscht
Buckwheat kasha | Russia, Ukraine | Grain dishes | bowl-with-spoon | bowl=200 | .95 | buckwheatflour 200, water 500, butter 15, salt 4 | porridge
Blini, plain | Russia, Ukraine | Breakfast | pancakes | piece=45 | .85 | flour 160, buckwheatflour 60, milk 420, egg 100, butter 30, yeast 3, sugar 12, salt 3 | pancake
Oven-roasted vegetables | Many countries | Vegetable dishes | bell-pepper | cup=150 | .7 | carrot 200, redpepper 200, courgette 200, onion 150, butternut 200, olive 40, thyme 1, salt 5 | tray bake
Coleslaw with yogurt | Many countries | Salads and sides | green-salad | bowl=130 | 1 | cabbage 350, carrot 120, yogurt 150, lemon 15, honey 8, mustard 6, salt 3 | cabbage salad

# The Americas and the Caribbean
Rice and beans | Costa Rica, Cuba, Puerto Rico | Lentils and beans | beans | plate=280 | .9 | rice 220, water 440, blackbean 400, onion 120, greenpepper 100, oil 35, garlic 10, cumin 3, salt 9 | gallo pinto moros
Rice and peas | Jamaica, Barbados | Lentils and beans | cooked-rice | plate=260 | .92 | rice 250, water 300, cocomilk 250, kidney 250, onion 80, thyme 1, garlic 8, salt 8 | coconut caribbean
Black bean soup | Cuba, Brazil, Mexico | Soups | beans | bowl=300 | .9 | blackbean 600, onion 150, greenpepper 100, garlic 12, olive 30, cumin 5, lime 15, water 550, salt 9 | frijoles
Refried beans, homemade | Mexico | Lentils and beans | beans | half cup=125 | .85 | pinto 500, onion 80, oil 40, garlic 8, water 130, salt 6 | frijoles refritos
Corn tortilla, homemade | Mexico, Guatemala | Breads | flatbread | piece=28 | .8 | masa 200, water 260, salt 2 | tortilla maiz
Flour tortilla, homemade | Mexico | Breads | flatbread | piece=45 | .82 | flour 300, water 160, oil 40, salt 5 | wrap
Bean tacos | Mexico | Snacks | taco | taco=95 | .92 | masa 130, water 170, pinto 250, tomato 120, onion 50, lettuce 60, avocado 80, oil 18, lime 12, salt 6 | taco vegetarian
Fish tacos | Mexico | Fish dishes | taco | taco=120 | .88 | masa 130, water 170, tilapia 300, cabbage 120, tomato 100, avocado 80, lime 25, oil 30, coriander 8, salt 7 | baja
Bean and rice burrito | Mexico, United States | Snacks | burrito | burrito=280 | .92 | flour 180, water 330, rice 100, blackbean 250, tomato 120, avocado 100, lettuce 50, onion 40, oil 30, lime 12, salt 9 | wrap
Guacamole | Mexico | Dips and spreads | avocado | 4 tablespoons=60 | 1 | avocado 400, tomato 80, onion 40, lime 25, coriander 8, chili 6, salt 4 | avocado dip
Tomato salsa | Mexico | Dips and spreads | tomato | 4 tablespoons=60 | 1 | tomato 350, onion 80, coriander 12, chili 12, lime 20, salt 4 | pico de gallo
Bean tamales | Mexico, Guatemala | Snacks | tamale | piece=140 | 1 | masa 250, water 330, pinto 250, oil 70, redchili 10, salt 8 | steamed corn
Bean chilli, no meat | United States, Mexico | Lentils and beans | pot-of-food | bowl=280 | .87 | kidney 400, blackbean 200, crushedtomato 500, onion 150, redpepper 120, corn 100, olive 25, cumin 6, paprika 6, garlic 10, water 200, salt 9 | chili sin carne
Fish ceviche | Peru, Ecuador, Mexico | Fish dishes | fish | bowl=200 | .95 | whitefish 400, lime 150, onion 100, tomato 100, coriander 15, chili 10, corn 80, salt 7 | raw lime
Arepa, plain | Venezuela, Colombia | Breads | flatbread | piece=100 | .85 | cornmeal 250, water 330, oil 15, salt 5 | corn cake
Quinoa salad | Peru, Bolivia | Salads and sides | green-salad | bowl=220 | .97 | quinoa 180, water 340, tomato 150, cucumber 120, blackbean 150, corn 80, olive 30, lime 25, coriander 10, salt 6 | grain bowl
Causa with tuna | Peru | Fish dishes | potato | piece=200 | .93 | potato 700, tunacan 200, avocado 150, lime 40, oil 40, redchili 10, salt 8 | potato terrine
Callaloo-style greens | Jamaica, Trinidad and Tobago | Vegetable dishes | leafy-green | bowl=180 | .8 | taroleaf 350, okra 100, cocomilk 200, onion 80, garlic 8, chili 5, oil 12, salt 6 | caribbean
Doubles | Trinidad and Tobago | Snacks | stuffed-flatbread | piece=130 | .88 | flour 180, water 280, chickpea 350, onion 60, oil 50, spice 8, yeast 2, turmeric 2, salt 8 | bara channa
Vegetable roti wrap | Trinidad and Tobago, Guyana | Snacks | stuffed-flatbread | wrap=280 | .88 | flour 220, water 280, potato 250, chickpea 200, oil 45, onion 80, spice 9, salt 9 | caribbean curry
Escovitch fish | Jamaica | Fish dishes | fish | piece=160 | .82 | snapper 500, onion 120, carrot 80, redpepper 80, vinegar 80, oil 45, chili 8, sugar 8, salt 8 | fried vinegar
Cornbread, homemade | United States | Breads | shortcake | piece=65 | .87 | cornmeal 200, flour 120, milk 280, egg 100, oil 60, sugar 40, bakingpowder 12, salt 5 | corn bread
Pancakes, homemade | United States | Breakfast | pancakes | piece=65 | .86 | flour 220, milk 300, egg 100, butter 35, sugar 25, bakingpowder 10, salt 3 | american
Banana bread, homemade | United States | Sweets | bread | slice=70 | .87 | banana 350, flour 250, sugar 130, butter 90, egg 100, bakingpowder 8, walnut 50, cinnamon 2, salt 3 | cake
Oat cookies, homemade | United States | Sweets | cookie | cookie=30 | .88 | oats 200, flour 120, butter 120, brownsugar 130, egg 50, raisins 80, cinnamon 2, bakingpowder 4, salt 2 | oatmeal biscuit
Chocolate cake, homemade | Many countries | Sweets | shortcake | slice=85 | .88 | flour 220, sugar 220, cocoa 60, oil 110, milk 240, egg 100, bakingpowder 10, salt 3 | cocoa
Plain sponge cake, homemade | Many countries | Sweets | shortcake | slice=65 | .88 | flour 220, sugar 200, butter 170, egg 200, milk 60, bakingpowder 9, salt 2 | victoria
Pumpkin seeds and nuts granola | Many countries | Breakfast | bowl-with-spoon | half cup=55 | .9 | oats 300, honey 90, oil 50, almond 60, pumpkinseed 50, raisins 60, cinnamon 3, salt 2 | muesli homemade

# Breakfast, simple plates and drinks found in many countries
Porridge with milk | Many countries | Breakfast | bowl-with-spoon | bowl=250 | .92 | oats 100, milk 450, water 200, salt 1 | oatmeal
Porridge with water | Many countries | Breakfast | bowl-with-spoon | bowl=250 | .93 | oats 100, water 650, salt 1 | oatmeal
Porridge with banana and honey | Many countries | Breakfast | bowl-with-spoon | bowl=300 | .94 | oats 100, milk 400, water 200, banana 180, honey 30, salt 1 | oatmeal
Overnight oats | Many countries | Breakfast | jar | jar=250 | 1 | oats 120, milk 250, yogurt 150, chia 15, blueberry 80, honey 20 | oatmeal cold
Omelette, plain | Many countries | Egg dishes | cooking | 2 eggs=110 | .88 | egg 200, oil 12, salt 2 | eggs
Vegetable omelette | Many countries | Egg dishes | cooking | plate=180 | .85 | egg 200, onion 40, tomato 60, greenpepper 40, mushroom 40, oil 14, salt 3 | eggs masala
Scrambled eggs with butter | Many countries | Egg dishes | egg | 2 eggs=120 | .9 | egg 200, milk 30, butter 12, salt 2 | eggs
Yogurt with honey and nuts | Greece, Turkey, Lebanon | Breakfast | honey-pot | bowl=200 | 1 | yogurt 300, honey 30, walnut 25 | snack
Yogurt with fruit | Many countries | Breakfast | blueberries | bowl=220 | 1 | yogurt 300, blueberry 80, strawberry 80, banana 60 | snack parfait
Peanut butter and banana toast | Many countries | Breakfast | bread | slice=95 | .93 | atta 100, water 70, peanut 60, banana 160, yeast 2, salt 2 | bread
Avocado toast | Many countries | Breakfast | avocado | slice=110 | .93 | atta 100, water 70, avocado 200, lemon 8, yeast 2, salt 3 | bread
Green salad with olive oil | Many countries | Salads and sides | green-salad | bowl=120 | 1 | lettuce 250, cucumber 120, tomato 120, olive 20, lemon 15, salt 2 | side
Fruit salad | Many countries | Sweets | strawberry | bowl=200 | 1 | apple 150, orange 150, banana 120, strawberry 120, pineapple 120, mango 100 | fresh fruit
Boiled rice with yogurt | Many countries | Rice dishes | cooked-rice | bowl=250 | .97 | rice 150, water 300, yogurt 250, salt 2 | dahi chawal
Banana milkshake | Many countries | Drinks | cup-with-straw | glass=300 | 1 | milk 450, banana 200, sugar 12 | smoothie
Date milkshake | Many countries | Drinks | cup-with-straw | glass=300 | 1 | milk 500, dates 90 | smoothie khajoor
Avocado milkshake | Morocco, Indonesia, India | Drinks | avocado | glass=300 | 1 | milk 450, avocado 150, sugar 30 | smoothie jus alpukat
Strawberry smoothie | Many countries | Drinks | strawberry | glass=300 | 1 | strawberry 250, yogurt 250, milk 100, honey 15 | shake
Green smoothie | Many countries | Drinks | green-apple | glass=300 | 1 | spinach 60, banana 150, apple 150, water 250, lemon 10 | shake
Lemonade, homemade | Many countries | Drinks | lemon | glass=250 | 1 | water 800, lemon 100, sugar 90 | lemon drink
Lemonade with mint | Lebanon, Syria, Jordan, Palestine | Drinks | lemon | glass=250 | 1 | water 750, lemon 110, sugar 90, mint 12 | limonana
Watermelon juice, homemade | Many countries | Drinks | watermelon | glass=250 | 1 | watermelon 900, lime 10 | fresh
Hot chocolate, homemade | Many countries | Drinks | hot-beverage | cup=240 | 1 | milk 450, cocoa 14, sugar 28 | cocoa drink
Coffee with milk | Many countries | Drinks | hot-beverage | cup=240 | 1 | coffee 180, milk 60 | white coffee
Coffee with milk and sugar | Many countries | Drinks | hot-beverage | cup=245 | 1 | coffee 180, milk 60, sugar 8 | white coffee
Latte, homemade | Many countries | Drinks | hot-beverage | cup=300 | 1 | coffee 60, milk 240 | cafe au lait cappuccino
Iced coffee with milk | Many countries | Drinks | cup-with-straw | glass=300 | 1 | coffee 200, milk 90, sugar 10 | cold
Tea with sugar | Many countries | Drinks | hot-beverage | cup=200 | 1 | tea 192, sugar 8 | black
Golden milk | India, Pakistan | Drinks | hot-beverage | cup=220 | 1 | milk 430, turmeric 2, honey 14, cinnamon 0.5 | haldi doodh turmeric
`;

const FIELDS = 7;

export const DISHES = TEXT.split('\n')
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => {
    const parts = line.split('|').map((p) => p.trim());
    if (parts.length < FIELDS || parts.length > FIELDS + 1) throw new Error(`Check this dish: ${line}`);
    const [name, places, category, art, serving, left, items, words = ''] = parts;
    const [label, grams] = serving.split('=');
    return {
      name,
      places: places.split(',').map((p) => p.trim()),
      category,
      art,
      serving: { label: /^(\d|half)/.test(label) ? label : `1 ${label}`, grams: Number(grams) },
      left: Number(left),
      items: items.split(',').map((item) => {
        const [key, amount] = item.trim().split(' ');
        return [key, Number(amount)];
      }),
      words,
    };
  });
