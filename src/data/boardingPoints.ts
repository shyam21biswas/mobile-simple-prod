export type LocalBoardingPoint = {
  name: string;
  city: string;
  lat: number;
  lng: number;
};

export const localBoardingPoints: LocalBoardingPoint[] = [
  { name: 'Hitech City Metro Station', city: 'Hyderabad', lat: 17.4476, lng: 78.3763 },
  { name: 'Madhapur Junction', city: 'Hyderabad', lat: 17.4485, lng: 78.3915 },
  { name: 'Gachibowli Flyover', city: 'Hyderabad', lat: 17.4442, lng: 78.3487 },
  { name: 'JNTU Bus Stop', city: 'Hyderabad', lat: 17.4948, lng: 78.3951 },
  { name: 'Kukatpally Bus Stop', city: 'Hyderabad', lat: 17.4932, lng: 78.3994 },
  { name: 'Miyapur Metro Station', city: 'Hyderabad', lat: 17.4968, lng: 78.3728 },
  { name: 'Ameerpet Metro Station', city: 'Hyderabad', lat: 17.4375, lng: 78.4483 },
  { name: 'Lakdikapul', city: 'Hyderabad', lat: 17.4066, lng: 78.4661 },
  { name: 'Katraj', city: 'Pune', lat: 18.4447, lng: 73.8567 },
  { name: 'Wadgaon', city: 'Pune', lat: 18.4656, lng: 73.8269 },
  { name: 'Chandni Chowk', city: 'Pune', lat: 18.5196, lng: 73.7756 },
  { name: 'Baner', city: 'Pune', lat: 18.5589, lng: 73.7861 },
  { name: 'Hinjewadi', city: 'Pune', lat: 18.5913, lng: 73.7435 },
  { name: 'Wakad', city: 'Pune', lat: 18.5976, lng: 73.7625 },
  { name: 'Chinchwad', city: 'Pune', lat: 18.6298, lng: 73.7997 },
];