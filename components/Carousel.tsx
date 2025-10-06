'use client'

import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"
import Autoplay from 'embla-carousel-autoplay'
import Image from "next/image"
import landscape1 from "@/public/landscape1.jpg"
import women from "@/public/women.jpg"


export function CarouselDemo(){
  return(
    <Carousel
    opts={{loop: true}}
    plugins={[Autoplay({delay:2000})]}
    >
      <CarouselContent>
        <CarouselItem className="relative items-center h-screen bg-red-400">
          <Image
          src={landscape1}
          fill
          alt="W&D"
          className="object-cover z-0 absolute inset-0"
                      
          />
          <div className="absolute z-10 ">

            <div className="h-screen w-screen flex  items-center justify-end ">
              <div className="flex p-2 w-full justify-center  md:justify-end md:px-40">

                <div className="flex flex-col">

              <span className="font-playfair text-4xl md:text-6xl font-light">Premium Look.</span>
              
              <span className="font-playfair text-6xl md:text-[80px] font-light">Wholesale <br></br> Price.</span>
                </div>

              </div>
            </div>
          </div>
          
        </CarouselItem>
        <CarouselItem className="relative items-center h-screen bg-red-400">
          <Image
          src={women}
          fill
          alt="W&D"
          className="object-cover z-0 absolute inset-0"
                      
          />
          <div className="absolute z-10 ">

            <div className="h-screen w-screen flex items-center justify-end ">
              <div className="flex p-2 w-full   justify-start md:px-40">

                <div className="flex flex-col">

              <span className="font-playfair text-4xl md:text-[100px] font-light">Womens Styles.</span>
              
              <span className="font-playfair text-6xl md:text-[80px] font-light">W&D <br></br>Prices.</span>
                </div>

              </div>
            </div>
          </div>
          
        </CarouselItem>

      </CarouselContent>
    </Carousel>
  )
}