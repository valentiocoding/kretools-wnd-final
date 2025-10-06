'use client'
import Image from 'next/image'
import logo from '@/public/logo.png'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useState } from 'react'
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'

type MenuKey = "WOMEN" | "MEN" | "KIDS" | "ABOUT" | "ARTICLES"

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [hovered, setIshovered] = useState(false)
  const [activeMenu, setActiveMenu] = useState<MenuKey | "">("")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSubmenuOpen, setMobileSubmenuOpen] = useState<MenuKey | "">("")

  const links = [
    { href: "/", label: "HOME" },
    { href: "/women", label: "WOMEN" },
    { href: "/men", label: "MEN" },
    { href: "/kids", label: "KIDS" },
    { href: "/about", label: "ABOUT" },
    { href: "/articles", label: "ARTICLES" },
  ]

  const menuContent: Record<MenuKey, string[]> = {
    "WOMEN": ["Dresses", "Tops", "Bottoms", "Outerwear", "Accessories"],
    "MEN": ["Shirts", "Pants", "Jackets", "Shoes", "Watches"],
    "KIDS": ["Boys", "Girls", "Toddlers", "Babies", "School Uniforms"],
    "ABOUT": ["Our Story", "Team", "Sustainability", "Careers"],
    "ARTICLES": ["Fashion Trends", "Style Guide", "News", "Lookbook"],
  }

  const handleMouseEnter = (label: string) => {
    setIshovered(true)
    setActiveMenu(label as MenuKey)
  }

  const handleMouseLeave = () => {
    setIshovered(false)
    setActiveMenu("")
  }

  const toggleMobileSubmenu = (label: string) => {
    setMobileSubmenuOpen(prev => prev === label ? "" : label as MenuKey)
  }

  return (
    <>
      {/* 🖥️ Desktop Navbar */}
      <div
        className={`hidden lg:block absolute z-10 w-full transition-colors duration-500 ${hovered ? "bg-offwhite" : ""}`}
        onMouseLeave={handleMouseLeave}
      >
        <div className="flex items-center gap-5 w-full p-5">
          <Image
            src={logo}
            width={60}
            alt="logo"
            className="mx-20 transition-transform duration-300 hover:scale-105 cursor-pointer"
            onClick={() => router.push('/')}
          />

          <div className="flex gap-10 text-xl justify-between w-full font-playfair text-fortext">
            <div className='flex gap-10'>
              {links.map((link) => {
                const isActive = pathname === link.href
                return (
                  <Link
                    onMouseEnter={() => handleMouseEnter(link.label)}
                    key={link.href}
                    href={link.href}
                    className={`
                      relative transition-all duration-300 hover:scale-105 
                      ${isActive ? "text-gold pb-1" : "text-fortext hover:text-gold"}
                      after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2
                      after:h-[2px] after:bg-gold 
                      after:transition-all after:duration-300
                      ${isActive ? "after:w-full" : "after:w-0 hover:after:w-full"}
                    `}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </div>

            {/* 🔐 Clerk Section */}
            <div className='flex items-center gap-4 pr-20'>
              <SignedOut>
                <SignInButton mode="modal">
                  <button className="px-4 py-2 text-sm border border-gold text-fortext rounded-full bg-gold cursor-pointer">
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton mode='modal'>
                  <button className="px-4 py-2 text-sm border border-gold text-fortext rounded-full bg-gold cursor-pointer">
                    Sign Up
                  </button>

                </SignUpButton>
              </SignedOut>

              <SignedIn>
                <UserButton afterSignOutUrl="/" appearance={{
                  
                  elements: {
                    avatarBox: "w-9 h-9 border border-gold rounded-full"
                  }
                }}/>
                <button 
                onClick={()=> router.push("/admin")}
                className="px-4 py-2 text-sm border border-gold text-fortext rounded-full bg-gold cursor-pointer">
                    Dashboard
                  </button>
              </SignedIn>
            </div>
          </div>
        </div>

        {/* 🧭 Dropdown menu */}
        <div className={`
          overflow-hidden transition-all duration-500 ease-in-out
          ${hovered ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}
        `}>
          <div className='bg-almostblack/40 text-fortext border-t-[0.5px] px-20 py-4'>
            {activeMenu && menuContent[activeMenu] ? (
              <div>
                <h3 className="text-lg font-semibold mb-2">{activeMenu}</h3>
                <div className="flex gap-8 text-sm">
                  {menuContent[activeMenu].map((item, index) => (
                    <span key={index} className="hover:text-gold transition-colors duration-200 cursor-pointer">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm">Explore our collection</p>
            )}
          </div>
        </div>
      </div>

      {/* 📱 Mobile Navbar */}
      <div className="lg:hidden absolute z-50 w-full">
        <div className="flex items-center justify-between p-5">
          <Image
            src={logo}
            width={50}
            alt="logo"
            onClick={() => router.push('/')}
            className="cursor-pointer"
          />

          {/* Clerk (right side mobile) */}
          <div className='flex items-center gap-3'>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="text-gold font-semibold">Sign In</button>
              </SignInButton>
            </SignedOut>

            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>

            {/* Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-10 h-10 flex items-center justify-center focus:outline-none"
              aria-label="Toggle menu"
            >
              <div className="w-6 h-5 relative flex flex-col justify-between">
                <span className={`w-full h-0.5 bg-fortext rounded-full transform transition-all duration-300 origin-left ${
                  mobileMenuOpen ? 'rotate-45 translate-y-[-1px]' : ''
                }`}></span>
                <span className={`w-full h-0.5 bg-fortext rounded-full transition-all duration-300 ${
                  mobileMenuOpen ? 'opacity-0 translate-x-3' : 'opacity-100'
                }`}></span>
                <span className={`w-full h-0.5 bg-fortext rounded-full transform transition-all duration-300 origin-left ${
                  mobileMenuOpen ? '-rotate-45 translate-y-[1px]' : ''
                }`}></span>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`overflow-hidden transition-all duration-500 ease-in-out
          ${mobileMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="bg-offwhite border-t border-gold/20">
            {links.map((link) => {
              const isActive = pathname === link.href
              const hasSubmenu = menuContent[link.label as MenuKey]

              return (
                <div key={link.href} className="border-b border-gold/10">
                  <div className="flex items-center justify-between">
                    <Link
                      href={link.href}
                      onClick={() => !hasSubmenu && setMobileMenuOpen(false)}
                      className={`
                        flex-1 px-5 py-4 font-playfair text-lg
                        transition-colors duration-200
                        ${isActive ? 'text-gold font-semibold' : 'text-fortext'}
                      `}
                    >
                      {link.label}
                    </Link>

                    {hasSubmenu && (
                      <button
                        onClick={() => toggleMobileSubmenu(link.label)}
                        className="px-5 py-4 text-fortext"
                      >
                        <svg
                          className={`w-5 h-5 transition-transform duration-300 ${
                            mobileSubmenuOpen === link.label ? 'rotate-180' : ''
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    )}
                  </div>

                  {/* Mobile Submenu */}
                  {hasSubmenu && (
                    <div className={`overflow-hidden transition-all duration-300
                      ${mobileSubmenuOpen === link.label ? 'max-h-96' : 'max-h-0'}`}>
                      <div className="bg-almostblack/10 px-8 py-3">
                        {menuContent[link.label as MenuKey].map((item, index) => (
                          <div
                            key={index}
                            className="py-2 text-fortext/80 hover:text-gold transition-colors duration-200 cursor-pointer text-sm"
                          >
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}
