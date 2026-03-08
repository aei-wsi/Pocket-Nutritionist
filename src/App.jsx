import { useState, useRef, useEffect } from "react";

// ── Proxy configuration ─────────────────────────────────────────
// On Vercel, API calls route to /api/anthropic (the serverless function).
// Locally or in the Claude artifact, falls back to direct Anthropic API.
const PROXY_URL = typeof window !== "undefined" && window.location.hostname !== "localhost"
  ? "/api/anthropic"
  : "";

const apiUrl = (_path) =>
  PROXY_URL ? PROXY_URL : `https://api.anthropic.com/v1/messages`;
// ───────────────────────────────────────────────────────────────

const recommendedProducts = [
  {
    id: "p1",
    name: "Oikos Remix Greek Yogurt",
    store: "Target",
    storeIcon: "🎯",
    description: "Protein-packed nonfat Greek yogurt with bold mix-in toppings",
    url: "https://www.target.com/p/oikos-remix-greek-yogurt-4-5oz/-/A-94723641?preselect=90253143#lnk=sametab",
    serving: "1 container (4.5 oz)",
    calories: 120, protein: 11, carbs: 15, fat: 2, fiber: 0,
    tags: ["yogurt", "snack", "high-protein"],
    relatedRecipeIds: [13, 16, 19],
    snackable: true,
    ingredients: ["1 container Oikos Remix Greek Yogurt (4.5 oz)"],
    instructions: "Open container, mix in toppings, enjoy immediately.",
  },
  {
    id: "p2",
    name: "Oikos Salted Caramel Protein Shake",
    store: "Target",
    storeIcon: "🎯",
    description: "30g protein per bottle, 5g prebiotic fiber, no artificial sweeteners, shelf-stable",
    url: "https://www.target.com/p/oikos-salted-caramel-protein-shakes-4pk-12-fl-oz-bottle/-/A-94900798#lnk=sametab",
    serving: "1 bottle (12 fl oz)",
    calories: 170, protein: 30, carbs: 8, fat: 3.5, fiber: 5,
    tags: ["protein shake", "snack", "quick", "high-protein"],
    relatedRecipeIds: [22],
    snackable: true,
    ingredients: ["1 bottle Oikos Salted Caramel Protein Shake (12 fl oz)"],
    instructions: "Shake well, drink chilled or over ice.",
  },
  {
    id: "p3",
    name: "Calbee Lentil Tomato Basil Snapea Crisps",
    store: "Thrive Market",
    storeIcon: "🌿",
    description: "Baked lentil crisps — gluten-free, good source of fiber and plant protein",
    url: "https://thrivemarket.com/p/calbee-lentil-tomato-basil-snapea-crisps",
    serving: "24 pieces (1 oz)",
    calories: 120, protein: 5, carbs: 15, fat: 6, fiber: 2,
    tags: ["snack", "high-fiber", "crisps", "gluten-free"],
    relatedRecipeIds: [20, 21],
    snackable: true,
    ingredients: ["1 oz Calbee Lentil Tomato Basil Snapea Crisps (24 pieces)"],
    instructions: "Portion into a bowl and enjoy. Great with sparkling water.",
  },
  {
    id: "p4",
    name: "Kroger Canned Black Beans",
    store: "Kroger",
    storeIcon: "🛒",
    description: "Pantry staple for chili, bowls, tacos, and soups — rinse before using",
    url: "https://www.kroger.com/p/kroger-canned-black-beans-pack/0001111072567",
    serving: "½ cup (130g, drained)",
    calories: 110, protein: 7, carbs: 20, fat: 0.5, fiber: 7,
    tags: ["pantry", "high-fiber", "plant-based"],
    relatedRecipeIds: [6, 7, 11, 15],
  },
  {
    id: "p5",
    name: "Nature's Own Life Keto Soft White Bread",
    store: "Walmart",
    storeIcon: "🏪",
    description: "Only 1g net carb & 35 cal per slice — soft, pillowy, no artificial preservatives",
    url: "https://www.walmart.com/ip/Nature-s-Own-Life-Keto-Soft-White-Bread-Net-1-Carb-Sliced-White-Keto-Bread-16-oz-Loaf/2174176834",
    serving: "1 slice (28g)",
    calories: 35, protein: 6, carbs: 10, fat: 1, fiber: 9,
    tags: ["keto", "bread", "low-carb", "high-fiber"],
    relatedRecipeIds: [12],
  },
  {
    id: "p6",
    name: "Schmidt Old Tyme 647 Multigrain Bread",
    store: "Schmidt",
    storeIcon: "🍞",
    description: "6 net carbs, 40 cal, 9g fiber per slice — Ethan's top bread recommendation",
    url: "https://www.schmidtoldtyme.com/647-bread/647-multigrain-bread/",
    serving: "1 slice (27g)",
    calories: 40, protein: 2, carbs: 14, fat: 1, fiber: 9,
    tags: ["bread", "high-fiber", "low-calorie", "keto-friendly"],
    relatedRecipeIds: [12, 14],
  },
  {
    id: "p8",
    name: "The Only Bean — Edamame Snacks",
    store: "The Only Bean",
    storeIcon: "🫘",
    description: "Dry-roasted edamame — 14g complete plant protein, only 2g net carbs, keto-friendly",
    url: "https://theonlybean.com/pages/shop",
    serving: "1 oz (28g)",
    calories: 130, protein: 14, carbs: 8, fat: 5, fiber: 5,
    tags: ["snack", "high-protein", "edamame", "plant-based", "keto"],
    relatedRecipeIds: [4, 5],
    snackable: true,
    ingredients: ["1 oz The Only Bean Dry-Roasted Edamame (28g)"],
    instructions: "Open bag and enjoy. Great standalone snack or mixed into a trail mix.",
  },
  {
    id: "p9",
    name: "Shameless Snacks Wassup Watermelon",
    store: "Target",
    storeIcon: "🎯",
    description: "Only 70 cal & 3g net carbs per bag — guilt-free candy with 26g fiber",
    url: "https://www.target.com/p/shameless-snacks-wassup-watermelon-1-76oz/-/A-91927482#lnk=sametab",
    serving: "1 bag (1.8 oz)",
    calories: 70, protein: 0, carbs: 37, fat: 0, fiber: 26,
    supplementNote: "3g net carbs · 3g sugar · keto-friendly",
    tags: ["snack", "low-calorie", "sweet", "keto-friendly"],
    relatedRecipeIds: [],
    snackable: true,
    ingredients: ["1 bag Shameless Snacks Wassup Watermelon (1.8 oz)"],
    instructions: "Open bag and enjoy. High fiber — don't eat multiple bags at once.",
  },
  {
    id: "p10",
    name: "1836 Farms Milk (H-E-B)",
    store: "H-E-B",
    storeIcon: "🥛",
    description: "Local Texas whole milk — great base for smoothies and oatmeal",
    url: "https://www.heb.com/product-detail/9296133",
    serving: "1 cup (240ml)",
    calories: 150, protein: 8, carbs: 12, fat: 8, fiber: 0,
    tags: ["dairy", "smoothie", "oatmeal"],
    relatedRecipeIds: [14, 22],
  },
];

const supplements = [
  {
    id: "s1",
    name: "Sports Research Triple Strength Omega-3",
    store: "Costco",
    storeIcon: "📦",
    category: "Omega-3 / Heart Health",
    description: "Cleared safe with your amlodipine-olmesartan. May slightly lower BP — monitor if dizzy.",
    url: "https://www.costco.com/p/-/sports-research-triple-strength-omega-3-fish-oil-150-fish-softgels/4000038003?langId=-1",
    serving: "1 softgel daily with food",
    calories: 15, protein: 0, carbs: 0, fat: 1.5, fiber: 0,
    keyStats: ["690mg EPA", "310mg DHA", "1,055mg Total Omega-3"],
    notes: "Doctor-cleared. Standard ~1g EPA+DHA dose. Avoid high doses. Wild Alaska Pollock, non-GMO, burpless.",
    tags: ["omega-3", "heart-health", "doctor-approved", "daily"],
  },
  {
    id: "s2",
    name: "Organic Chia Seeds",
    store: "Central Market",
    storeIcon: "🌱",
    category: "Fiber / Omega-3 Plant Source",
    description: "2.1g plant-based Omega-3 and 4g fiber per serving — Ethan recommended adding to smoothies and oatmeal.",
    url: "https://www.centralmarket.com",
    serving: "1 tbsp (12g)",
    calories: 58, protein: 2, carbs: 5, fat: 3.7, fiber: 4,
    keyStats: ["2.1g Omega-3 (ALA)", "4g fiber/tbsp", "Complete amino acids"],
    notes: "Add to smoothies, yogurt, oatmeal, or make chia pudding. Absorbs liquid — great for digestive health.",
    tags: ["fiber", "omega-3", "plant-based", "daily", "pantry"],
  },
  {
    id: "s3",
    name: "Metamucil (Psyllium Husk)",
    store: "Any Pharmacy",
    storeIcon: "💊",
    category: "Soluble Fiber / Blood Sugar",
    description: "Ethan discussed this — slows sugar absorption, acts as a 'speedbump not a roadblock' for blood sugar.",
    url: "https://www.metamucil.com",
    serving: "1 tsp (5g) in 8oz water",
    calories: 15, protein: 0, carbs: 4, fat: 0, fiber: 3,
    keyStats: ["100% psyllium husk", "Soluble fiber", "Modest blood sugar benefit"],
    notes: "Works best paired with balanced meals. NOT a free pass for extra sugar. Drink plenty of water.",
    tags: ["fiber", "blood-sugar", "soluble-fiber", "digestive-health"],
  },
  {
    id: "s4",
    name: "Whey Protein Isolate",
    store: "Various",
    storeIcon: "💪",
    category: "Protein Supplement",
    description: "Referenced in multiple meal plan recipes — used in oatmeal, smoothie bowls, and shakes to hit 120g protein goal.",
    url: "https://www.amazon.com/s?k=whey+protein+isolate",
    serving: "1 scoop (~30g)",
    calories: 120, protein: 25, carbs: 3, fat: 1.5, fiber: 0,
    keyStats: ["~25g protein/scoop", "Low carb", "Fast-absorbing"],
    notes: "Look for isolate (not concentrate) for lower lactose. Vanilla works best for smoothies and oatmeal.",
    tags: ["protein", "muscle-support", "daily", "smoothie"],
  },
  {
    id: "s5",
    name: "Ground Flaxseed",
    store: "Any Grocery",
    storeIcon: "🌾",
    category: "Fiber / Omega-3 Plant Source",
    description: "Appeared in multiple dietitian recipes — adds omega-3s, fiber, and lignans with minimal taste impact.",
    url: "https://www.heb.com",
    serving: "1 tbsp (7g)",
    calories: 37, protein: 1.3, carbs: 2, fat: 3, fiber: 1.9,
    keyStats: ["1.8g Omega-3 (ALA)", "Lignans for hormone balance", "Easy to stir into foods"],
    notes: "Use ground (not whole) for absorption. Stir into chili, tacos, skillet dishes, and smoothies.",
    tags: ["fiber", "omega-3", "plant-based", "pantry", "testosterone-support"],
  },
];

const desserts = [
  {
    id: "d1", category: "Dessert", type: "dessert",
    name: "Greek Yogurt Bark with Berries & Dark Chocolate",
    description: "Frozen Greek yogurt sheet topped with mixed berries and dark chocolate chips",
    protein: 14, carbs: 22, fat: 5, fiber: 2, calories: 185,
    ingredients: ["1 cup plain nonfat Greek yogurt", "1 tsp honey", "¼ cup mixed berries (blueberries, raspberries)", "1 tbsp dark chocolate chips (70%+)", "½ tsp vanilla extract"],
    instructions: "Mix yogurt with honey and vanilla. Spread thin on parchment-lined sheet. Top with berries and chocolate chips. Freeze 2–3 hours. Break into pieces and serve.",
    tags: ["frozen", "high-protein", "low-calorie", "dessert"],
  },
  {
    id: "d2", category: "Dessert", type: "dessert",
    name: "Cottage Cheese Mousse with Cinnamon & Honey",
    description: "Blended low-fat cottage cheese whipped smooth with cinnamon and a drizzle of honey",
    protein: 18, carbs: 14, fat: 3, fiber: 0, calories: 155,
    ingredients: ["¾ cup low-fat cottage cheese", "1 tsp honey", "½ tsp cinnamon", "¼ tsp vanilla extract"],
    instructions: "Blend cottage cheese until completely smooth (1–2 minutes). Stir in vanilla. Spoon into a small bowl, drizzle with honey, and dust with cinnamon. Chill 15 minutes before serving.",
    tags: ["high-protein", "low-calorie", "quick", "dessert"],
  },
  {
    id: "d3", category: "Dessert", type: "dessert",
    name: "Shameless Snacks Watermelon Gummies",
    description: "Guilt-free candy with only 70 cal & 3g net carbs — Ethan-approved sweet craving fix",
    protein: 0, carbs: 37, fat: 0, fiber: 26, calories: 70,
    ingredients: ["1 bag Shameless Snacks Wassup Watermelon (1.8 oz)"],
    instructions: "Open and enjoy! Note: high fiber content — avoid eating multiple bags at once.",
    tags: ["candy", "low-calorie", "keto-friendly", "store-bought"],
    shopLink: "https://www.target.com/p/shameless-snacks-wassup-watermelon-1-76oz/-/A-91927482#lnk=sametab",
  },
  {
    id: "d4", category: "Dessert", type: "dessert",
    name: "Chia Seed Pudding with Almond Milk & Berries",
    description: "Overnight chia pudding with unsweetened almond milk, honey, and fresh berries",
    protein: 7, carbs: 24, fat: 9, fiber: 11, calories: 195,
    ingredients: ["3 tbsp chia seeds", "1 cup unsweetened almond milk", "1 tsp honey", "½ tsp vanilla extract", "¼ cup fresh mixed berries"],
    instructions: "Whisk chia seeds, almond milk, honey, and vanilla in a jar. Refrigerate overnight (or 4+ hours). Stir once after 30 minutes. Top with fresh berries to serve.",
    tags: ["high-fiber", "make-ahead", "dessert", "chia"],
  },
  {
    id: "d5", category: "Dessert", type: "dessert",
    name: "Protein Brownie Bites",
    description: "Fudgy black bean brownies with whey protein — no flour, surprisingly rich",
    protein: 9, carbs: 16, fat: 4, fiber: 3, calories: 135,
    ingredients: ["1 can (15 oz) black beans (drained, rinsed)", "1 scoop chocolate whey protein", "2 tbsp cocoa powder", "¼ cup honey or maple syrup", "2 eggs", "1 tsp vanilla", "½ tsp baking powder", "pinch of salt"],
    instructions: "Preheat oven to 350°F. Blend all ingredients until smooth. Pour into greased 8×8 pan. Bake 20–25 minutes until center is set. Cool fully before cutting into 9 squares. Refrigerate.",
    tags: ["high-protein", "baked", "dessert", "chocolate"],
  },
  {
    id: "d6", category: "Dessert", type: "dessert",
    name: "Frozen Banana Nice Cream",
    description: "One-ingredient banana ice cream — naturally sweet, creamy, zero added sugar",
    protein: 2, carbs: 27, fat: 0.4, fiber: 3, calories: 105,
    ingredients: ["2 ripe bananas (frozen, sliced)", "Optional: 1 tbsp almond butter, dash of cinnamon, or cocoa powder"],
    instructions: "Freeze banana slices for at least 4 hours. Blend in food processor until creamy (1–2 minutes). Add optional toppings. Serve immediately for soft-serve texture or refreeze 30 min for firmer scoop.",
    tags: ["vegan", "no-added-sugar", "quick", "dessert", "frozen"],
  },
  {
    id: "d7", category: "Dessert", type: "dessert",
    name: "Dark Chocolate Dipped Strawberries",
    description: "Fresh strawberries dipped in 70%+ dark chocolate — a simple, satisfying treat",
    protein: 2, carbs: 14, fat: 5, fiber: 2, calories: 105,
    ingredients: ["6 large strawberries", "1 oz dark chocolate (70%+ cacao)", "pinch of sea salt (optional)"],
    instructions: "Melt chocolate in microwave in 30-sec intervals, stirring between. Dip each strawberry 2/3 of the way. Place on parchment. Sprinkle sea salt. Refrigerate 20 minutes to set.",
    tags: ["low-calorie", "antioxidants", "dessert", "quick"],
  },
  {
    id: "d8", category: "Dessert", type: "dessert",
    name: "Oikos Remix Parfait",
    description: "Layered Oikos Remix yogurt with granola and fresh fruit — dessert disguised as a snack",
    protein: 14, carbs: 30, fat: 3, fiber: 2, calories: 200,
    ingredients: ["1 container Oikos Remix Greek yogurt (4.5 oz)", "2 tbsp low-sugar granola", "¼ cup fresh berries or sliced banana"],
    instructions: "Layer yogurt, granola, and fruit in a glass or bowl. Eat as-is or mix the Remix toppings in for the full experience.",
    tags: ["high-protein", "quick", "store-bought", "dessert"],
    shopLink: "https://www.target.com/p/oikos-remix-greek-yogurt-4-5oz/-/A-94723641",
  },
];

