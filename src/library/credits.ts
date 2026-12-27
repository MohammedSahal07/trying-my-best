/** Where the app's data and pictures come from. Shown on the About page. */
export const CREDITS: { title: string; body: string; url?: string }[] = [
  {
    title: 'Food nutrition',
    body: 'USDA National Nutrient Database for Standard Reference, Release 28. U.S. Department of Agriculture. Public domain. Numbers are averages per 100 g.',
    url: 'https://fdc.nal.usda.gov',
  },
  {
    title: 'Home-cooked dishes',
    body: 'Worked out for this app from typical home recipes, using the USDA numbers for each ingredient. They are estimates.',
  },
  {
    title: 'Gym exercises',
    body: 'Free Exercise DB. Released into the public domain (Unlicense). Only the names and written steps are used, not the photos.',
    url: 'https://github.com/yuhonas/free-exercise-db',
  },
  {
    title: 'Calorie estimates for exercise',
    body: 'Based on MET values as published in the 2011 Compendium of Physical Activities (Ainsworth and others), and on the American College of Sports Medicine equations for walking and running. They are averages for adults and not a measurement.',
  },
  {
    title: 'Food and object pictures',
    body: 'Fluent Emoji by Microsoft, MIT licence. Gym equipment pictures were drawn for this app.',
    url: 'https://github.com/microsoft/fluentui-emoji',
  },
  { title: 'Icons', body: 'Phosphor Icons, MIT licence.', url: 'https://phosphoricons.com' },
  { title: 'Fonts', body: 'Readex Pro and Amiri, SIL Open Font License 1.1.' },
];
