"use client"

import { useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { UserButton } from "@clerk/nextjs"
import {
  HomeIcon,
  LayoutDashboard,
  Settings,
  FileText,
  Users,
  ChevronDown,
  ChevronRight,
  Folder,
  LucideIcon, 
} from "lucide-react"

// Tipe untuk ikon dari lucide-react
type IconType = LucideIcon | React.ComponentType<React.SVGProps<SVGSVGElement>>;

interface NavItem {
  icon: IconType 
  label: string
  href?: string
  badge?: number
  children?: { label: string; href: string }[]
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
  {
    icon: Users,
    label: "Item Master Data",
    children: [
      { label: "Item List", href: "/admin/items" },
      { label: "Create New Item", href: "/admin/items/new" },
      { label: "Category List", href: "/admin/categories" },
      { label: "Sub Item List", "href": "/admin/subitems" },
    ],
  },
  { icon: FileText, label: "Content", href: "/admin/contents" },
  { icon: Settings, label: "Settings", href: "/admin/settings" },
]

// --- NavButton Props Definition for Type Safety ---
interface NavButtonProps {
    href?: string;
    children: React.ReactNode;
    isActive: boolean;
    isDropdown?: boolean;
    onClick: () => void;
}

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)

  const toggleDropdown = (label: string) => {
    setOpenDropdown(openDropdown === label ? null : label)
  }

  // PERBAIKAN: Pastikan isParentActive selalu mengembalikan boolean.
  const isParentActive = (item: NavItem): boolean => {
    if (!item.children) {
        return false; // Mengembalikan false jika tidak ada children
    }
    
    return item.children.some(child => {
      // Logika anak yang sudah benar (exact match untuk /admin/items, startsWith untuk sisanya)
      const isChildActive = child.href === "/admin/items"
        ? pathname === child.href
        : pathname.startsWith(child.href);
      
      return isChildActive;
    })
  }
  
  // Custom button component for reusability and cleaner code
  const NavButton: React.FC<NavButtonProps> = ({ href, children, isActive, isDropdown = false, onClick }) => {
    const baseClasses = "relative flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg transition-all duration-150 ease-in-out"
    const activeClasses = "bg-blue-50 text-blue-700 font-semibold" 
    const inactiveClasses = "text-gray-600 hover:bg-gray-100 hover:text-gray-900" 
    
    const marginClass = isDropdown ? "ml-4" : ""

    const handleClick = () => {
      if (href) {
        router.push(href)
      }
      onClick() 
    }

    return (
      <button
        type="button" 
        onClick={handleClick}
        className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses} ${marginClass}`}
      >
        {children}
      </button>
    )
  }


  return (
    <div className="flex h-screen bg-gray-50 text-black font-lato">
      {/* Sidebar (desktop) */}
      <div className="hidden md:flex">
        <div className="group flex flex-col w-[4.5rem] hover:w-60 bg-white border-r border-gray-100 transition-all duration-300 ease-in-out shadow-lg shadow-gray-100">
          
          {/* Logo */}
          <div className="flex items-center h-16 px-4 border-b border-gray-100">
            <div className="min-w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-xs">WD</span>
            </div>
            <span className="ml-3 text-lg font-semibold text-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
              W and D
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-2 py-6 space-y-0.5">
            {/* Home Button */}
            <NavButton
              href="/"
              isActive={pathname === "/"}
              onClick={() => router.push("/")}
            >
              <HomeIcon className="w-5 h-5 flex-shrink-0" />
              <span className="ml-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                Home
              </span>
            </NavButton>

            {/* Nav Items */}
            {navItems.map((item) => {
              const Icon = item.icon
              
              // PERBAIKAN: Menyederhanakan logika isActive parent
              let isActive = false;

              if (item.href === "/admin") {
                  isActive = pathname === "/admin"; // Exact match untuk Dashboard
              } else if (item.href) {
                  isActive = pathname.startsWith(item.href); // StartsWith untuk rute utama lainnya
              } else if (item.children) {
                  isActive = isParentActive(item); // Gunakan fungsi isParentActive
              }
              
              const isDropdownOpen = openDropdown === item.label

              if (item.children) {
                return (
                  <div key={item.label}>
                    {/* Parent Button */}
                    <button
                      type="button" 
                      onClick={() => toggleDropdown(item.label)}
                      className={`relative flex items-center justify-between w-full px-3 py-2 text-sm font-medium rounded-lg transition-all duration-150 ease-in-out ${
                        isActive || isDropdownOpen
                          ? "bg-blue-50 text-blue-700 font-semibold"
                          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                      }`}
                    >
                      <div className="flex items-center">
                        <Icon className="w-5 h-5 flex-shrink-0" />
                        <span className="ml-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                          {item.label}
                        </span>
                      </div>
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        {isDropdownOpen ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </span>
                    </button>

                    {/* Dropdown Submenu */}
                    <div
                      className={`mt-0.5 space-y-0.5 overflow-hidden transition-all duration-200 ease-in-out ${
                        isDropdownOpen || isActive // Buka dropdown jika aktif (walau belum diklik)
                          ? "max-h-64 opacity-100 ml-10" 
                          : "max-h-0 opacity-0 ml-10"
                      }`}
                    >
                      {item.children.map((child) => {
                        // LOGIC PERBAIKAN untuk child:
                        const isChildActive = child.href === "/admin/items" || child.href === "/admin/categories" || child.href === "/admin/subitems"
                            ? pathname === child.href // Exact match untuk List Index
                            : pathname.startsWith(child.href)
                            
                        return (
                          <NavButton
                            key={child.href}
                            href={child.href}
                            isActive={isChildActive}
                            isDropdown={true}
                            onClick={() => {}} 
                          >
                            <Folder className="w-4 h-4 flex-shrink-0 opacity-70" />
                            <span className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                              {child.label}
                            </span>
                          </NavButton>
                        )
                      })}
                    </div>
                  </div>
                )
              }

              return (
                <NavButton
                  key={item.label}
                  // Karena kita sudah mengecek item.href di atas, item.href! aman di sini.
                  href={item.href!} 
                  isActive={isActive} 
                  onClick={() => {}} 
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="ml-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                    {item.label}
                  </span>
                </NavButton>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <header className="bg-white border-b border-gray-100 shadow-sm">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6">
            <div className="font-semibold text-gray-800">Internal System</div>
            <div className="flex items-center">
              <UserButton />
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6 sm:p-8 pb-20 md:pb-6">
          {children}
        </main>
      </div>

      {/* Bottom Navigation (mobile only) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 shadow-xl md:hidden flex justify-around py-3">
        <button
          type="button" 
          key="home-mobile"
          onClick={() => router.push("/")}
          className={`flex flex-col items-center text-xs transition-colors ${
            pathname === "/" ? "text-blue-600 font-semibold" : "text-gray-500 hover:text-gray-800"
          }`}
        >
          <HomeIcon className="w-5 h-5 mb-1" />
          Home
        </button>

        {navItems.map((item) => {
          const Icon = item.icon
          
          let isActive = false;
          if (item.href === "/admin") {
              isActive = pathname === "/admin";
          } else if (item.href) {
              isActive = pathname.startsWith(item.href);
          } else if (item.children) {
              isActive = isParentActive(item);
          }

          return (
            <button
              type="button" 
              key={item.label}
              onClick={() => {
                if (item.children) {
                  router.push(item.children[0].href)
                } else {
                  router.push(item.href!)
                }
              }}
              className={`flex flex-col items-center text-xs transition-colors ${
                isActive ? "text-blue-600 font-semibold" : "text-gray-500 hover:text-gray-800"
              }`}
            >
              <Icon className="w-5 h-5 mb-1" />
              {item.label}
            </button>
          )
        })}
      </nav>
    </div>
  )
}