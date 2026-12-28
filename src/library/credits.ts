/** Where the app's data and pictures come from. Shown on the About page. */
export const CREDITS: { title: string; body: string; url?: string; page?: '/account/photos' }[] = [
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
    title: 'Food, spice and equipment photos',
    body: 'Real photos shared by Flickr photographers under the Creative Commons Attribution 2.0 licence, found through Open Images, and product photos by Amazon.com from the Amazon Berkeley Objects collection under the Creative Commons Attribution 4.0 licence. The photos were cropped, made smaller and evened out in light, and small maker marks were removed. The photographers and Amazon have no link with this app.',
    page: '/account/photos',
  },
  { title: 'Home screen pictures', body: 'Supplied by the owner of this app.' },
  { title: 'Icons', body: 'Phosphor Icons, MIT licence.', url: 'https://phosphoricons.com' },
  { title: 'Fonts', body: 'Readex Pro and Amiri, SIL Open Font License 1.1.' },
];

export const PHOTO_LICENCES = {
  flickr: { label: 'Creative Commons Attribution 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' },
  amazon: {
    label: 'Creative Commons Attribution 4.0',
    url: 'https://creativecommons.org/licenses/by/4.0/',
    source: 'https://amazon-berkeley-objects.s3.amazonaws.com/index.html',
  },
} as const;
