"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Calendar, LogOut, User, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

export default function Navbar() {
    const { data: session } = useSession();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        // Scroll listener
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`sticky top-0 z-50 border-b border-white/20 transition-all duration-300 ${isScrolled
            ? 'bg-gray-900/95 backdrop-blur-md shadow-lg'
            : 'glass'
            }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link href={session ? "/dashboard" : "/"} className="flex items-center space-x-2">
                            <Calendar className="h-8 w-8 text-purple-600" />
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-600">
                                AgendaPro
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-4">
                        {session ? (
                            <>
                                <Link
                                    href="/events-list"
                                    className={`px-3 py-2 rounded-md font-medium transition-colors ${pathname === "/events-list"
                                        ? "bg-purple-900/50 text-purple-300"
                                        : "text-gray-200 hover:text-purple-400"
                                        }`}
                                >
                                    Événements
                                </Link>
                                <Link
                                    href="/dashboard/categories"
                                    className={`px-3 py-2 rounded-md font-medium transition-colors ${pathname === "/dashboard/categories"
                                        ? "bg-purple-900/50 text-purple-300"
                                        : "text-gray-200 hover:text-purple-400"
                                        }`}
                                >
                                    Catégories
                                </Link>
                                <div className="flex items-center space-x-4 border-l border-gray-700 pl-4">
                                    <Link href="/profile" className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer">
                                        <div className="bg-purple-900 rounded-full p-2">
                                            <User className="h-5 w-5 text-purple-300" />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-gray-200">
                                                {session.user?.name}
                                            </span>
                                            <span className="text-sm text-xs text-gray-400">
                                                {session.user?.email}
                                            </span>
                                        </div>
                                    </Link>
                                    <button
                                        onClick={() => signOut({ callbackUrl: "/" })}
                                        className="p-2 text-gray-400 hover:text-red-400 transition-colors rounded-full hover:bg-red-900/20"
                                        title="Se déconnecter"
                                    >
                                        <LogOut className="h-5 w-5" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center space-x-4">
                                <Link
                                    href="/login"
                                    className="text-gray-200 hover:text-purple-400 font-medium transition-colors"
                                >
                                    Connexion
                                </Link>
                                <Link
                                    href="/register"
                                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-purple-500/30"
                                >
                                    Inscription
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="p-2 rounded-md text-gray-200 hover:bg-gray-800 transition-colors"
                        >
                            {isMenuOpen ? (
                                <X className="h-6 w-6" />
                            ) : (
                                <Menu className="h-6 w-6" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {
                isMenuOpen && (
                    <div className="md:hidden glass border-t border-white/20">
                        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                            {session ? (
                                <>
                                    <Link
                                        href="/profile"
                                        className="px-3 py-3 border-b border-gray-700 mb-2 block hover:bg-purple-900/20 rounded-lg transition-colors"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div className="bg-purple-900 rounded-full p-2">
                                                <User className="h-6 w-6 text-purple-300" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-medium text-white">
                                                    {session.user?.name}
                                                </span>
                                                <span className="text-sm text-gray-400">
                                                    {session.user?.email}
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                    <Link
                                        href="/events-list"
                                        className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-purple-400 hover:bg-purple-900/20"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Événements
                                    </Link>
                                    <Link
                                        href="/dashboard/categories"
                                        className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-purple-400 hover:bg-purple-900/20"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Catégories
                                    </Link>
                                    <button
                                        onClick={() => signOut({ callbackUrl: "/" })}
                                        className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-400 hover:bg-red-900/20"
                                    >
                                        Se déconnecter
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:text-purple-400 hover:bg-purple-900/20"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Connexion
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="block px-3 py-2 rounded-md text-base font-medium text-purple-400 hover:bg-purple-900/20"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Inscription
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )
            }
        </nav>
    );
}
