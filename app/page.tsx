// app/page.tsx
"use client"
import { CarouselDemo } from '@/components/Carousel'


export default function Home() {
  return (
    <main className='overflow-hidden'>
      

      {/* Hero Section */}
      <div className='relative h-screen w-screen overflow-hidden'>
        <CarouselDemo />
      </div>
      <div className=''>

      </div>
      {/* Hero Section End */}
    </main>
  )
}