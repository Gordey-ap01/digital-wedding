"""Curated product identifiers and compatibility notes. Gordey_ap01."""
products = [
    ('tripod', 'Стойки', 'PL · тренога с площадкой', 'PARLED', 'https://parled.ru/product/stoyka-dlya-proektora',
     'До 5 кг, площадка 38 × 28 см, высота 0,55–1,4 м. Только в ограждённой зоне. Сверить опоры и зазоры.', 'Стойка для проектора'),
    ('stand', 'Стойки', 'Елегри СПУ-1', 'Елегри', 'https://elegri.ru/internet_magazin/product/stolik-dlya-krupnykh-proyektorov',
     'Напольная стойка до 60 кг. Габариты 135 × 70 × 120 см. Проверить размер полки, фиксацию колёс и устойчивость.', 'СПУ-1'),
    ('frame', 'Подвес', 'Елегри РПН-03.26', 'Елегри', 'https://elegri.ru/internet_magazin/product/krepezhnaya-rama-dlya-proektora',
     'Подвесная рама. Запросить чертёж под корпус, паспорт нагрузки и допустимый наклон. Цена без монтажа и фермы.', 'РПН-03.26'),
    ('mount', 'Подвес', 'Exell EXi-P4500', 'DIGIS', 'https://digis.ru/distribution/dlya-proektorov/exellaccessories_99665/',
     'Потолочный кронштейн, до 45 кг, вынос 245 мм. Сверить резьбу и схему отверстий. Наклон ±20° не даёт вертикальной проекции на пол.', 'EXi-P4500'),
    ('dsm', 'Подвес', 'Digis DSM-2', 'DIGIS', 'https://digis.ru/distribution/dlya-proektorov/dsm_2/',
     'Потолочная штанга, до 20 кг, 430–650 мм. Только для согласованного стационарного монтажа.', 'DSM-2'),
    ('bridge', 'Кабели', 'Трап с крышкой', 'PARLED', 'https://parled.ru/product/2-h-kanalnyy-rezinovyy-kabel-kanal-trap-2-kanala-3548-mm',
     'Защита трассы. Два канала 35 × 48 мм. Измерить длину перехода и проверить радиус изгиба кабеля.', 'трап'),
    ('hdmi', 'Кабели', 'Digis DSM-CH20-AOC', 'DIGIS', 'https://digis.ru/distribution/hifi-ci/digis_52183/',
     'Оптический HDMI 20 м. По линии на независимый выход. Проверить направление Source → Display и режим сигнала.', 'DSM-CH20-AOC'),
    ('long', 'Кабели', 'Digis EX-D150-2', 'DIGIS', 'https://digis.ru/distribution/udliniteli-signalov-komplekty/digiscommut_108974/',
     'Передатчик и приёмник для длинной линии. Проверить категорию витой пары и разрешение по паспорту. Альтернатива HDMI.', 'EX-D150-2'),
    ('cam', 'Интерактив', 'Nuroum V15AF', 'DIGIS', 'https://digis.ru/distribution/kamery-i-videobary-kamery/nearity_125158/',
     'Обычная USB-камера для теста реакции пола по изображению. Проверить обзор, выдержку и фокус в зале. Глубину не измеряет.', 'V15AF'),
    ('mount2', 'Подвес', 'Exell EXi-P4500', 'DJSOUND', 'https://djsound.ru/catalog/items/exell/exi-p4500-66127',
     'Тот же кронштейн, второй поставщик. Сравнить сроки, крепёж в комплекте и цену доставки.', 'EXi-P4500'),
    ('hdmi2', 'Кабели', 'Digis DSM-CH20-AOC', 'PORT-IT', 'https://port-it.ru/kabel-digis-dsm-ch20-aoc',
     'Оптический HDMI 20 м. Та же модель для сравнения цен и сроков доставки.', 'DSM-CH20-AOC'),
    ('hdmi3', 'Кабели', 'Digis DSM-CH20-AOC', 'School Store', 'https://school-store.ru/catalog/oborudovanie-dlya-prezentatsiy/kabeli-i-perekhodniki/kabel-hdmi-digis-dsm-ch20-aoc-2-0-opticheskiy-aoc-20-m-4k-60gts/',
     'Оптический HDMI 20 м. Та же модель у третьего поставщика.', 'DSM-CH20-AOC'),
    ('hotel', 'Аренда', '«Восход» · комплект на сутки', 'Восход', 'https://hotel-voskhod.ru/conference-hall/',
     'Комсомольск-на-Амуре. Проектор, экран, ТВ и флипчарт только с арендой конференц-зала. Зал оплачивается отдельно. Для пробы контента.', 'мультимедийного оборудования')
]

programs = [
    ('ossia/score', 'ossia score', 'Мэппинг', 'Разложить видео по выходам, связать таймлайн с OSC и MIDI. Проверить экспорт проекта на резервном ПК.'),
    ('obsproject/obs-studio', 'OBS Studio', 'Эфир', 'Собрать заставку, карусель и поздравления. Отдать программный выход на экран ведущего.'),
    ('bitfocus/companion', 'Bitfocus Companion', 'Пульт', 'Собрать кнопки ведущего, связать OBS по WebSocket с OSC-командами для сцен.'),
    ('mcallegari/qlcplus', 'QLC+', 'Свет', 'Вызвать заранее записанные световые сцены по OSC. Выход через согласованный с площадкой интерфейс DMX.'),
    ('aiogram/aiogram', 'aiogram', 'Гости', 'Принять фото, видеосообщения и аудио через Telegram Bot API в очередь модерации на отдельной машине.'),
    ('opencv/opencv', 'OpenCV', 'Интерактив', 'Выровнять координаты камеры и пола, отфильтровать шум, найти центры движущихся областей.'),
    ('godotengine/godot', 'Godot Engine', 'Интерактив', 'Рисовать круги, лепестки и счёт игры. Запустить резервный режим с клавиатуры.'),
    ('python-pillow/Pillow', 'Pillow', 'Финал', 'Обрезать фотографии, считать средний цвет и собрать мозаику в оригинальном разрешении экрана.'),
    ('paperManu/splash', 'Splash', 'Мэппинг', 'Альтернатива для Linux и 3D-калибровки нескольких проекторов. Это зеркало, проверить основной проект перед установкой.')
]
