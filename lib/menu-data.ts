export type Dietary = 'vegetarian' | 'non-vegetarian'
export type MenuItem = {
  id: string
  name: string
  category: string
  cents: number
  dietary?: Dietary
  description?: string
  descriptionSuggested?: true
  image?: string
  featured: boolean
  available: boolean
  variants?: { label: string; cents: number }[]
}
export type MenuSection = { id: string; name: string; items: MenuItem[] }

export const combos: MenuItem[] = [
  { id: 'punjabi-thali', name: 'Punjabi Thali', category: 'combos', cents: 1599, dietary: 'vegetarian', description: 'Shahi Paneer and Channa Masala, 2 roti and rice. Vegetarian curries only.', image: '/menu-punjabi-thali.webp', featured: true, available: true },
  { id: 'two-curry-combo', name: 'Two Curry Combo', category: 'combos', cents: 4199, dietary: 'non-vegetarian', description: '2 large curries (one vegetarian and one non-vegetarian), 2 rice and 2 naan.', image: '/images/two-curry-combo.webp', featured: false, available: true },
  { id: 'three-curry-combo', name: 'Three Curry Combo', category: 'combos', cents: 6199, dietary: 'non-vegetarian', description: '3 large curries (one vegetarian and two non-vegetarian), 3 rice and 3 naan.', image: '/images/three-curry-combo.webp', featured: false, available: true },
]

export const comboCondition = 'No lamb in combo deals.'