const initialRecipes = [
  // SALADS
  {
    id: 1, category: "Lunch", type: "meal",
    name: "Chicken & Lentil Salad",
    description: "Grilled chicken over spinach with lentils, cherry tomatoes, and lemon dressing",
    protein: 40, carbs: 20, fat: 10, fiber: 10, calories: 330,
    ingredients: ["6 oz grilled chicken breast", "½ cup cooked lentils", "2 cups spinach", "½ cup cherry tomatoes", "¼ cup shredded carrots", "1 tbsp olive oil", "1 tbsp lemon juice"],
    instructions: "Grill chicken and slice. Toss spinach, tomatoes, carrots, and lentils. Top with chicken. Drizzle dressing and season.",
    tags: ["high-protein", "high-fiber", "salad"]
  },
  {
    id: 2, category: "Lunch", type: "meal",
    name: "Tuna & White Bean Salad",
    description: "Canned tuna with white beans over arugula with balsamic dressing",
    protein: 40, carbs: 18, fat: 12, fiber: 10, calories: 340,
    ingredients: ["1 can (5 oz) tuna in water", "½ cup cooked white beans", "2 cups arugula", "¼ cup diced red bell pepper", "1 tbsp olive oil", "1 tbsp balsamic vinegar", "1 tsp Dijon mustard"],
    instructions: "Mix tuna and beans. Toss with greens, bell pepper, and herbs. Whisk dressing and pour over salad.",
    tags: ["high-protein", "high-fiber", "salad"]
  },
  {
    id: 3, category: "Lunch", type: "meal",
    name: "Turkey & Quinoa Super Salad",
    description: "Lean turkey breast with quinoa, roasted broccoli, and pumpkin seeds",
    protein: 40, carbs: 22, fat: 10, fiber: 10, calories: 340,
    ingredients: ["5 oz cooked lean turkey breast", "½ cup cooked quinoa", "1 cup roasted broccoli", "1 cup mixed greens", "1 tbsp pumpkin seeds", "1 tbsp olive oil", "1 tsp apple cider vinegar"],
    instructions: "Roast broccoli until slightly crisp. Mix quinoa, turkey, greens, broccoli, and seeds. Drizzle dressing and season to taste.",
    tags: ["high-protein", "high-fiber", "salad"]
  },

  // SOY/CHICKPEA PLANT FORWARD
  {
    id: 4, category: "Dinner", type: "meal",
    name: "Soy Chickpea Bowl",
    description: "Edamame and chickpeas over quinoa with lemon-tahini drizzle and avocado",
    protein: 32, carbs: 38, fat: 14, fiber: 17, calories: 410,
    ingredients: ["1 cup shelled edamame", "¾ cup chickpeas", "½ cup quinoa", "1 tbsp ground flaxseed", "1 cup roasted broccoli", "¼ avocado", "1 tbsp pumpkin seeds", "1 tbsp tahini", "1 tsp olive oil"],
    instructions: "Warm edamame and chickpeas together with garlic and lemon zest. Layer quinoa → beans → broccoli → avocado. Stir flax into tahini sauce and drizzle on top.",
    tags: ["plant-based", "high-fiber", "bowl"]
  },
  {
    id: 5, category: "Dinner", type: "meal",
    name: "Creamy Lentil-Tofu Skillet",
    description: "Golden tofu with lentils, black beans, spinach, and turmeric-cumin spices",
    protein: 31, carbs: 30, fat: 8, fiber: 16, calories: 312,
    ingredients: ["¾ cup cooked lentils", "4 oz firm tofu", "½ cup black beans", "1 cup spinach", "½ cup diced tomatoes", "1 tsp olive oil", "turmeric, garlic, cumin, black pepper", "2 tbsp plain Greek yogurt"],
    instructions: "Sauté garlic + tofu in olive oil until lightly golden. Add lentils, black beans, tomatoes, spices. Fold in spinach at the end; finish with yogurt.",
    tags: ["plant-based", "high-fiber", "skillet"]
  },
  {
    id: 6, category: "Dinner", type: "meal",
    name: "Bean Tacos",
    description: "Pinto and black soybean tacos with cabbage, salsa, guac, and ground flax",
    protein: 30, carbs: 42, fat: 12, fiber: 15, calories: 396,
    ingredients: ["¾ cup pinto beans", "½ cup black soybeans", "2 fiber tortillas", "¼ cup shredded cabbage", "2 tbsp salsa", "2 tbsp guacamole", "1 tbsp ground flax", "2 tbsp greek yogurt"],
    instructions: "Mash half the beans with cumin, garlic, lime. Fill tortillas with mixed beans and cabbage. Top with salsa, guac, and sprinkle flax.",
    tags: ["plant-based", "high-fiber", "tacos"]
  },
  {
    id: 7, category: "Dinner", type: "meal",
    name: "Tofu & Soybean Chili",
    description: "Hearty chili with tofu, black soybeans, kidney beans, and smoky spices",
    protein: 33, carbs: 28, fat: 8, fiber: 16, calories: 316,
    ingredients: ["4 oz tofu", "½ cup black soybeans", "½ cup kidney beans", "½ cup diced tomatoes", "¼ cup chopped onion", "½ cup bell pepper", "1 tsp olive oil", "1 tsp chili powder", "½ tsp cumin", "1 tbsp ground flaxseed"],
    instructions: "Cook tofu in olive oil with onion and pepper. Add tomatoes, black soybeans, kidney beans, and spices. Simmer 10–12 minutes. Finish with flax and a yogurt dollop.",
    tags: ["plant-based", "high-fiber", "chili"]
  },

  // SOUPS
  {
    id: 8, category: "Dinner", type: "meal",
    name: "Chicken & White Bean Kale Soup",
    description: "Tender shredded chicken with white beans, kale, and bright lemon finish",
    protein: 32, carbs: 22, fat: 6, fiber: 11, calories: 270,
    ingredients: ["6 oz cooked chicken breast", "1 cup canned white beans", "1 cup chopped kale", "1 cup low-sodium chicken broth", "½ cup diced carrots", "½ cup diced celery", "½ cup diced onion", "1 tsp olive oil"],
    instructions: "Sauté onion, carrots, and celery in olive oil for 5 minutes. Add kale and cook until wilted. Add chicken, beans, and broth. Simmer 10 minutes, season, and serve.",
    tags: ["soup", "high-protein", "high-fiber"]
  },
  {
    id: 9, category: "Dinner", type: "meal",
    name: "Turkey Lentil Veggie Soup",
    description: "Ground turkey with lentils, spinach, zucchini and warming spices",
    protein: 32, carbs: 18, fat: 7, fiber: 12, calories: 263,
    ingredients: ["6 oz 93% lean ground turkey", "½ cup cooked lentils", "1 cup spinach", "½ cup diced tomatoes", "1 cup low-sodium chicken broth", "½ cup diced zucchini", "½ cup diced onion", "1 tsp olive oil", "paprika, cumin, garlic"],
    instructions: "Cook ground turkey with spices until browned. Add onions and zucchini; sauté 5 minutes. Add tomatoes, lentils, and broth. Simmer 10 minutes. Stir in spinach right before serving.",
    tags: ["soup", "high-protein", "high-fiber"]
  },
  {
    id: 10, category: "Dinner", type: "meal",
    name: "Creamy Salmon & Barley Soup",
    description: "Flaked salmon with barley, white beans, and Greek yogurt cream finish",
    protein: 30, carbs: 28, fat: 8, fiber: 10, calories: 308,
    ingredients: ["4 oz cooked salmon", "½ cup cooked barley", "½ cup white beans", "1 cup broth", "½ cup diced carrots", "½ cup diced celery", "½ cup diced onion", "2 tbsp plain Greek yogurt", "dill, garlic, salt, pepper"],
    instructions: "Sauté onion, carrots, and celery. Add beans, barley, salmon, and broth. Simmer 10 minutes. Turn off heat and stir in Greek yogurt & dill.",
    tags: ["soup", "high-protein", "salmon"]
  },
  {
    id: 11, category: "Dinner", type: "meal",
    name: "Beef & Black Bean Southwest Soup",
    description: "Lean ground beef with black beans, corn, peppers and smoky southwest spices",
    protein: 32, carbs: 24, fat: 9, fiber: 10, calories: 309,
    ingredients: ["5 oz lean ground beef (90–93%)", "½ cup black beans", "½ cup diced tomatoes", "½ cup corn", "½ cup bell peppers", "½ cup onions", "1 cup low-sodium beef broth", "chili powder, cumin, garlic, smoked paprika"],
    instructions: "Heat olive oil and sauté onions and bell peppers. Add ground beef and seasonings; cook until browned. Add tomatoes, black beans, corn, and broth. Simmer 10–12 minutes.",
    tags: ["soup", "high-protein", "southwest"]
  },

  // MEAL PLAN MEALS (selected highlights)
  {
    id: 12, category: "Breakfast", type: "meal",
    name: "Spinach & Mushroom Egg White Omelette",
    description: "Light egg white omelette with spinach, mushrooms and whole wheat toast",
    protein: 40, carbs: 25, fat: 9, fiber: 4, calories: 400,
    ingredients: ["6 oz egg whites", "1 cup fresh spinach", "3 oz mushrooms", "1 tsp olive oil", "1 slice whole wheat bread (toasted)"],
    instructions: "Sauté spinach and mushrooms. Add egg whites and cook until set. Serve with toasted whole wheat bread.",
    tags: ["breakfast", "high-protein", "low-carb"]
  },
  {
    id: 13, category: "Breakfast", type: "meal",
    name: "Greek Yogurt Parfait with Granola & Berries",
    description: "Creamy nonfat Greek yogurt layered with low-sugar granola and mixed berries",
    protein: 30, carbs: 40, fat: 7, fiber: 6, calories: 410,
    ingredients: ["7 oz plain nonfat Greek yogurt", "¼ cup granola (low sugar)", "½ cup mixed berries (blueberries, raspberries)", "1 tsp honey"],
    instructions: "Layer yogurt, granola, and berries. Drizzle with honey.",
    tags: ["breakfast", "snack", "high-protein"]
  },
  {
    id: 14, category: "Breakfast", type: "meal",
    name: "Oatmeal with Protein, Banana & Chia Seeds",
    description: "Rolled oats with whey protein, banana, and chia seeds for a power breakfast",
    protein: 42, carbs: 43, fat: 7, fiber: 10, calories: 400,
    ingredients: ["½ cup dry rolled oats", "1 scoop whey protein isolate", "1 small banana", "1 tbsp chia seeds", "1 cup water"],
    instructions: "Cook oats. Stir in protein powder. Top with banana slices and chia seeds.",
    tags: ["breakfast", "high-protein", "high-fiber"]
  },
  {
    id: 15, category: "Lunch", type: "meal",
    name: "Grilled Chicken & Black Bean Burrito Bowl",
    description: "Juicy grilled chicken over brown rice with black beans, corn, salsa, and avocado",
    protein: 56, carbs: 48, fat: 15, fiber: 12, calories: 520,
    ingredients: ["6 oz raw skinless chicken breast", "½ cup canned black beans", "¾ cup cooked brown rice", "½ cup corn kernels", "¼ cup salsa", "½ avocado"],
    instructions: "Grill chicken. Layer rice, beans, corn. Top with chicken, salsa, and avocado.",
    tags: ["lunch", "high-protein", "bowl"]
  },

  // SNACKS
  {
    id: 16, category: "Snack", type: "snack",
    name: "Greek Yogurt with Blueberries & Almonds",
    description: "Plain nonfat Greek yogurt topped with fresh blueberries and raw almonds",
    protein: 27, carbs: 23, fat: 15, fiber: 6, calories: 370,
    ingredients: ["7 oz plain nonfat Greek yogurt", "½ cup fresh blueberries", "1 oz raw almonds", "1 tsp honey (optional)"],
    instructions: "Combine all ingredients in a bowl. Drizzle honey if desired.",
    tags: ["snack", "high-protein"]
  },
  {
    id: 17, category: "Snack", type: "snack",
    name: "Cottage Cheese with Pineapple & Almonds",
    description: "Creamy low-fat cottage cheese with fresh pineapple chunks and almonds",
    protein: 32, carbs: 23, fat: 14, fiber: 2, calories: 350,
    ingredients: ["1 cup low-fat cottage cheese", "½ cup fresh pineapple chunks", "1 oz raw almonds"],
    instructions: "Combine cottage cheese, pineapple, and almonds. Serve chilled.",
    tags: ["snack", "high-protein"]
  },
  {
    id: 18, category: "Snack", type: "snack",
    name: "Cottage Cheese with Apple & Cinnamon",
    description: "Low-fat cottage cheese with sliced apple, cinnamon, and almond butter",
    protein: 33, carbs: 29, fat: 13, fiber: 5, calories: 400,
    ingredients: ["1 cup low-fat cottage cheese", "1 medium apple (sliced)", "½ tsp cinnamon", "1 tbsp almond butter"],
    instructions: "Slice apple and arrange over cottage cheese. Drizzle almond butter and sprinkle cinnamon.",
    tags: ["snack", "high-protein"]
  },
  {
    id: 19, category: "Snack", type: "snack",
    name: "Greek Yogurt with Strawberries & Walnuts",
    description: "Nonfat Greek yogurt with fresh strawberries and raw walnuts",
    protein: 27, carbs: 18, fat: 14, fiber: 4, calories: 410,
    ingredients: ["7 oz plain nonfat Greek yogurt", "½ cup fresh strawberries (sliced)", "1 oz walnuts (raw)", "1 tsp honey (optional)"],
    instructions: "Top yogurt with strawberries and walnuts. Sweeten with honey if desired.",
    tags: ["snack", "high-protein"]
  },
  {
    id: 20, category: "Snack", type: "snack",
    name: "Mixed Nuts & Apple Slices",
    description: "Raw mixed nuts with a sliced apple for a balanced crunch snack",
    protein: 14, carbs: 26, fat: 16, fiber: 6, calories: 285,
    ingredients: ["1 medium apple (sliced)", "1 oz mixed nuts (almonds, walnuts, cashews)"],
    instructions: "Slice apple and serve with mixed nuts.",
    tags: ["snack", "quick"]
  },
  {
    id: 21, category: "Snack", type: "snack",
    name: "String Cheese with Baby Carrots & Hummus",
    description: "Low-fat mozzarella string cheeses with baby carrots and hummus dip",
    protein: 18, carbs: 18, fat: 14, fiber: 4, calories: 260,
    ingredients: ["2 low-fat mozzarella string cheeses", "1 cup baby carrots (raw)", "3 tbsp hummus"],
    instructions: "Arrange carrots and string cheese on a plate. Serve hummus as a dip.",
    tags: ["snack", "quick"]
  },
  {
    id: 22, category: "Snack", type: "snack",
    name: "High-Fiber Protein Smoothie Bowl",
    description: "Thick smoothie bowl with whey protein, raspberries, chia, and almond butter",
    protein: 36, carbs: 42, fat: 15, fiber: 12, calories: 480,
    ingredients: ["1 scoop vanilla whey protein powder", "1 cup unsweetened almond milk", "½ cup frozen raspberries", "½ medium banana", "2 tbsp chia seeds", "1 tbsp almond butter", "¼ cup old-fashioned rolled oats"],
    instructions: "Blend protein powder, almond milk, raspberries, and banana until thick. Pour into bowl. Top with chia seeds, almond butter, and oats.",
    tags: ["snack", "high-protein", "high-fiber", "smoothie"]
  },
];

