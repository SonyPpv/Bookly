

// Находим элементы на странице
const list = document.querySelector('.authors_list');
const searchInput = document.querySelector('.authors_input');
const searchButton = document.querySelector('.authors_btn');
const alphabet = document.querySelector('.alphabet');
const sortMenu = document.querySelector('.sort_menu');
const emptyMessage = document.querySelector('.authors_empty');

// Читаем карточки авторов из HTML: имя, фамилия, год рождения
const authors = Array.from(list.querySelectorAll('.author_item')).map(function (element) {
  const name = element.querySelector('.author_name').textContent.trim();
  const words = name.split(' ');
  return {
    element: element,
    name: name,
    surname: words[words.length - 1],                                          // фамилия: последнее слово
    year: parseInt(element.querySelector('.author_years').textContent)         // год рождения
  };
});

// Что выбрал пользователь (общее для поиска и алфавита)
let query = '';   // текст из поиска
let letter = '';  // выбранная буква ('' = все)

// Показываем только карточки, подходящие и под поиск, и под букву
function showMatching() {
  let visible = 0;
  authors.forEach(function (author) {
    const nameMatch = author.name.toLowerCase().includes(query);
    const letterMatch = letter === '' || author.surname.charAt(0).toUpperCase() === letter;
    author.element.hidden = !(nameMatch && letterMatch);   // hidden скрывает карточку
    if (!author.element.hidden) visible++;
  });
  emptyMessage.hidden = visible > 0;   // если ничего не нашли, показываем сообщение
}


// ===== 1. ПОИСК по имени =====

function runSearch() {
  query = searchInput.value.trim().toLowerCase();
  showMatching();
}

searchInput.addEventListener('input', runSearch);       // при вводе текста
searchButton.addEventListener('click', runSearch);      // по кнопке «Поиск»
searchInput.addEventListener('keydown', function (event) {
  if (event.key === 'Enter') runSearch();               // по Enter
});


// ===== 2. АЛФАВИТ: фильтр по первой букве фамилии =====

const LETTERS = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ'.split('');

// Создаём одну кнопку и добавляем в блок алфавита
function addLetterButton(text, value) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'alphabet_btn';
  button.textContent = text;
  button.dataset.letter = value;
  alphabet.appendChild(button);
}

addLetterButton('Все', '');                              // кнопка сброса
LETTERS.forEach(function (l) { addLetterButton(l, l); }); // кнопки букв
alphabet.querySelector('.alphabet_btn').classList.add('is-active');  // «Все» выбрана сначала

// Нажатие на кнопку: отмечаем её и фильтруем
alphabet.addEventListener('click', function (event) {
  const button = event.target.closest('.alphabet_btn');
  if (!button) return;
  letter = button.dataset.letter;
  alphabet.querySelectorAll('.alphabet_btn').forEach(function (b) {
    b.classList.toggle('is-active', b === button);
  });
  showMatching();
});


// ===== 3. СОРТИРОВКА  =====

const sortButton = document.querySelector('.sort_toggle');

// Способы сортировки: название в списке и правило сравнения двух авторов
const SORTS = [
  { title: 'От новых к старым', compare: function (a, b) { return b.year - a.year; } },
  { title: 'От старых к новым', compare: function (a, b) { return a.year - b.year; } },
  { title: 'А-Я', compare: function (a, b) { return a.surname.localeCompare(b.surname, 'ru'); } },
  { title: 'Я-А', compare: function (a, b) { return b.surname.localeCompare(a.surname, 'ru'); } }
];

// Открыть и закрыть список: класс show показывает его 
function toggleMenu() {
  sortMenu.classList.toggle('show');
  sortButton.classList.toggle('show');
}
function closeMenu() {
  sortMenu.classList.remove('show');
  sortButton.classList.remove('show');
}

sortButton.addEventListener('click', toggleMenu);

// Клик в любом месте страницы вне списка закрывает его
document.addEventListener('click', function (event) {
  if (!event.target.closest('.authors_sort')) closeMenu();
});

// Создаём пункты списка
SORTS.forEach(function (sort) {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'dropdown-item';
  button.textContent = sort.title;
  item.appendChild(button);
  sortMenu.appendChild(item);

  // Нажатие на пункт: сортируем, переставляем карточки на странице и закрываем список
  button.addEventListener('click', function () {
    authors.sort(sort.compare);
    authors.forEach(function (author) { list.appendChild(author.element); });
    closeMenu();
  });
});
