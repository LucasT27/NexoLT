/**
 * Who answers for the contact form's data. Empty values are left out of the
 * privacy page, which then names only SDT and sends privacy requests to the
 * contact form. On 2026-12-16 the owner chose to keep it that way. Ley 25.326
 * art. 6 asks for the controller's identity and address, so filling the name
 * or company name, CUIT, postal address and an email makes the notice fully
 * compliant (see docs/27).
 */
export const dataController: { name: string; taxId: string; address: string; email: string } = {
  name: '',
  taxId: '',
  address: '',
  email: ''
};

/** Mandatory text, verbatim, from Res. AAIP 14/2018 art. 3. */
export const AAIP_LEGEND =
  'LA AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.';

export const PRIVACY_PATH = '/privacidad';

/** Shown at the foot of the privacy page. */
export const PRIVACY_UPDATED = 'diciembre de 2026';
