# Artist Switcher

<details open>
<summary>English</summary>

###

This extension adds a custom node to ComfyUI that allows you to quickly select the desired artist tag along with a preview image of their style.<br>
The extension is created for personal use and may contain errors or simply not be useful.

## Features

- Selecting an artist tag via a toggler; only one tag can be active at a time.
- The string is constructed from a prefix, a tag, and a postfix. Backslashes are automatically inserted before parentheses, and underscores are replaced with spaces.

<img src="./web/img/1.webp" width="900" />

###

- The tag list is collected from images in the folder (including subfolders), not from a CSV file.

<img src="./web/img/2.webp" width="900" />

Images can be placed either directly in the `images` folder or in subfolders within it.<br>
For example, a path such as `images/folder/subfolder/extrafolder/superfolder` is permitted; The tag list will create a section from the folder name, and subfolders will create a section after the parent folder section.<br>
Tags are added in alphabetical order.

<img src="./web/img/3.webp" width="900" />


### Note

The custom node is designed specifically for use with artist tags, so it's not suitable for anything else. Although, of course, no one forbids you to specify several tags up to 250 characters long in the image name.

## Installation

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/Lariany-Yana/ArtistSwitcher.git
```
OR
```bash
comfy node install artistswitcher
```

## Example of use
<img src="./web/img/4.webp" width="900" />

### Images from the screenshots are not included

</details>

<details>
<summary>Русский</summary>

###

Это расширение добавляет в ComfyUI кастомную ноду, которая позволяет быстро выбирать необходимый тег художника с картинкой-превью его стиля.<br>
Расширение создано для личного пользования и может содержать ошибки, или просто не быть полезным.

## Функции

- Выбор тега художника с помощью переключателя, допустим только один активный тег.
- Строка собирается из Префикса, Тега и Постфикса. Перед скобками автоматически ставятся обратные слеши, а нижние подчёркивания заменяются на пробелы.

<img src="./web/img/1.webp" width="900" />

###

- Список тегов собирается из картинок в папке (включая подпапки), а не из CSV файла.

<img src="./web/img/2.webp" width="900" />

Изображения можно поместить как просто в папку `images`, так и в подпапки внутри неё.<br>
Например, допусти́м путь `images/folder/subfolder/extrafolder/superfolder`; в списке тегов будет создаваться раздел из имени папки, а подпапки будут создавать раздел, идущий после раздела родительской папки.<br>
Теги добавляются в алфавитном порядке.

<img src="./web/img/3.webp" width="900" />


### Примечание

Кастомная нода спроектирована конкретно для использования с тегами художников, поэтому она не подходит для чего-то другого. Хотя никто, конечно же, не запрещает указать в имени изображения сразу несколько тегов длиною до 250 символов.

## Установка

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/Lariany-Yana/ArtistSwitcher.git
```
OR
```bash
comfy node install artistswitcher
```

## Пример использования
<img src="./web/img/4.webp" width="900" />

### Изображения из скриншотов в комплект не входят
</details>