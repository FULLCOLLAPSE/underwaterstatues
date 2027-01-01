// Price follows the chosen option.
(function () {
  var select = document.querySelector('[data-variants]');
  var price = document.querySelector('[data-price]');
  if (select && price) select.addEventListener('change', function () {
    price.textContent = select.selectedOptions[0].getAttribute('data-price');
  });
  // "Read about the design" appears only when the journal has an entry for this product.
  var link = document.querySelector('[data-journal]');
  if (!link) return;
  fetch(link.getAttribute('data-map'))
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (map) {
      var url = map[link.getAttribute('data-journal')];
      if (url) { link.href = url; link.hidden = false; }
    })
    .catch(function () {});
})();
