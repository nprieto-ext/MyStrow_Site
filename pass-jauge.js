/* Jauge du pass événement MyStrow Light : « combien de téléphones ? » → pass adapté + prix en direct.
   Les textes et les paliers viennent de window.PASS_JAUGE (posé par chaque page, dans sa langue).
   Échelle logarithmique 20 → 15 000 : précise en bas (50, 500), et va quand même jusqu'à 10 000+. */
(function () {
  var d = window.PASS_JAUGE, r = document.getElementById('jauge-r');
  if (!d || !r) return;
  var MIN = Math.log(20), MAX = Math.log(15000);
  var fmt = new Intl.NumberFormat(d.loc);
  var $ = function (id) { return document.getElementById(id); };
  var chips = [].slice.call(document.querySelectorAll('.jauge-paliers button'));

  function n2v(n) { return Math.round((Math.log(n) - MIN) / (MAX - MIN) * 1000); }
  function v2n(v) {
    var n = Math.exp(MIN + v / 1000 * (MAX - MIN));
    var pas = n < 100 ? 5 : n < 1000 ? 10 : n < 5000 ? 50 : 100;
    return Math.max(20, Math.round(n / pas) * pas);
  }

  function afficher(n) {
    var i = -1, titre, usage, prix = '', lien, bouton, ga;
    if (n <= 50) {
      titre = d.incl; usage = d.inclU; lien = d.inclHref; bouton = d.inclBtn; ga = 'light_pass_inclus';
    } else if (n > 10000) {
      titre = d.plus; usage = d.plusU; lien = 'mailto:' + d.mail; bouton = d.plusBtn; ga = 'light_pass_contact';
    } else {
      for (i = 0; i < d.tiers.length - 1 && d.tiers[i][0] < n; i++);
      var t = d.tiers[i], cap = fmt.format(t[0]);
      titre = d.passe.replace('{n}', cap); usage = t[3]; prix = t[1]; lien = t[2];
      bouton = d.order.replace('{n}', cap); ga = 'light_pass_' + t[0];
    }
    $('jauge-n').textContent = fmt.format(n);
    $('jauge-pass').textContent = titre;
    $('jauge-usage').textContent = usage;
    $('jauge-prix').textContent = prix;
    $('jauge-prix').parentNode.style.visibility = prix ? '' : 'hidden';
    var b = $('jauge-btn');
    b.href = lien; b.textContent = bouton; b.setAttribute('data-ga-event', ga);
    if (/^https?:/.test(lien)) { b.target = '_blank'; b.rel = 'noopener'; } else { b.removeAttribute('target'); }
    chips.forEach(function (c, k) { c.classList.toggle('on', k === i); });
    r.style.setProperty('--p', (r.value / 10) + '%');
    r.setAttribute('aria-valuetext', fmt.format(n) + ' ' + d.unit);
  }

  r.addEventListener('input', function () { afficher(v2n(+r.value)); });
  chips.forEach(function (c) {
    c.addEventListener('click', function () { var n = +c.getAttribute('data-n'); r.value = n2v(n); afficher(n); });
  });
  var depart = +r.getAttribute('data-n') || 800;
  r.value = n2v(depart);
  afficher(depart);
})();
