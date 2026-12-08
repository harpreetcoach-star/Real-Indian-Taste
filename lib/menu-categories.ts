export const menuCategories = [
  { id: 'combos', name: 'Thalis & Deals', image: '/menu-punjabi-thali.webp', sections: ['combos'] },
  { id: 'street-food', name: 'Street Food', image: '/menu-papdi-chaat.webp', sections: ['street-food'] },
  { id: 'vegetarian', name: 'Vegetarian', image: '/paneer.webp', sections: ['vegetarian'] },
  { id: 'chicken', name: 'Chicken', image: '/butter.webp', sections: ['non-vegetarian-starters', 'chicken', 'egg'] },
  { id: 'lamb', name: 'Lamb', image: '/images/lamb-roganjosh.webp', sections: ['lamb'] },
  { id: 'indo-chinese', name: 'Indo-Chinese', image: '/menu-chilli-chicken.webp', sections: ['indo-chinese', 'noodles', 'manchurian'] },
  { id: 'biryani-rice', name: 'Biryani & Rice', image: '/menu-vegetable-biriyani.webp', sections: ['biryani-rice'] },
  { id: 'breads', name: 'Breads', image: '/naan.webp', sections: ['breads'] },
  { id: 'sides', name: 'Sides', image: '/images/sides.webp', sections: ['sides'] },
  { id: 'sweets', name: 'Desserts', image: '/images/sweets.webp', sections: ['sweets'] },
  { id: 'drinks', name: 'Drinks', image: '/images/drinks.webp', sections: ['drinks'] },
]

export const categoryFragment = (id: string) => '#category=' + id

