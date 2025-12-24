import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Calendar, Shield, Zap, Users, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <main>
        {/* Hero Section */}
        <div className="relative pt-20 pb-16 sm:pt-24 sm:pb-20 lg:pb-28 overflow-hidden">
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white sm:text-5xl md:text-6xl">
                <span className="block">Gérez votre temps avec</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">
                  élégance et simplicité
                </span>
              </h1>
              <p className="mt-3 max-w-md mx-auto text-base text-gray-500 dark:text-gray-300 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
                AgendaPro est l'outil ultime pour organiser votre vie personnelle.
                Planifiez, suivez et réalisez vos objectifs avec une interface moderne et intuitive.
              </p>
              <div className="mt-5 max-w-md mx-auto sm:flex sm:justify-center md:mt-8">
                <div className="rounded-md shadow">
                  <Link
                    href="/register"
                    className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 md:py-4 md:text-lg md:px-10 transition-all hover:scale-105"
                  >
                    Commencer gratuitement
                  </Link>
                </div>
                <div className="mt-3 rounded-md shadow sm:mt-0 sm:ml-3">
                  <Link
                    href="/login"
                    className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-purple-600 bg-white hover:bg-gray-50 md:py-4 md:text-lg md:px-10 transition-all hover:scale-105"
                  >
                    Se connecter
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-12 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-base text-purple-600 font-semibold tracking-wide uppercase">
                Fonctionnalités
              </h2>
              <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                Tout ce dont vous avez besoin
              </p>
            </div>

            <div className="mt-10">
              <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
                <div className="glass-card hover:scale-105 transition-transform duration-300">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-purple-500 text-white mb-4">
                    <Shield className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">
                    Sécurisé par défaut
                  </h3>
                  <p className="mt-2 text-base text-gray-500 dark:text-gray-400">
                    Vos données sont cryptées et protégées. Nous prenons la sécurité de votre vie privée très au sérieux.
                  </p>
                </div>

                <div className="glass-card hover:scale-105 transition-transform duration-300">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white mb-4">
                    <Zap className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">
                    Ultra rapide
                  </h3>
                  <p className="mt-2 text-base text-gray-500 dark:text-gray-400">
                    Une interface réactive qui ne vous ralentit pas. Ajoutez et modifiez vos événements en un clin d'œil.
                  </p>
                </div>

                <div className="glass-card hover:scale-105 transition-transform duration-300">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-pink-500 text-white mb-4">
                    <Users className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">
                    Simple à utiliser
                  </h3>
                  <p className="mt-2 text-base text-gray-500 dark:text-gray-400">
                    Conçu pour être intuitif dès la première utilisation. Pas de courbe d'apprentissage complexe.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-purple-700">
          <div className="max-w-2xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              <span className="block">Prêt à vous organiser ?</span>
              <span className="block">Créez votre compte aujourd'hui.</span>
            </h2>
            <p className="mt-4 text-lg leading-6 text-purple-200">
              Rejoignez des milliers d'utilisateurs qui font confiance à AgendaPro pour gérer leur quotidien.
            </p>
            <Link
              href="/register"
              className="mt-8 w-full inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-purple-600 bg-white hover:bg-purple-50 sm:w-auto transition-colors"
            >
              Commencer maintenant <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
