import { Clock, Droplets, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-navy text-text-onDark">
      <div className="mx-auto grid max-w-container gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-control bg-primary text-text-onDark">
              <Droplets className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-bold">АвтоМойка</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-text-onDark/70">
            Профессиональный уход за вашим автомобилем: бережная мойка, химчистка, полировка и керамическая защита.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-accent">Навигация</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-text-onDark/80">
            <li>
              <Link to="/" className="transition-colors hover:text-text-onDark">
                Главная
              </Link>
            </li>
            <li>
              <Link to="/catalog" className="transition-colors hover:text-text-onDark">
                Каталог услуг
              </Link>
            </li>
            <li>
              <Link to="/inquiries/new" className="transition-colors hover:text-text-onDark">
                Обратная связь и запись
              </Link>
            </li>
            <li>
              <Link to="/contacts" className="transition-colors hover:text-text-onDark">
                Контакты
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-accent">Контакты и график</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-text-onDark/80">
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>+7 (495) 123-45-67</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>info@carwash.ru</span>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>г. Москва, ул. Автозаводская, 23А</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>Ежедневно с 08:00 до 22:00</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-text-onDark/60">
        © {new Date().getFullYear()} АвтоМойка. Все права защищены.
      </div>
    </footer>
  )
}
