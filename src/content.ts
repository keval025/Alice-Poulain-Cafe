export const cafeAddress = ['2214 S 1st St', 'Austin, TX 78704', 'United States'] as const

export const cafe = {
  name: 'Alice Poulain Cafe',
  address: cafeAddress.join(', '),
  instagram: 'https://www.instagram.com/alicepoulaincafe',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=66VR%2BFJ%20Austin%2C%20Texas',
  map: 'https://maps.google.com/maps?q=Alice%20Poulain%20Cafe%202214%20S%201st%20St%20Austin&z=15&output=embed',
  hoursSource: 'https://toast.app/r/alice-poulain-cafe-2214-south-1st-street/order',
  timeZone: 'America/Chicago',
  hours: [['Monday', 'Closed'], ['Tuesday–Friday', '8 am–3 pm'], ['Saturday–Sunday', '8 am–2 pm']],
}

export const links = [
  ['Home', 'home'],
  ['Our Story', 'story'],
  ['Menu', 'menu'],
  ['Gallery', 'gallery'],
  ['Visit Us', 'visit'],
] as const

export type Photo = { src: string; alt: string; caption: string }
export type MenuItem = {
  id: string
  name: string
  category: string
  description?: string
  price: number
  image?: string
  dietary?: string[]
  ingredients?: string
  featured?: boolean
}

export const photos = {
  room: { src: '/images/window.webp', alt: 'Sunlight on a bentwood chair beside a café window', caption: 'A corner for lingering' },
  cup: { src: '/images/coffee.webp', alt: 'Coffee in a ceramic cup on a dark wood table', caption: 'Coffee, slowly' },
  pastry: { src: '/images/pastry.webp', alt: 'A croissant on an ivory plate', caption: 'Something golden' },
  pour: { src: '/images/pour.webp', alt: 'A barista pouring coffee into a ceramic cup', caption: 'At the coffee bar' },
  galleryRoom: { src: '/images/gallery-room.webp', alt: 'Bentwood chairs and café tables in golden afternoon light', caption: 'A corner for lingering' },
  espresso: { src: '/images/espresso.webp', alt: 'A steaming cup under a brass espresso machine', caption: 'The first pour' },
  powderedPastries: { src: '/images/powdered-pastries.webp', alt: 'A hand dusting French pastries with powdered sugar', caption: 'Something sweet' },
  sharedCoffee: { src: '/images/shared-coffee.webp', alt: 'Two people sharing coffee at a table by a window', caption: 'Coffee and conversation' },
} satisfies Record<string, Photo>

export const gallery = [photos.galleryRoom, photos.pour, photos.powderedPastries, photos.sharedCoffee]
export const instagramPhotos = [photos.espresso, photos.room, photos.pastry, photos.sharedCoffee]

export const sampleMenu: MenuItem[] = [
  { id: 'coffee-1', name: 'Café Crème', category: 'Coffee', description: 'Espresso softened with silky steamed milk.', price: 5.5, image: photos.cup.src, featured: true, dietary: ['Contains milk'] },
  { id: 'coffee-2', name: 'Espresso', category: 'Coffee', description: 'A small, concentrated cup with a lingering finish.', price: 3.5, image: photos.pour.src },
  { id: 'coffee-3', name: 'Americano', category: 'Coffee', description: 'Espresso lengthened with hot water.', price: 4 },
  { id: 'pastry-1', name: 'Butter Croissant', category: 'Pastries', description: 'Flaky, golden layers with a tender center.', price: 5, image: photos.pastry.src, featured: true, dietary: ['Contains wheat', 'Contains milk'] },
  { id: 'pastry-2', name: 'Pain au Chocolat', category: 'Pastries', description: 'Laminated pastry folded around dark chocolate.', price: 6, dietary: ['Contains wheat'] },
  { id: 'tea-1', name: 'Earl Grey', category: 'Tea', description: 'Black tea scented with bergamot.', price: 4.5 },
]

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export const price = (amount: number) => usd.format(amount)