export const menuSections: MenuSection[] = [
  { id: 'combos', name: 'Thalis & Combo Deals', items: combos },
  { id: 'street-food', name: "Vegetarian Street Food & Starters", items: [
    { id: "bread-pakoda-each", name: "Bread Pakoda (each)", category: "street-food", cents: 350, dietary: "vegetarian", description: "An Indian bread snack to enjoy with tea or alongside a meal.", descriptionSuggested: true, featured: false, available: true },
    { id: "kachori", name: "Kachori", category: "street-food", cents: 300, dietary: "vegetarian", description: "A savoury Indian pastry for a snack or to share.", descriptionSuggested: true, featured: false, available: true },
    { id: "vegetable-samosa-1-pc", name: "Vegetable Samosa (1 pc)", category: "street-food", cents: 250, dietary: "vegetarian", description: "A savoury pastry with a vegetable filling, served individually.", descriptionSuggested: true, image: "/menu-vegetable-samosa.webp", featured: true, available: true, variants: [{ label: "Takeaway", cents: 250 }, { label: "Dine-in", cents: 300 }] },
    { id: "pani-puri-6-pcs", name: "Pani Puri (6 pcs)", category: "street-food", cents: 999, dietary: "vegetarian", description: "Six bite-sized puris in a classic Indian street-food serving.", descriptionSuggested: true, image: "/menu-pani-puri.webp", featured: true, available: true },
    { id: "channa-samosa-plate", name: "Channa Samosa (plate)", category: "street-food", cents: 1099, dietary: "vegetarian", description: "Samosa and chickpeas together in a street-food favourite served by the plate.", descriptionSuggested: true, image: "/menu-chana-samosa.webp", featured: true, available: true },
    { id: "dahi-bhalla", name: "Dahi Bhalla", category: "street-food", cents: 1099, dietary: "vegetarian", description: "A classic yoghurt-based chaat for a starter or a snack.", descriptionSuggested: true, featured: false, available: true },
    { id: "chaat-papdi-aloo-chaat-plate", name: "Chaat Papdi / Aloo Chaat (plate)", category: "street-food", cents: 1099, dietary: "vegetarian", description: "Choose papdi chaat or potato chaat, served by the plate.", descriptionSuggested: true, featured: false, available: true },
    { id: "aloo-tikki-plate", name: "Aloo Tikki (plate)", category: "street-food", cents: 1099, dietary: "vegetarian", description: "Indian potato patties served by the plate as a starter.", descriptionSuggested: true, featured: false, available: true },
    { id: "channa-bhatura-puri-plate", name: "Channa Bhatura / Puri (plate)", category: "street-food", cents: 1299, dietary: "vegetarian", description: "Chickpeas with your choice of bhatura or puri bread.", descriptionSuggested: true, image: "/menu-channa-bhature.webp", featured: true, available: true },
    { id: "dahi-puri", name: "Dahi Puri", category: "street-food", cents: 1099, dietary: "vegetarian", description: "Puri shells with yoghurt, served as an Indian street-food snack.", descriptionSuggested: true, featured: false, available: true },
    { id: "amritsari-kulcha-with-channa-masala", name: "Amritsari Kulcha with Channa Masala", category: "street-food", cents: 1599, dietary: "vegetarian", description: "Amritsari flatbread served with a side of chickpea curry.", descriptionSuggested: true, image: "/images/amritsari-kulcha.webp", featured: true, available: true },
    { id: "paneer-kulcha", name: "Paneer Kulcha", category: "street-food", cents: 2099, dietary: "vegetarian", description: "Indian flatbread with paneer, a traditional Indian cottage cheese.", descriptionSuggested: true, featured: false, available: true },
    { id: "cheese-chilli-plate", name: "Cheese Chilli (plate)", category: "street-food", cents: 1899, dietary: "vegetarian", description: "A plate of cheese chilli from the vegetarian starters menu.", descriptionSuggested: true, featured: false, available: true },
    { id: "harabhara-kabab-6-pcs", name: "Harabhara Kabab (6 pcs)", category: "street-food", cents: 1599, dietary: "vegetarian", description: "Six vegetarian kebabs to enjoy as a starter or share.", descriptionSuggested: true, featured: false, available: true },
    { id: "mix-pakoda-1-kg", name: "Mix Pakoda (1 kg)", category: "street-food", cents: 3399, dietary: "vegetarian", description: "A one-kilogram selection of assorted pakodas, ideal for sharing.", descriptionSuggested: true, featured: false, available: true },
    { id: "paneer-tikka-6-pcs", name: "Paneer Tikka (6 pcs)", category: "street-food", cents: 2199, dietary: "vegetarian", description: "Six pieces of paneer, an Indian cottage cheese, as a starter.", descriptionSuggested: true, image: "/images/paneer-tikka.webp", featured: true, available: true },
    { id: "paneer-pakoda-1-kg", name: "Paneer Pakoda (1 kg)", category: "street-food", cents: 3799, dietary: "vegetarian", description: "One kilogram of paneer pakodas, a snack to share.", descriptionSuggested: true, featured: false, available: true },
    { id: "onion-kulcha-plate", name: "Onion Kulcha (plate)", category: "street-food", cents: 1299, dietary: "vegetarian", description: "A plate of Indian onion flatbread to enjoy on its own.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'non-vegetarian-starters', name: "Non-Vegetarian Starters", items: [
    { id: "chicken-tikka-6-pcs", name: "Chicken Tikka (6 pcs)", category: "non-vegetarian-starters", cents: 1999, dietary: "non-vegetarian", description: "Six pieces of chicken tikka to share or enjoy as a starter.", descriptionSuggested: true, featured: false, available: true },
    { id: "chilli-chicken", name: "Chilli Chicken", category: "non-vegetarian-starters", cents: 2100, dietary: "non-vegetarian", description: "A chicken and chilli starter from the non-vegetarian menu.", descriptionSuggested: true, featured: false, available: true },
    { id: "tandoori-chicken", name: "Tandoori Chicken", category: "non-vegetarian-starters", cents: 2100, dietary: "non-vegetarian", description: "Tandoori chicken served as a starter or to share.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'vegetarian', name: "Vegetarian Mains", items: [
    { id: "channa-masala", name: "Channa Masala", category: "vegetarian", cents: 1499, dietary: "vegetarian", description: "Chickpeas cooked with roasted spices in a tomato and onion gravy.", featured: false, available: true },
    { id: "matar-malai-methi", name: "Matar Malai Methi", category: "vegetarian", cents: 1699, dietary: "vegetarian", description: "Green peas and fenugreek in a creamy vegetarian curry.", descriptionSuggested: true, featured: false, available: true },
    { id: "dhal-makhani", name: "Dhal Makhani", category: "vegetarian", cents: 1799, dietary: "vegetarian", description: "Black lentils and kidney beans soaked overnight and cooked with butter and spices.", featured: false, available: true },
    { id: "vegetable-korma", name: "Vegetable Korma", category: "vegetarian", cents: 1750, dietary: "vegetarian", description: "Mixed vegetables cooked in a mild cashew cream gravy.", featured: false, available: true },
    { id: "paneer-makhani", name: "Paneer Makhani", category: "vegetarian", cents: 1750, dietary: "vegetarian", description: "Indian cottage cheese in a makhani-style sauce, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "malai-kofta", name: "Malai Kofta", category: "vegetarian", cents: 1899, dietary: "vegetarian", description: "Kofta dumplings in a malai-style sauce, served as a vegetarian main.", descriptionSuggested: true, featured: false, available: true },
    { id: "paneer-tikka-masala", name: "Paneer Tikka Masala", category: "vegetarian", cents: 1899, dietary: "vegetarian", description: "Paneer tikka in a masala sauce, served as a vegetarian main.", descriptionSuggested: true, featured: false, available: true },
    { id: "shahi-paneer", name: "Shahi Paneer", category: "vegetarian", cents: 1899, dietary: "vegetarian", description: "Indian cottage cheese in a shahi-style sauce, served as a main.", descriptionSuggested: true, image: "/images/shahi-paneer.webp", featured: true, available: true },
    { id: "paneer-lababdar", name: "Paneer Lababdar", category: "vegetarian", cents: 1899, dietary: "vegetarian", description: "Indian cottage cheese in a lababdar-style sauce, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "palak-paneer", name: "Palak Paneer", category: "vegetarian", cents: 1899, dietary: "vegetarian", description: "Indian cottage cheese cooked with spinach, spices and herbs.", featured: false, available: true },
    { id: "mutter-paneer", name: "Mutter Paneer", category: "vegetarian", cents: 1899, dietary: "vegetarian", description: "Indian cottage cheese and green peas together in a vegetarian curry.", descriptionSuggested: true, featured: false, available: true },
    { id: "kadai-paneer", name: "Kadai Paneer", category: "vegetarian", cents: 1899, dietary: "vegetarian", description: "Indian cottage cheese in a kadai-style sauce, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "paneer-butter-masala", name: "Paneer Butter Masala", category: "vegetarian", cents: 1899, dietary: "vegetarian", description: "Indian cottage cheese in a butter masala sauce, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "dhaba-bhindi", name: "Dhaba Bhindi", category: "vegetarian", cents: 1799, dietary: "vegetarian", description: "Dhaba-style okra served as a vegetarian main.", descriptionSuggested: true, featured: false, available: true },
    { id: "banarsi-aloo-matar", name: "Banarsi Aloo Matar", category: "vegetarian", cents: 1799, dietary: "vegetarian", description: "Potatoes and green peas together in a Banarsi-style vegetarian main.", descriptionSuggested: true, featured: false, available: true },
    { id: "yellow-dal-tadka", name: "Yellow Dal Tadka", category: "vegetarian", cents: 1750, dietary: "vegetarian", description: "A yellow dal with tadka, a traditional Indian seasoning.", descriptionSuggested: true, featured: false, available: true },
    { id: "paneer-burji", name: "Paneer Burji", category: "vegetarian", cents: 2199, dietary: "vegetarian", description: "Crumbled Indian cottage cheese served as a vegetarian main.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'chicken', name: "Chicken Mains", items: [
    { id: "butter-chicken", name: "Butter Chicken", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "Boneless chicken pieces cooked in a creamy tomato gravy.", image: "/butter.webp", featured: true, available: true },
    { id: "mango-chicken", name: "Mango Chicken", category: "chicken", cents: 1950, dietary: "non-vegetarian", description: "Chicken cooked with sweet mango chutney, garam masala, ginger, garlic and spices.", featured: false, available: true },
    { id: "chicken-vindaloo", name: "Chicken Vindaloo", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "Diced chicken cooked in a spicy gravy.", featured: false, available: true },
    { id: "chicken-tikka-masala", name: "Chicken Tikka Masala", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "Chicken tikka in a masala sauce, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "chicken-korma", name: "Chicken Korma", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "Chicken in a korma-style sauce, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "chicken-sagwala", name: "Chicken Sagwala", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "Chicken with leafy greens, served as an Indian main.", descriptionSuggested: true, featured: false, available: true },
    { id: "chicken-curry", name: "Chicken Curry", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "An Indian chicken curry to pair with rice or bread.", descriptionSuggested: true, featured: false, available: true },
    { id: "chicken-lababdar", name: "Chicken Lababdar", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "Chicken in a lababdar-style sauce, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "bhuna-chicken", name: "Bhuna Chicken", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "A bhuna-style chicken main to pair with rice or naan.", descriptionSuggested: true, featured: false, available: true },
    { id: "karahi-chicken", name: "Karahi Chicken", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "Chicken in a karahi-style sauce, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "chicken-jalfrezi", name: "Chicken Jalfrezi", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "A jalfrezi-style chicken main to pair with rice or naan.", descriptionSuggested: true, featured: false, available: true },
    { id: "punjabi-chicken-tikka-masala", name: "Punjabi Chicken Tikka Masala", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "Punjabi-style chicken tikka in masala sauce, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "chicken-amritsari", name: "Chicken Amritsari", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "Amritsari-style chicken to pair with rice or Indian bread.", descriptionSuggested: true, featured: false, available: true },
    { id: "methi-chicken", name: "Methi Chicken", category: "chicken", cents: 1999, dietary: "non-vegetarian", description: "Chicken with fenugreek, served as a main.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'egg', name: "Egg Dish", items: [
    { id: "egg-burji-2-eggs", name: "Egg Burji (2 eggs)", category: "egg", cents: 1600, dietary: "non-vegetarian", description: "Indian-style scrambled eggs, made with two eggs.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'lamb', name: "Lamb Mains", items: [
    { id: "lamb-saagwala", name: "Lamb Saagwala", category: "lamb", cents: 2199, dietary: "non-vegetarian", description: "Lamb with leafy greens, served as an Indian main.", descriptionSuggested: true, featured: false, available: true },
    { id: "lamb-korma", name: "Lamb Korma", category: "lamb", cents: 2199, dietary: "non-vegetarian", description: "Lamb in a korma-style sauce, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "lamb-vindaloo", name: "Lamb Vindaloo", category: "lamb", cents: 2199, dietary: "non-vegetarian", description: "Diced lamb cooked in a spicy gravy.", featured: false, available: true },
    { id: "lamb-roganjosh", name: "Lamb Roganjosh", category: "lamb", cents: 2199, dietary: "non-vegetarian", description: "A classic lamb curry to pair with rice or naan.", descriptionSuggested: true, image: "/images/lamb-roganjosh.webp", featured: true, available: true },
    { id: "lamb-madras", name: "Lamb Madras", category: "lamb", cents: 2199, dietary: "non-vegetarian", description: "A Madras-style lamb curry to enjoy with rice or naan.", descriptionSuggested: true, featured: false, available: true },
    { id: "lamb-jalfrezi", name: "Lamb Jalfrezi", category: "lamb", cents: 2199, dietary: "non-vegetarian", description: "A jalfrezi-style lamb main to pair with rice or bread.", descriptionSuggested: true, featured: false, available: true },
    { id: "lamb-masala", name: "Lamb Masala", category: "lamb", cents: 2199, dietary: "non-vegetarian", description: "Lamb in a masala sauce, served as an Indian main.", descriptionSuggested: true, featured: false, available: true },
    { id: "bhuna-lamb", name: "Bhuna Lamb", category: "lamb", cents: 2199, dietary: "non-vegetarian", description: "A bhuna-style lamb main to pair with rice or naan.", descriptionSuggested: true, featured: false, available: true },
    { id: "ram-puri-mirch-gosht", name: "Ram Puri Mirch Gosht", category: "lamb", cents: 2199, dietary: "non-vegetarian", description: "A Rampuri-style lamb dish to pair with rice or bread.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'indo-chinese', name: "Indo-Chinese Fried Rice", items: [
    { id: "veg-fried-rice", name: "Veg Fried Rice", category: "indo-chinese", cents: 1650, dietary: "vegetarian", description: "Indo-Chinese fried rice with vegetables, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "egg-fried-rice", name: "Egg Fried Rice", category: "indo-chinese", cents: 1750, dietary: "non-vegetarian", description: "Indo-Chinese fried rice with egg, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "chicken-fried-rice", name: "Chicken Fried Rice", category: "indo-chinese", cents: 1850, dietary: "non-vegetarian", description: "Indo-Chinese fried rice with chicken, served as a main.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'noodles', name: "Noodles", items: [
    { id: "veg-noodles", name: "Veg Noodles", category: "noodles", cents: 1750, dietary: "vegetarian", description: "Indo-Chinese noodles served with vegetables as a vegetarian main.", descriptionSuggested: true, featured: false, available: true },
    { id: "egg-noodles", name: "Egg Noodles", category: "noodles", cents: 1700, dietary: "non-vegetarian", description: "Indo-Chinese noodles served with egg as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "chicken-noodles", name: "Chicken Noodles", category: "noodles", cents: 1900, dietary: "non-vegetarian", description: "Indo-Chinese noodles served with chicken as a main.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'manchurian', name: "Manchurian", items: [
    { id: "veg-manchurian", name: "Veg Manchurian", category: "manchurian", cents: 1999, dietary: "vegetarian", description: "A vegetarian Manchurian dish from the Indo-Chinese menu.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'biryani-rice', name: "Biryani & Rice", items: [
    { id: "plain-rice", name: "Plain Rice", category: "biryani-rice", cents: 399, dietary: "vegetarian", description: "Plain rice to serve alongside a curry.", descriptionSuggested: true, featured: false, available: true },
    { id: "vegetable-biryani", name: "Vegetable Biryani", category: "biryani-rice", cents: 1750, dietary: "vegetarian", description: "An Indian rice dish with vegetables, served as a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "chicken-biryani", name: "Chicken Biryani", category: "biryani-rice", cents: 1900, dietary: "non-vegetarian", description: "An Indian rice dish with chicken, served as a main.", descriptionSuggested: true, image: "/menu-chicken-biriyani.webp", featured: true, available: true },
    { id: "lamb-biryani", name: "Lamb Biryani", category: "biryani-rice", cents: 2000, dietary: "non-vegetarian", description: "An Indian rice dish with lamb, served as a main.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'breads', name: "Tandoori Breads", items: [
    { id: "tandoori-roti", name: "Tandoori Roti", category: "breads", cents: 399, dietary: "vegetarian", description: "An Indian tandoor flatbread to serve alongside your curry.", descriptionSuggested: true, featured: false, available: true },
    { id: "hot-bhatura-hot-puri", name: "Hot Bhatura / Hot Puri", category: "breads", cents: 350, dietary: "vegetarian", description: "Your choice of bhatura or puri, served hot.", descriptionSuggested: true, featured: false, available: true },
    { id: "butter-naan", name: "Butter Naan", category: "breads", cents: 399, dietary: "vegetarian", description: "Indian naan with butter to serve alongside a curry.", descriptionSuggested: true, featured: false, available: true },
    { id: "garlic-naan", name: "Garlic Naan", category: "breads", cents: 450, dietary: "vegetarian", description: "Garlic naan to pair with curries or other mains.", descriptionSuggested: true, featured: false, available: true },
    { id: "cheese-naan", name: "Cheese Naan", category: "breads", cents: 499, dietary: "vegetarian", description: "Indian naan with cheese to enjoy alongside your main.", descriptionSuggested: true, featured: false, available: true },
    { id: "lachha-parantha", name: "Lachha Parantha", category: "breads", cents: 499, dietary: "vegetarian", description: "A layered Indian flatbread to pair with a main.", descriptionSuggested: true, featured: false, available: true },
    { id: "cheese-parantha", name: "Cheese Parantha", category: "breads", cents: 899, dietary: "vegetarian", description: "Indian flatbread with cheese, served as a side.", descriptionSuggested: true, featured: false, available: true },
    { id: "potato-parantha", name: "Potato Parantha", category: "breads", cents: 799, dietary: "vegetarian", description: "Indian flatbread with potato, served as a side.", descriptionSuggested: true, featured: false, available: true },
    { id: "mix-parantha", name: "Mix Parantha", category: "breads", cents: 899, dietary: "vegetarian", description: "A mixed parantha to enjoy alongside a curry or main.", descriptionSuggested: true, featured: false, available: true },
    { id: "gobi-paneer-parantha", name: "Gobi Paneer Parantha", category: "breads", cents: 899, dietary: "vegetarian", description: "Indian flatbread with cauliflower and paneer, an Indian cottage cheese.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'sides', name: "Side Dishes", items: [
    { id: "pappadom-1-pc", name: "Pappadom (1 pc)", category: "sides", cents: 100, dietary: "vegetarian", description: "One thin, crisp Indian wafer to enjoy alongside your meal.", descriptionSuggested: true, featured: false, available: true },
    { id: "natural-yoghurt", name: "Natural Yoghurt", category: "sides", cents: 300, dietary: "vegetarian", description: "Natural yoghurt served as a side.", descriptionSuggested: true, featured: false, available: true },
    { id: "pickle", name: "Pickle", category: "sides", cents: 200, dietary: "vegetarian", description: "Pickle served as a side.", descriptionSuggested: true, featured: false, available: true },
    { id: "raita", name: "Raita", category: "sides", cents: 300, dietary: "vegetarian", description: "An Indian yoghurt accompaniment to serve alongside your meal.", descriptionSuggested: true, featured: false, available: true },
    { id: "onion-boondi-raita", name: "Onion / Boondi Raita", category: "sides", cents: 500, dietary: "vegetarian", description: "Your choice of onion raita or yoghurt with boondi pearls.", descriptionSuggested: true, featured: false, available: true },
    { id: "green-mixed-salad", name: "Green Mixed Salad", category: "sides", cents: 500, dietary: "vegetarian", description: "A mixed green salad to serve alongside your main.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'sweets', name: "Sweets & Desserts", items: [
    { id: "ras-malai-2-pcs", name: "Ras Malai (2 pcs)", category: "sweets", cents: 799, dietary: "vegetarian", description: "Two pieces of a traditional Indian milk-based dessert.", descriptionSuggested: true, featured: false, available: true },
    { id: "hot-gulab-jamun-2-pcs", name: "Hot Gulab Jamun (2 pcs)", category: "sweets", cents: 500, dietary: "vegetarian", description: "Two warm gulab jamun, a traditional Indian sweet in syrup.", descriptionSuggested: true, featured: false, available: true },
  ] },
  { id: 'drinks', name: "Drinks", items: [
    { id: "masala-tea", name: "Masala Tea", category: "drinks", cents: 500, dietary: "vegetarian", description: "Indian tea with spices.", descriptionSuggested: true, featured: false, available: true },
    { id: "coffee", name: "Coffee", category: "drinks", cents: 500, dietary: "vegetarian", description: "A cup of coffee.", descriptionSuggested: true, featured: false, available: true },
  ] },
]

export const money = (cents: number) => '$' + (cents / 100).toFixed(2)

export const topPicks = [
  'butter-chicken', 'vegetable-samosa-1-pc', 'channa-bhatura-puri-plate', 'channa-samosa-plate', 'amritsari-kulcha-with-channa-masala',
  'punjabi-thali', 'paneer-tikka-6-pcs', 'chicken-biryani', 'pani-puri-6-pcs', 'shahi-paneer', 'lamb-roganjosh',
]
export const featuredItems = topPicks.flatMap(id => menuSections.flatMap(section => section.items).filter(item => item.id === id && item.available && item.featured))