const categoryColors = {
  Breakfast: { bg: "#FFF3E0", accent: "#E65100", text: "#BF360C" },
  Lunch: { bg: "#E8F5E9", accent: "#2E7D32", text: "#1B5E20" },
  Dinner: { bg: "#E3F2FD", accent: "#1565C0", text: "#0D47A1" },
  Snack: { bg: "#FCE4EC", accent: "#AD1457", text: "#880E4F" },
  Dessert: { bg: "#FFF8E1", accent: "#F57F17", text: "#E65100" },
};

const MacroBar = ({ label, value, max, color }) => (
  <div style={{ marginBottom: 6 }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontFamily: "'DM Sans', sans-serif", color: "#666", marginBottom: 3 }}>
      <span>{label}</span><span style={{ fontWeight: 700, color: "#333" }}>{value}g</span>
    </div>
    <div style={{ height: 6, borderRadius: 3, background: "#f0f0f0", overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${Math.min((value / max) * 100, 100)}%`, background: color, borderRadius: 3, transition: "width 0.6s ease" }} />
    </div>
  </div>
);

// Global image store — maps item id/name key → base64 data URL
// Using a module-level object so all cards share the same store
const imageStore = {};
const imageListeners = {};
const subscribeImage = (key, fn) => {
  if (!imageListeners[key]) imageListeners[key] = new Set();
  imageListeners[key].add(fn);
  return () => imageListeners[key].delete(fn);
};
const setStoredImage = (key, dataUrl) => {
  imageStore[key] = dataUrl;
  (imageListeners[key] || new Set()).forEach(fn => fn(dataUrl));
};

// Detect food/item theme from name for illustrated SVG
const detectTheme = (name, type) => {
  const n = name.toLowerCase();
  if (type === "supplement") {
    if (n.includes("omega") || n.includes("fish")) return "omega";
    if (n.includes("protein") || n.includes("whey")) return "protein_supp";
    if (n.includes("fiber") || n.includes("psyllium")) return "fiber";
    if (n.includes("vitamin") || n.includes("magnesium") || n.includes("zinc")) return "vitamin";
    return "capsule";
  }
  if (type === "product") {
    if (n.includes("yogurt") || n.includes("oikos")) return "yogurt";
    if (n.includes("shake") || n.includes("protein drink")) return "shake";
    if (n.includes("bread") || n.includes("toast")) return "bread";
    if (n.includes("milk")) return "milk";
    if (n.includes("bean") || n.includes("edamame")) return "beans";
    if (n.includes("crisp") || n.includes("snack") || n.includes("chip")) return "snack_bag";
    if (n.includes("gummy") || n.includes("candy") || n.includes("watermelon")) return "gummy";
    return "product_box";
  }
  // meals
  if (n.includes("omelette") || n.includes("egg")) return "eggs";
  if (n.includes("smoothie") || n.includes("shake")) return "smoothie";
  if (n.includes("oatmeal") || n.includes("oat")) return "oatmeal";
  if (n.includes("salad")) return "salad";
  if (n.includes("soup") || n.includes("chili") || n.includes("stew")) return "soup";
  if (n.includes("taco") || n.includes("burrito") || n.includes("wrap")) return "tacos";
  if (n.includes("salmon") || n.includes("fish") || n.includes("tuna")) return "salmon";
  if (n.includes("chicken") || n.includes("turkey")) return "chicken";
  if (n.includes("bowl") || n.includes("quinoa") || n.includes("rice")) return "grain_bowl";
  if (n.includes("yogurt") || n.includes("parfait")) return "yogurt";
  if (n.includes("chocolate") || n.includes("brownie") || n.includes("mousse")) return "chocolate";
  if (n.includes("banana") || n.includes("nice cream")) return "banana";
  if (n.includes("chia") || n.includes("pudding")) return "chia";
  if (n.includes("lentil") || n.includes("bean") || n.includes("tofu")) return "legumes";
  if (n.includes("bark") || n.includes("frozen")) return "frozen_dessert";
  if (n.includes("strawberr") || n.includes("berr")) return "berries";
  if (n.includes("stir fry") || n.includes("veggie")) return "stir_fry";
  return "bowl";
};

const SVG_THEMES = {
  // ── MEALS ──────────────────────────────────────────────────────
  eggs: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8e8"/><stop offset="100%" stop-color="#ffe5a0"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.6}" rx="110" ry="70" fill="#f5e6c8" opacity=".7"/>
    <ellipse cx="160" cy="${h*.55}" rx="55" ry="45" fill="white"/>
    <circle cx="160" cy="${h*.55}" r="22" fill="#FFD700" opacity=".9"/>
    <ellipse cx="250" cy="${h*.58}" rx="50" ry="42" fill="white"/>
    <circle cx="250" cy="${h*.58}" r="20" fill="#FFA000" opacity=".85"/>
    <ellipse cx="200" cy="${h*.78}" rx="80" ry="8" fill="#d4a843" opacity=".25"/>`,

  smoothie: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7b1fa2"/><stop offset="100%" stop-color="#4a148c"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="#2d0a40"/>
    <ellipse cx="200" cy="${h*.2}" rx="160" ry="30" fill="#9c27b0" opacity=".3"/>
    <rect x="140" y="${h*.25}" width="120" height="${h*.55}" rx="20" fill="url(#g)" opacity=".9"/>
    <ellipse cx="200" cy="${h*.25}" rx="60" ry="16" fill="#ce93d8"/>
    <circle cx="170" cy="${h*.38}" r="8" fill="#e91e8c" opacity=".7"/>
    <circle cx="220" cy="${h*.45}" r="6" fill="#ff9800" opacity=".7"/>
    <circle cx="185" cy="${h*.52}" r="5" fill="#4caf50" opacity=".7"/>
    <rect x="195" y="${h*.15}" width="8" height="${h*.12}" rx="4" fill="#a5d6a7"/>`,

  oatmeal: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4e342e"/><stop offset="100%" stop-color="#3e2723"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.65}" rx="130" ry="90" fill="#6d4c41" opacity=".6"/>
    <ellipse cx="200" cy="${h*.58}" rx="110" ry="65" fill="#f5e6d0"/>
    <ellipse cx="200" cy="${h*.55}" rx="95" ry="52" fill="#fff8f0"/>
    <circle cx="165" cy="${h*.5}" r="9" fill="#e53935" opacity=".8"/>
    <circle cx="195" cy="${h*.46}" r="7" fill="#e53935" opacity=".9"/>
    <circle cx="225" cy="${h*.51}" r="8" fill="#e53935" opacity=".7"/>
    <circle cx="180" cy="${h*.62}" r="6" fill="#e53935" opacity=".6"/>
    <ellipse cx="200" cy="${h*.55}" rx="40" ry="6" fill="#d4a843" opacity=".4"/>`,

  salad: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1b5e20"/><stop offset="100%" stop-color="#33691e"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.65}" rx="140" ry="85" fill="#2e7d32" opacity=".5"/>
    <ellipse cx="200" cy="${h*.55}" rx="120" ry="65" fill="#e8f5e9"/>
    ${[[-30,0,"#66bb6a"],[-10,-15,"#aed581"],[20,-5,"#81c784"],[-20,12,"#a5d6a7"],[15,8,"#dce775"],[-5,-8,"#80cbc4"]].map(([dx,dy,c])=>`<ellipse cx="${200+dx}" cy="${h*.5+dy}" rx="25" ry="14" fill="${c}" opacity=".85" transform="rotate(${dx*3} ${200+dx} ${h*.5+dy})"/>`).join('')}
    <circle cx="185" cy="${h*.45}" r="7" fill="#f44336" opacity=".85"/>
    <circle cx="215" cy="${h*.52}" r="6" fill="#ff7043" opacity=".8"/>
    <circle cx="200" cy="${h*.6}" r="5" fill="#ffd54f" opacity=".9"/>`,

  soup: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bf360c"/><stop offset="100%" stop-color="#7f0000"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.65}" rx="140" ry="85" fill="#6d2800" opacity=".5"/>
    <ellipse cx="200" cy="${h*.58}" rx="120" ry="68" fill="#e64a19" opacity=".7"/>
    <ellipse cx="200" cy="${h*.54}" rx="105" ry="56" fill="#ff8a65" opacity=".6"/>
    <circle cx="175" cy="${h*.5}" r="10" fill="#ffccbc" opacity=".7"/>
    <circle cx="210" cy="${h*.53}" r="8" fill="#fff9c4" opacity=".8"/>
    <circle cx="190" cy="${h*.62}" r="9" fill="#c8e6c9" opacity=".7"/>
    <ellipse cx="200" cy="${h*.42}" rx="80" ry="12" fill="#ff7043" opacity=".4"/>
    <path d="M170,${h*.28} Q190,${h*.18} 210,${h*.28}" stroke="#ffab91" stroke-width="3" fill="none" opacity=".6"/>`,

  tacos: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e65100"/><stop offset="100%" stop-color="#bf360c"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.7}" rx="150" ry="60" fill="#4e1a00" opacity=".4"/>
    <path d="M80,${h*.65} Q200,${h*.2} 320,${h*.65}" stroke="#f9a825" stroke-width="28" fill="none" stroke-linecap="round"/>
    <path d="M95,${h*.63} Q200,${h*.25} 305,${h*.63}" stroke="#ffcc02" stroke-width="22" fill="none" stroke-linecap="round"/>
    <ellipse cx="165" cy="${h*.55}" rx="18" ry="10" fill="#66bb6a" opacity=".9"/>
    <ellipse cx="200" cy="${h*.5}" rx="15" ry="9" fill="#f44336" opacity=".85"/>
    <ellipse cx="235" cy="${h*.55}" rx="16" ry="9" fill="#fff176" opacity=".9"/>
    <circle cx="180" cy="${h*.48}" r="5" fill="#a5d6a7" opacity=".8"/>`,

  salmon: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a237e"/><stop offset="100%" stop-color="#283593"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.7}" rx="160" ry="50" fill="#1565c0" opacity=".3"/>
    <ellipse cx="200" cy="${h*.5}" rx="130" ry="42" fill="#ff8a65" opacity=".85"/>
    <ellipse cx="200" cy="${h*.5}" rx="115" ry="36" fill="#ff7043"/>
    <ellipse cx="200" cy="${h*.5}" rx="90" ry="28" fill="#ff8a65" opacity=".5"/>
    ${[0,1,2,3,4].map(i=>`<line x1="${100+i*40}" y1="${h*.38}" x2="${115+i*40}" y2="${h*.62}" stroke="#e64a19" stroke-width="2" opacity=".6"/>`).join('')}
    <ellipse cx="145" cy="${h*.52}" rx="10" ry="6" fill="#4caf50" opacity=".8"/>
    <ellipse cx="255" cy="${h*.52}" rx="10" ry="6" fill="#4caf50" opacity=".8"/>`,

  chicken: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#33691e"/><stop offset="100%" stop-color="#1b5e20"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.7}" rx="150" ry="55" fill="#2e7d32" opacity=".3"/>
    <ellipse cx="200" cy="${h*.52}" rx="115" ry="55" fill="#c8a96e" opacity=".9"/>
    <ellipse cx="200" cy="${h*.5}" rx="100" ry="47" fill="#d4b483"/>
    <ellipse cx="200" cy="${h*.48}" rx="80" ry="36" fill="#c49a3c" opacity=".7"/>
    ${[0,1,2,3,4,5].map(i=>`<ellipse cx="${130+i*28}" cy="${h*.5}" rx="12" ry="6" fill="#a0722a" opacity=".4" transform="rotate(-10 ${130+i*28} ${h*.5})"/>`).join('')}
    <ellipse cx="160" cy="${h*.65}" rx="20" ry="8" fill="#81c784" opacity=".8"/>
    <ellipse cx="240" cy="${h*.65}" rx="20" ry="8" fill="#81c784" opacity=".8"/>`,

  grain_bowl: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4a148c"/><stop offset="100%" stop-color="#311b92"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.65}" rx="130" ry="80" fill="#6a1b9a" opacity=".4"/>
    <ellipse cx="200" cy="${h*.58}" rx="115" ry="65" fill="#e8d5b7"/>
    <ellipse cx="200" cy="${h*.55}" rx="100" ry="54" fill="#f5e6c8"/>
    ${Array.from({length:30},(_,i)=>{const a=i/30*Math.PI*2,r=55+Math.sin(i*7)*15,x=200+r*Math.cos(a),y=h*.52+r*.6*Math.sin(a);return `<circle cx="${x}" cy="${y}" r="4" fill="${['#ff8a65','#66bb6a','#ffd54f','#81d4fa','#ce93d8'][i%5]}" opacity=".85"/>`;}).join('')}
    <circle cx="200" cy="${h*.52}" r="18" fill="#ef5350" opacity=".8"/>`,

  yogurt: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#880e4f"/><stop offset="100%" stop-color="#4a0030"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <rect x="130" y="${h*.2}" width="140" height="${h*.65}" rx="18" fill="#fff3e0" opacity=".95"/>
    <ellipse cx="200" cy="${h*.32}" rx="60" ry="30" fill="white"/>
    <ellipse cx="200" cy="${h*.34}" rx="50" ry="22" fill="#fce4ec"/>
    <circle cx="185" cy="${h*.5}" r="9" fill="#e91e63" opacity=".8"/>
    <circle cx="210" cy="${h*.55}" r="7" fill="#e91e63" opacity=".7"/>
    <circle cx="195" cy="${h*.63}" r="8" fill="#f06292" opacity=".75"/>
    <ellipse cx="200" cy="${h*.48}" rx="35" ry="5" fill="#ff80ab" opacity=".4"/>`,

  chocolate: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a0a00"/><stop offset="100%" stop-color="#3e1a00"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <rect x="110" y="${h*.25}" width="180" height="${h*.5}" rx="16" fill="#5d2906"/>
    <rect x="118" y="${h*.28}" width="164" height="${h*.44}" rx="12" fill="#7b3a0a"/>
    ${[0,1,2].map(i=>`<rect x="${125+i*55}" y="${h*.28}" width="2" height="${h*.44}" fill="#5d2906" opacity=".5"/>`).join('')}
    ${[0,1].map(i=>`<rect x="118" y="${h*.28+i*(h*.22)}" width="164" height="2" fill="#5d2906" opacity=".5"/>`).join('')}
    <ellipse cx="200" cy="${h*.75}" rx="100" ry="14" fill="#3e1a00" opacity=".5"/>
    <ellipse cx="200" cy="${h*.24}" rx="45" ry="8" fill="#a0522d" opacity=".6"/>`,

  banana: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f57f17"/><stop offset="100%" stop-color="#e65100"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.7}" rx="150" ry="45" fill="#e65100" opacity=".3"/>
    <path d="M120,${h*.6} Q150,${h*.2} 280,${h*.35} Q310,${h*.42} 290,${h*.65}" fill="#fdd835" stroke="#f9a825" stroke-width="3"/>
    <path d="M122,${h*.58} Q152,${h*.22} 278,${h*.37}" stroke="#fff9c4" stroke-width="4" fill="none" opacity=".5"/>
    <circle cx="120" cy="${h*.6}" r="6" fill="#5d4037"/>
    <circle cx="290" cy="${h*.65}" r="5" fill="#5d4037"/>`,

  chia: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1a237e"/><stop offset="100%" stop-color="#0d47a1"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <rect x="130" y="${h*.18}" width="140" height="${h*.7}" rx="20" fill="#e3f2fd" opacity=".95"/>
    <ellipse cx="200" cy="${h*.28}" rx="58" ry="18" fill="#bbdefb"/>
    <ellipse cx="200" cy="${h*.32}" rx="50" ry="20" fill="#90caf9" opacity=".6"/>
    ${Array.from({length:25},(_,i)=>{const x=148+Math.random()*104,y=h*.38+Math.random()*(h*.42);return `<ellipse cx="${x}" cy="${y}" rx="4" ry="6" fill="#1a237e" opacity=".5"/>`;}).join('')}
    <circle cx="185" cy="${h*.42}" r="7" fill="#ba68c8" opacity=".7"/>
    <circle cx="215" cy="${h*.55}" r="6" fill="#f48fb1" opacity=".7"/>`,

  legumes: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1b5e20"/><stop offset="100%" stop-color="#33691e"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.62}" rx="130" ry="75" fill="#2e7d32" opacity=".4"/>
    <ellipse cx="200" cy="${h*.55}" rx="115" ry="62" fill="#f5f5dc"/>
    ${Array.from({length:18},(_,i)=>{const a=i/18*Math.PI*2,r=35+Math.sin(i*5)*20,x=200+r*Math.cos(a),y=h*.52+r*.7*Math.sin(a);const c=i%3===0?'#795548':i%3===1?'#8bc34a':'#66bb6a';return `<ellipse cx="${x}" cy="${y}" rx="12" ry="9" fill="${c}" opacity=".85"/>`;}).join('')}`,

  frozen_dessert: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e91e63"/><stop offset="100%" stop-color="#9c27b0"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <rect x="110" y="${h*.2}" width="180" height="${h*.55}" rx="8" fill="#e3f2fd" opacity=".9"/>
    ${Array.from({length:6},(_,i)=>`<rect x="${110+i*30}" y="${h*.2}" width="2" height="${h*.55}" fill="#b3e5fc" opacity=".5"/>`).join('')}
    <ellipse cx="200" cy="${h*.2}" rx="90" ry="14" fill="#e1bee7"/>
    <ellipse cx="200" cy="${h*.75}" rx="95" ry="14" fill="#ce93d8" opacity=".4"/>
    <circle cx="175" cy="${h*.42}" r="10" fill="#f48fb1" opacity=".7"/>
    <circle cx="215" cy="${h*.52}" r="8" fill="#80cbc4" opacity=".7"/>
    <circle cx="190" cy="${h*.62}" r="9" fill="#ffcc02" opacity=".7"/>`,

  berries: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#880e4f"/><stop offset="100%" stop-color="#4a148c"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    ${Array.from({length:12},(_,i)=>{const x=130+Math.sin(i*2.5)*90,y=h*.3+i*(h*.04);const r=14+Math.sin(i)*5;const c=i%3===0?'#e91e63':i%3===1?'#9c27b0':'#f44336';return `<circle cx="${x+60}" cy="${y}" r="${r}" fill="${c}" opacity=".9"/>`;}).join('')}
    ${Array.from({length:6},(_,i)=>`<circle cx="${150+i*20}" cy="${h*.62}" r="5" fill="#f8bbd0" opacity=".6"/>`).join('')}`,

  stir_fry: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e65100"/><stop offset="100%" stop-color="#bf360c"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.65}" rx="140" ry="72" fill="#6d2800" opacity=".4"/>
    <ellipse cx="200" cy="${h*.55}" rx="120" ry="60" fill="#ff8f00" opacity=".7"/>
    ${[['#66bb6a',170,h*.45,22,12],['#aed581',225,h*.48,18,10],['#ff7043',190,h*.58,20,11],['#fff176',215,h*.54,16,9],['#80cbc4',165,h*.6,18,10],['#ffb74d',235,h*.6,20,12]].map(([c,x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity=".85"/>`).join('')}`,

  bowl: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#37474f"/><stop offset="100%" stop-color="#263238"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.68}" rx="140" ry="65" fill="#455a64" opacity=".5"/>
    <ellipse cx="200" cy="${h*.58}" rx="120" ry="62" fill="#eceff1"/>
    <ellipse cx="200" cy="${h*.54}" rx="105" ry="50" fill="#f5f5f5"/>
    ${Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2,r=55,x=200+r*Math.cos(a),y=h*.5+r*.55*Math.sin(a);const c=['#ff8a65','#66bb6a','#ffd54f','#81d4fa','#ce93d8','#a5d6a7','#ff8a65','#ffcc02'][i];return `<circle cx="${x}" cy="${y}" r="11" fill="${c}" opacity=".8"/>`;}).join('')}
    <circle cx="200" cy="${h*.5}" r="16" fill="#ff7043" opacity=".75"/>`,

  // ── PRODUCTS ───────────────────────────────────────────────────
  shake: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1b0030"/><stop offset="100%" stop-color="#0d0020"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <rect x="155" y="${h*.15}" width="90" height="${h*.72}" rx="18" fill="#4a0072" opacity=".9"/>
    <rect x="162" y="${h*.18}" width="76" height="${h*.64}" rx="14" fill="#6a1b9a"/>
    <rect x="162" y="${h*.18}" width="76" height="${h*.22}" rx="14" fill="#9c27b0"/>
    <ellipse cx="200" cy="${h*.18}" rx="38" ry="10" fill="#ce93d8"/>
    <rect x="168" y="${h*.42}" width="64" height="28" rx="5" fill="rgba(255,255,255,.12)"/>
    <rect x="172" y="${h*.46}" width="40" height="3" rx="2" fill="rgba(255,255,255,.5)"/>
    <rect x="172" y="${h*.52}" width="30" height="3" rx="2" fill="rgba(255,255,255,.35)"/>
    <rect x="192" y="${h*.08}" width="16" height="${h*.1}" rx="8" fill="#e1bee7"/>`,

  bread: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4e342e"/><stop offset="100%" stop-color="#3e2723"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <ellipse cx="200" cy="${h*.65}" rx="150" ry="50" fill="#3e2723" opacity=".4"/>
    <rect x="80" y="${h*.38}" width="240" height="${h*.35}" rx="12" fill="#a1887f"/>
    <ellipse cx="200" cy="${h*.38}" rx="120" ry="30" fill="#d7a86e"/>
    <ellipse cx="200" cy="${h*.36}" rx="105" ry="24" fill="#e8c17a"/>
    ${[0,1,2,3].map(i=>`<line x1="${110+i*55}" y1="${h*.38}" x2="${110+i*55}" y2="${h*.73}" stroke="#8d6e63" stroke-width="2" opacity=".5"/>`).join('')}`,

  milk: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1565c0"/><stop offset="100%" stop-color="#0d47a1"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <rect x="148" y="${h*.12}" width="104" height="${h*.76}" rx="10" fill="#e3f2fd" opacity=".95"/>
    <rect x="148" y="${h*.12}" width="104" height="${h*.28}" rx="10" fill="#1565c0"/>
    <ellipse cx="200" cy="${h*.4}" rx="52" ry="8" fill="#90caf9" opacity=".5"/>
    <rect x="155" y="${h*.44}" width="90" height="32" rx="5" fill="rgba(21,101,192,.15)"/>
    <rect x="162" y="${h*.48}" width="55" height="4" rx="2" fill="#1565c0" opacity=".6"/>
    <rect x="162" y="${h*.55}" width="40" height="3" rx="2" fill="#1565c0" opacity=".4"/>
    <ellipse cx="200" cy="${h*.13}" rx="20" ry="6" fill="#bbdefb"/>`,

  beans: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1b5e20"/><stop offset="100%" stop-color="#33691e"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <rect x="130" y="${h*.2}" width="140" height="${h*.62}" rx="12" fill="#e8f5e9" opacity=".95"/>
    <rect x="130" y="${h*.2}" width="140" height="${h*.25}" rx="12" fill="#2e7d32"/>
    <ellipse cx="200" cy="${h*.45}" rx="65" ry="8" fill="#a5d6a7" opacity=".5"/>
    ${Array.from({length:12},(_,i)=>{const x=150+Math.sin(i*1.8)*40,y=h*.5+i*(h*.025);return `<ellipse cx="${x+20}" cy="${y}" rx="14" ry="9" fill="${i%2?'#388e3c':'#1b5e20'}" opacity=".85"/>`;}).join('')}`,

  snack_bag: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e65100"/><stop offset="100%" stop-color="#bf360c"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <path d="M150,${h*.15} Q130,${h*.2} 125,${h*.7} Q130,${h*.85} 200,${h*.88} Q270,${h*.85} 275,${h*.7} Q270,${h*.2} 250,${h*.15} Z" fill="#ff8f00"/>
    <path d="M155,${h*.17} Q138,${h*.22} 133,${h*.68} Q200,${h*.78} 267,${h*.68} Q262,${h*.22} 245,${h*.17} Z" fill="#ffa000"/>
    <rect x="158" y="${h*.32}" width="84" height="30" rx="6" fill="rgba(255,255,255,.2)"/>
    <path d="M150,${h*.15} Q200,${h*.1} 250,${h*.15}" stroke="#ffcc02" stroke-width="4" fill="none"/>`,

  gummy: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#880e4f"/><stop offset="100%" stop-color="#4a148c"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    ${[['#ff1744',155,h*.35,28,20],['#ff9100',200,h*.4,24,18],['#00e5ff',245,h*.35,26,19],['#76ff03',170,h*.58,25,18],['#ff1744',230,h*.6,22,17],['#ff9100',200,h*.65,20,15]].map(([c,x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity=".85"/><ellipse cx="${x-4}" cy="${y-4}" rx="${rx*.35}" ry="${ry*.3}" fill="rgba(255,255,255,.45)"/>`).join('')}`,

  product_box: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a237e"/><stop offset="100%" stop-color="#0d47a1"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <rect x="120" y="${h*.18}" width="160" height="${h*.65}" rx="10" fill="#1565c0" opacity=".9"/>
    <rect x="128" y="${h*.22}" width="144" height="${h*.57}" rx="7" fill="#1976d2"/>
    <rect x="128" y="${h*.22}" width="144" height="${h*.22}" rx="7" fill="#0d47a1"/>
    <ellipse cx="200" cy="${h*.44}" rx="72" ry="8" fill="#42a5f5" opacity=".4"/>
    <rect x="136" y="${h*.48}" width="128" height="32" rx="5" fill="rgba(255,255,255,.12)"/>
    <rect x="142" y="${h*.52}" width="70" height="4" rx="2" fill="rgba(255,255,255,.55)"/>
    <rect x="142" y="${h*.59}" width="50" height="3" rx="2" fill="rgba(255,255,255,.35)"/>`,

  // ── SUPPLEMENTS ────────────────────────────────────────────────
  omega: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#01579b"/><stop offset="100%" stop-color="#006064"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    ${Array.from({length:6},(_,i)=>{const x=130+i*28,y=h*.45+Math.sin(i)*h*.08;return `<ellipse cx="${x}" cy="${y}" rx="16" ry="22" fill="#ff9800" opacity=".88"/><ellipse cx="${x-3}" cy="${y-4}" rx="6" ry="8" fill="rgba(255,255,255,.35)"/>`;}).join('')}
    <path d="M110,${h*.6} Q200,${h*.35} 290,${h*.6}" stroke="#b3e5fc" stroke-width="2" fill="none" opacity=".4" stroke-dasharray="6,4"/>`,

  protein_supp: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1a0050"/><stop offset="100%" stop-color="#12003a"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <rect x="140" y="${h*.1}" width="120" height="${h*.8}" rx="20" fill="#4a0072" opacity=".9"/>
    <rect x="148" y="${h*.14}" width="104" height="${h*.72}" rx="16" fill="#6a1b9a"/>
    <rect x="148" y="${h*.14}" width="104" height="${h*.28}" rx="16" fill="#7b1fa2"/>
    <ellipse cx="200" cy="${h*.14}" rx="52" ry="12" fill="#ab47bc"/>
    <rect x="155" y="${h*.46}" width="90" height="45" rx="7" fill="rgba(255,255,255,.1)"/>
    <rect x="162" y="${h*.5}" width="60" height="5" rx="3" fill="rgba(255,255,255,.6)"/>
    <rect x="162" y="${h*.58}" width="45" height="4" rx="2" fill="rgba(255,255,255,.4)"/>
    <rect x="162" y="${h*.65}" width="50" height="4" rx="2" fill="rgba(255,255,255,.3)"/>`,

  fiber: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1b5e20"/><stop offset="100%" stop-color="#004d40"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    <rect x="145" y="${h*.12}" width="110" height="${h*.78}" rx="15" fill="#2e7d32" opacity=".9"/>
    <rect x="152" y="${h*.16}" width="96" height="${h*.7}" rx="11" fill="#388e3c"/>
    <rect x="152" y="${h*.16}" width="96" height="${h*.24}" rx="11" fill="#1b5e20"/>
    <ellipse cx="200" cy="${h*.4}" rx="48" ry="7" fill="#81c784" opacity=".4"/>
    <rect x="159" y="${h*.44}" width="82" height="38" rx="6" fill="rgba(255,255,255,.1)"/>
    <rect x="165" y="${h*.48}" width="55" height="5" rx="3" fill="rgba(255,255,255,.55)"/>
    <rect x="165" y="${h*.56}" width="40" height="4" rx="2" fill="rgba(255,255,255,.4)"/>`,

  vitamin: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f57f17"/><stop offset="100%" stop-color="#e65100"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    ${Array.from({length:9},(_,i)=>{const x=140+(i%3)*45,y=h*.3+(Math.floor(i/3))*h*.18;return `<rect x="${x}" y="${y}" width="32" height="22" rx="11" fill="${i%2?'#fff9c4':'#fff176'}" opacity=".85"/><rect x="${x}" y="${y}" width="16" height="22" rx="11" fill="#fff9c4" opacity=".3"/>`;}).join('')}`,

  capsule: (h) => `
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0d1b2a"/><stop offset="100%" stop-color="#1a3a5c"/></linearGradient></defs>
    <rect width="400" height="${h}" fill="url(#g)"/>
    ${Array.from({length:5},(_,i)=>{const x=130+i*30,y=h*.4+Math.sin(i*1.2)*h*.1,a=Math.sin(i*.8)*25;const c1=['#ef5350','#42a5f5','#66bb6a','#ffa726','#ab47bc'][i];return `<g transform="rotate(${a} ${x} ${y})"><rect x="${x-12}" y="${y-18}" width="24" height="36" rx="12" fill="${c1}" opacity=".9"/><rect x="${x-12}" y="${y-18}" width="24" height="18" rx="12" fill="rgba(255,255,255,.25)"/><ellipse cx="${x-4}" cy="${y-10}" rx="5" ry="7" fill="rgba(255,255,255,.3)"/></g>`;}).join('')}`,
};

