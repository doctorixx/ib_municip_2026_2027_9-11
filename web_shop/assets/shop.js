(function () {
  var PRODUCTS = [
    {id: 'air', name: 'Банка океанского воздуха', desc: 'Свежий воздух с глубины 40 метров. Открывать только под водой.', price: 990},
    {id: 'umbrella', name: 'Зонт для рыб', desc: 'Защищает от дождя, который идёт над океаном. Рыбы не просили.', price: 1490},
    {id: 'alarm', name: 'Будильник для акул', desc: 'Будит на рассвете. Громко. Зубы в комплекте.', price: 2490},
    {id: 'integral', name: 'Интеграл в рамке', desc: 'Настоящий неберущийся интеграл. Подходит для гостиной.', price: 3990},
    {id: 'zero', name: 'Нулевой вектор в подарочной упаковке', desc: 'Красиво, но направления у подарка нет.', price: 1},
    {id: 'schrod', name: 'Кот Шрёдингера', desc: 'Состояние неизвестно, пока не откроете коробку. Возврату не подлежит ни в каком состоянии.', price: 4990},
    {id: 'socks', name: 'Носки на хвост', desc: 'Три размера: короткий, средний и «до самого плавника».', price: 590},
    {id: 'hood', name: 'Капюшон-плавник', desc: 'Голубой флис, вышитые глаза, плавник сверху.', price: 2990},
    {id: 'flag', name: 'Флаг', desc: 'Последний экземпляр. Стоит дорого, но кто-то говорил про скидку.', price: 99999}
  ];

  function byId(id) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i]; }
  var mem = {cart: [], coupon: ''};
  function get(key, def) {
    try { var v = localStorage.getItem(key); return v === null ? mem[key] : JSON.parse(v); } catch (e) { return mem[key]; }
  }
  function set(key, val) {
    mem[key] = val;
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function money(n) { return n.toLocaleString('ru-RU') + ' ₽'; }
  function updateBadge() {
    var el = document.getElementById('cart-count');
    if (el) el.textContent = get('cart').length;
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  function renderCatalog() {
    var root = document.getElementById('catalog');
    root.innerHTML = PRODUCTS.map(function (p) {
      return '<div class="col-sm-6 col-lg-4"><div class="card h-100">' +
        '<div class="card-body d-flex flex-column">' +
        '<h3 class="h6">' + esc(p.name) + '</h3>' +
        '<p class="text-body-secondary small flex-grow-1">' + esc(p.desc) + '</p>' +
        '<div class="d-flex justify-content-between align-items-center">' +
        '<b>' + money(p.price) + '</b>' +
        '<button class="btn btn-sm btn-primary" data-add="' + p.id + '">В корзину</button>' +
        '</div></div></div></div>';
    }).join('');
    root.addEventListener('click', function (e) {
      var id = e.target.getAttribute('data-add');
      if (!id) return;
      var cart = get('cart'); cart.push(id); set('cart', cart); updateBadge();
      e.target.textContent = 'Добавлено';
    });
  }

  function renderAero() {
    document.querySelectorAll('[data-tex]').forEach(function (el) {
      katex.render(el.getAttribute('data-tex'), el, {displayMode: true, throwOnError: false});
    });
    document.getElementById('f').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = Number(document.getElementById('p').value.replace(',', '.').trim());
      var res = document.getElementById('result');
      if (v === 120) {
        res.className = 'alert alert-success mt-3';
        res.innerHTML = 'Расчёт верный! Ваш купон на скидку 100%: <code>' + COUPON + '</code>. Применить его можно в корзине.';
      } else {
        res.className = 'alert alert-danger mt-3';
        res.textContent = 'Скидка не подошла по размеру. Пересчитайте и попробуйте ещё раз.';
      }
    });
  }

  function renderCart() {
    var list = document.getElementById('items');
    var cart = get('cart');
    var applied = get('coupon') === true;
    var sum = 0;
    if (!cart.length) {
      list.innerHTML = '<tr><td colspan="3" class="text-body-secondary">Корзина пуста. Загляните в каталог.</td></tr>';
    } else {
      list.innerHTML = cart.map(function (id, i) {
        var p = byId(id); sum += p.price;
        return '<tr><td>' + esc(p.name) + '</td><td class="text-end">' + money(p.price) +
          '</td><td class="text-end"><button class="btn btn-sm btn-outline-secondary" data-rm="' + i + '">Убрать</button></td></tr>';
      }).join('');
    }
    var total = applied ? 0 : sum;
    document.getElementById('sum').textContent = money(sum);
    document.getElementById('total').textContent = money(total);
    document.getElementById('discount').textContent = applied ? '100%' : '0%';
    list.onclick = function (e) {
      var i = e.target.getAttribute('data-rm');
      if (i === null) return;
      cart.splice(Number(i), 1); set('cart', cart); updateBadge(); renderCart();
    };
    document.getElementById('checkout').onclick = function () {
      var res = document.getElementById('result');
      if (!cart.length) { res.className = 'alert alert-warning mt-3'; res.textContent = 'Сначала положите что-нибудь в корзину.'; return; }
      fetch('api/checkout', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({cart: cart, discount: applied ? 100 : 0})
      }).then(function (r) { return r.json().then(function (d) { return {ok: r.ok, d: d}; }); })
        .then(function (x) {
          res.className = 'alert alert-' + (x.ok ? 'success' : 'danger') + ' mt-3';
          res.textContent = x.d.message + (x.d.flag ? ' ' + x.d.flag : '');
        })
        .catch(function () { res.className = 'alert alert-danger mt-3'; res.textContent = 'Сервер магазина недоступен.'; });
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateBadge();
    var page = document.body.getAttribute('data-page');
    if (page === 'catalog') renderCatalog();
    if (page === 'aero') renderAero();
    if (page === 'cart') {
      renderCart();
      document.getElementById('cf').addEventListener('submit', function (e) {
        e.preventDefault();
        var code = document.getElementById('code').value.trim();
        var res = document.getElementById('cres');
        if (code === COUPON) {
          set('coupon', true); res.className = 'text-success small mt-2'; res.textContent = 'Купон применён.';
          renderCart();
        } else {
          res.className = 'text-danger small mt-2'; res.textContent = 'Такого купона нет.';
        }
      });
    }
  });
})();
