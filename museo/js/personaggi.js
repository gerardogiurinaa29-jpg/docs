// I personaggi fra cui scegliere, divisi per categorie. Ognuno si scarica solo quando lo si sceglie (cartella personaggi/).
const PERSONAGGI = [
  ['Gente di città', null, []], // le persone della città: sono in avatar.js
  ['Di ogni età', '', [['nonno', 'Il nonno'], ['nonna', 'La nonna'], ['ragazzo_tuta', 'Ragazzo in tuta'], ['ragazza_felpa', 'Ragazza con la felpa'], ['ragazzo_cappuccio', 'Ragazzo col cappuccio'], ['ragazza_salopette', 'Ragazza in salopette'], ['ragazza_verde', 'Ragazza in verde'], ['tunica_bianca', 'In tunica bianca']]],
  ['Artisti', 'Omaggi ai maestri, in ritratti nuovi fatti per I-Piero.', [['leonardo', 'Leonardo da Vinci'], ['frida', 'Frida Kahlo'], ['picasso', 'Pablo Picasso'], ['vangogh', 'Vincent van Gogh'], ['artemisia', 'Artemisia Gentileschi'], ['monet', 'Claude Monet'], ['renoir', 'Pierre-Auguste Renoir'], ['degas', 'Edgar Degas'], ['manet', 'Édouard Manet'], ['cezanne', 'Paul Cézanne'], ['morisot', 'Berthe Morisot'], ['gauguin', 'Paul Gauguin'], ['toulouse', 'H. de Toulouse-Lautrec'], ['modigliani', 'Amedeo Modigliani']]],
  ['Scienziati', '', [['galileo', 'Galileo Galilei'], ['curie', 'Marie Curie'], ['ipazia', 'Ipazia di Alessandria'], ['leonardo', 'Leonardo da Vinci']]],
  ['Poeti e musicisti', '', [['dante', 'Dante Alighieri'], ['mozart', 'Wolfgang A. Mozart']]],
  ['Usciti dai quadri', 'Figure originali, nello spirito di epoche e stili diversi, e un omaggio alle Pitture nere di Goya.', [['cubista_lei', 'Donna cubista'], ['cubista_lui', 'Uomo cubista'], ['turbante', 'Dama col turbante'], ['rinascimento', 'Dama del Rinascimento'], ['raccolto', 'Il signor Raccolto'], ['statua', 'Statua di marmo'], ['saturno', 'Il Saturno di Goya']]],
  ['Eleganza e altre epoche', '', [['smoking', 'In smoking'], ['dama700', 'Dama del Settecento'], ['dama800', 'Dama dell’Ottocento'], ['dandy', 'Gentiluomo col cilindro']]],
  ['Popoli', 'Abiti ispirati alle tradizioni delle Grandi Pianure e dell’Amazzonia.', [['pianure', 'Nativo delle Grandi Pianure'], ['amazzonia', 'Indigeno dell’Amazzonia'], ['gringo', 'Il gringo']]],
  ['Punk, rock e strani', '', [['punk', 'Il punk'], ['punk_lei', 'La punk'], ['rockettaro', 'Il rockettaro'], ['arlecchino', 'Arlecchino'], ['latta', 'Robot di latta'], ['astronauta', 'Astronauta'], ['marziano', 'Il marziano']]]
];
const NUOVI = new Map(PERSONAGGI.flatMap(c => c[2])), VISO = k => (NUOVI.has(k) ? 'personaggi/' : 'umani/') + k + '-v.jpg';
