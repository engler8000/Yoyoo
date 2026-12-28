// Auch eine noch zwischengespeicherte Listenseite soll keine Einträge laden.
if (document.querySelector('.uid-main')) {
  const main = document.querySelector('.uid-main');
  main.className = 'uid-paused wrap';
  main.innerHTML = '<section><h1>UID-Liste vorübergehend gesperrt</h1><p>Wegen eines gemeldeten CODM-Hacks ist diese Funktion zurzeit deaktiviert.</p></section>';
}
