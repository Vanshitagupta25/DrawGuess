const RAW = {
  animals: 'cat, dog, elephant, giraffe, penguin, dolphin, kangaroo, butterfly, spider, snake, rabbit, turtle, octopus, shark, owl, camel, monkey, lion, crab, frog, horse, bee, parrot, flamingo, hedgehog, peacock, squirrel, whale, zebra, scorpion',
  food: 'pizza, burger, ice cream, banana, watermelon, sandwich, popcorn, pancake, cupcake, noodles, sushi, taco, donut, cheese, strawberry, pineapple, carrot, broccoli, french fries, chocolate, samosa, popsicle, avocado, lollipop, pretzel, cookie, hot dog, mushroom, cherry, egg',
  objects: 'umbrella, glasses, key, clock, candle, scissors, backpack, lamp, telescope, guitar, camera, headphones, balloon, bucket, ladder, mirror, toothbrush, suitcase, hammer, wallet, calculator, microphone, compass, envelope, trophy, anchor, kite, piano, battery, sunglasses',
  nature: 'mountain, volcano, rainbow, waterfall, island, tornado, cactus, sunflower, lightning, snowman, moon, desert, forest, cloud, river, beach, iceberg, comet, leaf, campfire, cave, planet, star, tree',
  places: 'castle, lighthouse, bridge, pyramid, airport, hospital, school, farm, windmill, igloo, tent, skyscraper, church, stadium, library, bakery, circus, museum, playground, treehouse, factory, garden, submarine, tower, temple',
  actions: 'swimming, sleeping, dancing, running, cooking, fishing, climbing, singing, painting, skiing, laughing, jumping, reading, surfing, juggling, sneezing, typing, driving, camping, skating, hugging, yawning, whispering, waving, crying',
  vehicles: 'bicycle, helicopter, rocket, train, sailboat, ambulance, tractor, scooter, hot air balloon, bus, motorcycle, airplane, skateboard, truck, rickshaw, canoe, parachute, firetruck, taxi, jet ski',
  misc: 'robot, ghost, pirate, wizard, dragon, mermaid, vampire, astronaut, ninja, superhero, scarecrow, clown, magic wand, treasure map, crown, sword, shield, alien, snowflake, fireworks, birthday cake, chess, dice, puzzle, bowling, football, cricket bat, jellyfish, unicorn',
};

const difficultyOf = (w) => (w.length <= 5 ? 'easy' : w.length <= 9 ? 'medium' : 'hard');

const all = Object.entries(RAW).flatMap(([category, list]) =>
  list
    .split(',')
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean)
    .map((text) => ({ text, category, difficulty: difficultyOf(text) }))
);

const seen = new Set();
const WORDS = all.filter((w) => !seen.has(w.text) && seen.add(w.text));

module.exports = { WORDS };
