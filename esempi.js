/* Dati di esempio: post e visualizzazioni inventati, sempre gli stessi, per vedere la dashboard piena.
   Canali, soldi e cose da fare restano quelli veri. Si accendono e spengono da Impostazioni e non vengono mai salvati. */
(function () {
  'use strict';

  function casuale(seme) {
    var a = seme >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function piu(chiave, n) {
    var d = new Date(chiave + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  // Quanto «tira» ogni social nell'esempio e quanto spesso pubblica.
  var FORZA = { tiktok: 1.6, snapchat: 0.45, instagram: 1.1, facebook: 0.28, youtube: 0.7 };
  var RITMO = { tiktok: 0.8, snapchat: 0.7, instagram: 0.75, facebook: 0.5, youtube: 0.65 };
  var TITOLI = [
    'Divide by half', "Didn't study", 'The ranking', 'Natural habitat', 'Phone. Now.', 'Little sister',
    'Come to the board', 'The pay', 'Definitely', 'Pop quiz', '2 a.m.', 'Group project', 'The excuse'
  ];
  var ORE = { FR: ['12:30', '18:00', '19:15'], US: ['21:00', '22:30', '23:30'] };
  var GIORNI_PASSATI = 44;
  var GIORNI_FUTURI = 16;

  // veri = i dati veri già caricati: l'esempio inventa solo i post e le visualizzazioni, sui canali che ci sono.
  function crea(oggi, veri) {
    var r = casuale(20261222);
    var CANALI = (veri.canali || []).map(function (c, i) {
      return { id: c.id, social: c.social, paese: c.paese, nome: c.nome || '', ordine: c.ordine != null ? c.ordine : i,
               forza: (FORZA[c.social] || 0.5) * (c.paese === 'US' ? 1.2 : 1), ritmo: RITMO[c.social] || 0.6 };
    });
    function gauss() {
      var u = Math.max(r(), 1e-9), v = r();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }
    var inizio = piu(oggi, -GIORNI_PASSATI);
    var giorni = [];
    for (var g = 0; g <= GIORNI_PASSATI; g++) giorni.push(piu(inizio, g));

    var post = [];
    var alGiorno = {};
    var n = 0;
    CANALI.forEach(function (c) {
      alGiorno[c.id] = giorni.map(function () { return 0; });
      for (var i = -GIORNI_PASSATI; i <= GIORNI_FUTURI; i++) {
        if (r() > c.ritmo) continue;
        var giorno = piu(oggi, i);
        var ora = (ORE[c.paese] || ORE.FR)[Math.floor(r() * 3)];
        var titolo = TITOLI[Math.floor(r() * TITOLI.length)];
        var p = { id: 'es-' + (++n), titolo: titolo, canale: c.id, quando: giorno + 'T' + ora + ':00+01:00' };
        if (i >= 0) {
          p.stato = 'programmato';
        } else {
          var potenziale = 900 * c.forza * Math.exp(1.05 * gauss());
          if (r() < 0.05) potenziale *= 6 + r() * 18;
          var eta = -i;
          p.stato = 'pubblicato';
          p.viste = Math.round(potenziale * (1 - Math.exp(-eta / 2.2)));
          for (var k = 0; k < eta; k++) {
            var parte = potenziale * (Math.exp(-k / 2.2) - Math.exp(-(k + 1) / 2.2));
            alGiorno[c.id][GIORNI_PASSATI + i + k + 1] += parte;
          }
        }
        post.push(p);
      }
    });
    var ieri = post.filter(function (p) { return p.stato === 'pubblicato' && p.quando.slice(0, 10) === piu(oggi, -1); })[0];
    if (ieri) { ieri.stato = 'errore'; delete ieri.viste; }

    var somma = {};
    var storico = giorni.map(function (giorno, i) {
      var viste = {};
      CANALI.forEach(function (c) {
        somma[c.id] = (somma[c.id] || 0) + alGiorno[c.id][i];
        viste[c.id] = Math.round(somma[c.id]);
      });
      return { id: giorno, viste: viste };
    });

    function copia(x) { return JSON.parse(JSON.stringify(x || [])); }
    var config = copia(veri.config || {});
    config.aggiornato = new Date().toISOString();

    return {
      canali: CANALI.map(function (c) { return { id: c.id, social: c.social, paese: c.paese, nome: c.nome, stato: 'attivo', ordine: c.ordine }; }),
      post: post,
      storico: storico,
      soldi: copia(veri.soldi),
      cose: copia(veri.cose),
      config: config
    };
  }

  window.WilgoEsempi = { crea: crea };
})();
