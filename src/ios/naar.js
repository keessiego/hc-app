// Het adres van een stuk uit de geloofsbelijdenis of de leerregels.
export const naarStuk = (s) => `/boek/${s.boek}/${s.pagina}?stuk=${s.id}`;