const makePlaceholderSvg = (name, type, height) => {
  const theme = detectTheme(name, type);
  const artFn = SVG_THEMES[theme] || SVG_THEMES.bowl;
  const art = artFn(height);
  const label = name.length > 24 ? name.slice(0, 22) + "…" : name;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="${height}" viewBox="0 0 400 ${height}">
    ${art}
    <rect width="400" height="40" y="${height - 40}" fill="rgba(0,0,0,0.45)"/>
    <text x="200" y="${height - 13}" font-size="12" font-family="sans-serif" font-weight="700" fill="rgba(255,255,255,0.92)" text-anchor="middle" letter-spacing="0.5">${label}</text>
  </svg>`;
};

const ItemImage = ({ item, type, height = 140 }) => {
  const key = item.id || item.name;
  const [customImg, setCustomImg] = useState(imageStore[key] || null);
  const [hovering, setHovering] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    // Sync if another card updates this image
    return subscribeImage(key, setCustomImg);
  }, [key]);

  const svgPlaceholder = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(makePlaceholderSvg(item.name, type, height))}`;
  const src = customImg || svgPlaceholder;

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setStoredImage(key, ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div
      style={{ width: "100%", height, overflow: "hidden", position: "relative", cursor: "pointer" }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <img src={src} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      
      {/* Upload overlay on hover */}
      {hovering && (
        <div
          onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}
          style={{
            position: "absolute", inset: 0,
            background: "rgba(0,0,0,0.45)",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 4, backdropFilter: "blur(2px)",
          }}
        >
          <span style={{ fontSize: 22 }}>📷</span>
          <span style={{ fontSize: 11, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: "#fff", letterSpacing: "0.04em" }}>
            {customImg ? "Change Photo" : "Add Photo"}
          </span>
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} onClick={e => e.stopPropagation()} />
    </div>
  );
};

const RecipeCard = ({ recipe, onClick }) => {
  const colors = categoryColors[recipe.category] || categoryColors.Snack;
  return (
    <div onClick={() => onClick(recipe)} style={{
      background: "#fff", borderRadius: 16, overflow: "hidden", cursor: "pointer",
      boxShadow: "0 2px 12px rgba(0,0,0,0.08)", transition: "transform 0.2s, box-shadow 0.2s",
      border: "1px solid #f0f0f0",
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.14)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.08)"; }}
    >
      {/* Photo */}
      <div style={{ position: "relative" }}>
        <ItemImage item={recipe} type="meal" height={140} />
        <div style={{ position: "absolute", top: 10, left: 12, display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#fff", background: colors.accent, borderRadius: 20, padding: "2px 10px", fontFamily: "'DM Sans', sans-serif", boxShadow: "0 1px 4px rgba(0,0,0,0.3)" }}>{recipe.category}</span>
          {recipe.fromProduct && recipe.shopLink && (
            <a href={recipe.shopLink} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} style={{ textDecoration: "none" }}>
              <span style={{ fontSize: 10, background: "rgba(0,0,0,0.6)", color: "#FFD700", borderRadius: 10, padding: "1px 8px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>🛒 Buy this ↗</span>
            </a>
          )}
        </div>
        <span style={{ position: "absolute", top: 10, right: 12, fontSize: 11, background: "rgba(0,0,0,0.6)", color: "#fff", borderRadius: 20, padding: "2px 10px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>{recipe.calories} cal</span>
      </div>
      {/* Info */}
      <div style={{ padding: "14px 16px 16px", borderTop: `3px solid ${colors.accent}` }}>
        <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 700, color: "#1a1a1a", fontFamily: "'Playfair Display', serif", lineHeight: 1.3 }}>{recipe.name}</h3>
        <p style={{ margin: "0 0 10px", fontSize: 12, color: "#666", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>{recipe.description}</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px 12px" }}>
          {[["Protein", recipe.protein, 60, "#4CAF50"], ["Carbs", recipe.carbs, 80, "#FF9800"], ["Fat", recipe.fat, 40, "#9C27B0"], ["Fiber", recipe.fiber, 30, "#00BCD4"]].map(([l, v, m, c]) => (
            <MacroBar key={l} label={l} value={v} max={m} color={c} />
          ))}
        </div>
      </div>
    </div>
  );
};

const DayTracker = ({ tracked, onRemove }) => {
  const totals = tracked.reduce((a, r) => ({ protein: a.protein + r.protein, carbs: a.carbs + r.carbs, fat: a.fat + r.fat, fiber: a.fiber + r.fiber, calories: a.calories + r.calories }), { protein: 0, carbs: 0, fat: 0, fiber: 0, calories: 0 });
  const goals = { protein: 150, carbs: 160, fat: 60, fiber: 30, calories: 1900 };

  return (
    <div style={{ background: "#1a1a2e", borderRadius: 20, padding: 24, color: "#fff" }}>
      <h3 style={{ margin: "0 0 16px", fontFamily: "'Playfair Display', serif", fontSize: 20, color: "#fff" }}>Today's Tracker</h3>
      {tracked.length === 0 ? (
        <p style={{ color: "#888", fontFamily: "'DM Sans', sans-serif", fontSize: 13, textAlign: "center", padding: "20px 0" }}>Add meals & snacks to track your day</p>
      ) : (
        <div style={{ marginBottom: 16 }}>
          {tracked.map((r, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <div>
                <p style={{ margin: 0, fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, color: "#fff" }}>{r.name}</p>
                <p style={{ margin: 0, fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#888" }}>{r.calories} cal · {r.protein}g protein</p>
              </div>
              <button onClick={() => onRemove(i)} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 6, color: "#fff", cursor: "pointer", padding: "4px 8px", fontSize: 11 }}>✕</button>
            </div>
          ))}
        </div>
      )}
      <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          {[["Calories", totals.calories, goals.calories, "#FFD700"], ["Protein", totals.protein, goals.protein, "#4CAF50"], ["Carbs", totals.carbs, goals.carbs, "#FF9800"], ["Fiber", totals.fiber, goals.fiber, "#00BCD4"]].map(([l, v, g, c]) => (
            <div key={l}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontFamily: "'DM Sans', sans-serif", color: "#aaa", marginBottom: 4 }}>
                <span>{l}</span><span style={{ color: "#fff", fontWeight: 700 }}>{v}{l !== "Calories" ? "g" : ""} <span style={{ color: "#666" }}>/ {g}{l !== "Calories" ? "g" : ""}</span></span>
              </div>
              <div style={{ height: 5, borderRadius: 3, background: "rgba(255,255,255,0.1)" }}>
                <div style={{ height: "100%", width: `${Math.min((v / g) * 100, 100)}%`, background: c, borderRadius: 3, transition: "width 0.6s ease" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Modal = ({ recipe, onClose, onTrack, onAddToShoppingList }) => {
  if (!recipe) return null;
  const colors = categoryColors[recipe.category] || categoryColors.Snack;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <div style={{ background: "#fff", borderRadius: 24, maxWidth: 540, width: "100%", maxHeight: "90vh", overflow: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ position: "relative" }}>
          <ItemImage item={recipe} type="meal" height={180} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 30%, rgba(0,0,0,0.6) 100%)" }} />
          <button onClick={onClose} style={{ position: "absolute", top: 12, right: 12, background: "rgba(0,0,0,0.4)", border: "none", borderRadius: 50, width: 32, height: 32, cursor: "pointer", fontSize: 16, color: "#fff" }}>✕</button>
          <div style={{ position: "absolute", bottom: 16, left: 24, right: 24 }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#fff", background: colors.accent, borderRadius: 20, padding: "2px 10px", fontFamily: "'DM Sans', sans-serif" }}>{recipe.category} · {recipe.type}</span>
            <h2 style={{ margin: "6px 0 0", fontFamily: "'Playfair Display', serif", fontSize: 24, color: "#fff", textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>{recipe.name}</h2>
          </div>
        </div>
        <div style={{ padding: "16px 28px 8px" }}>
          <p style={{ margin: 0, color: "#555", fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>{recipe.description}</p>
        </div>
        <div style={{ padding: 28 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginBottom: 24 }}>
            {[["Cal", recipe.calories, colors.accent], ["Protein", recipe.protein + "g", "#4CAF50"], ["Carbs", recipe.carbs + "g", "#FF9800"], ["Fat", recipe.fat + "g", "#9C27B0"], ["Fiber", recipe.fiber + "g", "#00BCD4"]].map(([l, v, c]) => (
              <div key={l} style={{ textAlign: "center", background: "#f8f8f8", borderRadius: 12, padding: "12px 6px", borderBottom: `3px solid ${c}` }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#1a1a1a", fontFamily: "'DM Sans', sans-serif" }}>{v}</div>
                <div style={{ fontSize: 10, color: "#888", fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>
          <h4 style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, margin: "0 0 10px", color: "#1a1a1a" }}>Ingredients</h4>
          <ul style={{ margin: "0 0 20px", paddingLeft: 18 }}>
            {recipe.ingredients.map((ing, i) => (
              <li key={i} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#444", marginBottom: 4 }}>{ing}</li>
            ))}
          </ul>
          <h4 style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, margin: "0 0 10px", color: "#1a1a1a" }}>Instructions</h4>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#444", lineHeight: 1.7, margin: "0 0 24px" }}>{recipe.instructions}</p>
          {recipe.tags && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 24 }}>
              {recipe.tags.map(tag => (
                <span key={tag} style={{ background: "#f0f0f0", borderRadius: 20, padding: "4px 12px", fontSize: 11, fontFamily: "'DM Sans', sans-serif", color: "#555" }}>#{tag}</span>
              ))}
            </div>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <button onClick={() => { onTrack(recipe); onClose(); }} style={{
              padding: "14px", background: colors.accent, color: "#fff", border: "none", borderRadius: 12,
              fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, cursor: "pointer"
            }}>+ Add to Tracker</button>
            <button onClick={() => { onAddToShoppingList({ type: "meal", item: recipe }); onClose(); }} style={{
              padding: "14px", background: "#1a1a2e", color: "#FFD700", border: "none", borderRadius: 12,
              fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, cursor: "pointer"
            }}>🛒 Add to Shopping List</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const storeColors = {
  "Target": { bg: "#FFF0F0", accent: "#CC0000", text: "#990000" },
  "Walmart": { bg: "#F0F4FF", accent: "#0071CE", text: "#004F9A" },
  "Kroger": { bg: "#F0F8F0", accent: "#004990", text: "#003570" },
  "Thrive Market": { bg: "#F0FFF4", accent: "#2D7D46", text: "#1B5E30" },
  "Costco": { bg: "#FFF4E0", accent: "#E31837", text: "#B01228" },
  "Schmidt": { bg: "#FFF8E0", accent: "#D4900A", text: "#A06A00" },
  "H-E-B": { bg: "#FFF0E8", accent: "#E8440A", text: "#B83308" },
  "The Only Bean": { bg: "#F0FBF0", accent: "#3A7D44", text: "#2A5D34" },
};

const ProductCard = ({ product, onPriceLookup, onAddToShoppingList, onAddAsSnack }) => {
  const col = storeColors[product.store] || { bg: "#F8F8F8", accent: "#555", text: "#333" };
  const hasMacros = product.calories !== undefined;

  return (
    <div style={{
      background: "#fff", borderRadius: 14, overflow: "hidden",
      boxShadow: "0 2px 10px rgba(0,0,0,0.07)", border: "1px solid #f0f0f0",
      display: "flex", flexDirection: "column",
    }}>
      {/* Photo */}
      <div style={{ position: "relative" }}>
        <ItemImage item={product} type="product" height={120} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.55) 100%)" }} />
        <div style={{ position: "absolute", bottom: 8, left: 12, right: 12, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#fff", fontFamily: "'DM Sans', sans-serif" }}>{product.storeIcon} {product.store}</span>
          {hasMacros && <span style={{ fontSize: 12, fontWeight: 800, color: "#FFD700", fontFamily: "'DM Sans', sans-serif" }}>{product.calories} cal</span>}
        </div>
      </div>

      {/* Header — clickable to shop */}
      <a href={product.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
        <div style={{ background: col.bg, padding: "10px 14px 8px", borderBottom: `3px solid ${col.accent}`, cursor: "pointer" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#1a1a1a", fontFamily: "'Playfair Display', serif", lineHeight: 1.3, flex: 1 }}>{product.name}</h3>
            <span style={{ fontSize: 11, color: col.accent, fontFamily: "'DM Sans', sans-serif", marginLeft: 8, whiteSpace: "nowrap" }}>↗ Shop</span>
          </div>
          {product.serving && <span style={{ fontSize: 10, color: "#999", fontFamily: "'DM Sans', sans-serif" }}>per {product.serving}</span>}
        </div>
      </a>

      {/* Body */}
      <div style={{ padding: "12px 16px 0", flex: 1 }}>
        <p style={{ margin: "0 0 10px", fontSize: 12, color: "#666", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>{product.description}</p>
        {hasMacros && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5, marginBottom: 10 }}>
            {[["Protein", product.protein, "#4CAF50"], ["Carbs", product.carbs, "#FF9800"], ["Fat", product.fat, "#9C27B0"], ["Fiber", product.fiber, "#00BCD4"]].map(([label, value, color]) => (
              <div key={label} style={{ textAlign: "center", background: "#f8f8f8", borderRadius: 8, padding: "5px 3px", borderBottom: `3px solid ${color}` }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#1a1a1a", fontFamily: "'DM Sans', sans-serif" }}>{value}g</div>
                <div style={{ fontSize: 9, color: "#999", fontFamily: "'DM Sans', sans-serif" }}>{label}</div>
              </div>
            ))}
          </div>
        )}
        {product.supplementNote && (
          <div style={{ background: "#f0f9f0", borderRadius: 6, padding: "5px 10px", marginBottom: 8, fontSize: 11, color: "#2E7D32", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
            ✦ {product.supplementNote}
          </div>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 10 }}>
          {product.tags.map(tag => (
            <span key={tag} style={{ background: "#f4f4f4", borderRadius: 20, padding: "2px 9px", fontSize: 10, fontFamily: "'DM Sans', sans-serif", color: "#777" }}>#{tag}</span>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: "grid", gridTemplateColumns: product.snackable ? "1fr 1fr 1fr" : "1fr 1fr", gap: 8, padding: "0 12px 12px" }}>
        <button onClick={() => onPriceLookup(product)} style={{
          padding: "8px 6px", background: "#f0f4ff", border: "none", borderRadius: 8, cursor: "pointer",
          fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 11, color: "#1565C0"
        }}>🔍 Find Prices</button>
        {product.snackable && (
          <button onClick={() => onAddAsSnack(product)} style={{
            padding: "8px 6px", background: "#fff8e1", border: "none", borderRadius: 8, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 11, color: "#E65100"
          }}>🍽️ Add to Snacks</button>
        )}
        <button onClick={() => onAddToShoppingList({ type: "product", item: product })} style={{
          padding: "8px 6px", background: "#1a1a2e", border: "none", borderRadius: 8, cursor: "pointer",
          fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 11, color: "#FFD700"
        }}>🛒 Add to List</button>
      </div>
    </div>
  );
};

const SupplementCard = ({ item, onPriceLookup, onAddToShoppingList }) => (
  <div style={{
    background: "#fff", borderRadius: 16, overflow: "hidden",
    boxShadow: "0 2px 12px rgba(0,0,0,0.07)", border: "1px solid #f0f0f0",
    display: "flex", flexDirection: "column",
  }}>
    {/* Photo */}
    <div style={{ position: "relative" }}>
      <ItemImage item={item} type="supplement" height={120} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(13,27,42,0.2) 0%, rgba(13,27,42,0.75) 100%)" }} />
      <div style={{ position: "absolute", bottom: 8, left: 14, right: 14, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#64b5f6", fontFamily: "'DM Sans', sans-serif" }}>{item.storeIcon} {item.store}</div>
          <div style={{ fontSize: 10, color: "#90caf9", fontFamily: "'DM Sans', sans-serif", opacity: 0.9 }}>{item.category}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#FFD700", fontFamily: "'DM Sans', sans-serif" }}>{item.calories}</div>
          <div style={{ fontSize: 9, color: "#aaa", fontFamily: "'DM Sans', sans-serif" }}>cal/serving</div>
        </div>
      </div>
    </div>

    <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
      {/* Name header */}
      <div style={{ background: "linear-gradient(135deg, #0d1b2a, #1a3a5c)", padding: "12px 20px 10px", cursor: "pointer" }}>
        <h3 style={{ margin: "0 0 2px", fontSize: 15, fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", lineHeight: 1.3 }}>{item.name}</h3>
        <div style={{ fontSize: 10, color: "#90caf9", fontFamily: "'DM Sans', sans-serif", opacity: 0.85 }}>Serving: {item.serving}</div>
      </div>
    </a>

    {/* Macros */}
    <div style={{ padding: "14px 20px 0", flex: 1 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginBottom: 12 }}>
        {[["Protein", item.protein, "#4CAF50"], ["Carbs", item.carbs, "#FF9800"], ["Fat", item.fat, "#9C27B0"], ["Fiber", item.fiber, "#00BCD4"]].map(([l, v, c]) => (
          <div key={l} style={{ textAlign: "center", background: "#f8f8f8", borderRadius: 8, padding: "6px 4px", borderBottom: `3px solid ${c}` }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#1a1a1a", fontFamily: "'DM Sans', sans-serif" }}>{v}g</div>
            <div style={{ fontSize: 9, color: "#999", fontFamily: "'DM Sans', sans-serif", marginTop: 1 }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {item.keyStats.map(stat => (
          <span key={stat} style={{ background: "#e8f5e9", borderRadius: 6, padding: "3px 10px", fontSize: 11, fontFamily: "'DM Sans', sans-serif", color: "#2E7D32", fontWeight: 600 }}>✦ {stat}</span>
        ))}
      </div>
      <p style={{ margin: "0 0 12px", fontSize: 12, color: "#555", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.6, background: "#fffde7", borderRadius: 8, padding: "8px 12px", borderLeft: "3px solid #FFD700" }}>
        📋 {item.notes}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 10 }}>
        {item.tags.map(tag => (
          <span key={tag} style={{ background: "#f0f0f0", borderRadius: 20, padding: "2px 9px", fontSize: 10, fontFamily: "'DM Sans', sans-serif", color: "#777" }}>#{tag}</span>
        ))}
      </div>
    </div>

    {/* Action buttons */}
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: "0 14px 14px" }}>
      <button onClick={() => onPriceLookup(item)} style={{
        padding: "8px 6px", background: "#f0f4ff", border: "none", borderRadius: 8, cursor: "pointer",
        fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 11, color: "#1565C0"
      }}>🔍 Find Prices</button>
      <button onClick={() => onAddToShoppingList({ type: "supplement", item })} style={{
        padding: "8px 6px", background: "#1a1a2e", border: "none", borderRadius: 8, cursor: "pointer",
        fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 11, color: "#FFD700"
      }}>🛒 Add to List</button>
    </div>
  </div>
);

const RETAILERS = ["Amazon", "Walmart", "Target", "H-E-B", "Kroger", "Costco"];

const callAnthropicWithTools = async (system, userMessage) => {
  const tools = [{ type: "web_search_20250305", name: "web_search" }];
  let messages = [{ role: "user", content: userMessage }];

  // Agentic loop — keep going until stop_reason is "end_turn"
  for (let i = 0; i < 8; i++) {
    const res = await fetch(apiUrl("/v1/messages"), {
      method: "POST",
      headers: { "Content-Type": "application/json", "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 2000, tools, system, messages })
    });
    const data = await res.json();
    if (!data.content) throw new Error(JSON.stringify(data));

    // If done, extract final text
    if (data.stop_reason === "end_turn") {
      return data.content.filter(b => b.type === "text").map(b => b.text).join("");
    }

    // Otherwise append assistant turn and continue
    messages.push({ role: "assistant", content: data.content });

    // Build tool results for any tool_use blocks
    const toolResults = data.content
      .filter(b => b.type === "tool_use")
      .map(b => ({ type: "tool_result", tool_use_id: b.id, content: "Search completed." }));

    if (toolResults.length === 0) {
      // No tool calls and not end_turn — extract whatever text we have
      return data.content.filter(b => b.type === "text").map(b => b.text).join("");
    }
    messages.push({ role: "user", content: toolResults });
  }
  throw new Error("Max iterations reached");
};

const RETAILER_LABELS = {
  "kroger": "Kroger", "king_soopers": "King Soopers", "smiths": "Smith's",
  "heb": "H-E-B", "walmart": "Walmart", "costco": "Costco",
  "target": "Target", "sprouts": "Sprouts", "wholefoodsmarket": "Whole Foods",
  "amazon_fresh": "Amazon Fresh", "publix": "Publix", "safeway": "Safeway",
};

const PriceLookupModal = ({ item, onClose }) => {
  const [tab, setTab] = useState("kroger"); // "kroger" | "web"
  const [krogerData, setKrogerData] = useState(null);
  const [webData, setWebData] = useState(null);
  const [loading, setLoading] = useState({ kroger: false, web: false });
  const [errors, setErrors] = useState({});

  const fetchKroger = async () => {
    setLoading(l => ({ ...l, kroger: true }));
    try {
      const res = await fetch("/api/kroger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: item.name }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setKrogerData(data);
    } catch (e) {
      setErrors(err => ({ ...err, kroger: e.message }));
    }
    setLoading(l => ({ ...l, kroger: false }));
  };

  const fetchWeb = async () => {
    setLoading(l => ({ ...l, web: true }));
    try {
      const system = `You are a grocery price research assistant. The user is in Round Rock, Texas. Use web search to find current prices. Return ONLY valid JSON:
{"retailers":[{"name":"Store","price":"$X.XX","unit":"per item","url":"https://...","inStock":true}],"priceRange":"$X-$X","localTip":"tip for Round Rock area"}`;
      const text = await callAnthropicWithTools(system, `Find retail prices for: ${item.name}`);
      const match = text.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("No results found");
      setWebData(JSON.parse(match[0]));
    } catch (e) {
      setErrors(err => ({ ...err, web: e.message }));
    }
    setLoading(l => ({ ...l, web: false }));
  };

  // Auto-fetch Kroger on open
  useEffect(() => {
    if (!item) return;
    fetchKroger();
  }, [item]);

  if (!item) return null;

  const tabs = [
    { id: "kroger", label: "🏪 Kroger", color: "#004990" },
    { id: "web", label: "🌐 Web Search", color: "#1a1a2e" },
  ];

  const ProductRow = ({ p, url }) => {
    const col = storeColors[p.retailer] || storeColors[RETAILER_LABELS[p.retailer]] || { bg: "#f8f8f8", accent: "#555", text: "#333" };
    return (
      <a href={url || p.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
        <div style={{ background: col.bg, borderRadius: 12, padding: "12px 16px", border: `1px solid ${col.accent}22`, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: col.text, marginBottom: 2 }}>
              {p.brand ? `${p.brand} · ` : ""}{p.name?.slice(0, 40)}{p.name?.length > 40 ? "…" : ""}
            </div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#888" }}>
              {p.unit}{p.retailer ? ` · ${RETAILER_LABELS[p.retailer] || p.retailer}` : ""}
            </div>
          </div>
          <div style={{ textAlign: "right", marginLeft: 12 }}>
            {p.salePrice
              ? <><div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 16, color: "#e53935" }}>{p.salePrice}</div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#aaa", textDecoration: "line-through" }}>{p.price}</div></>
              : <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 16, color: col.accent }}>{p.price || "—"}</div>
            }
            <div style={{ fontSize: 10, fontFamily: "'DM Sans', sans-serif", color: p.inStock ? "#4CAF50" : "#e57373" }}>
              {p.inStock ? "↗ In stock" : "Out of stock"}
            </div>
          </div>
        </div>
      </a>
    );
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", zIndex: 1100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <div style={{ background: "#fff", borderRadius: 24, maxWidth: 540, width: "100%", maxHeight: "90vh", overflow: "hidden", display: "flex", flexDirection: "column" }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ background: "#1a1a2e", padding: "20px 24px 0", borderRadius: "24px 24px 0 0", flexShrink: 0 }}>
          <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 50, width: 32, height: 32, cursor: "pointer", fontSize: 16, color: "#fff" }}>✕</button>
          <div style={{ fontSize: 11, color: "#FFD700", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>🔍 Price Lookup</div>
          <h3 style={{ margin: "0 0 14px", fontFamily: "'Playfair Display', serif", fontSize: 18, color: "#fff" }}>{item.name}</h3>
          {/* Source tabs */}
          <div style={{ display: "flex", gap: 4 }}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => { setTab(t.id); if (t.id === "web" && !webData && !loading.web && !errors.web) fetchWeb(); }}
                style={{ padding: "8px 14px", border: "none", borderRadius: "8px 8px 0 0", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 12,
                  background: tab === t.id ? "#fff" : "rgba(255,255,255,0.08)",
                  color: tab === t.id ? t.color : "#aaa",
                }}>
                {t.label}
                {loading[t.id] && " ⏳"}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: 20, overflow: "auto", flex: 1 }}>

          {/* ── KROGER TAB ── */}
          {tab === "kroger" && (
            <>
              {loading.kroger && <div style={{ textAlign: "center", padding: "32px 0", color: "#888", fontFamily: "'DM Sans', sans-serif" }}>⏳ Checking Kroger prices...</div>}
              {errors.kroger && (
                <div style={{ background: "#fff3f3", borderRadius: 10, padding: 16, marginBottom: 12 }}>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#c62828", margin: "0 0 8px" }}>⚠️ Kroger API not configured yet.</p>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#888", margin: 0 }}>Add <strong>KROGER_CLIENT_ID</strong> and <strong>KROGER_CLIENT_SECRET</strong> to your Vercel environment variables. Get them free at <a href="https://developer.kroger.com" target="_blank" rel="noopener noreferrer" style={{ color: "#004990" }}>developer.kroger.com</a>.</p>
                </div>
              )}
              {krogerData?.products?.length > 0 && (
                <>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#888", marginBottom: 12 }}>
                    📍 Kroger · Round Rock, TX · {krogerData.products.length} results
                  </div>
                  {krogerData.products.map((p, i) => <ProductRow key={i} p={{ ...p, retailer: "Kroger" }} />)}
                </>
              )}
              {krogerData?.products?.length === 0 && !loading.kroger && (
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#888", textAlign: "center", padding: "24px 0" }}>No Kroger results for "{item.name}"</p>
              )}
            </>
          )}


          {/* ── WEB SEARCH TAB ── */}
          {tab === "web" && (
            <>
              {loading.web && <div style={{ textAlign: "center", padding: "32px 0", color: "#888", fontFamily: "'DM Sans', sans-serif" }}>⏳ Searching the web for prices...</div>}
              {errors.web && <p style={{ fontFamily: "'DM Sans', sans-serif", color: "#888", fontSize: 13, textAlign: "center", padding: "20px 0" }}>Could not load prices. Try again.</p>}
              {!webData && !loading.web && !errors.web && (
                <div style={{ textAlign: "center", padding: "32px 0" }}>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#888", marginBottom: 16 }}>Search Amazon, Walmart, Target, H-E-B and more</p>
                  <button onClick={fetchWeb} style={{ background: "#1a1a2e", color: "#FFD700", border: "none", borderRadius: 10, padding: "12px 24px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>🌐 Search Now</button>
                </div>
              )}
              {webData && !webData.error && (
                <>
                  {webData.priceRange && (
                    <div style={{ background: "#f0f9f0", borderRadius: 10, padding: "10px 14px", marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#555" }}>Price range</span>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 18, fontWeight: 800, color: "#2E7D32" }}>{webData.priceRange}</span>
                    </div>
                  )}
                  {webData.retailers?.map((r, i) => {
                    const col = storeColors[r.name] || { bg: "#f8f8f8", accent: "#555", text: "#333" };
                    return (
                      <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                        <div style={{ background: col.bg, borderRadius: 12, padding: "12px 16px", border: `1px solid ${col.accent}22`, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                          <div>
                            <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: col.text }}>{r.name}</div>
                            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#888" }}>{r.unit}{r.note ? ` · ${r.note}` : ""}</div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 18, color: col.accent }}>{r.price}</div>
                            {r.inStock === false && <div style={{ fontSize: 10, color: "#e57373", fontFamily: "'DM Sans', sans-serif" }}>Out of stock</div>}
                            {r.inStock === true && <div style={{ fontSize: 10, color: "#4CAF50", fontFamily: "'DM Sans', sans-serif" }}>↗ In stock</div>}
                          </div>
                        </div>
                      </a>
                    );
                  })}
                  {webData.localTip && (
                    <div style={{ background: "#fffde7", borderRadius: 10, padding: "12px 16px", borderLeft: "3px solid #FFD700", marginTop: 8 }}>
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 12, color: "#555", marginBottom: 4 }}>📍 Local tip</div>
                      <p style={{ margin: 0, fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#444", lineHeight: 1.5 }}>{webData.localTip}</p>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Normalise an ingredient string to a simple key for deduplication
const normIngredient = (ing) => ing.toLowerCase().replace(/\(.*?\)/g, "").replace(/[0-9½¼¾⅓⅔]+\s*(oz|lb|cup|tbsp|tsp|g|ml|clove|slice|can|pkg|scoop|dash|pinch|handful|large|medium|small|to taste)?s?\s*/gi, "").trim().replace(/\s+/g, " ");

// Map ingredient keywords → recommended products from our catalogue
const INGREDIENT_PRODUCT_MAP = [
  { keywords: ["greek yogurt", "yogurt"], productIds: ["p1", "p2"] },
  { keywords: ["black beans", "beans"], productIds: ["p4"] },
  { keywords: ["lentil", "lentils"], productIds: ["p3"] },
  { keywords: ["edamame", "soybean"], productIds: ["p8"] },
  { keywords: ["bread", "keto bread", "whole wheat"], productIds: ["p5", "p6"] },
  { keywords: ["milk", "whole milk"], productIds: ["p10"] },
  { keywords: ["protein powder", "whey protein"], productIds: [] },
  { keywords: ["chia", "flax", "flaxseed"], productIds: [] },
];

const findProductRecs = (ingredient) => {
  const lower = ingredient.toLowerCase();
  for (const map of INGREDIENT_PRODUCT_MAP) {
    if (map.keywords.some(k => lower.includes(k))) {
      return map.productIds.map(id => recommendedProducts.find(p => p.id === id)).filter(Boolean);
    }
  }
  return [];
};

const ShoppingListPanel = ({ list, allMeals, onRemove, onUpdateStore, onUpdatePrice, onClear, onAddMeal }) => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("list"); // "list" | "smart"

  const totalEstimate = list.reduce((sum, entry) => {
    const p = parseFloat((entry.price || "").replace(/[^0-9.]/g, ""));
    return sum + (isNaN(p) ? 0 : p);
  }, 0);

  // --- Smart list: deduplicate ingredients across all meal entries ---
  const mealEntries = list.filter(e => e.type === "meal");
  const mealNames = new Set(mealEntries.map(e => e.item.name));

  // Aggregate all ingredients
  const ingredientMap = {}; // normKey -> { display, count, meals[], productRecs[] }
  mealEntries.forEach(entry => {
    (entry.item.ingredients || []).forEach(ing => {
      const key = normIngredient(ing);
      if (!ingredientMap[key]) {
        ingredientMap[key] = { display: ing.replace(/^\d[\d½¼¾⅓⅔\/\s]*\s*(oz|lb|cup|tbsp|tsp|g|ml|clove|slice|can|pkg|scoop|dash|pinch|handful|large|medium|small|to taste)?s?\s*/i, "").trim(), count: 0, meals: [], recs: findProductRecs(ing) };
      }
      ingredientMap[key].count++;
      if (!ingredientMap[key].meals.includes(entry.item.name)) ingredientMap[key].meals.push(entry.item.name);
    });
  });
  const dedupedIngredients = Object.values(ingredientMap).sort((a, b) => b.count - a.count);
  const sharedIngredients = dedupedIngredients.filter(i => i.count > 1);

  // Similar meal suggestions: meals not already in list that share ≥2 ingredients with existing list
  const existingKeys = new Set(Object.keys(ingredientMap));
  const similarMeals = allMeals.filter(meal => {
    if (mealNames.has(meal.name)) return false;
    const overlap = (meal.ingredients || []).filter(ing => existingKeys.has(normIngredient(ing))).length;
    return overlap >= 2;
  }).map(meal => {
    const overlap = (meal.ingredients || []).filter(ing => existingKeys.has(normIngredient(ing))).length;
    return { meal, overlap };
  }).sort((a, b) => b.overlap - a.overlap).slice(0, 4);

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} style={{
        position: "fixed", bottom: 24, right: 24, zIndex: 500,
        background: list.length > 0 ? "#FFD700" : "#1a1a2e",
        color: list.length > 0 ? "#1a1a1a" : "#fff",
        border: "none", borderRadius: 50, padding: "14px 22px",
        fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 15, cursor: "pointer",
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
      }}>
        🛒 {list.length > 0 ? `Shopping List (${list.length})` : "Shopping List"}
      </button>
    );
  }

  return (
    <div style={{ position: "fixed", bottom: 0, right: 0, width: 420, maxHeight: "88vh", zIndex: 500, display: "flex", flexDirection: "column", background: "#fff", borderRadius: "20px 20px 0 0", boxShadow: "0 -4px 30px rgba(0,0,0,0.25)" }}>
      {/* Header */}
      <div style={{ background: "#1a1a2e", padding: "16px 20px 0", borderRadius: "20px 20px 0 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: "#FFD700", fontWeight: 800 }}>🛒 Shopping List</span>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#888", marginLeft: 10 }}>{list.length} item{list.length !== 1 ? "s" : ""}</span>
          </div>
          <button onClick={() => setOpen(false)} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 50, width: 32, height: 32, cursor: "pointer", fontSize: 16, color: "#fff" }}>✕</button>
        </div>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 2 }}>
          {[["list", "📋 List"], ["smart", `✨ Smart View${sharedIngredients.length > 0 ? ` (${sharedIngredients.length} shared)` : ""}`]].map(([t, label]) => (
            <button key={t} onClick={() => setActiveTab(t)} style={{
              padding: "8px 14px", border: "none", borderRadius: "8px 8px 0 0",
              background: activeTab === t ? "#fff" : "transparent",
              color: activeTab === t ? "#1a1a2e" : "#888",
              fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 12, cursor: "pointer"
            }}>{label}</button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflow: "auto", padding: "14px 16px" }}>

        {/* ---- LIST TAB ---- */}
        {activeTab === "list" && (
          <>
            {list.length === 0 && (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#bbb" }}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>🛒</div>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>Add meals, products, or supplements to build your list</p>
              </div>
            )}
            {list.map((entry, i) => (
              <div key={i} style={{ borderRadius: 12, border: "1px solid #f0f0f0", marginBottom: 10, overflow: "hidden" }}>
                <div style={{ background: "#f8f8f8", padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: "#1a1a1a" }}>{entry.item.name}</div>
                    <div style={{ fontSize: 10, color: "#999", fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>
                      {entry.type === "meal" ? `🍽️ Meal · ${entry.item.ingredients?.length || 0} ingredients` :
                       entry.type === "supplement" ? "💊 Supplement" : "🛒 Product"}
                    </div>
                  </div>
                  <button onClick={() => onRemove(i)} style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: 14, color: "#ccc", padding: "0 4px" }}>✕</button>
                </div>
                {entry.type === "meal" && entry.item.ingredients && (
                  <div style={{ padding: "8px 14px 4px" }}>
                    {entry.item.ingredients.map((ing, j) => {
                      const recs = findProductRecs(ing);
                      return (
                        <div key={j} style={{ padding: "4px 0", borderBottom: "1px solid #f5f5f5" }}>
                          <div style={{ fontSize: 12, fontFamily: "'DM Sans', sans-serif", color: "#555" }}>• {ing}</div>
                          {recs.length > 0 && (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 3 }}>
                              {recs.map(p => (
                                <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                                  <span style={{ background: "#e3f2fd", borderRadius: 6, padding: "2px 8px", fontSize: 10, fontFamily: "'DM Sans', sans-serif", color: "#1565C0", fontWeight: 600 }}>
                                    🛒 {p.name.split(" ").slice(0, 3).join(" ")}… ↗
                                  </span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
                <div style={{ padding: "8px 14px", background: "#fff", display: "flex", gap: 8, alignItems: "center" }}>
                  <select value={entry.store || ""} onChange={e => onUpdateStore(i, e.target.value)}
                    style={{ flex: 1, padding: "6px 8px", border: "1px solid #e0e0e0", borderRadius: 8, fontFamily: "'DM Sans', sans-serif", fontSize: 12, background: "#fff", color: "#333" }}>
                    <option value="">Pick store…</option>
                    {RETAILERS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <input type="text" placeholder="$0.00" value={entry.price || ""} onChange={e => onUpdatePrice(i, e.target.value)}
                    style={{ width: 72, padding: "6px 8px", border: "1px solid #e0e0e0", borderRadius: 8, fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700, color: "#2E7D32", textAlign: "right" }} />
                </div>
              </div>
            ))}
          </>
        )}

        {/* ---- SMART TAB ---- */}
        {activeTab === "smart" && (
          <>
            {mealEntries.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#bbb" }}>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>Add at least one meal to see smart suggestions</p>
              </div>
            ) : (
              <>
                {/* Shared ingredients */}
                {sharedIngredients.length > 0 && (
                  <div style={{ marginBottom: 18 }}>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 700, color: "#1a1a1a", marginBottom: 8 }}>
                      🔁 Shared Ingredients ({sharedIngredients.length})
                    </div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#888", margin: "0 0 10px" }}>Buy once, use across multiple meals</p>
                    {sharedIngredients.map((item, i) => (
                      <div key={i} style={{ background: "#e8f5e9", borderRadius: 10, padding: "10px 14px", marginBottom: 8, border: "1px solid #c8e6c9" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: "#1a1a1a", flex: 1 }}>{item.display}</div>
                          <span style={{ background: "#4CAF50", color: "#fff", borderRadius: 20, padding: "2px 8px", fontSize: 10, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, marginLeft: 8, whiteSpace: "nowrap" }}>×{item.count} meals</span>
                        </div>
                        <div style={{ fontSize: 11, color: "#555", fontFamily: "'DM Sans', sans-serif", marginTop: 4 }}>Used in: {item.meals.join(", ")}</div>
                        {item.recs.length > 0 && (
                          <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 4 }}>
                            {item.recs.map(p => (
                              <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                                <span style={{ background: "#fff", border: "1px solid #a5d6a7", borderRadius: 6, padding: "2px 8px", fontSize: 10, fontFamily: "'DM Sans', sans-serif", color: "#2E7D32", fontWeight: 600 }}>
                                  🛒 {p.name.split(/[\s(]/)[0]} {p.name.split(" ")[1] || ""} ↗
                                </span>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Full deduplicated ingredient list */}
                <div style={{ marginBottom: 18 }}>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 700, color: "#1a1a1a", marginBottom: 8 }}>
                    🧾 Full Consolidated List
                  </div>
                  <div style={{ background: "#f8f8f8", borderRadius: 12, padding: "12px 16px" }}>
                    {dedupedIngredients.map((item, i) => (
                      <div key={i} style={{ fontSize: 12, fontFamily: "'DM Sans', sans-serif", color: "#444", padding: "4px 0", borderBottom: i < dedupedIngredients.length - 1 ? "1px solid #eee" : "none", display: "flex", justifyContent: "space-between" }}>
                        <span>• {item.display}</span>
                        {item.count > 1 && <span style={{ color: "#4CAF50", fontWeight: 700, fontSize: 10 }}>×{item.count}</span>}
                      </div>
                    ))}
                    {/* Products and supplements */}
                    {list.filter(e => e.type !== "meal").map((e, i) => (
                      <div key={"p" + i} style={{ fontSize: 12, fontFamily: "'DM Sans', sans-serif", color: "#444", padding: "4px 0", borderTop: "1px solid #eee", display: "flex", justifyContent: "space-between" }}>
                        <span>{e.type === "supplement" ? "💊" : "🛒"} {e.item.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Similar meal suggestions */}
                {similarMeals.length > 0 && (
                  <div style={{ marginBottom: 18 }}>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 700, color: "#1a1a1a", marginBottom: 4 }}>
                      💡 Meals You Could Add
                    </div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#888", margin: "0 0 10px" }}>These share ingredients you're already buying</p>
                    {similarMeals.map(({ meal, overlap }, i) => (
                      <div key={i} style={{ borderRadius: 10, border: "1px solid #e8e8e8", padding: "10px 14px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: "#1a1a1a" }}>{meal.name}</div>
                          <div style={{ fontSize: 11, color: "#888", fontFamily: "'DM Sans', sans-serif", marginTop: 2 }}>
                            {overlap} shared ingredient{overlap !== 1 ? "s" : ""} · {meal.calories} cal · {meal.protein}g protein
                          </div>
                        </div>
                        <button onClick={() => onAddMeal(meal)} style={{
                          background: "#1a1a2e", color: "#FFD700", border: "none", borderRadius: 8,
                          padding: "6px 12px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 11, cursor: "pointer", whiteSpace: "nowrap"
                        }}>+ Add</button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      {list.length > 0 && (
        <div style={{ padding: "12px 16px", borderTop: "2px solid #f0f0f0", background: "#fff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: "#555" }}>Estimated Total</span>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 20, color: "#2E7D32" }}>
              {totalEstimate > 0 ? `$${totalEstimate.toFixed(2)}` : "—"}
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button onClick={onClear} style={{
              padding: "10px", background: "transparent", border: "2px solid #e0e0e0", borderRadius: 10,
              fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, color: "#888", cursor: "pointer"
            }}>Clear List</button>
            <button onClick={() => {
              const ingList = activeTab === "smart" ? dedupedIngredients.map(i => `• ${i.display}${i.count > 1 ? ` (×${i.count})` : ""}`) : [];
              const base = activeTab === "smart"
                ? `Shopping List\n\n${ingList.join("\n")}`
                : list.map(e => e.type === "meal" ? `${e.item.name}:\n${e.item.ingredients?.map(i => `  • ${i}`).join("\n")}` : `${e.item.name}`).join("\n\n");
              const text = base + (totalEstimate > 0 ? `\n\nEstimated Total: $${totalEstimate.toFixed(2)}` : "");
              navigator.clipboard?.writeText(text);
              alert("List copied to clipboard!");
            }} style={{
              padding: "10px", background: "#1a1a2e", border: "none", borderRadius: 10,
              fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: "#FFD700", cursor: "pointer"
            }}>📋 Copy List</button>
          </div>
        </div>
      )}
    </div>
  );
};

const AddItemModal = ({ onClose, onAddRecipe, onAddProduct, onAddSupplement, defaultType = "recipe" }) => {
  const [type, setType] = useState(defaultType);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const configs = {
    recipe: {
      label: "Meal / Recipe",
      icon: "🍽️",
      color: "#1a1a2e",
      placeholder: "Paste a recipe, nutrition label, URL, or just describe the meal.\n\nExample: Grilled salmon 5oz with roasted asparagus and brown rice. High protein dinner.",
      tip: "Include name, ingredients, macros if known, and meal type (breakfast/lunch/dinner/snack)",
      btnLabel: "✨ Add Recipe with AI",
      system: `You are a nutrition data extractor. Extract and return ONLY a JSON object with these fields:
name (string), category (one of: Breakfast, Lunch, Dinner, Snack), type ("meal" or "snack"), description (1 sentence),
protein (number in grams), carbs (number in grams), fat (number in grams), fiber (number in grams), calories (number),
ingredients (array of strings), instructions (string), tags (array of short tag strings).
Estimate macros if not provided. Return ONLY valid JSON, no markdown fences.`,
    },
    product: {
      label: "Product",
      icon: "🛒",
      color: "#CC0000",
      placeholder: "Paste a product name, URL, nutrition label, or description.\n\nExample: RXBar Chocolate Sea Salt — 12g protein, 210 cal, sold at Target\n\nOr paste a product URL and the AI will extract the info.",
      tip: "Include the store/retailer and a product URL if you have one",
      btnLabel: "✨ Add Product with AI",
      system: `You are a product nutrition data extractor. Extract and return ONLY a JSON object with these fields:
name (string), store (string — retailer name like Target/Walmart/H-E-B/Amazon/etc),
storeIcon (single emoji matching the store — 🎯 Target, 🏪 Walmart, 🥛 H-E-B, 📦 Costco, 🛒 generic),
description (1 sentence about the product), url (string — product URL if provided, else ""),
serving (string — e.g. "1 bar (52g)"), calories (number), protein (number), carbs (number), fat (number), fiber (number),
tags (array of short tag strings like "snack", "high-protein", "keto", etc),
snackable (boolean — true if this is a ready-to-eat snack),
ingredients (array — if snackable, just ["1 serving NAME (SERVING_SIZE)"], else []),
instructions (string — if snackable, brief 1-sentence serving note, else ""),
supplementNote (string — any notable nutrition callout like "3g net carbs" or "15g complete protein", or "").
Return ONLY valid JSON, no markdown fences. Estimate any macros not provided.`,
    },
    supplement: {
      label: "Supplement",
      icon: "💊",
      color: "#1565C0",
      placeholder: "Paste a supplement name, URL, label, or description.\n\nExample: Garden of Life Sport Organic Protein — 30g protein, chocolate flavor, sold at Costco\n\nOr paste an Amazon/retailer URL.",
      tip: "Include the brand, dosage, and any health benefits noted on the label",
      btnLabel: "✨ Add Supplement with AI",
      system: `You are a supplement data extractor. Extract and return ONLY a JSON object with these fields:
name (string), store (string — primary retailer), storeIcon (single emoji — 📦 Costco, 🎯 Target, 🏪 Walmart, 🌿 health store, 💊 pharmacy, 🛒 generic),
category (string — e.g. "Protein / Recovery", "Omega-3 / Heart Health", "Fiber / Digestive Health", "Vitamin / Mineral", etc),
description (1 sentence about the supplement and its primary benefit),
url (string — product URL if provided, else ""),
serving (string — e.g. "1 scoop (30g)" or "2 capsules"), calories (number), protein (number), carbs (number), fat (number), fiber (number),
keyStats (array of 2-4 strings highlighting key active ingredients or amounts — e.g. "30g protein/scoop", "500mg Vitamin C"),
notes (string — usage notes, timing, any interactions or cautions to be aware of),
tags (array of short tag strings).
Return ONLY valid JSON, no markdown fences. Estimate any macros not provided.`,
    },
  };

  const cfg = configs[type];

  const parseAndAdd = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(apiUrl("/v1/messages"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "anthropic-version": "2023-06-01" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1200,
          system: cfg.system,
          messages: [{ role: "user", content: text }]
        })
      });
      const data = await response.json();
      const raw = data.content[0].text.trim().replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(raw);
      parsed.id = `custom-${type}-${Date.now()}`;

      if (type === "recipe") {
        onAddRecipe(parsed);
      } else if (type === "product") {
        parsed.relatedRecipeIds = [];
        onAddProduct(parsed);
      } else {
        onAddSupplement(parsed);
      }
      onClose();
    } catch (e) {
      setError(`Could not parse ${type}. Try adding more details — name, macros, and store if known.`);
    }
    setLoading(false);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <div style={{ background: "#fff", borderRadius: 24, maxWidth: 540, width: "100%", maxHeight: "92vh", overflow: "auto" }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding: "24px 28px 18px", borderBottom: "2px solid #f0f0f0", position: "relative" }}>
          <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "#f0f0f0", border: "none", borderRadius: 50, width: 32, height: 32, cursor: "pointer", fontSize: 16 }}>✕</button>
          <h2 style={{ margin: "0 0 4px", fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#1a1a1a" }}>Add to Your Library</h2>
          <p style={{ margin: 0, color: "#888", fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>AI extracts nutrition info automatically</p>
        </div>

        <div style={{ padding: "20px 28px 28px" }}>
          {/* Type selector */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 20 }}>
            {Object.entries(configs).map(([key, c]) => (
              <button key={key} onClick={() => { setType(key); setText(""); setError(""); }} style={{
                padding: "10px 8px", border: `2px solid ${type === key ? c.color : "#e0e0e0"}`,
                borderRadius: 12, background: type === key ? c.color : "#fff",
                color: type === key ? "#fff" : "#666",
                fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, cursor: "pointer",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 4
              }}>
                <span style={{ fontSize: 20 }}>{c.icon}</span>
                <span>{c.label}</span>
              </button>
            ))}
          </div>

          {/* Text area */}
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={cfg.placeholder}
            style={{
              width: "100%", minHeight: 160, padding: 16, border: "2px solid #e0e0e0", borderRadius: 12,
              fontFamily: "'DM Sans', sans-serif", fontSize: 13, resize: "vertical", outline: "none",
              boxSizing: "border-box", lineHeight: 1.6, color: "#333"
            }}
          />
          <p style={{ margin: "8px 0 16px", fontSize: 12, color: "#aaa", fontFamily: "'DM Sans', sans-serif" }}>
            💡 {cfg.tip}
          </p>

          {error && (
            <div style={{ background: "#fff3f3", border: "1px solid #ffcdd2", borderRadius: 10, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#c62828", fontFamily: "'DM Sans', sans-serif" }}>
              ⚠️ {error}
            </div>
          )}

          <button
            onClick={parseAndAdd}
            disabled={!text.trim() || loading}
            style={{
              width: "100%", padding: "14px",
              background: text.trim() && !loading ? cfg.color : "#e0e0e0",
              color: text.trim() && !loading ? "#fff" : "#aaa",
              border: "none", borderRadius: 12,
              fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 15,
              cursor: text.trim() && !loading ? "pointer" : "not-allowed"
            }}
          >
            {loading ? `⏳ Extracting ${type} info...` : cfg.btnLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [recipes, setRecipes] = useState(initialRecipes);
  const [customProducts, setCustomProducts] = useState([]);
  const [customSupplements, setCustomSupplements] = useState([]);
  const [selected, setSelected] = useState(null);
  const [tracked, setTracked] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [addDefaultType, setAddDefaultType] = useState("recipe");
  const [view, setView] = useState("recipes");
  const [priceLookup, setPriceLookup] = useState(null);
  const [shoppingList, setShoppingList] = useState([]);

  const openAdd = (type) => { setAddDefaultType(type); setShowAdd(true); };

  const addToShoppingList = (entry) => {
    setShoppingList(prev => [...prev, { ...entry, store: "", price: "" }]);
  };

  const addProductAsSnack = (product) => {
    const snackRecipe = {
      id: `product-snack-${product.id}`,
      name: product.name,
      category: "Snack",
      type: "snack",
      description: product.description,
      calories: product.calories,
      protein: product.protein,
      carbs: product.carbs,
      fat: product.fat,
      fiber: product.fiber,
      ingredients: product.ingredients || [`1 serving ${product.name} (${product.serving})`],
      instructions: product.instructions || "Ready to eat as-is.",
      tags: [...(product.tags || []), "store-bought"],
      shopLink: product.url,
      fromProduct: true,
    };
    setRecipes(prev => {
      // Avoid duplicates
      if (prev.find(r => r.id === snackRecipe.id)) return prev;
      return [...prev, snackRecipe];
    });
    setView("recipes");
    setFilter("Snack");
  };

  const categories = ["All", "Breakfast", "Lunch", "Dinner", "Snack", "Dessert"];
  const categoryColors2 = null; // removed - Dessert now in main categoryColors

  const allMeals = [...recipes, ...desserts];
  const filtered = allMeals.filter(r => {
    const matchCat = filter === "All" || r.category === filter;
    const matchSearch = !search || r.name.toLowerCase().includes(search.toLowerCase()) || r.tags?.some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });
  const allProducts = [...recommendedProducts, ...customProducts];
  const filteredProducts = allProducts.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );
  const allSupplements = [...supplements, ...customSupplements];
  const filteredSupplements = allSupplements.filter(s =>
    !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.tags.some(t => t.toLowerCase().includes(search.toLowerCase())) || s.category.toLowerCase().includes(search.toLowerCase())
  );

  const tabs = [
    ["recipes", "🍽️ Meals"],
    ["products", "🛒 Products"],
    ["supplements", "💊 Supplements"],
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#fafaf8", fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=DM+Sans:wght@400;600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <header style={{ background: "#1a1a2e", padding: "0 24px", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 20px rgba(0,0,0,0.3)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div>
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#fff", fontWeight: 800 }}>Pocket Nutritionist</span>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#666", marginLeft: 8 }}>Meals · Products · Supplements</span>
            </div>
            <nav style={{ display: "flex", gap: 2 }}>
              {tabs.map(([v, label]) => (
                <button key={v} onClick={() => { setView(v); if (v === "recipes") setFilter("All"); }} style={{
                  padding: "7px 14px", border: "none", borderRadius: 8,
                  background: view === v ? "rgba(255,215,0,0.15)" : "transparent",
                  color: view === v ? "#FFD700" : "#888",
                  fontFamily: "'DM Sans', sans-serif", fontWeight: view === v ? 700 : 400,
                  fontSize: 13, cursor: "pointer",
                  borderBottom: view === v ? "2px solid #FFD700" : "2px solid transparent",
                }}>{label}</button>
              ))}
            </nav>
          </div>
          <button onClick={() => openAdd(view === "products" ? "product" : view === "supplements" ? "supplement" : "recipe")} style={{
            background: "#FFD700", color: "#1a1a1a", border: "none", borderRadius: 10, padding: "9px 18px",
            fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, cursor: "pointer"
          }}>+ Add {view === "products" ? "Product" : view === "supplements" ? "Supplement" : "Recipe"}</button>
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 24px", display: "grid", gridTemplateColumns: "1fr 320px", gap: 28, alignItems: "start" }}>
        {/* Main Content */}
        <div>
          {/* Search + filter bar */}
          <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={
                view === "recipes" ? "Search meals, desserts, or tags..." :
                view === "supplements" ? "Search supplements or category..." :
                "Search products or tags..."
              }
              style={{
                flex: 1, minWidth: 200, padding: "10px 16px", border: "2px solid #e8e8e8", borderRadius: 12,
                fontFamily: "'DM Sans', sans-serif", fontSize: 14, outline: "none", background: "#fff", color: "#333"
              }}
            />
            {view === "recipes" && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {categories.map(cat => {
                  const col = categoryColors[cat] || { bg: "#1a1a2e", accent: "#1a1a2e", text: "#fff" };
                  return (
                    <button key={cat} onClick={() => setFilter(cat)} style={{
                      padding: "10px 14px", border: `2px solid ${filter === cat ? col.accent : "#e8e8e8"}`,
                      borderRadius: 10, background: filter === cat ? col.bg : "#fff",
                      color: filter === cat ? col.text : "#666",
                      fontFamily: "'DM Sans', sans-serif", fontWeight: filter === cat ? 700 : 400, fontSize: 13, cursor: "pointer"
                    }}>{cat === "Dessert" ? "🍰 Dessert" : cat}</button>
                  );
                })}
              </div>
            )}
          </div>

          {view === "recipes" && (
            <>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#999", marginBottom: 16 }}>
                Showing {filtered.length} item{filtered.length !== 1 ? "s" : ""}
                {filter !== "All" ? ` · ${filter}` : ""}
                {search ? ` matching "${search}"` : ""}
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 18 }}>
                {filtered.map(r => <RecipeCard key={r.id} recipe={r} onClick={setSelected} />)}
              </div>
              {filtered.length === 0 && (
                <div style={{ textAlign: "center", padding: "60px 20px" }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🍽️</div>
                  <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: "#555", margin: "0 0 8px" }}>No items found</p>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#aaa" }}>Try a different filter or search</p>
                </div>
              )}
            </>
          )}

          {view === "products" && (
            <>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#999", marginBottom: 16 }}>
                {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}{customProducts.length > 0 ? ` (${customProducts.length} custom)` : " — dietitian recommended"} — click any card to shop
                {search ? ` matching "${search}"` : ""}
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
                {filteredProducts.map(p => <ProductCard key={p.id} product={p} onPriceLookup={setPriceLookup} onAddToShoppingList={addToShoppingList} onAddAsSnack={addProductAsSnack} />)}
              </div>
              {filteredProducts.length === 0 && (
                <div style={{ textAlign: "center", padding: "60px 20px" }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
                  <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: "#555", margin: "0 0 8px" }}>No products found</p>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#aaa" }}>Try a different search term</p>
                </div>
              )}
            </>
          )}

          {view === "supplements" && (
            <>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#999", marginBottom: 16 }}>
                {filteredSupplements.length} supplement{filteredSupplements.length !== 1 ? "s" : ""}{customSupplements.length > 0 ? ` (${customSupplements.length} custom)` : ""} — includes dietitian & doctor notes
                {search ? ` matching "${search}"` : ""}
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 18 }}>
                {filteredSupplements.map(s => <SupplementCard key={s.id} item={s} onPriceLookup={setPriceLookup} onAddToShoppingList={addToShoppingList} />)}
              </div>
              {filteredSupplements.length === 0 && (
                <div style={{ textAlign: "center", padding: "60px 20px" }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>💊</div>
                  <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: "#555", margin: "0 0 8px" }}>No supplements found</p>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#aaa" }}>Try a different search term</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar Tracker */}
        <div style={{ position: "sticky", top: 84 }}>
          <DayTracker tracked={tracked} onRemove={i => setTracked(t => t.filter((_, idx) => idx !== i))} />
          {tracked.length > 0 && (
            <button onClick={() => setTracked([])} style={{
              width: "100%", marginTop: 10, padding: "10px", background: "transparent",
              border: "2px solid #e0e0e0", borderRadius: 10, color: "#888", fontFamily: "'DM Sans', sans-serif",
              fontWeight: 600, fontSize: 13, cursor: "pointer"
            }}>Clear All</button>
          )}
        </div>
      </div>

      {selected && <Modal recipe={selected} onClose={() => setSelected(null)} onTrack={r => setTracked(t => [...t, r])} onAddToShoppingList={addToShoppingList} />}
      {showAdd && (
        <AddItemModal
          onClose={() => setShowAdd(false)}
          defaultType={addDefaultType}
          onAddRecipe={r => setRecipes(prev => [...prev, r])}
          onAddProduct={p => setCustomProducts(prev => [...prev, p])}
          onAddSupplement={s => setCustomSupplements(prev => [...prev, s])}
        />
      )}
      {priceLookup && <PriceLookupModal item={priceLookup} onClose={() => setPriceLookup(null)} />}
      <ShoppingListPanel
        list={shoppingList}
        allMeals={allMeals}
        onRemove={i => setShoppingList(l => l.filter((_, idx) => idx !== i))}
        onUpdateStore={(i, store) => setShoppingList(l => l.map((e, idx) => idx === i ? { ...e, store } : e))}
        onUpdatePrice={(i, price) => setShoppingList(l => l.map((e, idx) => idx === i ? { ...e, price } : e))}
        onClear={() => setShoppingList([])}
        onAddMeal={meal => addToShoppingList({ type: "meal", item: meal })}
      />
    </div>
  );
}
