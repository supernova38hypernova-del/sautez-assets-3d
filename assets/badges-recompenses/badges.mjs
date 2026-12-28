// SAUTEZ ! Ascenseur 13 — registre des badges de récompense
// Un module par badge dans ./badges/, ce fichier donne la liste et le nom du PNG.
import { buildMedaille } from './badges/badge-medaille.mjs';
import { buildCoffre } from './badges/badge-coffre.mjs';
import { buildCouronne } from './badges/badge-couronne.mjs';
import { buildCalendrier } from './badges/badge-calendrier.mjs';
import { buildDefi } from './badges/badge-defi.mjs';
import { buildSerie } from './badges/badge-serie.mjs';
import { buildVerrou } from './badges/badge-verrou.mjs';
import { buildParfait } from './badges/badge-parfait.mjs';

export const BADGES = {
  badge_medaille: { build: buildMedaille, label: 'Médaille : ruban corail, disque jaune, étoile corail en relief' },
  badge_coffre: { build: buildCoffre, label: 'Coffre au trésor entrouvert avec une lumière jaune qui sort' },
  badge_couronne: { build: buildCouronne, label: 'Couronne jaune, joyaux corail et menthe' },
  badge_calendrier: { build: buildCalendrier, label: 'Calendrier à 7 cases, case du jour soulevée' },
  badge_defi: { build: buildDefi, label: 'Trophée du défi' },
  badge_serie: { build: buildSerie, label: 'Flamme corail et jaune (série)' },
  badge_verrou: { build: buildVerrou, label: 'Cadenas crème sur socle encre (pas encore débloqué)' },
  badge_parfait: { build: buildParfait, label: 'Sceau rond avec le « 25 » en relief (25 arrêts parfaits)' },
};
