/* Faixa de Natal e Ano Novo da loja: vigencia 12/12/2026 -> 02/01/2027,
   no horario de Brasilia, com fallback para o fuso local do navegador.
   A faixa nasce no HTML com o atributo `hidden`; este script so o remove
   dentro da janela. Sem JS, ou fora da janela, nada aparece e nada sobra.
   Ganchos de teste (nao afetam visitantes):
     ?preview_natal=1        forca a faixa visivel
     ?data_teste=YYYY-MM-DD[THH:MM[:SS]]  simula a data (horario de Brasilia) */
(function () {
  'use strict';

  var START = Date.UTC(2026, 11, 12, 3, 0, 0); /* 2026-12-12 00:00:00 -03:00 */
  var END = Date.UTC(2027, 0, 3, 2, 59, 59);   /* 2027-01-02 23:59:59 -03:00 */

  function query(name) {
    var match = new RegExp('[?&]' + name + '=([^&]*)').exec(window.location.search);
    return match ? decodeURIComponent(match[1]) : null;
  }

  function nowInBrasilia() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: false
      }).formatToParts(new Date());
      var map = {};
      for (var i = 0; i < parts.length; i++) { map[parts[i].type] = parts[i].value; }
      var hour = parseInt(map.hour, 10);
      if (hour === 24) { hour = 0; }
      /* Brasilia e UTC-3 sem horario de verao: soma 3 h para chegar ao instante real. */
      return Date.UTC(parseInt(map.year, 10), parseInt(map.month, 10) - 1,
        parseInt(map.day, 10), hour + 3, parseInt(map.minute, 10), parseInt(map.second, 10));
    } catch (err) {
      return new Date().getTime();
    }
  }

  /* Data de teste interpretada como horario de Brasilia; data pura vira 12:00. */
  function testDate(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(value);
    if (!m) { return null; }
    var hour = m[4] === undefined ? 12 : parseInt(m[4], 10);
    var minute = m[5] === undefined ? 0 : parseInt(m[5], 10);
    var second = m[6] === undefined ? 0 : parseInt(m[6], 10);
    return Date.UTC(+m[1], +m[2] - 1, +m[3], hour + 3, minute, second);
  }

  var banner = document.getElementById('faixa-natal');
  if (!banner) { return; }

  var agora = nowInBrasilia();
  var teste = query('data_teste');
  if (teste) {
    var simulado = testDate(teste);
    if (simulado !== null) { agora = simulado; }
  }

  var preview = query('preview_natal') === '1';
  banner.hidden = !(preview || (agora >= START && agora <= END));
})();
