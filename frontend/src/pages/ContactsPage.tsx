import { Clock, Mail, MapPin, MessageSquare, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '../components/ui/Common'
import { Button } from '../components/ui/Button'

export function ContactsPage() {
  return (
    <div className="mx-auto max-w-container px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Контакты' }]} />
      <h1 className="text-3xl font-bold text-text-primary">Контакты</h1>
      <p className="mt-2 max-w-2xl text-text-secondary">
        Ждём вас ежедневно в наших чистых и тёплых боксах. Записаться или задать вопрос можно онлайн через форму обращения.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h2 className="text-xl font-bold text-text-primary">Реквизиты и адрес</h2>
          <ul className="mt-5 space-y-4 text-sm text-text-primary">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold">Адрес автомойки</p>
                <p className="text-text-secondary">г. Москва, ул. Автозаводская, 23А</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold">Телефон</p>
                <p className="text-text-secondary">+7 (495) 123-45-67</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold">Email</p>
                <p className="text-text-secondary">info@carwash.ru</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold">Режим работы</p>
                <p className="text-text-secondary">Ежедневно, 08:00 — 22:00</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-card border border-navy bg-navy p-8 text-text-onDark shadow-card">
          <div>
            <h2 className="text-2xl font-bold">Остались вопросы или нужна запись?</h2>
            <p className="mt-3 text-sm leading-relaxed text-text-onDark/85">
              Создайте обращение в личном кабинете — менеджер подберёт удобное время бокса, уточнит стоимость под класс автомобиля и ответит на любые вопросы.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/inquiries/new">
              <Button variant="accent" leftIcon={<MessageSquare className="h-4 w-4" />}>
                Написать обращение
              </Button>
            </Link>
            <Link to="/catalog">
              <Button variant="secondary" className="border-white/30 bg-white/10 text-text-onDark hover:bg-white/20">
                Открыть каталог
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
