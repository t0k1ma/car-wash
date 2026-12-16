from decimal import Decimal
from io import BytesIO

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from PIL import Image, ImageDraw

from apps.catalog.models import Service, ServiceCategory
from apps.inquiries.models import Inquiry, InquiryStatusLog
from apps.reviews.models import Review
from apps.users.models import User


def build_placeholder_image(palette_idx, filename):
    palettes = [
        ((11, 31, 58), (21, 101, 192), (0, 184, 217)),
        ((13, 71, 161), (0, 151, 181), (227, 240, 252)),
        ((15, 31, 51), (21, 101, 192), (31, 169, 113)),
        ((11, 31, 58), (0, 184, 217), (59, 130, 246)),
        ((21, 101, 192), (13, 71, 161), (0, 184, 217)),
    ]
    c1, c2, c3 = palettes[palette_idx % len(palettes)]
    width, height = 800, 500
    img = Image.new("RGB", (width, height))
    draw = ImageDraw.Draw(img)

    for y in range(height):
        t = y / (height - 1)
        r = int(c1[0] * (1 - t) + c2[0] * t)
        g = int(c1[1] * (1 - t) + c2[1] * t)
        b = int(c1[2] * (1 - t) + c2[2] * t)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    draw.ellipse([500, -80, 900, 320], fill=c3)
    draw.ellipse([-120, 260, 280, 620], fill=c2)
    draw.rounded_rectangle([60, 360, 240, 420], radius=30, fill=(255, 255, 255))

    buffer = BytesIO()
    img.save(buffer, format="PNG")
    return ContentFile(buffer.getvalue(), name=filename)


