export type KnownLocation = {
  name: string;
  city: string;
  lat: number;
  lng: number;
};

export const knownLocations: KnownLocation[] = [
  { name: 'BTM Layout', city: 'Bengaluru', lat: 12.9166, lng: 77.6101 },
  { name: 'Koramangala', city: 'Bengaluru', lat: 12.9352, lng: 77.6245 },
  { name: 'Marathahalli', city: 'Bengaluru', lat: 12.9592, lng: 77.6974 },
  { name: 'Whitefield', city: 'Bengaluru', lat: 12.9698, lng: 77.75 },
  { name: 'Majestic', city: 'Bengaluru', lat: 12.9763, lng: 77.5715 },
  { name: 'Silk Board', city: 'Bengaluru', lat: 12.917, lng: 77.6234 },
  { name: 'Hitech City', city: 'Hyderabad', lat: 17.4435, lng: 78.3772 },
  { name: 'Madhapur', city: 'Hyderabad', lat: 17.4485, lng: 78.3915 },
  { name: 'Gachibowli', city: 'Hyderabad', lat: 17.4401, lng: 78.3489 },
  { name: 'Kukatpally', city: 'Hyderabad', lat: 17.4948, lng: 78.3994 },
  { name: 'Katraj', city: 'Pune', lat: 18.4447, lng: 73.8567 },
  { name: 'Chandni Chowk', city: 'Pune', lat: 18.5196, lng: 73.7756 },
  { name: 'Baner', city: 'Pune', lat: 18.5589, lng: 73.7861 },
  { name: 'Hinjewadi', city: 'Pune', lat: 18.5913, lng: 73.7435 },
  { name: 'Wakad', city: 'Pune', lat: 18.5976, lng: 73.7625 },
  { name: 'Chinchwad', city: 'Pune', lat: 18.6298, lng: 73.7997 },
];
