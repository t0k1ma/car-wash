import { Droplets, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-16rem)] max-w-container flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-primary">
        <Droplets className="h-8 w-8" />
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-accent">Ошибка 404</p>
      <h1 className="mt-2 text-3xl font-bold text-text-primary">Страница не найдена</h1>
      <p className="mt-2 max-w-md text-sm text-text-secondary">
        Похоже, эта страница была перемещена или её не существует. Вернитесь на главную или выберите услугу в каталоге.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button variant="primary" leftIcon={<Home className="h-4 w-4" />}>
            На главную
          </Button>
        </Link>
        <Link to="/catalog">
          <Button variant="secondary">Перейти в каталог</Button>
        </Link>
      </div>
    </div>
  )
}