class Command(BaseCommand):
    help = "Заполняет базу демонстрационными данными автомойки"

    def add_arguments(self, parser):
        parser.add_argument("--clear", action="store_true")

    @transaction.atomic
    def handle(self, *args, **options):
        if options["clear"]:
            InquiryStatusLog.objects.all().delete()
            Inquiry.objects.all().delete()
            Review.objects.all().delete()
            Service.objects.all().delete()
            ServiceCategory.objects.all().delete()
            User.objects.filter(is_superuser=False).delete()

        users_data = [
            {
                "email": "client@carwash.ru",
                "name": "Алексей Смирнов",
                "phone": "+79161234567",
                "role": User.Role.CLIENT,
                "password": "Client123!",
                "is_staff": False,
                "is_superuser": False,
            },
            {
                "email": "manager@carwash.ru",
                "name": "Мария Иванова",
                "phone": "+79162345678",
                "role": User.Role.MANAGER,
                "password": "Manager123!",
                "is_staff": True,
                "is_superuser": False,
            },
            {
                "email": "admin@carwash.ru",
                "name": "Дмитрий Петров",
                "phone": "+79163456789",
                "role": User.Role.ADMIN,
                "password": "Admin123!",
                "is_staff": True,
                "is_superuser": True,
            },
            {
                "email": "elena@carwash.ru",
                "name": "Елена Соколова",
                "phone": "+79164567890",
                "role": User.Role.CLIENT,
                "password": "Client123!",
                "is_staff": False,
                "is_superuser": False,
            },
            {
                "email": "igor@carwash.ru",
                "name": "Игорь Волков",
                "phone": "+79165678901",
                "role": User.Role.CLIENT,
                "password": "Client123!",
                "is_staff": False,
                "is_superuser": False,
            },
            {
                "email": "olga@carwash.ru",
                "name": "Ольга Новикова",
                "phone": "+79166789012",
                "role": User.Role.CLIENT,
                "password": "Client123!",
                "is_staff": False,
                "is_superuser": False,
            },
        ]

        users = {}
        for item in users_data:
            user, created = User.objects.get_or_create(
                email=item["email"],
                defaults={
                    "name": item["name"],
                    "phone": item["phone"],
                    "role": item["role"],
                    "is_staff": item["is_staff"],
                    "is_superuser": item["is_superuser"],
                    "is_active": True,
                },
            )
            if created or not user.has_usable_password():
                user.set_password(item["password"])
                user.save()
            users[item["email"]] = user

        categories_data = [
            {
                "name": "Мойка кузова",
                "slug": "moyka-kuzova",
                "description": "Бесконтактная и двухфазная мойка, очистка дисков, арок и сушка тёплым воздухом.",
                "icon": "Droplets",
                "sort_order": 1,
            },
            {
                "name": "Химчистка салона",
                "slug": "himchistka-salona",
                "description": "Глубокая очистка кожи, текстиля, потолка, ковролина и озонирование салона.",
                "icon": "Armchair",
                "sort_order": 2,
            },
            {
                "name": "Полировка и защита",
                "slug": "polirovka-i-zashita",
                "description": "Восстановительная полировка ЛКП, нанесение твёрдого воска, жидкого стекла и керамики.",
                "icon": "Sparkles",
                "sort_order": 3,
            },
            {
                "name": "Детейлинг",
                "slug": "deteyling",
                "description": "Комплексный премиальный уход за кузовом, подкапотным пространством и оптикой.",
                "icon": "ShieldCheck",
                "sort_order": 4,
            },
            {
                "name": "Дополнительные услуги",
                "slug": "dopolnitelnye-uslugi",
                "description": "Антидождь, удаление битума и реагентов, чернение резины и уборка багажника.",
                "icon": "Wrench",
                "sort_order": 5,
            },
        ]

        categories = {}
        for cat_item in categories_data:
            cat, _ = ServiceCategory.objects.update_or_create(
                slug=cat_item["slug"],
                defaults={
                    "name": cat_item["name"],
                    "description": cat_item["description"],
                    "icon": cat_item["icon"],
                    "sort_order": cat_item["sort_order"],
                    "is_active": True,
                },
            )
            categories[cat.slug] = cat

        services_data = [
            {
                "category": "moyka-kuzova",
                "name": "Экспресс-мойка кузова",
                "slug": "ekspress-moyka-kuzova",
                "short_description": "Быстрая бесконтактная очистка кузова активной пеной и смыв под высоким давлением.",
                "full_description": "Оптимальный вариант для регулярного поддержания чистоты автомобиля. Деликатная активная пена безопасно растворяет дорожную пыль и грязь без механического воздействия на лак.",
                "included_items": [
                    "Сбив основной грязи аппаратом высокого давления",
                    "Нанесение активной бесконтактной пены",
                    "Очистка дверных порогов",
                    "Ополаскивание деминерализованной водой",
                ],
                "price": Decimal("700.00"),
                "duration_minutes": 20,
                "car_class": Service.CarClass.SEDAN,
                "is_popular": False,
            },
            {
                "category": "moyka-kuzova",
                "name": "Двухфазная наномойка",
                "slug": "dvuhfaznaya-nanomoyka",
                "short_description": "Глубокая мойка кузова с ручной второй фазой, проработкой шильдиков и сушкой микрофиброй.",
                "full_description": "Классическая бережная технология детейлинг-мойки в два этапа: первичный бесконтактный состав убирает абразив, затем нейтральный шампунь и крупнопористая губка удаляют статическую плёнку.",
                "included_items": [
                    "Первичная бесконтактная пена",
                    "Ручная мойка PH-нейтральным шампунем",
                    "Чистка дисков и колёсных арок",
                    "Продувка зеркал, замков и турбосушка",
                    "Консервант-осушитель для блеска",
                ],
                "price": Decimal("1450.00"),
                "duration_minutes": 40,
                "car_class": Service.CarClass.ANY,
                "is_popular": True,
            },
            {
                "category": "moyka-kuzova",
                "name": "Комплексная мойка для кроссовера",
                "slug": "kompleksnaya-moyka-suv",
                "short_description": "Полная мойка кузова, ковриков, стёкол и влажная уборка салона для внедорожников.",
                "full_description": "Расширенный комплекс для полноприводных автомобилей и кроссоверов с учётом увеличенной площади кузова и усиленной очистки колёсных арок от дорожных реагентов.",
                "included_items": [
                    "Двухфазная мойка кузова",
                    "Мойка резиновых и ворсовых ковриков",
                    "Пылесос салона и багажника",
                    "Протирка стёкол изнутри и снаружи",
                    "Влажная уборка пластика и чернение шин",
                ],
                "price": Decimal("2200.00"),
                "duration_minutes": 55,
                "car_class": Service.CarClass.SUV,
                "is_popular": True,
            },
            {
                "category": "moyka-kuzova",
                "name": "Комплексная мойка минивэна",
                "slug": "kompleksnaya-moyka-van",
                "short_description": "Бережная мойка крупногабаритного автомобиля с уборкой всех трёх рядов сидений.",
                "full_description": "Специальный тариф для минивэнов и семейных микроавтобусов. Включает тщательную очистку высокой крыши, сдвижных дверей, направляющих и просторного салона.",
                "included_items": [
                    "Двухфазная мойка высокого кузова и крыши",
                    "Чистка направляющих сдвижных дверей",
                    "Пылесос всех рядов и багажного отсека",
                    "Мойка ковриков и обработка пластика матовым составом",
                ],
                "price": Decimal("2800.00"),
                "duration_minutes": 70,
                "car_class": Service.CarClass.VAN,
                "is_popular": False,
            },
            {
                "category": "himchistka-salona",
                "name": "Полная химчистка салона",
                "slug": "polnaya-himchistka-salona",
                "short_description": "Глубокая очистка всех поверхностей салона экстрактором, паром и мягкими кистями.",
                "full_description": "Полное восстановление чистоты интерьера: от потолочной обивки и ремней безопасности до напольного покрытия и воздуховодов с последующей деликатной сушкой.",
                "included_items": [
                    "Химчистка потолка, стоек и козырьков",
                    "Глубокая чистка сидений и подголовников",
                    "Очистка ковролина и багажника экстрактором",
                    "Детейлинг пластика, кнопок и дефлекторов",
                    "Деликатная сушка салона без разводов",
                ],
                "price": Decimal("9500.00"),
                "duration_minutes": 300,
                "car_class": Service.CarClass.SEDAN,
                "is_popular": True,
            },
            {
                "category": "himchistka-salona",
                "name": "Химчистка и уход за кожей",
                "slug": "himchistka-i-uhod-za-kozhey",
                "short_description": "Деликатная очистка кожаных сидений и карт дверей с нанесением защитного крема.",
                "full_description": "Специальная программа для кожаного салона с использованием pH-сбалансированных пенообразователей, натуральных щёток из конского волоса и матового кондиционера против растрескивания.",
                "included_items": [
                    "Очистка кожаных сидений и руля деликатной пеной",
                    "Проработка швов и перфорации",
                    "Нанесение питательного лосьона с матовым финишем",
                    "Защита от окрашивания джинсовой тканью",
                ],
                "price": Decimal("4900.00"),
                "duration_minutes": 120,
                "car_class": Service.CarClass.ANY,
                "is_popular": False,
            },
            {
                "category": "himchistka-salona",
                "name": "Локальная химчистка одного элемента",
                "slug": "lokalnaya-himchistka-elementa",
                "short_description": "Удаление сложных пятен с одного сиденья, дверной карты или участка пола.",
                "full_description": "Быстрое решение при пролитом кофе, следах реагентов или локальных загрязнениях без необходимости заказывать полную химчистку всего автомобиля.",
                "included_items": [
                    "Подбор пятновыводителя под тип ткани или кожи",
                    "Экстракторная промывка загрязнённого участка",
                    "Нейтрализация запахов и локальная сушка",
                ],
                "price": Decimal("1800.00"),
                "duration_minutes": 45,
                "car_class": Service.CarClass.ANY,
                "is_popular": False,
            },
            {
                "category": "himchistka-salona",
                "name": "Озонирование и удаление запахов",
                "slug": "ozonirovanie-salona",
                "short_description": "Антибактериальная обработка салона и системы кондиционирования генератором озона.",
                "full_description": "Устраняет стойкие запахи табака, сырости, животных и бактерии в воздуховодах без использования маскирующих отдушек.",
                "included_items": [
                    "Обработка салона промышленным озонатором",
                    "Рециркуляция через систему климат-контроля",
                    "Проветривание и финальный контроль свежести",
                ],
                "price": Decimal("1600.00"),
                "duration_minutes": 30,
                "car_class": Service.CarClass.ANY,
                "is_popular": False,
            },
            {
                "category": "polirovka-i-zashita",
                "name": "Лёгкая освежающая полировка",
                "slug": "legkaya-osvezhayushaya-polirovka",
                "short_description": "Одношаговая полировка для возврата глубины цвета и удаления мелкой паутинки.",
                "full_description": "Удаляет до 60% мелких царапин после моек, возвращает зеркальный глянец и подготавливает лакокрасочное покрытие к нанесению защитных составов.",
                "included_items": [
                    "Подготовительная двухфазная мойка и глина",
                    "Одношаговая полировка эксцентриковой машинкой",
                    "Обезжиривание кузова",
                    "Нанесение защитного силанта на 3 месяца",
                ],
                "price": Decimal("11500.00"),
                "duration_minutes": 240,
                "car_class": Service.CarClass.SEDAN,
                "is_popular": False,
            },
            {
                "category": "polirovka-i-zashita",
                "name": "Восстановительная полировка кузова",
                "slug": "vosstanovitelnaya-polirovka-kuzova",
                "short_description": "Многоэтапная коррекция ЛКП с устранением до 95% царапин, голограмм и матовости.",
                "full_description": "Профессиональная трёхэтапная полировка с замером толщины лака на каждом элементе. Идеально убирает следы щёток, веток и глубокие эксплуатационные риски.",
                "included_items": [
                    "Замер толщины ЛКП толщиномером",
                    "Глубокая очистка кузова от битума и вкраплений",
                    "3-этапная полировка меховыми и поролоновыми кругами",
                    "Антиголограммный финиш и контроль под инспекционным светом",
                ],
                "price": Decimal("18900.00"),
                "duration_minutes": 420,
                "car_class": Service.CarClass.SUV,
                "is_popular": False,
            },
            {
                "category": "polirovka-i-zashita",
                "name": "Керамическое покрытие 9H (2 слоя)",
                "slug": "keramicheskoe-pokrytie-9h",
                "short_description": "Долговременная защита кузова керамикой на 18–24 месяца с мощным гидрофобом.",
                "full_description": "Создаёт прочный кварцевый слой, защищающий лак от ультрафиолета, птичьего помёта, реагентов и мелких царапин, придавая кузову эффект леденцового блеска.",
                "included_items": [
                    "Тщательное обезжиривание и подготовка ЛКП",
                    "Нанесение двух слоёв керамики 9H",
                    "Финишный гидрофобный топ-коут",
                    "Инфракрасная сушка покрытия в чистом боксе",
                ],
                "price": Decimal("24000.00"),
                "duration_minutes": 360,
                "car_class": Service.CarClass.ANY,
                "is_popular": True,
            },
            {
                "category": "polirovka-i-zashita",
                "name": "Защита кузова твёрдым воском",
                "slug": "zashita-tverdym-voskom",
                "short_description": "Нанесение натурального воска карнауба для глубокого блеска и водоотталкивания.",
                "full_description": "Быстрая и эффективная сезонная защита перед зимой или летом. Облегчает последующие мойки и придаёт кузову выраженный мокрый блеск на срок до 4 месяцев.",
                "included_items": [
                    "Очистка кузова от статики и обезжиривание",
                    "Ручное нанесение премиального твёрдого воска",
                    "Располировка мягкой микрофиброй",
                ],
                "price": Decimal("3200.00"),
                "duration_minutes": 60,
                "car_class": Service.CarClass.ANY,
                "is_popular": False,
            },
            {
                "category": "deteyling",
                "name": "Премиум-детейлинг комплекс",
                "slug": "premium-deteyling-kompleks",
                "short_description": "Полное обновление автомобиля: детейлинг-мойка, полировка, керамика и уход за салоном.",
                "full_description": "Флагманская программа для максимального результата: приводим в идеальное состояние кузов, салон, диски, стёкла и подкапотное пространство за один визит.",
                "included_items": [
                    "Трёхфазная детейлинг-мойка со снятием колёс",
                    "Полная химчистка салона с консервацией кожи и пластика",
                    "Корректирующая полировка кузова и оптики",
                    "Керамическая защита кузова и антидождь на все стёкла",
                ],
                "price": Decimal("38000.00"),
                "duration_minutes": 600,
                "car_class": Service.CarClass.ANY,
                "is_popular": True,
            },
            {
                "category": "deteyling",
                "name": "Детейлинг подкапотного пространства",
                "slug": "deteyling-podkapotnogo-prostranstva",
                "short_description": "Безопасная мойка двигателя диэлектрическим гелем и консервация пластика.",
                "full_description": "Удаляет масляные подтёки, пыль и следы реагентов без риска для электроники. После сушки все шланги и крышки покрываются антистатическим консервантом.",
                "included_items": [
                    "Изоляция уязвимых разъёмов и генератора",
                    "Очистка диэлектрическим составом и кистями",
                    "Бережное ополаскивание и турбосушка тёплым воздухом",
                    "Нанесение матового консерванта двигателя",
                ],
                "price": Decimal("2900.00"),
                "duration_minutes": 60,
                "car_class": Service.CarClass.ANY,
                "is_popular": False,
            },
            {
                "category": "deteyling",
                "name": "Полировка и бронирование фар",
                "slug": "polirovka-i-bronirovanie-far",
                "short_description": "Возвращаем прозрачность оптики и защищаем полиуретановой плёнкой от сколов.",
                "full_description": "Устраняем помутнение, пескоструй и жёлтый налёт со стёкол фар, после чего оклеиваем оптику самовосстанавливающейся полиуретановой плёнкой.",
                "included_items": [
                    "Шлифовка и многоступенчатая полировка фар",
                    "Обезжиривание и подготовка поверхности",
                    "Оклейка прозрачной полиуретановой плёнкой",
                ],
                "price": Decimal("5500.00"),
                "duration_minutes": 90,
                "car_class": Service.CarClass.ANY,
                "is_popular": False,
            },
            {
                "category": "dopolnitelnye-uslugi",
                "name": "Покрытие стёкол «Антидождь»",
                "slug": "pokrytie-antidozhd",
                "short_description": "Гидрофобный состав на лобовое и боковые стёкла — вода скатывается уже от 60 км/ч.",
                "full_description": "Повышает безопасность вождения в ливень и ночью: капли мгновенно срываются потоком воздуха, а зимой значительно проще удалять наледь.",
                "included_items": [
                    "Глубокая очистка стёкол абразивным очистителем",
                    "Обезжиривание и обработка щёток стеклоочистителя",
                    "Нанесение двухкомпонентного гидрофоба на переднюю полусферу",
                ],
                "price": Decimal("1900.00"),
                "duration_minutes": 30,
                "car_class": Service.CarClass.ANY,
                "is_popular": False,
            },
            {
                "category": "dopolnitelnye-uslugi",
                "name": "Очистка кузова от битума и металлических вкраплений",
                "slug": "ochistka-ot-bituma-i-vkrapleniy",
                "short_description": "Удаление дорожного гудрона, следов почек деревьев и тормозной пыли с ЛКП.",
                "full_description": "Деликатные растворители и айрон-составы расщепляют прикипевшие частицы без механического скребка и вреда для лака и хрома.",
                "included_items": [
                    "Удаление битума и смол антибитумным составом",
                    "Химическая деконтаминация металлических вкраплений",
                    "Финальный смыв и сушка кузова",
                ],
                "price": Decimal("2100.00"),
                "duration_minutes": 45,
                "car_class": Service.CarClass.ANY,
                "is_popular": False,
            },
            {
                "category": "dopolnitelnye-uslugi",
                "name": "Уборка багажника и чернение резины",
                "slug": "uborka-bagazhnika-i-chernenye",
                "short_description": "Быстрая чистка багажного отделения, ниши запаски и обновление цвета шин и пластика.",
                "full_description": "Отличное дополнение к любой мойке: вытряхиваем и пылесосим коврик и нишу, обрабатываем внешние некрашеные молдинги и шины составом с сатиновым эффектом.",
                "included_items": [
                    "Пылесос и влажная уборка багажника",
                    "Очистка боковин шин",
                    "Нанесение сатинового чернителя резины и внешнего пластика",
                ],
                "price": Decimal("850.00"),
                "duration_minutes": 25,
                "car_class": Service.CarClass.ANY,
                "is_popular": False,
            },
        ]

        services = {}
        for idx, srv in enumerate(services_data):
            defaults = {
                "category": categories[srv["category"]],
                "name": srv["name"],
                "short_description": srv["short_description"],
                "full_description": srv["full_description"],
                "included_items": srv["included_items"],
                "price": srv["price"],
                "duration_minutes": srv["duration_minutes"],
                "car_class": srv["car_class"],
                "is_active": True,
                "is_popular": srv["is_popular"],
            }
            service, _ = Service.objects.update_or_create(slug=srv["slug"], defaults=defaults)
            if not service.image:
                img_file = build_placeholder_image(idx, f"{srv['slug']}.png")
                service.image.save(f"{srv['slug']}.png", img_file, save=True)
            services[service.slug] = service

        reviews_data = [
            ("client@carwash.ru", "dvuhfaznaya-nanomoyka", 5, "Отличная двухфазная мойка! Кузов блестит, ни одного развода на чёрном лаке, пороги и диски идеально чистые.", Review.Status.PUBLISHED, ""),
            ("elena@carwash.ru", "dvuhfaznaya-nanomoyka", 5, "Очень аккуратные мастера, продули все замки и зеркала. Буду приезжать постоянно.", Review.Status.PUBLISHED, ""),
            ("igor@carwash.ru", "dvuhfaznaya-nanomoyka", 4, "Помыли качественно, немного пришлось подождать своей очереди минут 10, но результат радует.", Review.Status.PUBLISHED, ""),
            ("client@carwash.ru", "kompleksnaya-moyka-suv", 5, "После загородной поездки кроссовер отмыли идеально, особенно арки и багажник. Чернение резины держится долго.", Review.Status.PUBLISHED, ""),
            ("olga@carwash.ru", "kompleksnaya-moyka-suv", 5, "Прекрасный сервис: удобная зона ожидания с кофе, машину выдали абсолютно сухой.", Review.Status.PUBLISHED, ""),
            ("igor@carwash.ru", "kompleksnaya-moyka-suv", 4, "Хороший комплекс, салон пропылесосили тщательно, стёкла без разводов.", Review.Status.PUBLISHED, ""),
            ("client@carwash.ru", "polnaya-himchistka-salona", 5, "Салон стал как с завода! Вывели старые пятна на заднем диване и полностью убрали запах.", Review.Status.PUBLISHED, ""),
            ("elena@carwash.ru", "polnaya-himchistka-salona", 5, "Светлый текстиль почистили бережно и высушили полностью, к вечеру уже забрала чистый автомобиль.", Review.Status.PUBLISHED, ""),
            ("olga@carwash.ru", "polnaya-himchistka-salona", 4, "Очень довольна чистотой потолка и пластика, единственное — по времени заняло чуть больше 5 часов.", Review.Status.PUBLISHED, ""),
            ("client@carwash.ru", "keramicheskoe-pokrytie-9h", 5, "Делал керамику в два слоя: гидрофоб потрясающий, вода скатывается моментально, цвет стал заметно глубже.", Review.Status.PUBLISHED, ""),
            ("igor@carwash.ru", "keramicheskoe-pokrytie-9h", 5, "Прошло два месяца после нанесения, грязь почти не липнет, на мойке достаточно лёгкого ополаскивания.", Review.Status.PUBLISHED, ""),
            ("elena@carwash.ru", "premium-deteyling-kompleks", 5, "Машина после комплекса выглядит лучше, чем в день покупки в автосалоне. Спасибо всей команде!", Review.Status.PUBLISHED, ""),
            ("olga@carwash.ru", "premium-deteyling-kompleks", 5, "Проработали каждую мелочь, от подкапотного пространства до строчки на сиденьях.", Review.Status.PUBLISHED, ""),
            ("client@carwash.ru", "pokrytie-antidozhd", 5, "На трассе в дождь дворники почти не включаю, обзор в тёмное время суток стал намного лучше.", Review.Status.PUBLISHED, ""),
            ("igor@carwash.ru", "pokrytie-antidozhd", 4, "Хороший антидождь, хватает на несколько месяцев активной езды.", Review.Status.PUBLISHED, ""),
            ("elena@carwash.ru", "himchistka-i-uhod-za-kozhey", 5, "Кожа стала матовой и мягкой, пропал неприятный жирный блеск на руле и сиденье водителя.", Review.Status.PUBLISHED, ""),
            ("olga@carwash.ru", "polirovka-i-bronirovanie-far", 5, "Фары были совсем мутные, теперь светят как новые, плёнка вообще не заметна.", Review.Status.PUBLISHED, ""),
            ("igor@carwash.ru", "deteyling-podkapotnogo-prostranstva", 5, "Под капотом идеальная чистота, двигатель завёлся сразу без ошибок, пластик выглядит новым.", Review.Status.PUBLISHED, ""),
            ("client@carwash.ru", "ekspress-moyka-kuzova", 4, "Быстро и недорого, за 20 минут сбили всю зимнюю грязь и соль.", Review.Status.PUBLISHED, ""),
            ("elena@carwash.ru", "ochistka-ot-bituma-i-vkrapleniy", 5, "Убрали все рыжие точки с белого кузова после зимы, краска снова гладкая.", Review.Status.PUBLISHED, ""),
            ("client@carwash.ru", "vosstanovitelnaya-polirovka-kuzova", 5, "Убрали всю паутинку после прошлых моек, оставляю отзыв на проверку модератору.", Review.Status.PENDING, ""),
            ("elena@carwash.ru", "zashita-tverdym-voskom", 5, "Блеск отличный, вода собирается в аккуратные капли, очень довольна результатом.", Review.Status.PENDING, ""),
            ("igor@carwash.ru", "ozonirovanie-salona", 4, "Запах сырости из кондиционера полностью исчез после озонирования.", Review.Status.PENDING, ""),
            ("olga@carwash.ru", "legkaya-osvezhayushaya-polirovka", 5, "Освежили цвет за один день, машина снова блестит как зеркало.", Review.Status.PENDING, ""),
            ("olga@carwash.ru", "ekspress-moyka-kuzova", 2, "Плохо помыли, тут вообще не убрали салон и багажник!", Review.Status.REJECTED, "В экспресс-мойку кузова уборка салона и багажника не входит (указано в разделе «Что входит»)."),
            ("igor@carwash.ru", "lokalnaya-himchistka-elementa", 1, "Случайно отправил отзыв не на ту услугу, прошу отклонить.", Review.Status.REJECTED, "Отзыв отклонён по просьбе клиента — перепутал услугу."),
        ]

        for email, srv_slug, rating, text, status, reason in reviews_data:
            Review.objects.update_or_create(
                author=users[email],
                service=services[srv_slug],
                defaults={
                    "rating": rating,
                    "text": text,
                    "status": status,
                    "rejection_reason": reason,
                },
            )

        now = timezone.now()
        inquiries_data = [
            {
                "author": "client@carwash.ru",
                "subject": "Запись на керамическое покрытие в субботу",
                "message": "Здравствуйте! Хочу записаться на двухслойную керамику 9H на эту субботу в 10:00 для седана.",
                "inquiry_type": Inquiry.InquiryType.BOOKING,
                "service": "keramicheskoe-pokrytie-9h",
                "status": Inquiry.Status.NEW,
                "assigned_to": None,
                "staff_reply": "",
                "closed_at": None,
                "logs": [],
            },
            {
                "author": "elena@carwash.ru",
                "subject": "Подбор химчистки для светлой кожи",
                "message": "Подскажите, безопасно ли делать уход за бежевой кожей Nappa и нужно ли оставлять машину на ночь?",
                "inquiry_type": Inquiry.InquiryType.QUESTION,
                "service": "himchistka-i-uhod-za-kozhey",
                "status": Inquiry.Status.NEW,
                "assigned_to": None,
                "staff_reply": "",
                "closed_at": None,
                "logs": [],
            },
            {
                "author": "igor@carwash.ru",
                "subject": "Свободное окно на комплексную мойку",
                "message": "Можно ли подъехать сегодня после 18:30 на комплексную мойку кроссовера?",
                "inquiry_type": Inquiry.InquiryType.BOOKING,
                "service": "kompleksnaya-moyka-suv",
                "status": Inquiry.Status.IN_PROGRESS,
                "assigned_to": "manager@carwash.ru",
                "staff_reply": "Уточняем загрузку второго бокса на 18:30, скоро подтвердим время.",
                "closed_at": None,
                "logs": [
                    (Inquiry.Status.NEW, Inquiry.Status.IN_PROGRESS, "manager@carwash.ru", "Принято в работу для согласования времени."),
                ],
            },
            {
                "author": "client@carwash.ru",
                "subject": "Вопрос по сроку действия антидождя",
                "message": "Сколько в среднем держится покрытие «Антидождь» при ежедневной езде по городу?",
                "inquiry_type": Inquiry.InquiryType.QUESTION,
                "service": "pokrytie-antidozhd",
                "status": Inquiry.Status.IN_PROGRESS,
                "assigned_to": "manager@carwash.ru",
                "staff_reply": "",
                "closed_at": None,
                "logs": [
                    (Inquiry.Status.NEW, Inquiry.Status.IN_PROGRESS, "manager@carwash.ru", "Взято в работу."),
                ],
            },
            {
                "author": "olga@carwash.ru",
                "subject": "Остались капли под ручкой двери после мойки",
                "message": "Вчера была на мойке, в целом всё отлично, но под водительской ручкой немного не продули воду.",
                "inquiry_type": Inquiry.InquiryType.COMPLAINT,
                "service": "dvuhfaznaya-nanomoyka",
                "status": Inquiry.Status.RESOLVED,
                "assigned_to": "manager@carwash.ru",
                "staff_reply": "Приносим извинения за недочёт! Провели инструктаж со сменой и начислили вам скидку 20% на следующий визит.",
                "closed_at": now,
                "logs": [
                    (Inquiry.Status.NEW, Inquiry.Status.IN_PROGRESS, "manager@carwash.ru", "Передано старшему смены на разбор."),
                    (Inquiry.Status.IN_PROGRESS, Inquiry.Status.RESOLVED, "manager@carwash.ru", "Клиенту предоставлена скидка 20%, инцидент закрыт."),
                ],
            },
            {
                "author": "client@carwash.ru",
                "subject": "Добавить оплату по СБП по QR-коду",
                "message": "Было бы очень удобно оплачивать услуги по QR-коду прямо в зоне ожидания.",
                "inquiry_type": Inquiry.InquiryType.SUGGESTION,
                "service": None,
                "status": Inquiry.Status.RESOLVED,
                "assigned_to": "admin@carwash.ru",
                "staff_reply": "Спасибо за идею! Оплата по СБП уже подключена на стойке администратора.",
                "closed_at": now,
                "logs": [
                    (Inquiry.Status.NEW, Inquiry.Status.IN_PROGRESS, "admin@carwash.ru", "Передано в отдел автоматизации."),
                    (Inquiry.Status.IN_PROGRESS, Inquiry.Status.RESOLVED, "admin@carwash.ru", "Терминал с QR СБП установлен."),
                ],
            },
            {
                "author": "elena@carwash.ru",
                "subject": "Запись на бронирование фар на пятницу",
                "message": "Хочу записаться на полировку и оклейку фар в эту пятницу в 14:00.",
                "inquiry_type": Inquiry.InquiryType.BOOKING,
                "service": "polirovka-i-bronirovanie-far",
                "status": Inquiry.Status.RESOLVED,
                "assigned_to": "manager@carwash.ru",
                "staff_reply": "Записали вас на пятницу, 14:00, бокс детейлинга №1. Ждём вас!",
                "closed_at": now,
                "logs": [
                    (Inquiry.Status.NEW, Inquiry.Status.IN_PROGRESS, "manager@carwash.ru", "Проверка графика мастера."),
                    (Inquiry.Status.IN_PROGRESS, Inquiry.Status.RESOLVED, "manager@carwash.ru", "Запись подтверждена на 14:00."),
                ],
            },
            {
                "author": "igor@carwash.ru",
                "subject": "Запрос на мойку грузового фургона выше 3 метров",
                "message": "Можете ли помыть высокий цельнометаллический фургон высотой 3.4 м?",
                "inquiry_type": Inquiry.InquiryType.QUESTION,
                "service": "kompleksnaya-moyka-van",
                "status": Inquiry.Status.REJECTED,
                "assigned_to": "manager@carwash.ru",
                "staff_reply": "К сожалению, высота ворот наших боксов составляет 2.6 м — транспорт выше 2.5 м обслужить не сможем.",
                "closed_at": now,
                "logs": [
                    (Inquiry.Status.NEW, Inquiry.Status.IN_PROGRESS, "manager@carwash.ru", "Уточнение габаритов бокса."),
                    (Inquiry.Status.IN_PROGRESS, Inquiry.Status.REJECTED, "manager@carwash.ru", "Габариты автомобиля превышают высоту ворот бокса (2.6 м)."),
                ],
            },
            {
                "author": "olga@carwash.ru",
                "subject": "Удаление следов тополиных почек",
                "message": "На капоте остались жёлтые пятна от деревьев. Подойдёт ли услуга очистки от битума?",
                "inquiry_type": Inquiry.InquiryType.QUESTION,
                "service": "ochistka-ot-bituma-i-vkrapleniy",
                "status": Inquiry.Status.NEW,
                "assigned_to": None,
                "staff_reply": "",
                "closed_at": None,
                "logs": [],
            },
            {
                "author": "client@carwash.ru",
                "subject": "Предзаказ на премиум-детейлинг после отпуска",
                "message": "Планирую привезти автомобиль в начале следующего месяца на полный детейлинг-комплекс.",
                "inquiry_type": Inquiry.InquiryType.BOOKING,
                "service": "premium-deteyling-kompleks",
                "status": Inquiry.Status.IN_PROGRESS,
                "assigned_to": "manager@carwash.ru",
                "staff_reply": "Забронировали предварительный слот, свяжемся за 3 дня до визита для уточнения даты.",
                "closed_at": None,
                "logs": [
                    (Inquiry.Status.NEW, Inquiry.Status.IN_PROGRESS, "manager@carwash.ru", "В работе, ожидаем подтверждения точной даты."),
                ],
            },
        ]

        for item in inquiries_data:
            inquiry, created = Inquiry.objects.get_or_create(
                author=users[item["author"]],
                subject=item["subject"],
                defaults={
                    "message": item["message"],
                    "inquiry_type": item["inquiry_type"],
                    "service": services[item["service"]] if item["service"] else None,
                    "status": item["status"],
                    "assigned_to": users[item["assigned_to"]] if item["assigned_to"] else None,
                    "staff_reply": item["staff_reply"],
                    "closed_at": item["closed_at"],
                },
            )
            if created:
                for old_s, new_s, actor_email, comment in item["logs"]:
                    InquiryStatusLog.objects.create(
                        inquiry=inquiry,
                        old_status=old_s,
                        new_status=new_s,
                        changed_by=users[actor_email],
                        comment=comment,
                    )

        self.stdout.write(
            self.style.SUCCESS(
                f"Готово: пользователей={User.objects.count()}, категорий={ServiceCategory.objects.count()}, "
                f"услуг={Service.objects.count()}, отзывов={Review.objects.count()}, "
                f"обращений={Inquiry.objects.count()}"
            )
        )
