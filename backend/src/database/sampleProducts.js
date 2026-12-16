// Sample catalogue data (development only). Prices are whole cents: 52000 = Rs. 520.00.

// Picture file for each demo product, matched by name.
export const IMAGE_BY_NAME = {
  'Notebook A5': 'notebook-a5.svg',
  'Gel Pen Set': 'gel-pen-set.svg',
  'Scientific Calculator': 'scientific-calculator.svg',
  'USB Flash Drive 64GB': 'usb-flash-drive.svg',
  'Laptop Stand': 'laptop-stand.svg',
  Backpack: 'backpack.svg',
  'Highlighter Set': 'highlighter-set.svg',
  'Sticky Notes Pack': 'sticky-notes.svg',
  'LED Desk Lamp': 'desk-lamp.svg',
  'Wireless Mouse': 'wireless-mouse.svg',
  'Over-ear Headphones': 'headphones.svg',
  'Steel Water Bottle 750ml': 'water-bottle.svg',
  'Geometry Box': 'geometry-box.svg',
  'Graph Paper Pad A4': 'graph-paper-pad.svg',
};

// [name, description, price_cents, stock]. The last one is out of stock on purpose,
// so the "Out of stock" label can be seen.
export const EXTRA_PRODUCTS = [
  ['Highlighter Set', 'Pack of 5 pastel colours', 52000, 60],
  ['Sticky Notes Pack', '6 pads of 100 sheets each', 38000, 120],
  ['LED Desk Lamp', 'Three brightness levels, USB powered', 585000, 18],
  ['Wireless Mouse', '2.4GHz receiver with silent click', 345000, 30],
  ['Over-ear Headphones', 'Foldable, with a 3.5mm cable', 795000, 12],
  ['Steel Water Bottle 750ml', 'Insulated, keeps drinks cold for 12 hours', 425000, 35],
  ['Geometry Box', 'Compass, protractor, set squares and rulers', 95000, 70],
  ['Graph Paper Pad A4', '50 sheets with a 5mm grid', 42000, 0],
];
