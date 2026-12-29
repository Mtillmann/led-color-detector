const LANGUAGES = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'pl'];

// English text: the same in the languages above, in that order
const TEXTS = {
  'LEDs': ['LEDs', 'LED', 'LED', 'LED', 'LEDs', 'Leds', 'Diody'],
  'Display': ['Anzeige', 'Affichage', 'Pantalla', 'Schermo', 'Tela', 'Weergave', 'Ekran'],
  'Info': ['Info', 'Infos', 'Info', 'Info', 'Info', 'Info', 'Info'],
  'Language': ['Sprache', 'Langue', 'Idioma', 'Lingua', 'Idioma', 'Taal', 'Język'],
  'Automatic': ['Automatisch', 'Automatique', 'Automático', 'Automatico', 'Automático', 'Automatisch', 'Automatycznie'],
  'Red': ['Rot', 'Rouge', 'Rojo', 'Rosso', 'Vermelho', 'Rood', 'Czerwony'],
  'Orange': ['Orange', 'Orange', 'Naranja', 'Arancione', 'Laranja', 'Oranje', 'Pomarańczowy'],
  'Yellow': ['Gelb', 'Jaune', 'Amarillo', 'Giallo', 'Amarelo', 'Geel', 'Żółty'],
  'Green': ['Grün', 'Vert', 'Verde', 'Verde', 'Verde', 'Groen', 'Zielony'],
  'Blue': ['Blau', 'Bleu', 'Azul', 'Blu', 'Azul', 'Blauw', 'Niebieski'],
  'Red or orange': ['Rot oder Orange', 'Rouge ou orange', 'Rojo o naranja', 'Rosso o arancione', 'Vermelho ou laranja', 'Rood of oranje', 'Czerwony lub pomarańczowy'],
  'Orange or yellow': ['Orange oder Gelb', 'Orange ou jaune', 'Naranja o amarillo', 'Arancione o giallo', 'Laranja ou amarelo', 'Oranje of geel', 'Pomarańczowy lub żółty'],

  'Please allow the camera': ['Bitte die Kamera erlauben', 'Veuillez autoriser la caméra', 'Permite el uso de la cámara', 'Consenti l’uso della fotocamera', 'Permita o uso da câmera', 'Sta de camera toe', 'Zezwól na użycie kamery'],
  'Does not work: {reason}': ['Geht nicht: {reason}', 'Ne fonctionne pas : {reason}', 'No funciona: {reason}', 'Non funziona: {reason}', 'Não funciona: {reason}', 'Werkt niet: {reason}', 'Nie działa: {reason}'],
  'needs HTTPS or localhost': ['braucht HTTPS oder localhost', 'HTTPS ou localhost requis', 'necesita HTTPS o localhost', 'richiede HTTPS o localhost', 'precisa de HTTPS ou localhost', 'heeft HTTPS of localhost nodig', 'wymaga HTTPS lub localhost'],
  'this browser has no WebGL2': ['dieser Browser hat kein WebGL2', 'ce navigateur n’a pas WebGL2', 'este navegador no tiene WebGL2', 'questo browser non ha WebGL2', 'este navegador não tem WebGL2', 'deze browser heeft geen WebGL2', 'ta przeglądarka nie ma WebGL2'],

  'Settings': ['Einstellungen', 'Réglages', 'Ajustes', 'Impostazioni', 'Configurações', 'Instellingen', 'Ustawienia'],
  'Done': ['Fertig', 'OK', 'Listo', 'Fatto', 'Pronto', 'Klaar', 'Gotowe'],
  'Show charts for blinking LEDs': ['Verlauf bei blinkenden LEDs zeigen', 'Afficher une courbe pour les LED clignotantes', 'Mostrar gráficos de los LED que parpadean', 'Mostra grafici per i LED lampeggianti', 'Mostrar gráficos dos LEDs que piscam', 'Grafiek tonen bij knipperende leds', 'Pokaż wykresy migających diod LED'],
  'Track the surroundings (only with charts, needs more power)': ['Umgebung verfolgen (nur mit Verlauf, braucht mehr Strom)', 'Suivre l’environnement (avec courbes seulement, consomme plus)', 'Seguir el entorno (solo con gráficos, gasta más batería)', 'Segui l’ambiente (solo con grafici, consuma di più)', 'Seguir o ambiente (só com gráficos, gasta mais bateria)', 'Omgeving volgen (alleen met grafiek, kost meer stroom)', 'Śledź otoczenie (tylko z wykresami, zużywa więcej energii)'],
  'Show the tracking in the picture': ['Verfolgung im Bild zeigen', 'Afficher le suivi dans l’image', 'Mostrar el seguimiento en la imagen', 'Mostra il tracciamento nell’immagine', 'Mostrar o rastreamento na imagem', 'Volgen in het beeld tonen', 'Pokaż śledzenie na obrazie'],
  'Show fps counter': ['Bilder pro Sekunde zeigen', 'Afficher les images par seconde', 'Mostrar imágenes por segundo', 'Mostra i fotogrammi al secondo', 'Mostrar quadros por segundo', 'Beelden per seconde tonen', 'Pokaż liczbę klatek na sekundę'],
  'Show performance': ['Leistung zeigen', 'Afficher les performances', 'Mostrar el rendimiento', 'Mostra le prestazioni', 'Mostrar o desempenho', 'Prestaties tonen', 'Pokaż wydajność'],
  'Show brightness slider on the main screen': ['Helligkeitsregler im Hauptbild zeigen', 'Afficher le réglage de luminosité sur l’écran principal', 'Mostrar el control de brillo en la pantalla principal', 'Mostra il cursore della luminosità nella schermata principale', 'Mostrar o controle de brilho na tela principal', 'Helderheidsregelaar op het hoofdscherm tonen', 'Pokaż suwak jasności na ekranie głównym'],
  'Brightness': ['Helligkeit', 'Luminosité', 'Brillo', 'Luminosità', 'Brilho', 'Helderheid', 'Jasność'],
  'Camera': ['Kamera', 'Caméra', 'Cámara', 'Fotocamera', 'Câmera', 'Camera', 'Kamera'],
  '{camera} (recommended)': ['{camera} (empfohlen)', '{camera} (recommandée)', '{camera} (recomendada)', '{camera} (consigliata)', '{camera} (recomendada)', '{camera} (aanbevolen)', '{camera} (zalecana)'],
  'No picture from the camera': ['Kein Bild von der Kamera', 'Pas d’image de la caméra', 'La cámara no da imagen', 'Nessuna immagine dalla fotocamera', 'Sem imagem da câmera', 'Geen beeld van de camera', 'Brak obrazu z kamery'],
  'Good resolution: {size}': ['Gute Auflösung: {size}', 'Bonne résolution : {size}', 'Buena resolución: {size}', 'Buona risoluzione: {size}', 'Boa resolução: {size}', 'Goede resolutie: {size}', 'Dobra rozdzielczość: {size}'],
  'Low resolution: {size}': ['Niedrige Auflösung: {size}', 'Faible résolution : {size}', 'Baja resolución: {size}', 'Bassa risoluzione: {size}', 'Baixa resolução: {size}', 'Lage resolutie: {size}', 'Niska rozdzielczość: {size}'],
  'Smooth picture: {fps} fps': ['Flüssiges Bild: {fps} fps', 'Image fluide : {fps} fps', 'Imagen fluida: {fps} fps', 'Immagine fluida: {fps} fps', 'Imagem fluida: {fps} fps', 'Vloeiend beeld: {fps} fps', 'Płynny obraz: {fps} fps'],
  'Slow picture: {fps} fps, more light may help': ['Langsames Bild: {fps} fps, mehr Licht hilft vielleicht', 'Image lente : {fps} fps, plus de lumière peut aider', 'Imagen lenta: {fps} fps, más luz puede ayudar', 'Immagine lenta: {fps} fps, più luce può aiutare', 'Imagem lenta: {fps} fps, mais luz pode ajudar', 'Traag beeld: {fps} fps, meer licht kan helpen', 'Wolny obraz: {fps} fps, może pomóc więcej światła'],
  'Brightness can be changed': ['Helligkeit ist einstellbar', 'Luminosité réglable', 'El brillo se puede cambiar', 'La luminosità è regolabile', 'O brilho pode ser alterado', 'Helderheid is instelbaar', 'Jasność można zmienić'],
  'Brightness cannot be changed': ['Helligkeit ist nicht einstellbar', 'Luminosité non réglable', 'El brillo no se puede cambiar', 'La luminosità non è regolabile', 'O brilho não pode ser alterado', 'Helderheid is niet instelbaar', 'Jasności nie można zmienić'],
  'Changing the brightness failed': ['Helligkeit ändern hat nicht geklappt', 'Le réglage de la luminosité a échoué', 'No se pudo cambiar el brillo', 'Modifica della luminosità non riuscita', 'Falha ao alterar o brilho', 'Helderheid wijzigen is mislukt', 'Nie udało się zmienić jasności'],
  'skipped {count}': ['übersprungen {count}', 'ignorées {count}', 'omitidas {count}', 'saltati {count}', 'ignorados {count}', 'overgeslagen {count}', 'pominięte {count}'],
  'Source code on GitHub': ['Quellcode auf GitHub', 'Code source sur GitHub', 'Código fuente en GitHub', 'Codice sorgente su GitHub', 'Código-fonte no GitHub', 'Broncode op GitHub', 'Kod źródłowy na GitHubie'],
  'Version: local copy': ['Version: lokale Kopie', 'Version : copie locale', 'Versión: copia local', 'Versione: copia locale', 'Versão: cópia local', 'Versie: lokale kopie', 'Wersja: kopia lokalna'],
  'Version {commit}, on this device since {date}': ['Version {commit}, auf diesem Gerät seit {date}', 'Version {commit}, sur cet appareil depuis le {date}', 'Versión {commit}, en este dispositivo desde el {date}', 'Versione {commit}, su questo dispositivo dal {date}', 'Versão {commit}, neste dispositivo desde {date}', 'Versie {commit}, op dit apparaat sinds {date}', 'Wersja {commit}, na tym urządzeniu od {date}'],
};

const chosen = JSON.parse(localStorage.getItem('led-detector:settings'))?.language;

/** The language from the settings, or the first language of the device that exists here, otherwise English. */
export const language = chosen || (navigator.languages.map((name) => name.slice(0, 2).toLowerCase()).find((name) => name === 'en' || LANGUAGES.includes(name)) ?? 'en');
const column = LANGUAGES.indexOf(language);

/** Translates an English text and fills in its {values}. */
export function t(text, values = {}) {
  return (TEXTS[text]?.[column] ?? text).replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all);
}

/** Translates all texts inside an element. */
export function translate(root) {
  const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const text = nodes.currentNode.data.trim();
    if (text in TEXTS) nodes.currentNode.data = nodes.currentNode.data.replace(text, () => t(text));
  }
  for (const node of root.querySelectorAll('[aria-label]')) node.setAttribute('aria-label', t(node.getAttribute('aria-label')));
}
